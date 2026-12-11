# Code review rounds

> You get a pull request and review it as you would at work. It tests whether you can find what matters, explain it kindly, and decide whether it should ship. Expect 45–60 minutes, sometimes in place of a coding round.

## The method

**1. Understand it first (5 minutes).** Read the description. What is it meant to do? Ask about anything unclear: who uses this, how much traffic, does this code already run in production?

**2. Read in order of risk, not line by line:**

| Order | Look for |
|---|---|
| 1. Correctness | Does it do what the description says? Edge cases, empty input, off-by-one, missing `await` |
| 2. Security | Permission checks, SQL injection, XSS, secrets, trusting user input |
| 3. Data safety | Race conditions, missing transactions, retries that run twice, unsafe migrations |
| 4. Failure | What happens when a call times out or returns an error? |
| 5. Performance | Queries in a loop, loading whole tables, missing indexes |
| 6. Tests | Would they fail if the code were wrong? What's untested? |
| 7. Design | Is it in the right place? Will the next change be easy? |
| 8. Style | Only if it hurts understanding. Leave the rest to a linter. |

**3. Say how serious each point is.** Label comments **blocking**, **suggestion** or **question**. Reviewers who treat every comment alike score badly.

**4. Finish with a verdict:** "I'd request changes: the missing permission check and the race must be fixed. The rest can follow."

## How to write a comment

State the problem, the consequence, and a fix:

> **Blocking.** This reads the balance and then writes it in two steps, so two requests at once can both pass the check and overdraw the account. Could we do it in one statement, `UPDATE ... SET balance = balance - $1 WHERE id = $2 AND balance >= $1`, and check that a row changed?

Not "this is wrong", and not "why would you do it like this?". Talk about the code, not the person. Mention something good if it's true.

## Practice pull request

> **Add coupon redemption.** Users can apply a coupon to an order. Each coupon can be used `max_uses` times in total.

Find as many problems as you can in 15 minutes before reading on.

```ts
app.post("/orders/:orderId/coupon", requireLogin, async (req, res) => {
  const code = req.body.code;
  const coupons = await db.query(`SELECT * FROM coupons WHERE code = '${code}'`);
  const coupon = coupons.rows[0];

  if (coupon.uses >= coupon.max_uses) {
    return res.status(400).json({ error: "Coupon fully used" });
  }

  const order = (await db.query("SELECT * FROM orders WHERE id = $1", [req.params.orderId])).rows[0];
  const newTotal = order.total - order.total * (coupon.percent_off / 100);

  await db.query("UPDATE orders SET total = $1 WHERE id = $2", [newTotal, order.id]);
  await db.query("UPDATE coupons SET uses = uses + 1 WHERE id = $1", [coupon.id]);

  try {
    await emailService.send(req.user.email, `You saved ${coupon.percent_off}%!`);
  } catch (e) {}

  res.json({ order, newTotal });
});

test("applies a coupon", async () => {
  const res = await request(app).post("/orders/1/coupon").send({ code: "SAVE10" });
  expect(res.status).toBe(200);
});
```

## Model review

**Blocking**

1. **SQL injection.** `code` goes straight into the query text. Use a parameter: `WHERE code = $1`.
2. **No ownership check.** Any signed-in user can change any order by guessing its id. Add `AND user_id = $2` and return 404 when it doesn't match.
3. **Race on the limit.** Two requests can both read `uses = 99` of 100 and both succeed. Do it in one statement: `UPDATE coupons SET uses = uses + 1 WHERE id = $1 AND uses < max_uses`, and stop if no row changed.
4. **No transaction.** If the second update fails, the customer has the discount but the coupon isn't counted. Wrap both in one transaction.
5. **The same coupon can be applied repeatedly.** Every call takes another 10% off. Record redemptions in a table with a unique constraint on the order, and calculate the total from the original price.
6. **Crashes on a bad code or order id.** `coupon` or `order` is `undefined`, so it throws and returns a 500. Return a 404.
7. **No check on the order's status.** Coupons shouldn't apply to paid or cancelled orders.

**Suggestions**

8. **Money as a float.** `total * 0.1` gives fractions of a paisa. Use whole minor units and state the rounding rule.
9. **The email delays the response,** and its failure is invisible. Put it on a queue, and at least log the error.
10. **The response returns the whole order row,** including the old total. Return only what the client needs.
11. **The test only checks the status code.** It would pass if the discount were wrong. Check the total, plus: unknown code, someone else's order, a used-up coupon, applying it twice.

**Questions**

12. Do coupons expire, or have a minimum spend? I don't see either.

**Verdict:** request changes. Items 1 to 7 must be fixed before merging. I'd offer to pair on 3 to 5, since one redemption table solves most of them.

**How you did:** finding 1, 2 and 3 is a pass at most levels. Senior candidates also find 4 and 5, notice that one design change fixes several problems, and give a clear verdict.

## Common mistakes

- Starting with variable names and formatting.
- Listing twenty problems without saying which matter.
- Rewriting the whole thing your way.
- Missing what *isn't* there: the permission check, the test, the error case.
- Being harsh. They're deciding whether they want you reviewing their code.
