import { useEffect, useId, useRef, type ReactNode } from "react";

type Props = { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode };

/**
 * Built on <dialog>. showModal() moves focus inside, makes the page behind inert (so Tab stays inside),
 * closes on Escape, puts the dialog above everything, and returns focus to the trigger on close.
 */
export function Modal({ open, onOpenChange, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // The one thing <dialog> doesn't do: stop the page behind from scrolling.
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      style={{ padding: 0 }}
      onClose={() => onOpenChange(false)} // Escape gets here too, so the parent's state stays right
      // With no padding the content covers the dialog, so a click on the dialog itself is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}
    >
      <div style={{ padding: 24 }}>
        <h2 id={titleId}>{title}</h2>
        {open ? children : null}
        <button onClick={() => onOpenChange(false)}>Close</button>
      </div>
    </dialog>
  );
}
