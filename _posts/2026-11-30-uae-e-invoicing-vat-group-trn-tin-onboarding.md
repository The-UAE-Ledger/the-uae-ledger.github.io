---
title: "VAT Group Members and E-Invoicing: Which TRN, Which TIN, and How to Onboard Each Company"
date: 2026-11-30 12:30:00 +0400
seo_title: "UAE E-Invoicing for VAT Group Members: TRN, TIN and Peppol ID"
topic: "E-Invoicing"
description: "For UAE e-invoicing, a VAT Group member uses the group TRN on the invoice but its own TIN and Peppol ID. What to enter, a worked example, and how to onboard each member, including in TallyPrime."
meta_description: "UAE e-invoicing for VAT Groups: the group TRN goes on the invoice, but each member uses its own TIN and Peppol ID. What to enter, including in TallyPrime."
based_on: "UAE Electronic Invoicing Guidelines and MoF e-invoicing FAQ"
based_on_date: "Ministry of Finance, 2026"
based_on_url: "https://mof.gov.ae/einvoicing/"
reviewed: 2026-12-07
last_modified_at: 2026-12-07T12:00:00+04:00
image: /assets/images/e-invoicing/vg-cover.png
tldr: "Every member of a UAE VAT Group is onboarded for e-invoicing separately. On the invoice, the VAT Group's TRN is used. To identify the company on the Peppol network, each member uses its own TIN, which is the first 10 digits of its own TRN, never the representative member's. Each member gets its own Peppol ID (0235 followed by its TIN) through an Accredited Service Provider. In TallyPrime, open each member's own company data and register it with the group TRN and that member's TIN."
faq:
  - q: "Which TRN does a VAT Group member use for e-invoicing?"
    a: "The VAT Group's TRN. The Ministry of Finance says the group's TRN should be provided on the invoice, while the endpoint details correspond to the group member carrying out the transaction."
  - q: "Which TIN does a VAT Group member use?"
    a: "Its own. The TIN is the first 10 digits of the member's own TRN, not the first 10 digits of the representative member's TRN."
  - q: "Does each VAT Group member need its own Peppol ID?"
    a: "Yes. Each member must have its own endpoint through a UAE Accredited Service Provider. The Peppol participant ID is 0235 followed by the member's 10-digit TIN."
  - q: "Do all VAT Group members have to use the same ASP?"
    a: "No. Each member onboards separately and may choose a different Accredited Service Provider, although many groups use one provider for all members."
  - q: "Where can I find a member's TIN if its individual registration is suspended?"
    a: "TallyHelp notes that the FTA may suspend a member's individual registration under a Group VAT registration. Log in to the group account on EmaraTax, select the member from the Taxable Persons Details list and view its TIN there."
---

Onboarding a single company for e-invoicing is simple: one TRN, one TIN, one Peppol ID. A **VAT Group** is where onboarding goes wrong. The group files one VAT return under one TRN, so teams assume the whole group needs one e-invoicing identity. It doesn't.

### Which TRN and TIN does a VAT Group member use for e-invoicing?

**The group TRN goes on the invoice. Each member's own TIN identifies it on the network.**

The Ministry of Finance's FAQ says each VAT Group member should have an endpoint through a UAE Accredited Service Provider (ASP). When an invoice is issued, the group's TRN is provided, but the endpoint details must belong to the specific member carrying out the transaction.

The UAE Electronic Invoicing Guidelines add the second half: even if you are part of a Tax Group, **your TIN is the first 10 digits of your own TRN**, not the first 10 digits of the representative member's TRN.

### What do you enter for each VAT Group member?

![For UAE e-invoicing, a VAT Group member uses the group TRN on the invoice and its own TIN and Peppol ID](/assets/images/e-invoicing/vg-fields.webp){: width="1600" height="900" loading="lazy" decoding="async"}

| Field | What to enter for the member being onboarded |
|---|---|
| **TRN** | The **VAT Group's** 15-digit TRN, the one used on the group's VAT invoices and return |
| **TIN** | The **member's own** TIN: the first 10 digits of that member's own TRN |
| **Peppol ID** | **0235** followed by the member's 10-digit TIN |
| **Name and address** | The member's own legal name and address, as registered on EmaraTax |

### A worked example

These numbers are illustrative only.

