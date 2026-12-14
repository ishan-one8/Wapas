// Draws the README art from the rule engine itself.
//   node docs/readme/make_art.mjs        (run inside wapas/, after npm run build:engine)
// Every date, amount and paragraph on slip.svg and clock.svg is engine output for one
// sample case. If the engine changes its answer, the art changes with it, and if a value
// the art depends on disappears, this script stops instead of drawing a stale picture.
import { writeFileSync } from "node:fs";
import * as E from "../../web/engine/index.js";
import * as W from "../../web/engine/workspace.js";

const OUT = new URL("./", import.meta.url);
const INK = "#14251f", GREEN = "#174b3a", LIME = "#d1f65c", STOCK = "#f5f4ec", RULE = "#b8c1ad";
const PAPER = "#fffdf6", RED = "#8f2d1f", AMBER = "#f3e3b3", AMBER_INK = "#5c3f05";
const SANS = "'Helvetica Neue', Helvetica, Arial, 'Kohinoor Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

const need = (v, what) => { if (v === undefined || v === null || v === false) throw new Error(`engine no longer gives: ${what}`); return v; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rupees = (p) => `₹${(p / 100).toLocaleString("en-IN")}`;
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dow = (d) => new Date(`${d}T00:00:00Z`).getUTCDay();
const day = (d, year = false) => `${Number(d.slice(8, 10))} ${MON[Number(d.slice(5, 7)) - 1]}${year ? ` ${d.slice(0, 4)}` : ""}`;
const para = (cite) => need((cite.match(/para [0-9A-Z]+(\([a-z]+\))?/i) ?? [])[0], `a paragraph in "${cite}"`);
const addDays = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/* ── The sample case: ₹25,000 UPI debit, someone else's doing, savings account ── */
const AT = "2026-12-09T10:00:00+05:30";
const AMOUNT = 2500000;
const base = {
  transactions: [{ id: "S", occurredAt: AT, amountPaise: AMOUNT, bankAlertAt: AT }],
  bankCategory: "commercial", accountType: "savings", holderType: "individual", fault: "third_party",
  compensationUsedBefore: false, reportedToBankAt: null, reportedToNcrpAt: null,
};

/* ── slip.svg: the case on 10 Dec, after a 1930 call and a bank complaint ── */
const CALLED = "2026-12-09T10:20:00+05:30", TOLD = "2026-12-10T11:00:00+05:30", AS_OF = "2026-12-10T12:00:00+05:30";
const slipCase = { ...base, reportedToNcrpAt: CALLED, reportedToBankAt: TOLD };
const a = E.assess(slipCase, AS_OF);
const zero = need(a.pathways.find((p) => p.kind === "zero_liability" && p.status === "likely"), "a likely zero-liability route");
const dl = (id) => need(a.deadlines.find((d) => d.id === id), `deadline ${id}`);
const reportBy = dl("R2017.report_bank"), reversal = dl("R2017.shadow_reversal"), resolution = dl("R2017.resolution");
need(reportBy.state === "met", "report-by deadline met");
need(a.gaps.some((g) => g.id === "missing.ncrpAckNumber"), "the missing 1930 acknowledgement gap");
need(E.regimeFor(slipCase.transactions[0]) === "R2017", "2017 rules for a Dec 2026 debit");

function slip() {
  const W0 = 1200, H = 660, PX = 742, PW = 356, L = PX + 26, R = PX + PW - 26;
  const rows = [];
  let y = 128;
  const line = (left, right, o = {}) => {
    rows.push(`<text x="${L}" y="${y}" class="m">${esc(left)}</text><text x="${R}" y="${y}" class="m${o.b ? " b" : ""}${o.red ? " red" : ""}" text-anchor="end">${esc(right)}</text>`);
    y += o.gap ?? 23;
  };
  const rule = () => { rows.push(`<line x1="${L}" x2="${R}" y1="${y - 8}" y2="${y - 8}" class="dash"/>`); y += 14; };
  rows.push(`<text x="${L}" y="${y}" class="m b" font-size="16">WAPAS · वापस</text><text x="${R}" y="${y}" class="m" text-anchor="end" opacity=".6">CASE SLIP</text>`);
  y += 20;
  rows.push(`<text x="${L}" y="${y}" class="m" font-size="11.5" opacity=".55">sample case · as of ${day(AS_OF.slice(0, 10), true)}, 12:00</text>`);
  y += 26; rule();
  rows.push(`<text x="${L}" y="${y + 6}" class="m">UPI debit</text><text x="${R}" y="${y + 10}" text-anchor="end" font-family="${SANS}" font-weight="800" font-size="34" letter-spacing="-1" fill="${INK}">${rupees(AMOUNT)}</text>`);
  y += 40;
  line("Debited", `${DOW[dow(AT.slice(0, 10))]} ${day(AT.slice(0, 10))} · 10:00`);
  line("Bank alert", "10:00", { gap: 26 }); rule();
  line("Called 1930", `${day(CALLED.slice(0, 10))} · 10:20  ✓`);
  line("Told the bank", `${day(TOLD.slice(0, 10))} · 11:00  ✓`);
  line("1930 ack. number", "missing", { red: true, gap: 26 }); rule();
  line("Rules", "RBI circular, 2017");
  line("Your share", `₹0 · ${para(zero.cite)}`, { b: true });
  line("Report by", `${day(reportBy.dueDate)}  ✓ met`);
  line("Bank reverses by", day(reversal.dueDate));
  line("Bank resolves by", day(resolution.dueDate, true), { gap: 26 }); rule();
  rows.push(`<text x="${(L + R) / 2}" y="${y}" class="m" font-size="11.5" text-anchor="middle" opacity=".6">The bank decides. Wapas shows the rule.</text>`);
  y += 22;
  // A barcode made from the engine version string, so it is at least honest noise.
  // The stamp lands on it, never on a value.
  const seed = [...String(a.engineVersion ?? "wapas")].map((c) => c.charCodeAt(0));
  let bx = L, bars = "";
  for (let i = 0; bx < R - 4; i++) { const w = 1 + ((seed[i % seed.length] + i * 7) % 3); if (i % 2 === 0) bars += `<rect x="${bx}" y="${y - 6}" width="${w}" height="34"/>`; bx += w + 1; }
  rows.push(`<g fill="${INK}">${bars}</g>`);
  const barcodeY = y;
  y += 32;
  const paperBottom = y + 6;
  // Paper with a torn, zig-zag bottom edge.
  let zig = `M${PX} 96 H${PX + PW} V${paperBottom}`;
  for (let x = PX + PW; x > PX; x -= 12) zig += ` L${x - 6} ${paperBottom + 7} L${Math.max(x - 12, PX)} ${paperBottom}`;
  zig += " Z";
  const feed = paperBottom - 96 + 10;

  const grid = [];
  for (let x = 640; x <= W0; x += 28) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`);
  for (let gy = 0; gy <= H; gy += 28) grid.push(`<line x1="620" y1="${gy}" x2="${W0}" y2="${gy}"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W0} ${H}" width="${W0}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Wapas: your money has a deadline</title>
<desc id="d">A case slip prints from a slot. A ₹25,000 UPI debit at 10:00 on 9 Dec 2026, reported to 1930 and the bank in time. Under the RBI 2017 circular, para 6(b), the customer's share is ₹0; the bank must reverse by ${day(reversal.dueDate)} and resolve by ${day(resolution.dueDate, true)}. The 1930 acknowledgement number is still missing.</desc>
<style>
  .m { font-family: ${MONO}; font-size: 13.5px; fill: ${INK}; }
  .b { font-weight: 700; } .red { fill: ${RED}; font-weight: 700; }
  .dash { stroke: ${INK}; stroke-opacity: .35; stroke-dasharray: 3 4; }
  .feed { animation: feed 2.4s steps(22, end) .5s both; }
  .stamp { transform-box: fill-box; transform-origin: 50% 50%; animation: stamp .5s cubic-bezier(.2,.9,.3,1.3) 3.05s both; }
  .rise { animation: rise .8s cubic-bezier(.2,.8,.2,1) both; }
  .rise2 { animation: rise .8s cubic-bezier(.2,.8,.2,1) .15s both; }
  .rise3 { animation: rise .8s cubic-bezier(.2,.8,.2,1) .3s both; }
  @keyframes feed { from { transform: translateY(-${feed}px); } to { transform: none; } }
  @keyframes stamp { from { opacity: 0; transform: scale(1.9); } to { opacity: 1; transform: none; } }
  @keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .feed, .stamp, .rise, .rise2, .rise3 { animation: none; } }
