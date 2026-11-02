import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowUpDown, Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis, Cell } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorNote, MolSvg, PageHeader, useRDKit } from "@/components/chem/molecule-ui";
import { analyze } from "@/lib/rdkit";
import { EXAMPLES, lipinski, toCSV, downloadText } from "@/lib/chem";
import { DESCRIPTORS, fmt } from "@/lib/descriptors";
import { actions, useStore } from "@/lib/store";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Structure Comparison — ChemiSpace" },
      { name: "description", content: "Compare descriptors of many molecules with sortable tables, scatter and bar charts, and CSV export." },
      { property: "og:title", content: "Structure Comparison — ChemiSpace" },
      { property: "og:description", content: "Structure–property analysis across multiple molecules." },
    ],
  }),
  component: Compare,
});

const KEYS = ["amw", "CrippenClogP", "tpsa", "lipinskiHBD", "lipinskiHBA", "NumRotatableBonds", "FractionCSP3", "NumRings", "NumAromaticRings", "NumHeavyAtoms"];
const label = (k: string) => DESCRIPTORS.find((d) => d.key === k)?.label ?? k;
const MAX = 200;

function Compare() {
  const { rd } = useRDKit();
  const { compare } = useStore();
  const nav = useNavigate();
  const [text, setText] = useState("");
  useEffect(() => {
    setText((compare.length ? compare : EXAMPLES.slice(0, 6)).map((m) => `${m.smiles} ${m.name}`).join("\n"));
  }, []);
  const [sortKey, setSortKey] = useState("amw");
  const [asc, setAsc] = useState(true);
  const [filter, setFilter] = useState("");
  const [cols, setCols] = useState<string[]>(KEYS.slice(0, 6));
  const [sel, setSel] = useState<number | null>(null);
  const [bar, setBar] = useState("amw");
  const [sx, setSx] = useState("amw");
  const [sy, setSy] = useState("CrippenClogP");

  const parsed = useMemo(() => {
    if (!rd) return { rows: [], errors: [] as string[] };
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, MAX);
    const rows: { i: number; name: string; smiles: string; d: Record<string, number>; lipV: number }[] = [];
    const errors: string[] = [];
    lines.forEach((l, i) => {
      const [smi, ...rest] = l.split(/\s+/);
      const r = analyze(rd, smi);
      if (!r.ok) errors.push(`Line ${i + 1} (${smi}): invalid SMILES`);
      else rows.push({ i: rows.length, name: rest.join(" ") || r.analysis.formula, smiles: smi, d: r.analysis.descriptors, lipV: lipinski(r.analysis.descriptors).violations });
    });
    return { rows, errors };
  }, [rd, text]);

  const view = parsed.rows
    .filter((r) => !filter || r.name.toLowerCase().includes(filter.toLowerCase()) || r.smiles.includes(filter))
    .sort((a, b) => (asc ? 1 : -1) * ((a.d[sortKey] ?? 0) - (b.d[sortKey] ?? 0)));

  const exportCsv = () =>
    downloadText(
      "comparison.csv",
      toCSV(parsed.rows.map((r) => ({ name: r.name, smiles: r.smiles, ...Object.fromEntries(KEYS.map((k) => [k, r.d[k]])), lipinski_violations: r.lipV }))),
      "text/csv",
    );
  const color = (i: number) => (i === sel ? "var(--color-accent-purple)" : "var(--color-primary)");
  const axis = { stroke: "var(--color-muted-foreground)", fontSize: 11 };
  const tt = { contentStyle: { background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }, labelStyle: { color: "var(--color-foreground)" } };
  const KeySel = ({ v, on }: { v: string; on: (s: string) => void }) => (
    <Select value={v} onValueChange={on}>
      <SelectTrigger className="h-8 w-44 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {KEYS.map((k) => (
          <SelectItem key={k} value={k}>
            {label(k)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Structure Comparison" subtitle={`One molecule per line: "SMILES name". Up to ${MAX} molecules.`}>
        <Button variant="outline" onClick={exportCsv} disabled={!parsed.rows.length}>
          <Download className="h-4 w-4" /> CSV
        </Button>
      </PageHeader>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => actions.setCompare(parsed.rows.map((r) => ({ name: r.name, smiles: r.smiles })))}
        rows={6}
        className="font-mono text-xs"
      />
      {parsed.errors.length > 0 && <ErrorNote>{parsed.errors.join("; ")}</ErrorNote>}

      <div className="panel overflow-x-auto p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          <Input placeholder="Filter by name or SMILES" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-8 w-56" />
          {KEYS.map((k) => (
            <button
              key={k}
              onClick={() => setCols((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]))}
              className={`rounded-full border px-2 py-0.5 text-xs ${cols.includes(k) ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
            >
              {label(k)}
            </button>
          ))}
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="p-2">Name</th>
              {cols.map((k) => (
                <th key={k} className="p-2">
                  <button className="flex items-center gap-1" onClick={() => (sortKey === k ? setAsc(!asc) : setSortKey(k))}>
                    {label(k)} <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              ))}
              <th className="p-2">Ro5 viol.</th>
            </tr>
          </thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.i} onClick={() => setSel(r.i)} className={`cursor-pointer border-b border-border/60 ${sel === r.i ? "bg-accent" : "hover:bg-accent/50"}`}>
                <td className="p-2">{r.name}</td>
                {cols.map((k) => {
                  const bad = (k === "amw" && r.d[k] > 500) || (k === "CrippenClogP" && r.d[k] > 5) || (k === "tpsa" && r.d[k] > 140) || (k === "NumRotatableBonds" && r.d[k] > 10);
                  return (
                    <td key={k} className={`p-2 font-mono ${bad ? "text-destructive" : ""}`}>
                      {fmt(r.d[k], Number.isInteger(r.d[k]) ? 0 : 2)}
                    </td>
                  );
                })}
                <td className={`p-2 font-mono ${r.lipV > 1 ? "text-destructive" : ""}`}>{r.lipV}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-muted-foreground">Red values exceed Lipinski/Veber thresholds. Click a row to highlight it in the charts.</p>
      </div>

      {sel != null && parsed.rows[sel] && (
        <div className="panel flex flex-wrap items-center gap-4 p-4">
          <div className="w-48">
            <MolSvg smiles={parsed.rows[sel].smiles} width={240} height={180} />
          </div>
          <div>
            <div className="font-medium">{parsed.rows[sel].name}</div>
            <div className="font-mono text-xs text-muted-foreground">{parsed.rows[sel].smiles}</div>
            <div className="mt-3 flex gap-2">
              {(["/studio", "/explorer", "/properties"] as const).map((to) => (
                <Button
                  key={to}
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    actions.setCurrent(parsed.rows[sel].smiles, parsed.rows[sel].name);
                    nav({ to });
                  }}
                >
                  Open in {to.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            Bar chart <KeySel v={bar} on={setBar} />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={parsed.rows.map((r) => ({ name: r.name, v: r.d[bar], i: r.i }))}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={axis} stroke={axis.stroke} />
              <YAxis tick={axis} stroke={axis.stroke} />
              <Tooltip {...tt} />
              <Bar dataKey="v" name={label(bar)} onClick={(p: { i?: number }) => setSel(p.i ?? null)}>
                {parsed.rows.map((r) => (
                  <Cell key={r.i} fill={color(r.i)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
            Scatter <KeySel v={sx} on={setSx} /> vs <KeySel v={sy} on={setSy} />
          </div>
          <div className="mb-2 flex gap-1 text-xs">
            {[
              ["amw", "CrippenClogP", "MW vs LogP"],
              ["amw", "tpsa", "MW vs TPSA"],
              ["lipinskiHBD", "lipinskiHBA", "HBD vs HBA"],
            ].map(([a, b, l]) => (
              <button key={l} onClick={() => (setSx(a), setSy(b))} className="rounded border border-border px-2 py-0.5 text-muted-foreground hover:text-foreground">
                {l}
              </button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
              <XAxis type="number" dataKey="x" name={label(sx)} tick={axis} stroke={axis.stroke} />
              <YAxis type="number" dataKey="y" name={label(sy)} tick={axis} stroke={axis.stroke} />
              <ZAxis range={[80, 80]} />
              <Tooltip {...tt} />
              <Scatter data={parsed.rows.map((r) => ({ x: r.d[sx], y: r.d[sy], name: r.name, i: r.i }))} onClick={(p: { i?: number }) => setSel(p.i ?? null)}>
                {parsed.rows.map((r) => (
                  <Cell key={r.i} fill={color(r.i)} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
