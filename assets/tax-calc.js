/* UAE tax calculation engine for theuaeledger.com
 * Pure functions, no DOM. Used by /calculator/ and /penalty-calculator/, and unit-tested in Node.
 *
 * Sources:
 *  - VAT: Federal Decree-Law No. 8 of 2017 (5% standard rate); Executive Regulation Art. 53 (blocked input tax), Art. 55 (apportionment).
 *  - Corporate Tax: Federal Decree-Law No. 47 of 2022 (0% up to AED 375,000, 9% above; 75% loss cap; 50% entertainment;
 *    interest limit 30% of EBITDA with AED 12m de minimis); Ministerial Decision on Small Business Relief (AED 3m revenue);
 *    Qualifying Free Zone Person de minimis (lower of 5% of revenue or AED 5m).
 *  - Penalties: Cabinet Decision No. 40 of 2017 as amended by Cabinet Decision No. 129 of 2025 (VAT/TPL, from 14 April 2026);
 *    Cabinet Decision No. 75 of 2023 as amended by Cabinet Decision No. 10 of 2024 (Corporate Tax).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.TaxCalc = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var VAT_RATE = 0.05;
  var r2 = function (n) { return Math.round((n + Number.EPSILON) * 100) / 100; };
  var pos = function (n) { return Math.max(0, Number(n) || 0); };

  /* ---------------- VAT ---------------- */
  function vatAdd(net) { net = Number(net) || 0; var v = r2(net * VAT_RATE); return { net: r2(net), vat: v, gross: r2(net + v) }; }
  function vatExtract(gross) { gross = Number(gross) || 0; var net = r2(gross / (1 + VAT_RATE)); return { net: net, vat: r2(gross - net), gross: r2(gross) }; }

  // lines: [{desc, qty, price, rate: "standard"|"zero"|"exempt"}]
  function vatInvoice(lines) {
    var out = { lines: [], standard: 0, zero: 0, exempt: 0, vat: 0, total: 0 };
    (lines || []).forEach(function (l) {
      var amt = r2((Number(l.qty) || 0) * (Number(l.price) || 0));
      var v = l.rate === "standard" ? r2(amt * VAT_RATE) : 0;
      out.lines.push({ desc: l.desc || "", amount: amt, rate: l.rate, vat: v });
      out[l.rate] = r2(out[l.rate] + amt); out.vat = r2(out.vat + v);
    });
    out.total = r2(out.standard + out.zero + out.exempt + out.vat);
    return out;
  }

  /* VAT return estimate.
   * i: standardSales, zeroSales, exemptSales, rcmServices (imports of services under reverse charge),
   *    inputDirect (input VAT wholly on taxable supplies), inputOverheads (input VAT on general overheads),
   *    blocked (input VAT on blocked items, e.g. client entertainment, private-use cars)
   * Overheads are apportioned on taxable / total supplies (standard method). Reverse charge VAT is assumed
   * to be recoverable in the same proportion as overheads unless it relates to taxable supplies only.
   */
  function vatReturn(i) {
    var std = pos(i.standardSales), zero = pos(i.zeroSales), ex = pos(i.exemptSales), rcm = pos(i.rcmServices);
    var taxable = std + zero, total = taxable + ex;
    var recPct = total > 0 ? taxable / total : 1;
    var outputStd = r2(std * VAT_RATE), outputRcm = r2(rcm * VAT_RATE);
    var direct = pos(i.inputDirect), over = pos(i.inputOverheads), blocked = pos(i.blocked);
    var overRec = r2(over * recPct), rcmRec = r2(outputRcm * recPct);
    var inputRec = r2(direct + overRec + rcmRec);
    var output = r2(outputStd + outputRcm);
    return {
      outputStandard: outputStd, outputReverseCharge: outputRcm, output: output,
      recoveryPercent: r2(recPct * 100), overheadsRecoverable: overRec, reverseChargeRecoverable: rcmRec,
      inputDirect: r2(direct), blockedNotRecoverable: r2(blocked), inputRecoverable: inputRec,
      netPayable: r2(output - inputRec)
    };
  }

  /* ---------------- Corporate Tax ----------------
   * i: profit (accounting profit before tax), revenue,
   *    addBacks (other non-deductible), entertainment (client entertainment expense; 50% added back),
   *    penalties (fines and penalties; 100% added back), exemptIncome (e.g. qualifying dividends),
   *    netInterest, ebitda (tax-adjusted EBITDA; for the interest limit), lossesBF,
   *    regime: "standard" | "sbr" | "qfzp", qualifyingIncome, nonQualifyingRevenue
   */
  function corporateTax(i) {
    var notes = [];
    var profit = Number(i.profit) || 0, revenue = pos(i.revenue);
    var ent = r2(pos(i.entertainment) * 0.5), pen = pos(i.penalties), other = pos(i.addBacks), exempt = pos(i.exemptIncome);
    var nie = pos(i.netInterest), ebitda = Number(i.ebitda) || 0;
    var allowance = Math.max(12000000, 0.3 * Math.max(0, ebitda));
    var interestDisallowed = nie > 12000000 ? r2(Math.max(0, nie - allowance)) : 0;
    var regime = i.regime || "standard";

    if (regime === "sbr") {
      if (revenue > 3000000) { notes.push("Revenue is above AED 3m, so Small Business Relief isn't available. Calculated under the standard rules."); regime = "standard"; }
      else {
        notes.push("Small Business Relief elected: Taxable Income is treated as nil. Tax losses for this period can't be carried forward.");
        return { regime: "sbr", adjusted: 0, lossesUsed: 0, lossesCF: pos(i.lossesBF), taxableIncome: 0, zeroBand: 0, at9: 0, tax: 0,
                 effectiveRate: 0, interestDisallowed: 0, entertainmentAddBack: ent, notes: notes };
      }
    }

    var adjusted = r2(profit + ent + pen + other + interestDisallowed - exempt);
    var lossesBF = pos(i.lossesBF);
    var lossCap = r2(Math.max(0, adjusted) * 0.75);
    var lossesUsed = r2(Math.min(lossesBF, lossCap));
    var ti = r2(adjusted - lossesUsed);
    var lossesCF = r2(lossesBF - lossesUsed + (adjusted < 0 ? -adjusted : 0));

    var zeroBand = 0, at9 = 0, tax = 0;
    if (regime === "qfzp") {
      var nqr = pos(i.nonQualifyingRevenue);
      var deMin = Math.min(0.05 * revenue, 5000000);
      if (nqr > deMin) {
        notes.push("Non-qualifying revenue is above the de minimis limit (lower of 5% of revenue or AED 5m), so the company fails the QFZP conditions. Calculated under the standard rules.");
        regime = "standard";
      } else {
        var qi = Math.min(pos(i.qualifyingIncome), Math.max(0, ti));
        zeroBand = r2(qi); at9 = r2(Math.max(0, ti - qi)); tax = r2(at9 * 0.09);
        notes.push("QFZP: 0% on Qualifying Income, 9% on the rest. The AED 375,000 0% band doesn't apply.");
      }
    }
    if (regime === "standard") {
      zeroBand = r2(Math.min(Math.max(0, ti), 375000)); at9 = r2(Math.max(0, ti - 375000)); tax = r2(at9 * 0.09);
    }
    if (interestDisallowed > 0) notes.push("Net interest expense above the higher of AED 12m or 30% of EBITDA is disallowed this year and can be carried forward for up to 10 years.");
    if (lossesUsed > 0 && lossesUsed === lossCap && lossesBF > lossCap) notes.push("Loss relief is capped at 75% of Taxable Income before losses.");
    return { regime: regime, adjusted: adjusted, entertainmentAddBack: ent, interestDisallowed: interestDisallowed,
             lossesUsed: lossesUsed, lossesCF: lossesCF, taxableIncome: Math.max(0, ti), zeroBand: zeroBand, at9: at9, tax: tax,
             effectiveRate: profit > 0 ? r2(tax / profit * 100) : 0, notes: notes };
  }

  /* ---------------- Dates ---------------- */
  function parseDate(s) { var p = String(s).split("-").map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); }
  function fmtDate(d) { return d.toISOString().slice(0, 10); }
  function addDays(d, n) { return new Date(d.getTime() + n * 86400000); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); }
  // Monthly penalty dates. rule "ct": a missing date falls on the last day of that month (CD 75/2023 Art. 3).
  // rule "vat": a missing date falls on the first day of the following month (CD 40/2017 as amended).
  function addMonthsRule(start, k, rule) {
    var y = start.getUTCFullYear(), m = start.getUTCMonth() + k, d = start.getUTCDate();
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    var dim = daysInMonth(y, m);
    if (d <= dim) return new Date(Date.UTC(y, m, d));
    return rule === "ct" ? new Date(Date.UTC(y, m, dim)) : new Date(Date.UTC(y, m + 1, 1));
  }
  // Number of monthly penalty dates from the day after `due` up to and including `end` ("each month or part thereof").
  function monthsOrPart(due, end, rule) {
    var start = addDays(due, 1), n = 0;
    if (end < start) return 0;
    while (addMonthsRule(start, n, rule) <= end && n < 1200) n++;
    return n;
  }
  /* UAE federal public holidays (Cabinet Resolution No. 27 of 2024), as observed by the federal government and private sector.
   * 2026: confirmed by FAHR / MOHRE announcements. 2027: expected dates; Islamic holidays move with the moon sighting.
   * Update this list when the Cabinet announces dates or transfers. Holidays on a Saturday or Sunday are listed for completeness. */
  var HOLIDAYS = {
    "2026-01-01": ["New Year's Day", "confirmed"],
    "2026-03-19": ["Eid Al Fitr (30 Ramadan)", "confirmed"], "2026-03-20": ["Eid Al Fitr", "confirmed"], "2026-03-21": ["Eid Al Fitr", "confirmed"], "2026-03-22": ["Eid Al Fitr", "confirmed"],
    "2026-05-26": ["Arafat Day", "confirmed"], "2026-05-27": ["Eid Al Adha", "confirmed"], "2026-05-28": ["Eid Al Adha", "confirmed"], "2026-05-29": ["Eid Al Adha", "confirmed"],
    "2026-06-15": ["Hijri New Year", "confirmed"], "2026-08-28": ["Prophet's Birthday (observed)", "confirmed"],
    "2026-12-02": ["Eid Al Etihad", "confirmed"], "2026-12-03": ["Eid Al Etihad", "confirmed"],
    "2027-01-01": ["New Year's Day", "confirmed"],
    "2027-03-09": ["Eid Al Fitr", "expected"], "2027-03-10": ["Eid Al Fitr", "expected"], "2027-03-11": ["Eid Al Fitr", "expected"],
    "2027-05-15": ["Arafat Day", "expected"], "2027-05-16": ["Eid Al Adha", "expected"], "2027-05-17": ["Eid Al Adha", "expected"], "2027-05-18": ["Eid Al Adha", "expected"],
    "2027-06-06": ["Hijri New Year", "expected"], "2027-08-14": ["Prophet's Birthday", "expected"],
    "2027-12-02": ["Eid Al Etihad", "confirmed"], "2027-12-03": ["Eid Al Etihad", "confirmed"]
  };
  var HOLIDAY_RANGE = ["2026-01-01", "2027-12-31"];
  function isBusinessDay(d) { var w = d.getUTCDay(); return w !== 0 && w !== 6 && !HOLIDAYS[fmtDate(d)]; }
  /* Add n business days. Day 1 is the first business day AFTER the trigger date (the trigger date itself is not counted).
   * Skips Saturdays, Sundays and the public holidays above. Returns the date plus the holidays it skipped. */
  function addBusinessDaysDetail(d, n) {
    var x = new Date(d.getTime()), skipped = [];
    while (n > 0) { x = addDays(x, 1); var k = fmtDate(x), w = x.getUTCDay();
      if (w === 0 || w === 6) continue;
      if (HOLIDAYS[k]) { skipped.push({ date: k, name: HOLIDAYS[k][0], status: HOLIDAYS[k][1] }); continue; }
      n--; }
    var out = fmtDate(x), inRange = fmtDate(d) >= HOLIDAY_RANGE[0] && out <= HOLIDAY_RANGE[1];
    return { date: x, skipped: skipped, holidaysCovered: inRange, usesExpected: skipped.some(function (h) { return h.status === "expected"; }) };
  }
  function addBusinessDays(d, n) { return addBusinessDaysDetail(d, n).date; }

  /* ---------------- Penalties ----------------
   * Each returns { total, lines: [{label, amount, basis}], notes: [] }.
   */
  var VAT_CUTOVER = parseDate("2026-04-14");

  function latePayment(tax, amount, dueDate, payDate) {
    var due = parseDate(dueDate), paid = parseDate(payDate), rule = tax === "ct" ? "ct" : "vat";
    var months = monthsOrPart(due, paid, rule), perMonth = r2(pos(amount) * 0.14 / 12), total = r2(pos(amount) * 0.14 * months / 12);
    var notes = [];
    if (tax === "vat" && due < VAT_CUTOVER) notes.push("The due date is before 14 April 2026. Until that date the old VAT rule applied (2% immediately, 4% monthly, up to 300%), so the penalty for the earlier months may differ. This uses the current rule throughout.");
    return { total: total, months: months, lines: [{ label: "Late payment: " + months + " month" + (months === 1 ? "" : "s") + " \u00d7 14% a year \u00f7 12 (AED " + perMonth.toLocaleString("en-AE", { minimumFractionDigits: 2 }) + " a month)", amount: total,
      basis: tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 8" : "Cabinet Decision No. 40 of 2017 as amended by CD 129 of 2025, Table 1 item 9" }], notes: notes };
  }

  function lateFiling(tax, dueDate, fileDate, repeat) {
    var due = parseDate(dueDate), filed = parseDate(fileDate);
    if (filed <= due) return { total: 0, months: 0, lines: [], notes: ["Filed on time: no late filing penalty."] };
    if (tax === "vat") {
      var amt = repeat ? 2000 : 1000;
      return { total: amt, lines: [{ label: "Late VAT return" + (repeat ? " (repeat within 24 months)" : " (first time)"), amount: amt, basis: "Cabinet Decision No. 40 of 2017 as amended by CD 129 of 2025, Table 1 item 8" }], notes: [] };
    }
    var m = monthsOrPart(due, filed, "ct"), first = Math.min(m, 12), later = Math.max(0, m - 12);
    var lines = [{ label: "Months 1 to 12: " + first + " \u00d7 AED 500", amount: first * 500, basis: "Cabinet Decision No. 75 of 2023, table item 7" }];
    if (later) lines.push({ label: "Month 13 onwards: " + later + " \u00d7 AED 1,000", amount: later * 1000, basis: "Cabinet Decision No. 75 of 2023, table item 7" });
    return { total: first * 500 + later * 1000, months: m, lines: lines, notes: [] };
  }

  // Voluntary disclosure before any audit notice: 1% a month of the Tax Difference, from the day after the original
  // return due date until the disclosure date. Plus the AED 500 incorrect-return penalty if the tax due changed.
  function voluntaryDisclosure(tax, diff, returnDue, vdDate) {
    var rule = tax === "ct" ? "ct" : "vat";
    var m = monthsOrPart(parseDate(returnDue), parseDate(vdDate), rule), pct = r2(pos(diff) * 0.01 * m);
    var lines = [{ label: "Voluntary disclosure: " + m + " month" + (m === 1 ? "" : "s") + " \u00d7 1% of the tax difference", amount: pct,
      basis: tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 10" : "Cabinet Decision No. 40 of 2017 as amended by CD 129 of 2025, Table 1 item 11" }];
    var total = pct;
    if (pos(diff) > 0) { lines.push({ label: "Incorrect tax return (fixed)", amount: 500, basis: tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 9" : "Cabinet Decision No. 40 of 2017 as amended, Table 1 item 10" }); total += 500; }
    var notes = ["Any additional tax is due 20 business days after the disclosure is submitted. After that, the 14% a year late payment penalty applies.", "If an error changes the tax due by more than AED 10,000, the voluntary disclosure must be made within 20 business days of becoming aware of it. Smaller errors can be corrected in the return for the period in which they were found."];
    if (tax === "vat" && parseDate(returnDue) < VAT_CUTOVER) notes.push("The return was due before 14 April 2026. Transitional treatment of older periods may differ; check with the FTA or an adviser.");
    return { total: r2(total), months: m, lines: lines, notes: notes };
  }

  // Error found by the FTA (no disclosure before the audit notice): 15% fixed + 1% a month until disclosure or assessment.
  function auditFinding(tax, diff, returnDue, endDate) {
    var rule = tax === "ct" ? "ct" : "vat";
    var m = monthsOrPart(parseDate(returnDue), parseDate(endDate), rule);
    var fixed = r2(pos(diff) * 0.15), monthly = r2(pos(diff) * 0.01 * m);
    var basis = tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 11" : "Cabinet Decision No. 40 of 2017 as amended by CD 129 of 2025, Table 1 item 12";
    var lines = [{ label: "Fixed: 15% of the tax difference", amount: fixed, basis: basis },
                 { label: "Monthly: " + m + " month" + (m === 1 ? "" : "s") + " \u00d7 1% of the tax difference", amount: monthly, basis: basis }];
    var total = fixed + monthly;
    if (pos(diff) > 0) { lines.push({ label: "Incorrect tax return (fixed)", amount: 500, basis: tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 9" : "Cabinet Decision No. 40 of 2017 as amended, Table 1 item 10" }); total += 500; }
    return { total: r2(total), months: m, lines: lines, notes: ["Compare this with a voluntary disclosure made before any audit notice: no 15% fixed penalty. Disclosing early is almost always cheaper."] };
  }

  function fixedPenalty(kind, tax, repeat) {
    var T = {
      lateRegistration: [10000, 10000, "Late registration", tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 14" : "Cabinet Decision No. 40 of 2017 as amended, Table 1 item 3"],
      records: [10000, 20000, "Failure to keep required records", tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 1" : "Cabinet Decision No. 40 of 2017 as amended, Table 1 item 1"],
      changes: [1000, 5000, "Failure to notify changes to tax record details", tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 4" : "Cabinet Decision No. 40 of 2017 as amended, Table 1 item 5"],
      auditObstruction: [20000, 20000, "Failure to facilitate a tax audit", tax === "ct" ? "Cabinet Decision No. 75 of 2023, table item 12" : "Cabinet Decision No. 40 of 2017 as amended, Table 1 item 13"],
      taxInvoice: [2500, 2500, "Tax invoice not issued on time (per case)", "Cabinet Decision No. 40 of 2017 as amended, Table 3 item 4"],
      pricesInclusive: [5000, 5000, "Prices not shown inclusive of VAT", "Cabinet Decision No. 40 of 2017 as amended, Table 3 item 1"]
    }[kind];
    var amt = repeat ? T[1] : T[0];
    var notes = [];
    if (kind === "lateRegistration" && tax === "ct") notes.push("The FTA has a waiver for the Corporate Tax late registration penalty if the first return (or declaration) is filed within 7 months of the end of the first Tax Period. Check whether it applies.");
    return { total: amt, lines: [{ label: T[2] + (repeat && T[0] !== T[1] ? " (repeat within 24 months)" : ""), amount: amt, basis: T[3] }], notes: notes };
  }

  function lateDeregistration(dueDate, appDate) {
    var m = monthsOrPart(parseDate(dueDate), parseDate(appDate), "vat");
    var total = Math.min(m * 1000, 10000);
    return { total: total, months: m, lines: [{ label: "Late deregistration: AED 1,000 then AED 1,000 a month (" + m + " month" + (m === 1 ? "" : "s") + "), capped at AED 10,000", amount: total, basis: "CD 40 of 2017 as amended, Table 1 item 4 / CD 75 of 2023, item 3" }], notes: [] };
  }


  /* ---------------- Deadlines ----------------
   * Tax Procedures Law Art. 49(2): a deadline falling on a non-business day moves to the next business day.
   * Public holidays are built in for 2026-2027; outside that range only weekends are skipped. */
  function rollForward(d) {
    var x = new Date(d.getTime()), moved = false, why = [];
    while (!isBusinessDay(x)) { var h = HOLIDAYS[fmtDate(x)]; why.push(h ? h[0] : (x.getUTCDay() === 6 ? "Saturday" : "Sunday")); x = addDays(x, 1); moved = true; }
    return { date: x, original: d, moved: moved, why: why, holidaysKnown: fmtDate(d) <= HOLIDAY_RANGE[1] };
  }
  function addMonthsEnd(d, k) { // keeps month-end alignment: 30 Jun + 9 months = 31 Mar
    var y = d.getUTCFullYear(), m = d.getUTCMonth(), day = d.getUTCDate(), isEnd = day === daysInMonth(y, m);
    var t = new Date(Date.UTC(y, m + k, 1)), ty = t.getUTCFullYear(), tm = t.getUTCMonth(), last = daysInMonth(ty, tm);
    return new Date(Date.UTC(ty, tm, isEnd ? last : Math.min(day, last)));
  }
  function ctReturnDue(periodEnd) { return addMonthsEnd(periodEnd, 9); }
  function vatDue(periodEnd) { return new Date(Date.UTC(periodEnd.getUTCFullYear(), periodEnd.getUTCMonth() + 1, 28)); }
  /* opts: { today:"YYYY-MM-DD", fyMonth:1-12, fyDay:1-31 or 0 (=last day), vat:"none"|"monthly"|"q1"|"q2"|"q3", einv:"none"|"large"|"small"|"gov", ctCount, vatCount } */
  function deadlines(o) {
    var today = parseDate(o.today), out = [];
    function push(kind, title, due, detail) { var r = rollForward(due); if (fmtDate(r.date) >= o.today) out.push({ kind: kind, title: title, due: fmtDate(r.date), original: fmtDate(due), moved: r.moved, why: r.why, holidaysKnown: r.holidaysKnown, detail: detail }); }
    if (o.fyMonth) {
      var n = 0, y0 = today.getUTCFullYear() - 2;
      for (var y = y0; y <= y0 + 4 && n < (o.ctCount || 2); y++) {
        var m = o.fyMonth - 1, dd = o.fyDay ? Math.min(o.fyDay, daysInMonth(y, m)) : daysInMonth(y, m), end = new Date(Date.UTC(y, m, dd)), due = ctReturnDue(end);
        if (fmtDate(rollForward(due).date) < o.today) continue;
        push("ct", "Corporate Tax return and payment", due, "Tax period ending " + fmtDate(end) + ". File the return and pay within 9 months of the period end."); n++;
      }
    }
    if (o.vat && o.vat !== "none") {
      var ends = [], step = o.vat === "monthly" ? 1 : 3, first = { monthly: 0, q1: 0, q2: 1, q3: 2 }[o.vat]; // q1: Jan/Apr/Jul/Oct, q2: Feb/May/Aug/Nov, q3: Mar/Jun/Sep/Dec
      for (var k = -14; k < 30; k++) { var mm = today.getUTCMonth() + k; if (((mm % step) + step) % step !== first % step) continue;
        var e = new Date(Date.UTC(today.getUTCFullYear(), mm + 1, 0)); ends.push(e); }
      var c = 0;
      ends.forEach(function (e) { if (c >= (o.vatCount || 4)) return; var due = vatDue(e); if (fmtDate(rollForward(due).date) < o.today) return;
        var st = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() - step + 1, 1));
        push("vat", "VAT return and payment", due, (step === 1 ? "Month" : "Quarter") + " " + fmtDate(st) + " to " + fmtDate(e) + ". File and pay by the 28th day after the period ends."); c++; });
    }
    var EI = { large: [["2026-10-30", "Appoint an e-invoicing ASP"], ["2027-01-01", "E-invoicing go-live"]],
               small: [["2027-03-31", "Appoint an e-invoicing ASP"], ["2027-07-01", "E-invoicing go-live"]],
               gov: [["2027-03-31", "Appoint an e-invoicing ASP"], ["2027-10-01", "E-invoicing go-live"]] }[o.einv];
    if (EI) EI.forEach(function (x) { var d = parseDate(x[0]);
      if (x[0] < o.today) out.push({ kind: "einv", title: x[1], due: x[0], original: x[0], moved: false, why: [], holidaysKnown: true, passed: true, detail: "This deadline has passed. If it isn't done, act now: it falls within the AED 5,000 implementation penalty." });
      else out.push({ kind: "einv", title: x[1], due: x[0], original: x[0], moved: false, why: [], holidaysKnown: true, detail: "Set by Ministerial Decision No. 244 of 2025, as amended." }); });
    out.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    out.forEach(function (x) { x.daysLeft = Math.round((parseDate(x.due) - today) / 86400000); });
    return out;
  }

  /* ---------------- Event-based deadlines ----------------
   * Each event: unit "bd" (business days, day 1 = first business day after the trigger), "days" (calendar days)
   * or "months" (calendar months). Calendar results that land on a non-business day move to the next business day
   * (Tax Procedures Law Art. 49(2)). Sources are shown to the user with each result. */
  var EVENTS = {
    "vat-reg": { pen: "reg", tax: "vat", group: "Registration", label: "VAT registration (mandatory)", trigger: "Date you became required to register", n: 30, unit: "days",
      rule: "Apply within 30 days of becoming required to register.", src: "FTA: VAT Registration", url: "https://www.tax.gov.ae/en/services/vat.registration.aspx",
      penalty: "Late registration: AED 10,000 (Cabinet Decision No. 40 of 2017, as amended)." },
    "ct-reg-new": { pen: "reg", tax: "ct", group: "Registration", label: "Corporate Tax registration: UAE company set up on or after 1 March 2024", trigger: "Date of incorporation or establishment", n: 3, unit: "months",
      rule: "Apply within three months from the date of incorporation, establishment or recognition (FTA Decision No. 3 of 2024).", src: "FTA: Corporate Tax registration timelines", url: "https://tax.gov.ae/en/media.centre/news/federal.tax.authority.issues.public.clarification.on.registration.timelines.for.taxable.persons.for.corporate.tax.aspx",
      penalty: "Late registration attracts an administrative penalty." },
    "ct-reg-nexus": { pen: "reg", tax: "ct", group: "Registration", label: "Corporate Tax registration: non-resident company with a UAE nexus", trigger: "Date the UAE nexus was established", n: 3, unit: "months",
      rule: "Apply within three months from the date of establishing a nexus in the UAE (FTA Decision No. 3 of 2024).", src: "FTA: Corporate Tax registration timelines", url: "https://tax.gov.ae/en/media.centre/news/federal.tax.authority.issues.public.clarification.on.registration.timelines.for.taxable.persons.for.corporate.tax.aspx",
      penalty: "Late registration attracts an administrative penalty." },
    "vat-dereg": { pen: "dereg", tax: "vat", group: "Deregistration", label: "VAT deregistration (mandatory)", trigger: "Date the obligation to deregister started", n: 20, unit: "bd",
      rule: "Where deregistration is mandatory, apply within 20 business days from the date the obligation started.", src: "FTA: VAT Deregistration", url: "https://www.tax.gov.ae/en/services/vat.deregistration.aspx",
      penalty: "Late application: AED 1,000, then AED 1,000 on the same date each month, up to AED 10,000 (Cabinet Decision No. 40 of 2017, as amended by Cabinet Decision No. 129 of 2025)." },
    "ct-dereg": { pen: "dereg", tax: "ct", group: "Deregistration", label: "Corporate Tax deregistration", trigger: "Date of cessation, dissolution or liquidation", n: 3, unit: "months",
      rule: "Apply within three months of the date business ceases, or the entity is dissolved or liquidated (FTA Decision No. 6 of 2023).", src: "Corporate Tax Law, Article 52; FTA Decision No. 6 of 2023", url: "https://tax.gov.ae/en/taxes/corporate.tax/corporate.tax.guides.references.aspx",
      penalty: "Late application attracts an administrative penalty." },
    "record": { pen: "changes", tax: "vat", group: "Changes and corrections", label: "Update your tax record after a change", trigger: "Date of the change (name, address, activity, licence, legal form…)", n: 20, unit: "bd",
      rule: "Submit a Tax Records Amendment within 20 business days of any change in the information registered with the FTA.", src: "FTA: Tax Records Amendment", url: "https://www.tax.gov.ae/en/services/tax.records.amendment.2023.aspx",
      penalty: "Late notification attracts an administrative penalty." },
    "vd": { pen: "vd", group: "Changes and corrections", label: "Voluntary disclosure of an error (where one is required)", trigger: "Date you became aware of the error", n: 20, unit: "bd",
      rule: "Where a voluntary disclosure is required, submit it within 20 business days of becoming aware of the error (Executive Regulation of the Tax Procedures Law, as amended).", src: "Cabinet Decision No. 74 of 2023, as amended by Cabinet Decision No. 17 of 2026", url: "https://tax.gov.ae/Datafolder/Files/Pdf/2026/legislation/Cabinet-Decision-No-74-of-2023-on-Executive-Regulation-of-Tax-Procedures-and-is-amendments-Publishing-01-04-2026.pdf",
      penalty: "Whether a disclosure is required depends on the error and the amount. Late or missing disclosures attract penalties." },
    "recon": { pen: "none", group: "Disputes", label: "Reconsideration request to the FTA", trigger: "Date you were notified of the FTA decision", n: 40, unit: "bd",
      rule: "Submit the reconsideration request within 40 business days of the FTA decision.", src: "FTA: Reconsideration Request", url: "https://tax.gov.ae/en/services/reconsideration.request.aspx",
      penalty: "After the deadline, the decision can no longer be challenged by reconsideration." },
    "tdrc": { pen: "none", group: "Disputes", label: "Objection to the Tax Disputes Resolution Committee", trigger: "Date you were notified of the FTA's reconsideration decision", n: 40, unit: "bd",
      rule: "Object to the Tax Disputes Resolution Committee within 40 business days of being notified of the FTA's decision on your reconsideration request.", src: "FTA: new reconsideration and objection procedures", url: "https://tax.gov.ae/en/media.centre/events/fta.begins.implementing.new.procedures.for.applications.requesting.reconsideration.and.objections.of.decisions.aspx",
      penalty: "A reconsideration request must have been made first." }
  };
  function eventDeadline(key, triggerISO, todayISO) {
    var e = EVENTS[key]; if (!e) return null;
    var t = parseDate(triggerISO), due, how, skipped = [], covered = true, expected = false, moved = false, why = [], original;
    if (e.unit === "bd") {
      var r = addBusinessDaysDetail(t, e.n); due = r.date; skipped = r.skipped; covered = r.holidaysCovered; expected = r.usesExpected;
      how = e.n + " business days after the trigger date, not counting the trigger date, Saturdays, Sundays or UAE public holidays";
    } else {
      original = e.unit === "days" ? addDays(t, e.n) : addMonthsEnd(t, e.n);
      var rf = rollForward(original); due = rf.date; moved = rf.moved; why = rf.why; covered = rf.holidaysKnown && fmtDate(original) >= HOLIDAY_RANGE[0];
      how = e.n + " " + (e.unit === "days" ? "calendar days" : "calendar months") + " after the trigger date";
    }
    var today = parseDate(todayISO), left = Math.round((due - today) / 86400000);
    return { key: key, event: e, trigger: triggerISO, due: fmtDate(due), daysLeft: left, passed: left < 0, how: how, skipped: skipped,
             holidaysCovered: covered, usesExpected: expected, moved: moved, why: why, original: original ? fmtDate(original) : null };
  }

  /* Estimated penalty if the application is made on submitISO. Uses the penalty functions above. */
  function eventPenalty(key, dueISO, submitISO) {
    var e = EVENTS[key]; if (!e) return null;
    if (submitISO <= dueISO) return { late: false, total: 0, lines: [], notes: ["On time: no late-application penalty."] };
    var r;
    if (e.pen === "reg") r = fixedPenalty("lateRegistration", e.tax, false);
    else if (e.pen === "dereg") r = lateDeregistration(dueISO, submitISO);
    else if (e.pen === "changes") { r = fixedPenalty("changes", e.tax, false); r.notes = ["AED 5,000 if it is a repeat within 24 months. The same amounts apply to Corporate Tax records."]; }
    else if (e.pen === "vd") return { late: true, total: null, lines: [], notes: ["The penalty depends on the tax difference and how many months have passed, so it can't be shown from dates alone. Use the Penalty Estimator."] };
    else return { late: true, total: null, lines: [], notes: ["There is no money penalty, but once this deadline passes you generally lose the right to file, and the decision stands."] };
    r.late = true; return r;
  }
  function ics(items, calName) {
    function d8(s) { return s.replace(/-/g, ""); }
    function esc(t) { return String(t).replace(/\\/g, "\\\\").replace(/[,;]/g, function (m) { return "\\" + m; }).replace(/\n/g, "\\n"); }
    var now = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The UAE Ledger//Tax deadlines//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:" + esc(calName || "UAE tax deadlines")];
    items.forEach(function (x, i) { var nx = fmtDate(addDays(parseDate(x.due), 1));
      L.push("BEGIN:VEVENT", "UID:" + d8(x.due) + "-" + x.kind + "-" + i + "@theuaeledger.com", "DTSTAMP:" + now, "DTSTART;VALUE=DATE:" + d8(x.due), "DTEND;VALUE=DATE:" + d8(nx),
        "SUMMARY:" + esc("Deadline: " + x.title), "DESCRIPTION:" + esc(x.detail + "\nFrom theuaeledger.com/tax-deadlines/"),
        "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:" + esc(x.title + " due in 7 days"), "END:VALARM", "END:VEVENT"); });
    L.push("END:VCALENDAR"); return L.join("\r\n");
  }
  return { VAT_RATE: VAT_RATE, vatAdd: vatAdd, vatExtract: vatExtract, vatInvoice: vatInvoice, vatReturn: vatReturn,
           corporateTax: corporateTax, monthsOrPart: monthsOrPart, parseDate: parseDate, fmtDate: fmtDate,
           addBusinessDays: addBusinessDays, addBusinessDaysDetail: addBusinessDaysDetail, isBusinessDay: isBusinessDay, HOLIDAYS: HOLIDAYS, latePayment: latePayment, lateFiling: lateFiling,
           voluntaryDisclosure: voluntaryDisclosure, auditFinding: auditFinding, fixedPenalty: fixedPenalty,
           lateDeregistration: lateDeregistration, rollForward: rollForward, ctReturnDue: ctReturnDue, vatDue: vatDue, deadlines: deadlines, ics: ics, EVENTS: EVENTS, eventDeadline: eventDeadline, eventPenalty: eventPenalty };
});
