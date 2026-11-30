---
date: 2026-11-14 08:03:00 +0400
title: "AED 10K, 100K, 375K: The Three Numbers That Decide How Deep You Verify Suppliers"
seo_title: "Input VAT Supplier Checks: AED 10K, 100K and 375K Thresholds"
topic: "VAT"
description: "How spend per supplier sets the depth of your input VAT checks under FTA Decision No. 13 of 2026, why splitting invoices fails, and when to re-verify."
based_on: "FTA Decision No. 13 of 2026"
based_on_date: "issued 22 July 2026, in force 1 October 2026"
reviewed: 2026-11-14
image: /assets/images/fta-decision-13/part-3-cover.png
tldr: "Spend per supplier sets how deep UAE input VAT checks go under FTA Decision No. 13: supplies under AED 10,000 may skip the checks unless total spend with that supplier exceeds AED 100,000 in the past or next 12 months; all others get full supplier and supply checks; and over AED 375,000 adds a UAE bank account confirmation and a reputation review."
faq:
  - q: "Can I skip supplier checks on invoices under AED 10,000?"
    a: "Only if total spend with that supplier doesn't exceed AED 100,000 in the past 12 months or the next 12 months. The test is per supplier, not per invoice."
  - q: "Does splitting invoices avoid the verification thresholds?"
    a: "No. The thresholds look at cumulative spend per supplier, backward and forward, including known contract values."
  - q: "How often must suppliers be re-verified?"
    a: "Before the first supply, for each taxable supply, and again for recurring suppliers not checked in the past 12 months."
---
[Part 2]({% post_url 2026-11-14-supplier-verification-identity-premises-red-flags %}) covered *what* to check about a supplier. This part covers **how deep** you need to go, and **how often**.

The answer comes down to three numbers. Get them wrong and you either over-check every AED 300 stationery order, or under-check the supplier who actually matters.

### How deep should you verify a supplier at AED 10K, 100K and 375K?

![Spend ladder: under AED 10,000, standard, over AED 375,000](/assets/images/fta-decision-13/p3-ladder.webp){: width="1600" height="900" loading="lazy" decoding="async"}

**Under AED 10,000 per supply (excluding VAT)**
The checks may be skipped. **But not** if the total spend with that supplier exceeds **AED 100,000** in the past 12 months or the next 12 months.

**Standard: all other supplies**
Full supplier checks (identity, place of business, risk indicators) **plus** supply checks (commercial reason, payment, price, licence scope, goods origin). We cover the supply checks in Part 4.

**Over AED 375,000 with the same supplier (past or next 12 months)**
Everything above, **plus**:
- a written confirmation of the supplier's UAE bank account (for example, an IBAN letter), and
- a review of public reviews and media coverage of the supplier.

The key word in all three: **supplier**. The tests look at cumulative spend per supplier, not the size of an individual invoice.

### Does splitting invoices avoid the verification thresholds?

![Illustrative chart: AED 9,500 monthly invoices cross AED 100,000 by month 11](/assets/images/fta-decision-13/p3-split-trap.webp){: width="1600" height="900" loading="lazy" decoding="async"}

Here is an illustrative example. You use a cleaning contractor at **AED 9,500 a month**. Every single invoice is under AED 10,000, so it looks like the small-supply relief applies.

It doesn't, for two reasons:

1. **Backward-looking:** by month 11, total spend is AED 104,500. You are over AED 100,000 in the past 12 months, so the relief is gone.
2. **Forward-looking:** the test also covers the *next* 12 months. If you signed a 12-month contract you already know is worth AED 114,000, the relief is lost **from the first invoice**.

The same forward-looking logic applies at AED 375,000. An expected contract value counts. If you're about to sign a AED 400,000 annual fit-out or IT contract, the bank letter and reputation review belong in onboarding, not in month nine.

**Practical takeaway:** your AP system needs a running 12-month spend total per supplier, plus a flag for known contract values. Invoice-level controls won't catch this.

### When do you need to verify or re-verify a supplier?

![Four verification triggers: first dealing, every supply, every 12 months, continuously](/assets/images/fta-decision-13/p3-frequency.webp){: width="1600" height="900" loading="lazy" decoding="async"}

1. **First dealing:** verify the supplier before the first VAT-able supply.
2. **Every supply:** verify each taxable supply you receive or accept.
3. **Every 12 months:** re-verify recurring suppliers who haven't been checked in the past 12 months.
4. **Continuously:** monitor cumulative spend against the AED 100,000 and AED 375,000 tests.

The trap is trigger 3. Long-standing suppliers feel safe, so nobody re-checks them. The FTA's own Example 7 (Part 4) shows a clinic reviewing its *usual* wholesaler's licence every year. **Familiarity is not verification.**

### How do you set up supplier verification in your accounting system?

If you run Tally or any ERP, three fields on the vendor master do most of the work:

| Field | What it does |
|---|---|
| **Spend tier** (Under 10K / Standard / Over 375K) | Tells AP which checks must be on file |
| **Last verified date** | Drives the 12-month re-verification |
| **Expected 12-month contract value** | Catches the forward-looking test before the first invoice |

Run a monthly report on rolling 12-month spend per supplier and review anyone who crossed AED 100,000 or AED 375,000 since last month.

**Free tool:** the [Supplier Verification tool]({{ '/supplier-check/' | relative_url }}) does the tiering for you: paste your supplier list from Excel and it sorts each supplier into the right tier.

**[Next, Part 4]({% post_url 2026-11-14-input-vat-transaction-red-flags-payment-price-licence-origin %}):** the supplier checks out. Now, is the *transaction* itself genuine? Four red flags from FTA Examples 4 to 7.
