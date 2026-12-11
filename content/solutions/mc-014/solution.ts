// Flight booking: direct and one-stop search, all-or-nothing booking, idempotent cancellation.

const MINUTE = 60_000;
export const MIN_LAYOVER = 60 * MINUTE;
export const MAX_LAYOVER = 12 * 60 * MINUTE;

export type Flight = { id: string; from: string; to: string; departs: number; arrives: number; fare: number; seats: number };
export type Itinerary = { legs: Flight[]; fare: number; durationMs: number };
export type Booking = { id: number; user: string; flightIds: string[]; seats: number; status: "CONFIRMED" | "CANCELLED" };

export class BookingError extends Error {}

const SORTS = {
  price: (a: Itinerary, b: Itinerary) => a.fare - b.fare || a.durationMs - b.durationMs,
  duration: (a: Itinerary, b: Itinerary) => a.durationMs - b.durationMs || a.fare - b.fare,
};

const itinerary = (legs: Flight[]): Itinerary => ({
  legs,
  fare: legs.reduce((sum, f) => sum + f.fare, 0),
  durationMs: legs[legs.length - 1].arrives - legs[0].departs,
});

/** Can you step off `a` and catch `b`? */
const connects = (a: Flight, b: Flight) => a.to === b.from && b.departs >= a.arrives + MIN_LAYOVER && b.departs <= a.arrives + MAX_LAYOVER;

export class FlightService {
  private flights = new Map<string, Flight>();
  private byOrigin = new Map<string, Flight[]>();
  private bookings = new Map<number, Booking>();

  addFlight(flight: Flight) {
    if (this.flights.has(flight.id)) throw new BookingError(`flight ${flight.id} already exists`);
    if (flight.arrives <= flight.departs) throw new BookingError("a flight must arrive after it departs");
    const f = { ...flight };
    this.flights.set(f.id, f);
    this.byOrigin.set(f.from, [...(this.byOrigin.get(f.from) ?? []), f]);
  }

  /** `date` is YYYY-MM-DD in UTC; the first leg must leave on that day. */
  search(from: string, to: string, date: string, { seats = 1, sortBy = "price" as keyof typeof SORTS } = {}): Itinerary[] {
    const start = Date.parse(`${date}T00:00:00Z`);
    const end = start + 24 * 60 * MINUTE;
    const found: Itinerary[] = [];
    for (const first of this.byOrigin.get(from) ?? []) {
      if (first.seats < seats || first.departs < start || first.departs >= end) continue;
      if (first.to === to) {
        found.push(itinerary([first]));
        continue;
      }
      for (const second of this.byOrigin.get(first.to) ?? [])
        if (second.to === to && second.seats >= seats && connects(first, second)) found.push(itinerary([first, second]));
    }
    return found.sort(SORTS[sortBy]);
  }

  /**
   * Check every leg, then take seats on every leg. Nothing awaits in between, so it's atomic in one Node process.
   * With a database: one transaction, and for each leg in id order (a fixed order avoids deadlocks)
   *   UPDATE flights SET seats = seats - $n WHERE id = $id AND seats >= $n
   * rolling back if any update touches zero rows.
   */
  book(user: string, flightIds: string[], seats: number): Booking {
    if (!Number.isInteger(seats) || seats < 1) throw new BookingError("book at least one seat");
    if (!flightIds.length) throw new BookingError("choose at least one flight");
    const legs = flightIds.map((id) => {
      const f = this.flights.get(id);
      if (!f) throw new BookingError(`unknown flight ${id}`);
      return f;
    });
    for (let i = 1; i < legs.length; i++)
      if (!connects(legs[i - 1], legs[i])) throw new BookingError(`${legs[i - 1].id} does not connect to ${legs[i].id}`);
    const full = legs.find((f) => f.seats < seats);
    if (full) throw new BookingError(`not enough seats on ${full.id}`);

    for (const f of legs) f.seats -= seats;
    const booking: Booking = { id: this.bookings.size + 1, user, flightIds, seats, status: "CONFIRMED" };
    this.bookings.set(booking.id, booking);
    return booking;
  }

  /** Safe to call twice: seats go back only the first time. */
  cancel(bookingId: number): Booking {
    const b = this.bookings.get(bookingId);
    if (!b) throw new BookingError("unknown booking");
    if (b.status === "CONFIRMED") {
      b.status = "CANCELLED";
      for (const id of b.flightIds) this.flights.get(id)!.seats += b.seats;
    }
    return b;
  }

  seatsLeft(id: string): number | undefined {
    return this.flights.get(id)?.seats;
  }
}
