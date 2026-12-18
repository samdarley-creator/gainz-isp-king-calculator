import { useEffect, useMemo, useState } from "react";

import {
  CHECKLIST,
  DEFAULTS,
  FILTERS,
  FORMULA_NOTES,
  GW_OPTIONS,
  IR_MODES,
  ISPS,
  KING_NAMES,
  STORAGE_KEY,
} from "./data";
import { computeAll, formulaLines, formulaSummary, gwMinimum, rollupKings, sumTotals } from "./calc";
import { fmt, fmt1, parseNum, pct, pctPoints } from "./format";
import type {
  ComputedIsp,
  FilterKey,
  GwKey,
  IrMode,
  IspOverride,
  KingKey,
  ModelStrings,
  RefTab,
  ThemeKey,
} from "./types";

const KING_KEYS: KingKey[] = ["chandler", "wyatt", "jacob", "unassigned"];

interface SavedState {
  model: ModelStrings;
  irMode: IrMode;
  gw: GwKey;
  fidiumPush: boolean;
  overrides: Record<string, IspOverride>;
  theme: ThemeKey;
}

function readKingParam(): FilterKey {
  const raw = new URLSearchParams(window.location.search).get("king")?.toLowerCase() ?? "";
  if (raw === "chandler" || raw === "wyatt" || raw === "jacob" || raw === "unassigned") return raw;
  return "all";
}

function writeKingParam(filter: FilterKey) {
  const url = new URL(window.location.href);
  if (filter === "all") url.searchParams.delete("king");
  else url.searchParams.set("king", filter);
  window.history.replaceState({}, "", url);
}

function loadSaved(): Partial<SavedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<SavedState>;
  } catch {
    return {};
  }
}

function irLabel(row: ComputedIsp): string {
  if (row.paysOnSale) return "n/a · pays on sale";
  if (row.ir === null) return "—";
  const mark = row.irOverridden ? "override" : row.useReal ? "real" : "assumed";
  return `${pct(row.ir)} ${mark}`;
}

function minLabel(row: ComputedIsp, gw: GwKey, fidiumPush: boolean): string {
  if (row.minOverridden && row.min !== null) return fmt(row.min) + " override";
  if (row.row.isp === "Gateway") {
    const extra = gw === "q1_430" ? " · Q1 Jan orders" : gw === "stretch500" ? " · stretch" : "";
    return fmt(row.min ?? 0) + extra;
  }
  if (row.row.isp === "Fidium" && fidiumPush) return "2,500 push";
  return row.row.minLabel;
}