</style>
<defs>
  <clipPath id="card"><rect width="${W0}" height="${H}" rx="28"/></clipPath>
  <clipPath id="below"><rect x="${PX - 30}" y="92" width="${PW + 60}" height="${H}"/></clipPath>
  <linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#215f45"/><stop offset="1" stop-color="#0e281e"/></linearGradient>
  <filter id="lift" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="${INK}" flood-opacity=".22"/></filter>
</defs>
<g clip-path="url(#card)">
  <rect width="${W0}" height="${H}" fill="${STOCK}"/>
  <rect x="620" width="${W0 - 620}" height="${H}" fill="#e2ebc7"/>
  <g stroke="${GREEN}" stroke-opacity=".07">${grid.join("")}</g>
  <circle cx="920" cy="330" r="250" fill="none" stroke="${GREEN}" stroke-opacity=".16" stroke-dasharray="2 6"/>
  <circle cx="920" cy="330" r="330" fill="none" stroke="${GREEN}" stroke-opacity=".1"/>
</g>
<rect x=".5" y=".5" width="${W0 - 1}" height="${H - 1}" rx="27.5" fill="none" stroke="${INK}" stroke-opacity=".1"/>

<g class="rise">
  <svg x="64" y="58" width="52" height="52" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="17" fill="url(#wg)"/>
    <g transform="translate(4 2.5)">
      <path d="M39.4 34C44.5 16 37 9.5 28 10.5 23.5 11 20.5 13 18.6 16" fill="none" stroke="#f4f6e3" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M12.6 20.6 15.2 11.4 23.4 16.4Z" fill="#f4f6e3" stroke="#f4f6e3" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M13 31 19.5 49 26.5 36 33.5 49 40 31" fill="none" stroke="${LIME}" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </svg>
  <text x="130" y="84" font-family="${SANS}" font-weight="800" font-size="28" letter-spacing="-.8" fill="${INK}">Wapas</text>
  <text x="130" y="106" font-family="${SANS}" font-size="14.5" fill="${INK}" fill-opacity=".62">वापस · Hindi for “back”</text>
