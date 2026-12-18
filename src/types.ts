export type KingKey = "chandler" | "wyatt" | "jacob" | "unassigned";
export type FilterKey = "all" | KingKey;
export type GwKey = "base200" | "q1_430" | "stretch500";
export type IrMode = "isp" | "flat";
export type ThemeKey = "dark" | "light";
export type RefTab = "formula" | "checklist" | "sources";

export interface IspRow {
  isp: string;
  king: KingKey;
  min: number | null;
  minLabel: string;
  realIr: number | null;
  irSource: string;
  paysOnSale?: boolean;
  notes: string;
}

export interface IspOverride {
  min?: number;
  irPct?: number;
  spd?: number;
  leadPct?: number;
  area?: number;
}

export interface ModelStrings {
  days: string;
  spd: string;
  flatIr: string;
  lead: string;
  area: string;
  buf: string;
}

export interface ModelNumbers {
  days: number;
  spd: number;
  flatIr: number;
  lead: number;
  area: number;
  buf: number;
}

export interface ComputedIsp {
  row: IspRow;
  min: number | null;
  minOverridden: boolean;
  ir: number | null;
  irPct: number | null;
  irOverridden: boolean;
  useReal: boolean;
  assumed: boolean;
  paysOnSale: boolean;
  spd: number;
  spdOverridden: boolean;
  lead: number;
  leadOverridden: boolean;
  area: number;
  areaOverridden: boolean;
  overridden: boolean;
  sales: number | null;
  daily: number;
  reps: number;
  staffed: number;
  leads: number;
  leads2w: number;
  areas: number;
}

export interface KingRollup {
  king: KingKey;
  min: number;
  sales: number;
  daily: number;
  reps: number;
  staffed: number;
  leads: number;
  leads2w: number;
  areas: number;
}

export interface Totals {
  min: number;
  sales: number;
  daily: number;
  reps: number;
  staffed: number;
  leads: number;
  leads2w: number;
  areas: number;
}
