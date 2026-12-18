import type { FilterKey, GwKey, IrMode, IspRow, KingKey, ModelStrings } from "./types";

export const KING_NAMES: Record<KingKey, string> = {
  chandler: "Chandler Dopp",
  wyatt: "Wyatt Geary",
  jacob: "Jacob Taylor",
  unassigned: "Unassigned / New ISPs",
};

export const FILTERS: { value: FilterKey; label: string }[] = [
  { value: "all", label: "All Kings" },
  { value: "chandler", label: "Chandler Dopp" },
  { value: "wyatt", label: "Wyatt Geary" },
  { value: "jacob", label: "Jacob Taylor" },
  { value: "unassigned", label: "Unassigned / New ISPs" },
];

export const IR_MODES: { value: IrMode; label: string }[] = [
  { value: "isp", label: "Real rate per ISP where measured (else default)" },
  { value: "flat", label: "Flat default rate for all ISPs" },
];

export const GW_OPTIONS: { value: GwKey; label: string }[] = [
  { value: "base200", label: "200 (Base)" },
  { value: "q1_430", label: "430 (Q1 Jan target)" },
  { value: "stretch500", label: "500 (Stretch)" },
];

export const DEFAULTS: ModelStrings = {
  days: "22",
  spd: "3",
  flatIr: "52",
  lead: "4.5",
  area: "3500",
  buf: "15",
};

export const STORAGE_KEY = "gainz-isp-kings-capacity-v1";

export const ISPS: IspRow[] = [
  {
    isp: "Fidium",
    king: "chandler",
    min: 1000,
    minLabel: "1,000+",
    realIr: null,
    irSource:
      "Dec 1–16 MTD only: 226 of 486 installed (46.5%) with 182 still pending or needing reschedule, so not a mature rate",
    notes:
      "1,000+ floor; Sam wants Fidium pushed toward 2,500/mo. Jan NH markets (Dover, Rochester, Salem) posted with open seats.",
  },
  {
    isp: "T-Fiber (via PBS)",
    king: "chandler",
    min: 1000,
    minLabel: "1,000+",
    realIr: 0.667,
    irSource: "Real, small sample: Nov orders 30 active of 45 (66.7%), PBS GNZ 12/15 report",
    notes: "1,000+ floor. Jan turf proposal 12/17 covers MN plus NC markets. No scheduled daily feed.",
  },
  {
    isp: "Kinetic",
    king: "chandler",
    min: 500,
    minLabel: "500",
    realIr: null,
    irSource:
      "Nov reconciliation: 12 of 29 orders complete (41%), 13 canceled or disqualified, 4 unclear. Too small and unresolved to use as the rate",
    notes: "Trip-commitment reset 12/17; keep a Plan B market. Commerce, GA start 12/18 had a driver issue.",
  },
  {
    isp: "ALLO",
    king: "chandler",
    min: 200,
    minLabel: "200",
    realIr: 0.534,
    irSource: "Real: Nov service orders 220 closed of 412 (53.4%; Sep was 24%), ALLO export 12/16",
    notes: "Yuma & Brighton priorities. Chandler plans 21 reps in Yuma from Jan 2 and asked about ALLO install lead time.",
  },
  {
    isp: "IdeaTek",
    king: "chandler",
    min: 200,
    minLabel: "200",
    realIr: 0.528,
    irSource: "Real, small sample: Nov tasks 19 completed of 36 (52.8%), IdeaTek Zoho export 12/18",
    notes: "Kansas markets; Holcomb (1,300 leads) on the 12/14 list.",
  },
  {
    isp: "Lightcurve (Rainier)",
    king: "chandler",
    min: null,
    minLabel: "No goal set",
    realIr: 0.376,
    irSource: "Real: Sep orders 53 closed of 141 (37.6%), Lightcurve report 12/17",
    notes: "Chandler's per the 12/14 Playbook; no monthly minimum. Areas go on his calendar; no Gainz sales since mid-Oct.",
  },
  {
    isp: "Frontier / Verizon (NGC)",
    king: "wyatt",
    min: 1000,
    minLabel: "1,000",
    realIr: 0.668,
    irSource: "Real: Nov FiOS orders 157 installed or disconnected of 235 (66.8%), NGC Book of Business 12/14",
    notes: "Frontier items on the 12/14 list still need Wyatt to confirm. BoB feed does not land in Sam's inbox.",
  },
  {
    isp: "Gateway",
    king: "wyatt",
    min: 200,
    minLabel: "200",
    realIr: null,
    irSource: "Gateway core report 11/16 pay codes (FFD/PAY/CAN/OUT) are not defined in our files, so no install rate computed",
    notes:
      "Gateway sent Q1 minimum ORDER targets 12/17: 430 Jan, 457 Feb, 487 Mar (MO 130, MN 200, MI 100–157 per month). Jan resource plan due to Nicole by Dec 31.",
  },
  {
    isp: "Sonic",
    king: "wyatt",
    min: 75,
    minLabel: "75 sales",
    realIr: 0.55,
    irSource: "Real: Jul–Aug orders 264 active of 480 (55.0%), Sonic order detail 12/10. Not used, because Sonic pays on sale",
    paysOnSale: true,
    notes: "Pays on sale date, so plan on sales. Sonic rejected the proposed California areas and wants four strong Bay Area months first.",
  },
  {
    isp: "Archtop",
    king: "wyatt",
    min: 400,
    minLabel: "400",
    realIr: null,
    irSource:
      "No Archtop sale-level data reachable; Archtop's Jonathan Jusino mentioned about 90% in an audit meeting (partner statement, not measured)",
    notes: "~70k total lead pool shared with other vendors, ~10–15 concurrent reps; steady monthly volume preferred.",
  },
  {
    isp: "TDS",
    king: "jacob",
    min: 800,
    minLabel: "800",
    realIr: null,
    irSource: "Not live yet, so no Gainz data",
    notes: "Launching. Jacob followed up with Nick 12/18 on vendor setup and Jan markets; St. George needs leads.",
  },
  {
    isp: "Ripple",
    king: "jacob",
    min: 500,
    minLabel: "500",
    realIr: 0.531,
    irSource: "Real: Aug–Oct applications 417 activation complete of 786 (53.1%), Ripple report 12/17",
    notes: "14 open markets incl. warm FL. CRM API sync broken since Nov.",
  },
  {
    isp: "Surf",
    king: "jacob",
    min: 300,
    minLabel: "300",
    realIr: 0.515,
    irSource: "Real: Oct–Nov unique services 51.5% complete (Aug–Nov 50.6%), Surf all-time CRM export 12/18",
    notes: "Derek's crews hit ~81% with same-day scheduling (Nov leadership call). Company-wide Surf is ~51%.",
  },
  {
    isp: "GoNetspeed",
    king: "unassigned",
    min: null,
    minLabel: "No minimum set",
    realIr: 0.316,
    irSource: "Real: Oct orders 246 installed of 779 (31.6%), GoNetspeed daily 12/17",
    notes: "No King. CT/MA volume tier tops out at 400+ installs/mo through 12/31/2026. 5 areas on the 12/14 list.",
  },
  {
    isp: "Bluepeak",
    king: "unassigned",
    min: null,
    minLabel: "No minimum set",
    realIr: null,
    irSource: "No sale-level data; only installs",
    notes: "Q1 2027 re-engagement agreement signed by Sam 12/18. No monthly volume minimum. Areas exhibit is blank. King still to be picked.",
  },
  {
    isp: "Nextlink (DSI)",
    king: "unassigned",
    min: null,
    minLabel: "No minimum set",
    realIr: null,
    irSource: "DSI order export too new/small to rate",
    notes: "No King found. Chandler handles DSI communications.",
  },
  {
    isp: "Xfinity",
    king: "unassigned",
    min: null,
    minLabel: "No minimum set",
    realIr: null,
    irSource: "Status labels mix paid, chargeback and pending; no clean install rate",
    notes: "No King. Available nationwide.",
  },
  {
    isp: "Sparklight (Cable One)",
    king: "unassigned",
    min: null,
    minLabel: "Prospect",
    realIr: null,
    irSource: "Not live",
    notes: "Prospect, not live: insurance and SOW still being worked.",
  },
];

