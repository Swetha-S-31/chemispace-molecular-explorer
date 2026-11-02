import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { ErrorNote, MoleculeInput, MolSvg, Note, PageHeader, useCurrentAnalysis } from "@/components/chem/molecule-ui";
import { analyze, substructMatch } from "@/lib/rdkit";
import { EXAMPLES, tanimoto } from "@/lib/chem";

export const Route = createFileRoute("/similarity")({
  head: () => ({
    meta: [
      { title: "Similarity & Substructure Search — ChemiSpace" },
      { name: "description", content: "Rank molecules by Morgan-fingerprint Tanimoto similarity and filter by SMARTS substructure." },
      { property: "og:title", content: "Similarity Search — ChemiSpace" },
      { property: "og:description", content: "Tanimoto ranking and SMARTS matching with RDKit." },
    ],
  }),
  component: Similarity,
});

function Similarity() {
  const { rd, analysis } = useCurrentAnalysis();
  const [dataset, setDataset] = useState(EXAMPLES.map((e) => `${e.smiles} ${e.name}`).join("\n"));
  const [threshold, setThreshold] = useState(0);
  const [smarts, setSmarts] = useState("");

  const res = useMemo(() => {
    if (!rd || !analysis) return null;
    let smartsErr = false;
    const rows = dataset
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 500)
      .flatMap((l) => {
        const [smi, ...n] = l.split(/\s+/);
        const r = analyze(rd, smi);
        if (!r.ok) return [];
        let atoms: number[] = [];
        if (smarts) {
          const m = substructMatch(rd, smi, smarts);
          if (!m.valid) smartsErr = true;
          if (!m.atoms.length) return [];
          atoms = m.atoms;
        }
        return [{ smi, name: n.join(" ") || r.analysis.formula, score: tanimoto(analysis.fingerprint, r.analysis.fingerprint), atoms }];
      })
      .filter((r) => r.score >= threshold)
      .sort((a, b) => b.score - a.score);
    return { rows, smartsErr };
  }, [rd, analysis, dataset, threshold, smarts]);

  return (
    <div className="space-y-6">
      <PageHeader title="Similarity Search" subtitle="Morgan fingerprints (radius 2, 2048 bits) and Tanimoto coefficient, computed by RDKit." />
      <div className="panel p-4">
        <div className="mb-2 text-sm text-muted-foreground">Query molecule</div>
        <MoleculeInput compact />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-1 text-sm text-muted-foreground">Dataset (SMILES name per line, max 500)</div>
          <Textarea rows={6} value={dataset} onChange={(e) => setDataset(e.target.value)} className="font-mono text-xs" />
        </div>
        <div className="panel space-y-4 p-4">
          <div>
            <div className="mb-2 text-sm">Minimum Tanimoto: {threshold.toFixed(2)}</div>
            <Slider min={0} max={1} step={0.05} value={[threshold]} onValueChange={(v) => setThreshold(v[0])} />
          </div>
          <div>
            <div className="mb-1 text-sm">Substructure filter (SMARTS)</div>
            <Input value={smarts} onChange={(e) => setSmarts(e.target.value)} placeholder="e.g. c1ccccc1 or C(=O)O" className="font-mono" />
          </div>
        </div>
      </div>
      <Note>The example dataset is a tiny demonstration set, not a representative sample of chemical space.</Note>
      {res?.smartsErr && <ErrorNote>Invalid SMARTS pattern.</ErrorNote>}
      {!analysis ? (
        <p className="text-sm text-muted-foreground">Load a query molecule to rank the dataset.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {res?.rows.map((r) => (
            <div key={r.smi + r.name} className="panel p-2">
              <MolSvg smiles={r.smi} width={220} height={160} atoms={r.atoms} />
              <div className="flex justify-between px-1 pt-1 text-xs">
                <span className="truncate">{r.name}</span>
                <span className="font-mono text-primary">{r.score.toFixed(3)}</span>
              </div>
            </div>
          ))}
          {res?.rows.length === 0 && <p className="text-sm text-muted-foreground">No molecules match the filters.</p>}
        </div>
      )}
    </div>
  );
}
