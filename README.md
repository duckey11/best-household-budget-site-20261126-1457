# Hearth & Ledger

A household budget site for one family: real November and October 2026 spending, budgets by category, recurring bills, savings goals, and reports with charts, all working offline in the browser.

[![Hearth & Ledger](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/duckey11/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/duckey11/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser or on a phone. No build step, no network requests: the site is static files under `app/`, and every edit you make is saved only in your browser's local storage.

## What is inside

- Dashboard: take-home pay, spending, what is left over, savings rate, budget bars, latest transactions, bills due this week, and savings goals.
- Transactions: 47 November transactions (and 24 for October), with a working category filter, text search, an add-transaction form, and delete buttons. Totals update live.
- Budgets: eight categories with planned vs spent vs left, and a monthly budget you can change on the spot.
- Bills: eight recurring bills with due dates, paid status, and Mark paid buttons.
- Goals: emergency fund, family vacation, and a new washing machine, each with a working add-funds form.
- Reports: a six-month income vs spending bar chart and a spending donut, both drawn in code, plus insights computed from the data.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `app/` and `screenshots/` into `out/` and writes `out/dossier.json`.

---

Built for the make.fun bounty "Make the best household budget site": https://make.fun/?ref=4thwrkqf