- VAT Group TRN: **100123456700003**
- Member A's own TRN: **100987654300003**
- Member A's TIN: **1009876543** (the first 10 digits of its own TRN)

When you onboard **Member A**:

- **TRN:** 100123456700003 (the group's)
- **TIN:** 1009876543 (Member A's own)
- **Peppol ID:** 0235:1009876543

Repeat this for Member B, Member C and every other member, each with **its own** TIN and Peppol ID. Use the representative member's TIN **only** when the company being onboarded *is* the representative member.

### Why does each member need its own TIN?

The TRN tells the FTA who accounts for the VAT. The TIN tells the network **which company** sent or received the invoice. If every member used the representative's TIN, every invoice would appear to come from one company and route to one inbox. Customers sending invoices to Member B would reach the representative instead, and nothing would match.

It also affects your **customers' and suppliers' master data**. When you buy from a company that is in a VAT Group, its invoices carry the group TRN, but its Peppol ID uses its own TIN. Ask each such supplier and customer for the **member-level TIN**, not just the TRN on their invoice.

### How do you onboard each VAT Group member?

Each member is onboarded **separately**, through EmaraTax, with an ASP. Members don't have to use the same ASP, though many groups use one provider for simplicity and better terms.

**Before you start, for every member, collect:**

1. The member's legal name and address, exactly as on EmaraTax.
2. The member's own TRN, and its TIN (the first 10 digits).
3. The VAT Group TRN.
4. Access to the **group** EmaraTax account, which is used to link the members.

**If the member's TIN isn't visible:** TallyHelp notes the FTA may suspend a member's individual registration under a Group VAT registration. In that case, log in to the group account on EmaraTax, select the member from **Taxable Persons Details**, and view its TIN there.

### How do you register a VAT Group member in TallyPrime?

Tally's own help pages describe the group process. In short:

1. **Keep separate company data** for each member in TallyPrime.
2. Make sure the **Mailing Name** matches the company name registered on EmaraTax.
3. Open the member company, then go to **Alt+Z (Exchange) > All VAT Options > e-Invoice Login & Logout**.
4. Check the details: **TRN** shows the group's TRN; **TIN** shows the member company's TIN.
5. Enter the OTP sent to the **group company's** email registered with EmaraTax.
6. Open the EmaraTax portal from TallyPrime, log in with the **group** account, and **link the member company**.
7. Choose **Tally Software Solutions FZCO** as the ASP and, in the linking request, enter the **email and TIN of the member company**.

Tally confirms registration has to be completed **separately for each TIN**. Once it succeeds, the Peppol ID is generated for that member.

### What stays the same for VAT Groups?

- **Intra-group invoices** get a 24-month grace period from 1 January 2027 under the e-invoicing rules for VAT Groups. See [the five changes in Ministerial Decision 197]({% post_url 2026-11-16-uae-e-invoicing-ministerial-decision-197-2026 %}).
- **Go-live dates** follow each member's own revenue test and deadline. See [who must comply and when]({% post_url 2026-11-16-uae-e-invoicing-who-must-comply %}).

### Checklist for a VAT Group

1. List every member, with its own TRN and TIN.
2. Confirm which member is the representative.
3. Onboard each member separately with its ASP.
4. Record each member's Peppol ID (0235 + its TIN) in your ERP.
5. Update customer and supplier masters with **member-level** TINs, not group TRNs.
6. Test one invoice per member before go-live.

**Sources:** [Ministry of Finance, UAE e-invoicing FAQ](https://mof.gov.ae/?p=29493); [Ministry of Finance, UAE Electronic Invoicing Guidelines v2.1](https://mof.gov.ae/wp-content/uploads/2026/10/UAE-Electronic-Invoicing-Guidelines_En.pdf) (25 November 2026); [Ministry of Finance, Electronic Invoice Mandatory Field Requirements v1.1](https://mof.gov.ae/wp-content/uploads/2026/10/UAE-Electronic-Invoice-Mandatory-Field-Requirements.pdf) (28 October 2026); [TallyHelp, Register for UAE e-Invoicing](https://help.tallysolutions.com/register-for-uae-e-invoicing/); [TallyHelp, UAE e-Invoicing FAQ](https://help.tallysolutions.com/?p=191362).
