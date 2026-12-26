---
title: "One Company, Two FTA Profiles: Which TIN Goes on Your E-Invoices?"
date: 2026-12-19 11:20:00 +0400
seo_title: "UAE E-Invoicing TIN With Separate VAT and Corporate Tax Profiles"
topic: "E-Invoicing"
description: "Some UAE companies have one EmaraTax profile for VAT and another for Corporate Tax, each showing a different TIN. What the Ministry of Finance guidelines say, what is certain, and what to do before you onboard with an ASP."
meta_description: "Separate EmaraTax profiles for VAT and Corporate Tax can give one company two TINs. What the MoF e-invoicing guidelines say and what to do before onboarding."
based_on: "UAE Electronic Invoicing Guidelines v2.1, section 18.1"
based_on_date: "Ministry of Finance, 25 November 2026"
based_on_url: "https://mof.gov.ae/wp-content/uploads/2026/10/UAE-Electronic-Invoicing-Guidelines_En.pdf"
reviewed: 2026-12-26
last_modified_at: 2026-12-26T10:55:00+04:00
tldr: "Your e-invoicing identity is your TIN: the first 10 digits of your TRN. A company with one EmaraTax profile has one TIN. A company with a separate profile for VAT and another for Corporate Tax can show two different TINs, and the official guidelines do not say which one to use. Section 18.1.2 of the Ministry of Finance guidelines sends you to the FTA's paid clarification service or a tax adviser. Check your profiles now, don't pick a TIN yourself, don't onboard both, and apply for the clarification early: the FTA can take up to 60 business days to answer."
faq:
  - q: "What is my TIN for UAE e-invoicing?"
    a: "The first 10 digits of the 15-digit TRN the FTA issued to you. If you hold no TRN but are in scope, you register with the FTA through EmaraTax to get one."
  - q: "My VAT and Corporate Tax profiles show different TINs. Which one do I use?"
    a: "The Ministry of Finance guidelines do not say. Section 18.1.2 of version 2.1 says the person may contact the FTA through its paid clarification service or consult a qualified tax adviser."
  - q: "Can I put my Corporate Tax TRN in the VAT field of an e-invoice?"
    a: "No. The guidelines say a Corporate Tax TRN or any other tax-type TRN must not be entered in IBT-031, the seller VAT identifier. A VAT-registered seller enters its VAT TRN there; a seller not registered for VAT enters its 10-digit TIN in IBT-032."
  - q: "How much does an FTA private clarification cost and how long does it take?"
    a: "AED 1,500 for a request on one tax and AED 2,250 for more than one tax, according to the FTA's Tax Clarifications Request service page. The FTA may take up to 60 business days to respond."
  - q: "Can I onboard both TINs with my ASP and decide later?"
    a: "The guidelines give no basis for that. Each TIN creates its own Peppol participant identifier, so two TINs would mean two network identities for one company. Wait for the FTA's answer and tell your ASP about the issue before onboarding."
---

For most companies, finding the e-invoicing identity takes ten seconds: open EmaraTax, take the first 10 digits of the TRN, done. That number is your **TIN**, and **0235** followed by the TIN becomes your Peppol participant identifier.

It gets harder when the same company appears in EmaraTax **twice**: one taxable person profile holding the VAT registration, and a second one created later for Corporate Tax. The two TRNs can start with different digits, so the same company ends up showing two TINs. It can only have one identity on the e-invoicing network.

### How does a company end up with two profiles?

EmaraTax is built so that one legal person has **one taxable person profile**, and each tax registration (VAT, Corporate Tax, Excise) sits on that profile. The FTA's Corporate Tax registration steps say to *create your new taxable person profile or select the relevant taxable person* from the list.

A duplicate typically comes from the first option: Corporate Tax registration was done from a different EmaraTax login, by a different person or agent, or before the existing VAT profile was linked to that login, and a new profile was created instead of selecting the existing one.

### What do the official guides say?

The Ministry of Finance's **UAE Electronic Invoicing Guidelines** (version 2.1, 25 November 2026) cover this situation directly in section 18.1.2, and give **no rule**. Where different TINs appear across the Corporate Tax and VAT profiles of the same entity, the guidelines say the person may contact the FTA through its **Paid Clarifications** service or consult a qualified tax adviser.