export const CHECKLIST = [
  {
    title: "Goal vs. pace",
    detail: "Installs and sales month to date against the minimum, and against the sales-per-day number above.",
  },
  {
    title: "Install rate",
    detail:
      "Pull the ISP's real install rate from its report and compare it with the rate used here; same-day scheduling is the cheapest way to cut reps needed.",
  },
  {
    title: "Staffing",
    detail:
      "Reps on doors now vs. reps needed, and reps committed for next month vs. staffed roster (with buffer). Post open seats to every leader.",
  },
  {
    title: "Leads and areas",
    detail: "Leads in locked areas vs. leads needed; next month's areas confirmed in writing two weeks out. If short, ask the partner now.",
  },
  {
    title: "Pipeline and Plan B",
    detail: "Each 2-week wave's leads secured; one warm backup market per ISP in case a trip stalls.",
  },
  {
    title: "Reports",
    detail: "Missing report, slow area or dead login is chased until fixed; log every written area confirmation.",
  },
];

export const FORMULA_NOTES = [
  {
    label: "Worked example: Frontier 1,000",
    value:
      "1,000 ÷ 66.8% real install rate = 1,498 sales ÷ 22 days = 68.1/day ÷ 3 = 23 reps on doors, 27 staffed. 1,498 ÷ 4.5% = 33,289 leads ≈ 10 areas; 21,184 leads for each 2-week wave.",
  },
  {
    label: "Playbook example (12/14)",
    value: "Same Frontier goal at the 52% placeholder: 1,924 sales, 30 reps. Using Frontier's real rate cuts it to 23.",
  },
  {
    label: "2-week pipeline",
    value:
      "Leads per 2-week wave = monthly leads × 14 ÷ knocking days. Sam's 2-week rule: next month's areas and leads locked in writing by the 15th–18th.",
  },
  {
    label: "Lead-to-sale 4.5% basis",
    value:
      "From the 12/16 Kings call example: ~8,000 leads for a 2-week, 10-rep blitz = 360 sales (10 × 12 days × 3), so 4.5%. The Playbook's 5% is a placeholder.",
  },
  {
    label: "Area size 3,500 basis",
    value:
      "Median listed leads across the 34 areas on the 12/14 Kings open-areas list (range 356 to 13,500; average 4,394). Listed leads, not confirmed Gainz assignments.",
  },
  {
    label: "Sales/rep/day check",
    value:
      "Surf CRM: sales per rep-day with at least one sale were 3.23 (Oct), 3.74 (Nov) and 3.30 (Dec 1–17). Days with zero sales are not counted, so the true average per knocking day is lower. Keep 3 as the planning number.",
  },
];
