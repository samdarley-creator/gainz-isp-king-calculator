import { computeAll, formulaLines, formulaSummary, sumTotals } from "../src/calc";
import { DEFAULTS } from "../src/data";
import { parseNum } from "../src/format";

const model = {
  days: parseNum(DEFAULTS.days, 22),
  spd: parseNum(DEFAULTS.spd, 3),
  flatIr: parseNum(DEFAULTS.flatIr, 52) / 100,
  lead: parseNum(DEFAULTS.lead, 4.5) / 100,
  area: parseNum(DEFAULTS.area, 3500),
  buf: parseNum(DEFAULTS.buf, 15, 0) / 100,
};

const rows = computeAll(model, "isp", "base200", false, {});
const totals = sumTotals(rows);
const frontier = rows.find((row) => row.row.isp === "Frontier / Verizon (NGC)");

const expected = {
  min: 6175,
  sales: 10932,
  reps: 171,
  staffed: 202,
  leads: 242939,
  leads2w: 154603,
  areas: 75,
};

const failures: string[] = [];
for (const [key, value] of Object.entries(expected)) {
  const actual = totals[key as keyof typeof expected];
  if (actual !== value) failures.push(`${key}: expected ${value}, got ${actual}`);
}

if (!frontier || frontier.sales !== 1498 || frontier.reps !== 23 || frontier.staffed !== 27 || frontier.leads !== 33289 || frontier.areas !== 10) {
  failures.push(`Frontier baseline mismatch: ${JSON.stringify(frontier)}`);
}

const plugged = formulaSummary(frontier!);
if (plugged !== "1,000 installs ÷ 66.8% = 1,498 gross sales → 68.1/day → 23 reps on doors (27 staffed) → 33,289 leads (~10 areas)") {
  failures.push(`Frontier formula mismatch: ${plugged}`);
}
if (!formulaLines(frontier!, model.days, model.buf).join(" ").includes("21,184")) {
  failures.push("Frontier 2-week wave missing from formula lines");
}

const sonic = rows.find((row) => row.row.isp === "Sonic");
if (!sonic || sonic.sales !== 75 || !sonic.paysOnSale) {
  failures.push("Sonic should plan on 75 sales");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Baseline check passed", totals);
