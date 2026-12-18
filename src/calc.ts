import { ISPS } from "./data";
import type {
  ComputedIsp,
  GwKey,
  IrMode,
  IspOverride,
  IspRow,
  KingKey,
  KingRollup,
  ModelNumbers,
  Totals,
} from "./types";

export function gwMinimum(gw: GwKey): number {
  if (gw === "q1_430") return 430;
  if (gw === "stretch500") return 500;
  return 200;
}

export function baselineMin(row: IspRow, gw: GwKey, fidiumPush: boolean): number | null {
  if (row.isp === "Gateway") return gwMinimum(gw);
  if (row.isp === "Fidium" && fidiumPush) return 2500;
  return row.min;
}

export function hasOverride(override: IspOverride | undefined): boolean {
  if (!override) return false;
  return (
    override.min !== undefined ||
    override.irPct !== undefined ||
    override.spd !== undefined ||
    override.leadPct !== undefined ||
    override.area !== undefined
  );
}

export function computeIsp(
  row: IspRow,
  model: ModelNumbers,
  irMode: IrMode,
  gw: GwKey,
  fidiumPush: boolean,
  override: IspOverride | undefined,
): ComputedIsp {
  const baseMin = baselineMin(row, gw, fidiumPush);
  const minOverridden = override?.min !== undefined;
  const min = minOverridden ? (override?.min as number) : baseMin;

  const irOverridden = override?.irPct !== undefined;
  const paysOnSale = Boolean(row.paysOnSale) && !irOverridden;
  const useReal = !irOverridden && !paysOnSale && irMode === "isp" && row.realIr !== null;
  let ir: number | null = null;
  if (irOverridden) ir = (override?.irPct as number) / 100;
  else if (!paysOnSale) ir = useReal ? (row.realIr as number) : model.flatIr;

  const spdOverridden = override?.spd !== undefined;
  const leadOverridden = override?.leadPct !== undefined;
  const areaOverridden = override?.area !== undefined;
  const spd = spdOverridden ? (override?.spd as number) : model.spd;
  const lead = leadOverridden ? (override?.leadPct as number) / 100 : model.lead;
  const area = areaOverridden ? (override?.area as number) : model.area;

  const assumed = !paysOnSale && !useReal && !irOverridden;
  const overridden = hasOverride(override);

  if (min === null) {
    return {
      row,
      min,
      minOverridden,
      ir,
      irPct: ir === null ? null : ir * 100,
      irOverridden,
      useReal,
      assumed,
      paysOnSale,
      spd,
      spdOverridden,
      lead,
      leadOverridden,
      area,
      areaOverridden,
      overridden,
      sales: null,
      daily: 0,
      reps: 0,
      staffed: 0,
      leads: 0,
      leads2w: 0,
      areas: 0,
    };
  }

  const sales = ir === null ? min : Math.ceil(min / ir);
  const daily = sales / model.days;
  const reps = Math.ceil(daily / spd);
  const staffed = Math.ceil(reps * (1 + model.buf));
  const leads = Math.ceil(sales / lead);
  const leads2w = Math.ceil((leads * 14) / model.days);
  const areas = Math.ceil(leads / area);

  return {
    row,
    min,
    minOverridden,
    ir,
    irPct: ir === null ? null : ir * 100,
    irOverridden,
    useReal,
    assumed,
    paysOnSale,
    spd,
    spdOverridden,
    lead,
    leadOverridden,
    area,
    areaOverridden,
    overridden,
    sales,
    daily,
    reps,
    staffed,
    leads,
    leads2w,
    areas,
  };
}

export function computeAll(
  model: ModelNumbers,
  irMode: IrMode,
  gw: GwKey,
  fidiumPush: boolean,
  overrides: Record<string, IspOverride>,
): ComputedIsp[] {
  return ISPS.map((row) => computeIsp(row, model, irMode, gw, fidiumPush, overrides[row.isp]));
}

export function sumTotals(rows: ComputedIsp[]): Totals {
  return rows.reduce<Totals>(
    (acc, row) => {
      if (row.sales === null) return acc;
      acc.min += row.min ?? 0;
      acc.sales += row.sales;
      acc.daily += row.daily;
      acc.reps += row.reps;
      acc.staffed += row.staffed;
      acc.leads += row.leads;
      acc.leads2w += row.leads2w;
      acc.areas += row.areas;
      return acc;
    },
    { min: 0, sales: 0, daily: 0, reps: 0, staffed: 0, leads: 0, leads2w: 0, areas: 0 },
  );
}

export function rollupKings(rows: ComputedIsp[], kings: KingKey[]): KingRollup[] {
  return kings.map((king) => {
    const totals = sumTotals(rows.filter((row) => row.row.king === king));
    return { king, ...totals };
  });
}

export function formulaSummary(row: ComputedIsp): string {
  if (row.sales === null || row.min === null) {
    return `${row.row.isp} has no monthly minimum, so it adds nothing to the capacity totals until a minimum is set.`;
  }
  if (row.paysOnSale) {
    return `${fmtPlain(row.min)} sales minimum (pays on sale) = ${fmtPlain(row.sales)} gross sales → ${fmt1Plain(row.daily)}/day → ${row.reps} reps on doors (${row.staffed} staffed) → ${fmtPlain(row.leads)} leads (~${row.areas} areas)`;
  }
  return `${fmtPlain(row.min)} installs ÷ ${pctPlain(row.ir ?? 0)} = ${fmtPlain(row.sales)} gross sales → ${fmt1Plain(row.daily)}/day → ${row.reps} reps on doors (${row.staffed} staffed) → ${fmtPlain(row.leads)} leads (~${row.areas} areas)`;
}

export function formulaLines(row: ComputedIsp, days: number, buf: number): string[] {
  if (row.sales === null || row.min === null) {
    return [`${row.row.isp} has no monthly minimum, so it adds nothing to the capacity totals until a minimum is set.`];
  }

  const lines: string[] = [];
  if (row.paysOnSale) {
    lines.push(`${fmtPlain(row.min)} sales minimum (pays on sale, install rate not used) = ${fmtPlain(row.sales)} gross sales`);
  } else {
    lines.push(
      `${fmtPlain(row.min)} installs ÷ ${pctPlain(row.ir ?? 0)} = ${fmtPlain(row.sales)} gross sales`,
    );
  }
  lines.push(`${fmtPlain(row.sales)} gross sales ÷ ${fmtPlain(days)} knocking days = ${fmt1Plain(row.daily)} / day`);
  lines.push(`${fmt1Plain(row.daily)} / day ÷ ${fmt1Plain(row.spd)} sales/rep/day = ${row.reps} reps on doors`);
  lines.push(`${row.reps} reps × (1 + ${Math.round(buf * 1000) / 10}%) = ${row.staffed} staffed`);
  lines.push(`${fmtPlain(row.sales)} gross sales ÷ ${pctPlain(row.lead)} lead-to-sale = ${fmtPlain(row.leads)} leads`);
  lines.push(`${fmtPlain(row.leads)} leads ÷ ${fmtPlain(row.area)} leads/area = ${row.areas} areas`);
  lines.push(`${fmtPlain(row.leads)} leads × 14 ÷ ${fmtPlain(days)} = ${fmtPlain(row.leads2w)} leads per 2-week wave`);
  return lines;
}

function fmtPlain(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

function fmt1Plain(n: number): string {
  return (Math.round(n * 10) / 10).toLocaleString("en-US");
}

function pctPlain(n: number): string {
  return Math.round(n * 1000) / 10 + "%";
}