export default function App() {
  const saved = useMemo(() => loadSaved(), []);
  const [filter, setFilter] = useState<FilterKey>(() => readKingParam());
  const [model, setModel] = useState<ModelStrings>({ ...DEFAULTS, ...saved.model });
  const [irMode, setIrMode] = useState<IrMode>(saved.irMode === "flat" ? "flat" : "isp");
  const [gw, setGw] = useState<GwKey>(saved.gw === "q1_430" || saved.gw === "stretch500" ? saved.gw : "base200");
  const [fidiumPush, setFidiumPush] = useState<boolean>(Boolean(saved.fidiumPush));
  const [overrides, setOverrides] = useState<Record<string, IspOverride>>(saved.overrides ?? {});
  const [theme, setTheme] = useState<ThemeKey>(saved.theme === "light" ? "light" : "dark");
  const [openIsp, setOpenIsp] = useState<string | null>(null);
  const [inspectIsp, setInspectIsp] = useState<string>(() => {
    const king = readKingParam();
    return ISPS.find((row) => king === "all" || row.king === king)?.isp ?? "Frontier / Verizon (NGC)";
  });
  const [formulaOpen, setFormulaOpen] = useState(true);
  const [refTab, setRefTab] = useState<RefTab>("formula");
  const [copied, setCopied] = useState(false);

  const days = parseNum(model.days, 22);
  const spd = parseNum(model.spd, 3);
  const flatIr = parseNum(model.flatIr, 52) / 100;
  const lead = parseNum(model.lead, 4.5) / 100;
  const area = parseNum(model.area, 3500);
  const buf = parseNum(model.buf, 15, 0) / 100;
  const numbers = useMemo(() => ({ days, spd, flatIr, lead, area, buf }), [days, spd, flatIr, lead, area, buf]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const onPop = () => setFilter(readKingParam());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const payload: SavedState = { model, irMode, gw, fidiumPush, overrides, theme };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [model, irMode, gw, fidiumPush, overrides, theme]);

  const computed = useMemo(
    () => computeAll(numbers, irMode, gw, fidiumPush, overrides),
    [numbers, irMode, gw, fidiumPush, overrides],
  );

  const visible = computed.filter((row) => filter === "all" || row.row.king === filter);
  const basis = visible.filter((row) => row.sales !== null);
  const totals = sumTotals(basis);
  const kingsForBars: KingKey[] = filter === "unassigned" ? ["unassigned"] : ["chandler", "wyatt", "jacob"];
  const rollup = rollupKings(computed, kingsForBars);
  const maxReps = Math.max(1, ...rollup.map((row) => row.reps));
  const maxLeads = Math.max(1, ...rollup.map((row) => row.leads));
  const inspect = computed.find((row) => row.row.isp === inspectIsp) ?? computed[0];
  const overrideCount = Object.values(overrides).filter((item) => Object.keys(item).length > 0).length;
  const scopeLabel = filter === "all" ? "All Kings · ISPs with a minimum" : KING_NAMES[filter];

  const setField = (key: keyof ModelStrings, value: string) => {
    setModel((prev) => ({ ...prev, [key]: value }));
  };

  const changeFilter = (next: FilterKey) => {
    setFilter(next);
    writeKingParam(next);
    const first = ISPS.find((row) => next === "all" || row.king === next);
    if (first) setInspectIsp(first.isp);
  };

  const resetAll = () => {
    setModel({ ...DEFAULTS });
    setIrMode("isp");
    setGw("base200");
    setFidiumPush(false);
    setOverrides({});
    setOpenIsp(null);
  };

  const patchOverride = (isp: string, patch: IspOverride) => {
    setOverrides((prev) => {
      const next = { ...(prev[isp] ?? {}), ...patch };
      (Object.keys(next) as (keyof IspOverride)[]).forEach((key) => {
        if (next[key] === undefined || Number.isNaN(next[key])) delete next[key];
      });
      const copy = { ...prev };
      if (Object.keys(next).length === 0) delete copy[isp];
      else copy[isp] = next;
      return copy;
    });
  };

  const clearOverrideField = (isp: string, key: keyof IspOverride) => {
    setOverrides((prev) => {
      const current = { ...(prev[isp] ?? {}) };
      delete current[key];
      const copy = { ...prev };
      if (Object.keys(current).length === 0) delete copy[isp];
      else copy[isp] = current;
      return copy;
    });
  };

  const resetIsp = (isp: string) => {
    setOverrides((prev) => {
      const copy = { ...prev };
      delete copy[isp];
      return copy;
    });
  };

  const shareUrl = () => {
    const url = new URL(window.location.href);
    if (filter === "all") url.searchParams.delete("king");
    else url.searchParams.set("king", filter);
    return url.toString();
  };

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="mark" aria-hidden="true">
            G
          </span>
          <div>
            <p className="eyebrow">Gainz Marketing · ISP Kings</p>
            <h1>Capacity Calculator</h1>
          </div>
        </div>
        <div className="top-actions">
          <button type="button" className="ghost" onClick={copyShare}>
            {copied ? "Link copied" : "Copy link"}
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      <p className="lede">
        Reverse-engineer the monthly installs, sales, reps, leads, and areas each King needs. Numbers stay in this
        browser only, so each King can tweak the model without changing anyone else’s view.
      </p>

      <nav className="pills" aria-label="Filter by ISP King">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={filter === item.value ? "pill active" : "pill"}
            onClick={() => changeFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <section className="kpis" aria-label="Headline capacity totals">
        <Kpi label="Total Monthly Installs" value={fmt(totals.min)} detail={scopeLabel} />
        <Kpi label="Gross Sales / Month" value={fmt(totals.sales)} detail="Installs ÷ install rate · Sonic = sales" />
        <Kpi label="Gross Sales / Day" value={fmt1(totals.daily)} detail={`Over ${fmt(days)} knocking days`} />
        <Kpi label="Reps on Doors Needed" value={fmt(totals.reps)} detail={`At ${fmt1(spd)} sales per rep per day`} />
        <Kpi
          label="Staffed Roster Needed"
          value={fmt(totals.staffed)}
          detail={`With ${Math.round(buf * 100)}% buffer`}
        />
        <Kpi label="Fresh Leads / Month" value={fmt(totals.leads)} detail={`${pctPoints(lead * 100)} lead-to-sale`} />
        <Kpi label="Leads per 2-Week Wave" value={fmt(totals.leads2w)} detail="Monthly leads × 14 ÷ knocking days" />
        <Kpi label="Est. Areas / Month" value={fmt(totals.areas)} detail={`${fmt(area)} leads per area`} />
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Model controls</h2>
            <p>Live sliders and typed values. Reset restores the verified 12/18 baseline.</p>
          </div>
          <button type="button" className="gold" onClick={resetAll}>
            Reset to baseline
          </button>
        </div>
        <div className="controls">
          <Control
            label="Knocking days / month"
            value={model.days}
            min={1}
            max={31}
            step={1}
            onChange={(value) => setField("days", value)}
          />
          <Control
            label="Avg sales / rep / day"
            value={model.spd}
            min={0.5}
            max={8}
            step={0.1}
            onChange={(value) => setField("spd", value)}
          />
          <Control
            label="Default install rate %"
            value={model.flatIr}
            min={20}
            max={90}
            step={0.5}
            onChange={(value) => setField("flatIr", value)}
          />
          <Control
            label="Lead-to-sale % of leads knocked"
            value={model.lead}
            min={1}
            max={15}
            step={0.1}
            onChange={(value) => setField("lead", value)}
          />
          <Control
            label="Avg serviceable leads per area"
            value={model.area}
            min={500}
            max={15000}
            step={50}
            onChange={(value) => setField("area", value)}
          />
          <Control
            label="Rep staffing buffer %"
            value={model.buf}
            min={0}
            max={50}
            step={1}
            onChange={(value) => setField("buf", value)}
          />
        </div>
        <div className="toggles">
          <fieldset>
            <legend>Install rate mode</legend>
            <div className="seg">
              {IR_MODES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={irMode === item.value ? "seg-btn active" : "seg-btn"}
                  onClick={() => setIrMode(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Gateway minimum</legend>
            <div className="seg">
              {GW_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={gw === item.value ? "seg-btn active" : "seg-btn"}
                  onClick={() => setGw(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="switch">
            <input type="checkbox" checked={fidiumPush} onChange={(event) => setFidiumPush(event.target.checked)} />
            <span>Fidium stretch: {fidiumPush ? "2,500" : "1,000+"}</span>
          </label>
        </div>
        {overrideCount > 0 ? (
          <p className="override-banner">
            {overrideCount} ISP{overrideCount === 1 ? "" : "s"} overridden.{" "}
            <button type="button" className="text-btn" onClick={() => setOverrides({})}>
              Reset all ISP overrides
            </button>
          </p>
        ) : null}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>King comparison</h2>
            <p>Reps are rounded up per ISP, then added, so each ISP can be staffed on its own.</p>
          </div>
        </div>
        <div className="bars-grid">
          <div>
            <h3>Reps on doors needed</h3>
            {rollup.map((row) => (
              <Bar
                key={row.king}
                label={KING_NAMES[row.king]}
                value={row.reps}
                max={maxReps}
                display={`${row.reps} on doors · ${row.staffed} staffed`}
                active={filter === "all" || filter === row.king}
              />
            ))}
          </div>
          <div>
            <h3>Fresh leads / month</h3>
            {rollup.map((row) => (
              <Bar
                key={row.king}
                label={KING_NAMES[row.king]}
                value={row.leads}
                max={maxLeads}
                display={`${fmt(row.leads)} leads · ~${row.areas} areas`}
                active={filter === "all" || filter === row.king}
              />
            ))}
          </div>
        </div>
        <div className="table-wrap desktop-only">
          <table>
            <thead>
              <tr>
                <th>ISP King</th>
                <th>Install min</th>
                <th>Gross sales</th>
                <th>Sales / day</th>
                <th>Reps on doors</th>
                <th>Staffed</th>
                <th>Leads / mo</th>
                <th>2-week wave</th>
                <th>Areas</th>
              </tr>
            </thead>
            <tbody>
              {rollupKings(computed, KING_KEYS.filter((king) => filter === "all" || filter === king)).map((row) => (
                <tr key={row.king} className={filter === row.king ? "hl" : undefined}>
                  <td>{KING_NAMES[row.king]}</td>
                  <td>{fmt(row.min)}</td>
                  <td>{fmt(row.sales)}</td>
                  <td>{fmt1(row.daily)}</td>
                  <td>{row.reps}</td>
                  <td>{row.staffed}</td>
                  <td>{fmt(row.leads)}</td>
                  <td>{fmt(row.leads2w)}</td>
                  <td>{row.areas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Per-ISP breakdown</h2>
            <p>Tap a row or card to override that ISP’s minimum, install rate, sales pace, lead-to-sale, or area size.</p>
          </div>
        </div>

        <div className="table-wrap desktop-only">
          <table className="isp-table">
            <thead>
              <tr>
                <th>ISP</th>
                <th>King</th>
                <th>Min</th>
                <th>Install rate</th>
                <th>Sales</th>
                <th>Sales / day</th>
                <th>Reps</th>
                <th>Staffed</th>
                <th>Leads</th>
                <th>Areas</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <IspTableRows
                  key={row.row.isp}
                  row={row}
                  open={openIsp === row.row.isp}
                  gw={gw}
                  fidiumPush={fidiumPush}
                  override={overrides[row.row.isp]}
                  flatIr={flatIr}
                  onToggle={() => {
                    setOpenIsp((prev) => (prev === row.row.isp ? null : row.row.isp));
                    setInspectIsp(row.row.isp);
                  }}
                  onPatch={(patch) => patchOverride(row.row.isp, patch)}
                  onClear={(key) => clearOverrideField(row.row.isp, key)}
                  onReset={() => resetIsp(row.row.isp)}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="cards mobile-only">
          {visible.map((row) => (
            <article key={row.row.isp} className={row.overridden ? "isp-card overridden" : "isp-card"}>
              <button
                type="button"
                className="isp-card-head"
                onClick={() => {
                  setOpenIsp((prev) => (prev === row.row.isp ? null : row.row.isp));
                  setInspectIsp(row.row.isp);
                }}
                aria-expanded={openIsp === row.row.isp}
              >
                <div>
                  <strong>{row.row.isp}</strong>
                  <span>
                    {KING_NAMES[row.row.king]} · {minLabel(row, gw, fidiumPush)}
                  </span>
                </div>
                {row.overridden ? <em>Overridden</em> : null}
              </button>
              <dl className="isp-metrics">
                <div>
                  <dt>Install rate</dt>
                  <dd>{irLabel(row)}</dd>
                </div>
                <div>
                  <dt>Gross sales</dt>
                  <dd>{row.sales === null ? "—" : fmt(row.sales)}</dd>
                </div>
                <div>
                  <dt>Reps / staffed</dt>
                  <dd>{row.sales === null ? "—" : `${row.reps} / ${row.staffed}`}</dd>
                </div>
                <div>
                  <dt>Leads / areas</dt>
                  <dd>{row.sales === null ? "—" : `${fmt(row.leads)} / ${row.areas}`}</dd>
                </div>
              </dl>
              {openIsp === row.row.isp ? (
                <IspEditor
                  row={row}
                  override={overrides[row.row.isp]}
                  flatIr={flatIr}
                  onPatch={(patch) => patchOverride(row.row.isp, patch)}
                  onClear={(key) => clearOverrideField(row.row.isp, key)}
                  onReset={() => resetIsp(row.row.isp)}
                />
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>See the formula</h2>
            <p>General math, plus a live plugged-in inspector for any ISP.</p>
          </div>
          <button type="button" className="ghost" onClick={() => setFormulaOpen((prev) => !prev)}>
            {formulaOpen ? "Hide" : "Show"}
          </button>
        </div>
        {formulaOpen ? (
          <div className="formula">
            <ol className="eqs">
              <li>Gross sales = install minimum ÷ install rate. Sonic pays on sale, so gross sales = the sales minimum.</li>
              <li>Sales / day = gross sales ÷ knocking days.</li>
              <li>Reps on doors = sales / day ÷ sales per rep per day, rounded up.</li>
              <li>Staffed roster = reps on doors × (1 + buffer), rounded up.</li>
              <li>Fresh leads / month = gross sales ÷ lead-to-sale %.</li>
              <li>Areas / month = leads ÷ average leads per area. 2-week wave = monthly leads × 14 ÷ knocking days.</li>
            </ol>
            <label className="inspect-pick">
              Inspect ISP
              <select value={inspect.row.isp} onChange={(event) => setInspectIsp(event.target.value)}>
                {visible.map((row) => (
                  <option key={row.row.isp} value={row.row.isp}>
                    {row.row.isp}
                  </option>
                ))}
              </select>
            </label>
            <div className="inspect">
              <p className="inspect-title">
                {inspect.row.isp}
                {inspect.overridden ? " · overridden" : ""}
              </p>
              <p className="inspect-line">{formulaSummary(inspect)}</p>
              <ul>
                {formulaLines(inspect, days, buf).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </section>

      <section className="panel">
        <div className="tabs" role="tablist" aria-label="Reference">
          <button type="button" className={refTab === "formula" ? "tab active" : "tab"} onClick={() => setRefTab("formula")}>
            Formula notes
          </button>
          <button
            type="button"
            className={refTab === "checklist" ? "tab active" : "tab"}
            onClick={() => setRefTab("checklist")}
          >
            Weekly checklist
          </button>
          <button type="button" className={refTab === "sources" ? "tab active" : "tab"} onClick={() => setRefTab("sources")}>
            Data sources
          </button>
        </div>

        {refTab === "formula" ? (
          <dl className="notes">
            {FORMULA_NOTES.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {refTab === "checklist" ? (
          <ol className="checklist">
            {CHECKLIST.map((step, index) => (
              <li key={step.title}>
                <span>{index + 1}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : null}

        {refTab === "sources" ? (
          <div className="sources">
            <p>
              Install rates marked real were measured from that ISP’s own report. Every other ISP uses the default{" "}
              {pctPoints(flatIr * 100)} until a mature rate is on file. Gateway’s current selector is {fmt(gwMinimum(gw))}.
            </p>
            <div className="table-wrap desktop-only">
              <table>
                <thead>
                  <tr>
                    <th>ISP</th>
                    <th>King</th>
                    <th>Rate used</th>
                    <th>Source</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {computed
                    .filter((row) => filter === "all" || row.row.king === filter)
                    .map((row) => (
                      <tr key={row.row.isp}>
                        <td>{row.row.isp}</td>
                        <td>{KING_NAMES[row.row.king]}</td>
                        <td>{irLabel(row)}</td>
                        <td>{row.row.irSource}</td>
                        <td>{row.row.notes}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div className="source-cards mobile-only">
              {computed
                .filter((row) => filter === "all" || row.row.king === filter)
                .map((row) => (
                  <article key={row.row.isp} className="source-card">
                    <strong>{row.row.isp}</strong>
                    <span>
                      {KING_NAMES[row.row.king]} · {irLabel(row)}
                    </span>
                    <p>{row.row.irSource}</p>
                    <p>{row.row.notes}</p>
                  </article>
                ))}
            </div>
          </div>
        ) : null}
      </section>

      <footer>
        Baseline from the ISP King Minimums Capacity Model, 12/18/2026. Client-side only. No login, no shared storage.
      </footer>
    </div>
  );
}

function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="kpi">
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </article>
  );
}

function Control({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: string) => void;
}) {
  const numeric = parseFloat(value);
  const slider = Number.isFinite(numeric) ? Math.min(max, Math.max(min, numeric)) : min;
  return (
    <label className="control">
      <span>{label}</span>
      <div className="control-row">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={slider}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </label>
  );
}

function Bar({
  label,
  value,
  max,
  display,
  active,
}: {
  label: string;
  value: number;
  max: number;
  display: string;
  active: boolean;
}) {
  const width = Math.max(4, Math.round((value / max) * 100));
  return (
    <div className={active ? "bar" : "bar dim"}>
      <div className="bar-meta">
        <span>{label}</span>
        <span>{display}</span>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function IspTableRows({
  row,
  open,
  gw,
  fidiumPush,
  override,
  flatIr,
  onToggle,
  onPatch,
  onClear,
  onReset,
}: {
  row: ComputedIsp;
  open: boolean;
  gw: GwKey;
  fidiumPush: boolean;
  override: IspOverride | undefined;
  flatIr: number;
  onToggle: () => void;
  onPatch: (patch: IspOverride) => void;
  onClear: (key: keyof IspOverride) => void;
  onReset: () => void;
}) {
  return (
    <>
      <tr className={row.overridden ? "clickable overridden" : "clickable"} onClick={onToggle}>
        <td>
          {row.row.isp}
          {row.overridden ? <em className="tag">Overridden</em> : null}
        </td>
        <td>{KING_NAMES[row.row.king].replace(" / New ISPs", "")}</td>
        <td>{minLabel(row, gw, fidiumPush)}</td>
        <td>{irLabel(row)}</td>
        <td>{row.sales === null ? "—" : fmt(row.sales)}</td>
        <td>{row.sales === null ? "—" : fmt1(row.daily)}</td>
        <td>{row.sales === null ? "—" : row.reps}</td>
        <td>{row.sales === null ? "—" : row.staffed}</td>
        <td>{row.sales === null ? "—" : fmt(row.leads)}</td>
        <td>{row.sales === null ? "—" : row.areas}</td>
      </tr>
      {open ? (
        <tr className="editor-row">
          <td colSpan={10}>
            <IspEditor
              row={row}
              override={override}
              flatIr={flatIr}
              onPatch={onPatch}
              onClear={onClear}
              onReset={onReset}
            />
          </td>
        </tr>
      ) : null}
    </>
  );
}

function IspEditor({
  row,
  override,
  flatIr,
  onPatch,
  onClear,
  onReset,
}: {
  row: ComputedIsp;
  override: IspOverride | undefined;
  flatIr: number;
  onPatch: (patch: IspOverride) => void;
  onClear: (key: keyof IspOverride) => void;
  onReset: () => void;
}) {
  return (
    <div className="editor" onClick={(event) => event.stopPropagation()}>
      <div className="editor-grid">
        <OverrideField
          label="Monthly install minimum"
          value={override?.min}
          placeholder={row.min === null ? "No minimum" : String(row.min)}
          overridden={Boolean(override?.min !== undefined)}
          onCommit={(value) => onPatch({ min: value })}
          onClear={() => onClear("min")}
        />
        <OverrideField
          label="Install rate %"
          value={override?.irPct}
          placeholder={row.paysOnSale ? "Pays on sale" : String(Math.round((row.ir ?? flatIr) * 1000) / 10)}
          overridden={Boolean(override?.irPct !== undefined)}
          onCommit={(value) => onPatch({ irPct: value })}
          onClear={() => onClear("irPct")}
        />
        <OverrideField
          label="Sales / rep / day"
          value={override?.spd}
          placeholder={String(row.spd)}
          overridden={Boolean(override?.spd !== undefined)}
          onCommit={(value) => onPatch({ spd: value })}
          onClear={() => onClear("spd")}
        />
        <OverrideField
          label="Lead-to-sale %"
          value={override?.leadPct}
          placeholder={String(Math.round(row.lead * 1000) / 10)}
          overridden={Boolean(override?.leadPct !== undefined)}
          onCommit={(value) => onPatch({ leadPct: value })}
          onClear={() => onClear("leadPct")}
        />
        <OverrideField
          label="Avg leads / area"
          value={override?.area}
          placeholder={String(row.area)}
          overridden={Boolean(override?.area !== undefined)}
          onCommit={(value) => onPatch({ area: value })}
          onClear={() => onClear("area")}
        />
      </div>
      <p className="note-line">{row.row.notes}</p>
      <p className="source-line">{row.row.irSource}</p>
      <p className="inspect-line">{formulaSummary(row)}</p>
      <button type="button" className="ghost" onClick={onReset} disabled={!row.overridden}>
        Reset this ISP
      </button>
    </div>
  );
}

function OverrideField({
  label,
  value,
  placeholder,
  overridden,
  onCommit,
  onClear,
}: {
  label: string;
  value: number | undefined;
  placeholder: string;
  overridden: boolean;
  onCommit: (value: number) => void;
  onClear: () => void;
}) {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    setDraft(value === undefined ? "" : String(value));
  }

  return (
    <label className={overridden ? "override-field on" : "override-field"}>
      <span>
        {label}
        {overridden ? <em>Overridden</em> : null}
      </span>
      <div className="override-row">
        <input
          type="number"
          inputMode="decimal"
          placeholder={placeholder}
          value={draft}
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            const parsed = parseFloat(next);
            if (next === "") onClear();
            else if (Number.isFinite(parsed) && parsed > 0) onCommit(parsed);
          }}
        />
        {overridden ? (
          <button type="button" className="text-btn" onClick={onClear}>
            Clear
          </button>
        ) : null}
      </div>
    </label>
  );
}