</g>
<g class="rise2" font-family="${SANS}" font-weight="800" fill="${INK}" letter-spacing="-2.6">
  <text x="60" y="246" font-size="72">Your money</text>
  <text x="60" y="322" font-size="72">has a deadline.</text>
</g>
<g class="rise3" font-family="${SANS}" font-size="19" fill="${INK}" fill-opacity=".8">
  <text x="64" y="384">After UPI or card fraud, RBI rules give you a</text>
  <text x="64" y="412">few days to report it. Wapas counts those days,</text>
  <text x="64" y="440">names the paragraph and drafts what you send,</text>
  <text x="64" y="468">in English and हिन्दी.</text>
  <rect x="64" y="510" width="232" height="50" rx="25" fill="${RED}"/>
  <text x="180" y="541" text-anchor="middle" font-weight="700" font-size="17" fill="#fff" fill-opacity="1">Money just left? Call 1930</text>
  <text x="314" y="541" font-size="16" fill-opacity=".7">or cybercrime.gov.in</text>
</g>

<rect x="${PX - 44}" y="62" width="${PW + 88}" height="44" rx="16" fill="${GREEN}"/>
<rect x="${PX - 44}" y="62" width="${PW + 88}" height="10" rx="5" fill="#ffffff" fill-opacity=".12"/>
<rect x="${PX - 20}" y="86" width="${PW + 40}" height="9" rx="4.5" fill="#0b1a14"/>
<g clip-path="url(#below)">
  <g class="feed">
    <path d="${zig}" fill="${PAPER}" filter="url(#lift)"/>
    ${rows.join("\n    ")}
  </g>