That is the only official text on the point. The FTA has not published a public clarification on which TIN to use, and the guidelines do not say whether the VAT or the Corporate Tax TIN takes priority.

### What is certain, whichever TIN applies

Section 18.1.1 of the same guidelines settles the invoice fields, and these don't depend on the answer:

- **VAT-registered seller:** enter your 15-digit **VAT TRN** in IBT-031 (Seller VAT identifier).
- **Seller not registered for VAT** (including a Corporate Tax-only registrant): enter your 10-digit **TIN** in IBT-032 (Seller tax registration identifier).
- **Never** put a Corporate Tax TRN, or any other tax-type TRN, in IBT-031.
- One of IBT-031 or IBT-032 is mandatory.

What stays open is the **TIN behind your Peppol participant identifier**, the address other businesses' systems send your invoices to. That is set once, when you onboard with your Accredited Service Provider (ASP), and changing it later means changing your network identity.

If you are in a VAT group, there is a separate rule: each member uses **its own** TIN, never the representative member's. The FTA's [TIN search page](https://tax.gov.ae/en/tin.verification.by.name.aspx) now states that the Tax Group TIN cannot be used for e-invoicing. See [VAT Group members and e-invoicing](/guides/uae-e-invoicing-vat-group-trn-tin-onboarding/).

### Why the timing matters

The FTA's Tax Clarifications Request service lists a fee of **AED 1,500** for one tax and **AED 2,250** for more than one, and says the FTA **may take up to 60 business days** to respond.

Sixty business days from late December runs to roughly mid-March 2027, close to the **31 March 2027** deadline for businesses under AED 50 million to appoint an ASP (see [e-invoicing for businesses under AED 50 million](/guides/uae-e-invoicing-phase-2-under-aed-50-million/)). Businesses of AED 50 million or more go live on **1 January 2027**, so for them the question is already urgent.

### What to do now

1. **Check every profile.** Log in to EmaraTax and list the taxable person profiles linked to your login. If an agent or another colleague manages a profile, ask them too. Note the TRN and the TIN shown on each.
2. **Compare the first 10 digits.** If both profiles show the same TIN, you have one e-invoicing identity and nothing to resolve here.
3. **If they differ, don't choose one yourself.** The guidelines give no basis for picking either. Don't onboard both TINs either: each one would create a separate Peppol participant identifier for the same company.
4. **Tell your ASP before onboarding.** Explain that you have two TINs and that a clarification is pending.
5. **Apply for the clarification early.** Include both TRNs, the trade licence, which registrations sit on which profile, and how the second profile was created.
6. **Check your customers too.** If a customer has the same problem, you won't know which TIN to put in its buyer fields. Ask which TIN it has onboarded with. The FTA's TIN search by legal name, on tax.gov.ae, will show you the TIN on record.
7. **Prevent it next time.** When registering a company for another tax type, select its existing taxable person profile in EmaraTax rather than creating a new one.

### Checklist

- [ ] Every EmaraTax profile for the company listed, with TRN and TIN
- [ ] TINs compared (first 10 digits)
- [ ] If different: no ASP onboarding yet, ASP informed
- [ ] FTA clarification filed, with both TRNs and the history of both profiles
- [ ] Invoice templates: VAT TRN in IBT-031, or TIN in IBT-032 if not VAT-registered
- [ ] Customers with group or duplicate registrations asked for their onboarded TIN

**Sources:** [Ministry of Finance, UAE Electronic Invoicing Guidelines v2.1](https://mof.gov.ae/wp-content/uploads/2026/10/UAE-Electronic-Invoicing-Guidelines_En.pdf) (25 November 2026), Appendix 6, section 18.1; [Ministry of Finance, Electronic Invoice Mandatory Fields v1.0](https://mof.gov.ae/wp-content/uploads/2026/02/UAE-Electronic-Invoice-mandatory-fields_V-1.0-23Feb2026.pdf) (TIN definition); [Federal Tax Authority, Corporate Tax Registration service](https://tax.gov.ae/en/services/corporate.tax.registration.aspx); [Federal Tax Authority, Tax Clarifications Request service](https://tax.gov.ae/en/services/tax.clarifications.request.aspx).
