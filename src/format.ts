export function parseNum(value: string, fallback: number, min = 0.0001): number {
  const n = parseFloat(value);
  return Number.isFinite(n) && n >= min ? n : fallback;
}

export function fmt(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function fmt1(n: number): string {
  return (Math.round(n * 10) / 10).toLocaleString("en-US");
}

export function pct(n: number): string {
  return Math.round(n * 1000) / 10 + "%";
}

export function pctPoints(n: number): string {
  return (Math.round(n * 10) / 10).toLocaleString("en-US") + "%";
}