</g>
<g transform="translate(${PX + PW - 168} ${barcodeY - 2}) rotate(5)">
  <g class="stamp">
    <rect width="200" height="70" rx="12" fill="${LIME}" stroke="${GREEN}" stroke-width="3"/>
    <rect x="6" y="6" width="188" height="58" rx="8" fill="none" stroke="${GREEN}" stroke-width="1.2" stroke-dasharray="4 3"/>
    <text x="100" y="35" text-anchor="middle" font-family="${SANS}" font-weight="800" font-size="24" letter-spacing="1" fill="${GREEN}">ON TIME</text>
    <text x="100" y="54" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${GREEN}">your share ₹0 · ${para(zero.cite)}</text>
  </g>
</g>
<text x="648" y="${H - 24}" font-family="${MONO}" font-size="11.5" fill="${GREEN}" fill-opacity=".7">printed by the rule engine · sample case</text>
</svg>
`;
}

/* ── clock.svg: the same debit, not reported yet. What each day of waiting changes. ── */
const DAYS = 15;
const first = AT.slice(0, 10);
const wait = need(W.waitingCost(base, "2026-12-09T10:30:00+05:30", DAYS - 1), "a waiting-cost ladder");
const [full, capped, policy] = wait.steps;
need(full?.basis === "zero_liability" && capped?.basis === "limited_liability" && policy?.basis === "bank_policy" && wait.steps.length === 3, "full → capped → bank policy");
const cappedCase = { ...base, reportedToBankAt: `${capped.fromDate}T11:00:00+05:30`, reportedToNcrpAt: `${capped.fromDate}T11:00:00+05:30` };
const limited = need(E.assess(cappedCase, `${capped.fromDate}T12:00:00+05:30`).pathways.find((p) => p.kind === "limited_liability"), "a limited-liability route");
const cap = need(limited.liabilityCapPaise, "the Table 1 cap");

function clock() {
  const W0 = 1200, H = 336, X0 = 40, COL = (W0 - 2 * X0) / DAYS;
  const days = Array.from({ length: DAYS }, (_, i) => addDays(first, i));
  const colOf = (d) => days.indexOf(d);
  const cols = [];
  let wd = 0;
  days.forEach((d, i) => {
    const x = X0 + i * COL, off = !E.isWorkingDay(d), w = dow(d);
    if (i > 0 && !off) wd++;
    const nth = Math.floor((Number(d.slice(8, 10)) - 1) / 7) + 1;
    const note = w === 0 ? "Sunday" : w === 6 ? `${nth}${["", "st", "nd", "rd", "th"][Math.min(nth, 4)]} Sat` : "";
    cols.push(`<g>
      ${off ? `<rect x="${x + 3}" y="70" width="${COL - 6}" height="202" rx="10" fill="url(#hatch)"/>` : ""}
      <text x="${x + COL / 2}" y="96" text-anchor="middle" class="s" font-size="13" fill-opacity=".6">${DOW[w]}</text>
      <text x="${x + COL / 2}" y="128" text-anchor="middle" class="s" font-size="28" font-weight="800" letter-spacing="-1" fill-opacity="${off ? ".4" : "1"}">${Number(d.slice(8, 10))}</text>
      ${i === 0
        ? `<circle cx="${x + COL / 2}" cy="152" r="5" fill="${RED}"/><text x="${x + COL / 2}" y="176" text-anchor="middle" class="m" font-size="11" fill="${RED}">10:00</text>`
        : off
          ? `<text x="${x + COL / 2}" y="156" text-anchor="middle" class="m" font-size="11" fill-opacity=".7">${note}</text><text x="${x + COL / 2}" y="172" text-anchor="middle" class="m" font-size="11" fill-opacity=".7">not counted</text>`
          : `<rect x="${x + COL / 2 - 15}" y="141" width="30" height="21" rx="10.5" fill="none" stroke="${INK}" stroke-opacity=".35"/><text x="${x + COL / 2}" y="156" text-anchor="middle" class="m" font-size="12">${wd}</text>${note ? `<text x="${x + COL / 2}" y="176" text-anchor="middle" class="m" font-size="11" fill-opacity=".7">${note}</text>` : ""}`}
    </g>`);
  });
  const band = (from, to, cls, fill, stroke, title, sub, ink, delay) => {
    const i0 = colOf(from), i1 = to ? colOf(to) : DAYS - 1;
    const x = X0 + i0 * COL + 3, w = (i1 - i0 + 1) * COL - 6;
    return `<g class="band" style="animation-delay:${delay}s">
      <rect x="${x}" y="196" width="${w}" height="66" rx="14" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="1.5" stroke-dasharray="5 4"` : ""}/>
      <text x="${x + 16}" y="225" class="s" font-size="18" font-weight="800" letter-spacing="-.3" fill="${ink}">${esc(title)}</text>
      <text x="${x + 16}" y="248" class="m" font-size="12" fill="${ink}" fill-opacity=".8">${esc(sub)}</text>
    </g>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W0} ${H}" width="${W0}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">What waiting costs, day by day</title>
<desc id="d">A ₹25,000 UPI debit at 10:00 on Wed 9 Dec 2026, savings account, third-party breach. Report by ${day(full.toDate)} and your share is ₹0 (${para(full.cite)}). From ${day(capped.fromDate)} to ${day(capped.toDate)} your share is capped at ${rupees(cap)} (${para(capped.cite)}). From ${day(policy.fromDate)} the bank's own policy decides (${para(policy.cite)}). Sundays and the second Saturday are not counted as working days; the third Saturday is.</desc>
<style>
  .s { font-family: ${SANS}; fill: ${INK}; }
  .m { font-family: ${MONO}; fill: ${INK}; }
  .band { transform-box: fill-box; transform-origin: 0 50%; animation: grow .7s cubic-bezier(.2,.8,.2,1) both; }
  @keyframes grow { from { opacity: 0; transform: scaleX(.2); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .band { animation: none; } }
</style>
<defs>
  <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="8" height="8" fill="${INK}" fill-opacity=".035"/><line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-opacity=".12" stroke-width="2"/>
  </pattern>
</defs>
<rect x=".5" y=".5" width="${W0 - 1}" height="${H - 1}" rx="24" fill="${STOCK}" stroke="${INK}" stroke-opacity=".1"/>
<text x="${X0 + 4}" y="44" class="m" font-size="13" fill-opacity=".75">${rupees(AMOUNT)} UPI debit · savings account · someone else's doing · not reported yet</text>
<text x="${W0 - X0 - 4}" y="44" text-anchor="end" class="m" font-size="13" fill="${GREEN}">numbered = working days RBI counts</text>
${cols.join("\n")}
${band(full.fromDate, full.toDate, "a", LIME, null, "Your share ₹0", `report by ${day(full.toDate)} · ${para(full.cite)}`, GREEN, 0.3)}
${band(capped.fromDate, capped.toDate, "b", AMBER, null, `Share up to ${rupees(cap)}`, `${day(capped.fromDate)}–${day(capped.toDate)} · ${para(capped.cite)}${/Table 1/.test(capped.cite) ? ", Table 1" : ""}`, AMBER_INK, 0.75)}
${band(policy.fromDate, null, "c", "#ffffff", INK, "Bank's policy decides", `from ${day(policy.fromDate)} · ${para(policy.cite)}`, INK, 1.2)}
<text x="${X0 + 4}" y="${H - 24}" class="m" font-size="11.5" fill-opacity=".6">drawn by isWorkingDay() and waitingCost() in wapas/engine · bank holidays are flagged as uncertain, not guessed</text>
</svg>
`;
}

writeFileSync(new URL("slip.svg", OUT), slip());
writeFileSync(new URL("clock.svg", OUT), clock());
console.log(`slip.svg: share ₹0 (${para(zero.cite)}), report by ${reportBy.dueDate}, reversal ${reversal.dueDate}, resolution ${resolution.dueDate}`);
console.log(`clock.svg: ₹0 until ${full.toDate}; share capped at ${rupees(cap)} ${capped.fromDate}–${capped.toDate}; bank policy from ${policy.fromDate}`);
