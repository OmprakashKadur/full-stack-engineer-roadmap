# Lab: customer pilot, end to end

> About 30 hours, advanced. Run a realistic forward-deployed pilot for an imaginary customer: scope it, integrate their messy data, ship an AI-assisted workflow with a review step, and present the results. Ask a friend to play the customer; it makes the scoping and demo steps real. See the [FDE roadmap](../../roadmap/fde.md).

```mermaid
flowchart TD
  PDF[Invoice PDFs] --> Ext[Extract fields with AI]
  CSV[Purchase orders CSV] --> Clean[Clean and remove duplicates]
  Ext --> Match[Match invoices to orders]
  Clean --> Match
  Clean -- rejected rows --> Rep[Data-quality report]
  Match -- agrees --> Done[Ready to pay]
  Match -- differs --> AI[AI suggests an action]
  AI --> Rev[Finance team approves or corrects]
  Rev --> Done
```

## The scenario

A regional distributor processes 2,000 supplier invoices a month by hand. Invoices arrive as PDFs by email; purchase orders live in their ERP (you'll get a CSV export); a finance team of four checks each invoice against its order. They want to cut processing time and catch overbilling.

## Milestones

1. **Scope document (one page).** Problem with a baseline number (minutes per invoice today), users, one success metric, what's out of scope, dependencies (ERP export access, sample invoices), and risks. Review it with your "customer" and change it.
2. **Ingest two messy sources.**
   - Purchase orders: a CSV with inconsistent dates, vendor names spelt three ways, and duplicate rows.
   - Invoices: extracted fields from PDFs (or a JSON API you fake), with missing fields.
   - Normalise, de-duplicate, and write a **data-quality report** listing every rejected or fixed record and why. Never drop rows silently.
3. **Reconciliation.** A query or job that matches invoices to orders and lists discrepancies: amount mismatch, missing order, duplicate invoice.
4. **AI-assisted step.** Extract invoice fields from text with schema validation, and classify each discrepancy with a suggested action. A human review screen shows the invoice, the matched order and the suggestion; the reviewer approves or corrects it.
5. **Evaluation.** At least 30 labelled invoices. Report extraction accuracy per field and how often suggestions were accepted; group failures by cause.
6. **Demo.** A 10-minute script: the problem, the before number, a live run including one handled failure, the results, and the gap list from prototype to production. Record a backup video.

## A core piece: reconciliation with pandas

```python
import pandas as pd

orders = pd.DataFrame({"po": ["P1", "P2", "P3"], "vendor": ["Acme", "Acme", "Zenith"], "amount": [1200.0, 800.0, 300.0]})
invoices = pd.DataFrame({"inv": ["I1", "I2", "I3", "I4"], "po": ["P1", "P2", "P9", "P1"], "amount": [1200.0, 950.0, 400.0, 1200.0]})

merged = invoices.merge(orders, on="po", how="left", suffixes=("_inv", "_po"))
merged["issue"] = None
merged.loc[merged["amount_po"].isna(), "issue"] = "no matching order"
merged.loc[merged["amount_po"].notna() & (merged["amount_inv"] - merged["amount_po"]).abs().gt(0.01), "issue"] = "amount mismatch"
merged.loc[merged.duplicated(subset=["po", "amount_inv"], keep="first") & merged["issue"].isna(), "issue"] = "possible duplicate invoice"

print(merged.loc[merged["issue"].notna(), ["inv", "po", "amount_inv", "amount_po", "issue"]].to_string(index=False))
```

## Stretch

- Package it to run in the "customer's cloud": one Docker Compose file or Helm chart, all configuration through environment variables.
- Single sign-on with a free developer tenant from an identity provider.
- A diagnostics bundle command so you can support it without access to their systems.

## Common mistakes

- Building before the scope is agreed.
- Cleaning data silently, so nobody trusts the numbers.
- An AI step with no review screen and no measured accuracy.
- A demo with no fallback when the live run fails.

## Prove it

- The scope document, reviewed by your "customer".
- A data-quality report listing every rejected record with a reason.
- Eval accuracy reported, with failures grouped by cause.
- The demo delivered in 10 minutes, including one handled failure.

## In the interview

This project gives you answers for decomposition rounds, customer scenarios and "why FDE?". Practise with the [FDE question bank](../../questions/fde.json).
