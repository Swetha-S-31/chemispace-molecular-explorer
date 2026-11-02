import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyMolecule, ErrorNote, MoleculeInput, Note, PageHeader, useCurrentAnalysis } from "@/components/chem/molecule-ui";
import { Viewer3D } from "@/components/chem/viewer3d";
import { fetch3D, fetchConformer, fetchConformerIds } from "@/lib/pubchem";
import { downloadText } from "@/lib/chem";

export const Route = createFileRoute("/conformers")({
  head: () => ({
    meta: [
      { title: "Conformational Analysis — ChemiSpace" },
      { name: "description", content: "Compare PubChem computed conformers ranked by MMFF94 energy and view them in 3D." },
      { property: "og:title", content: "Conformational Analysis — ChemiSpace" },
      { property: "og:description", content: "Conformer ensembles with force-field energies." },
    ],
  }),
  component: Conformers,
});

function tag(sdf: string, name: string) {
  const m = sdf.match(new RegExp(`> +<${name}>\\s*\\n([^\\n]*)`));
  return m ? m[1].trim() : null;
}

function Conformers() {
  const { analysis } = useCurrentAnalysis();
  const [n, setN] = useState(5);
  const [list, setList] = useState<{ id: string; sdf: string; energy: number | null }[]>([]);
  const [sel, setSel] = useState(0);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const opts = useMemo(() => ({ style: "ballstick" as const, showH: true, labels: "none" as const, surface: false, colorScheme: "default" as const, selected: [], highlight: [] }), []);

  const run = async () => {
    if (!analysis) return;
    setLoading(true);
    setErr(null);
    try {
      const { cid } = await fetch3D(analysis.canonical);
      const ids = (await fetchConformerIds(cid)).slice(0, Math.min(10, Math.max(1, n)));
      const out = await Promise.all(
        ids.map(async (id) => {
          const sdf = await fetchConformer(id);
          const e = tag(sdf, "PUBCHEM_MMFF94_ENERGY");
          return { id, sdf, energy: e ? Number(e) : null };
        }),
      );
      out.sort((a, b) => (a.energy ?? Infinity) - (b.energy ?? Infinity));
      setList(out);
      setSel(0);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  const minE = list[0]?.energy ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Conformational Analysis" subtitle="Conformer ensembles from PubChem's computed 3D library (OMEGA generation, MMFF94s)." />
      <div className="panel p-4">
        <MoleculeInput compact />
      </div>
      {!analysis ? (
        <EmptyMolecule />
      ) : (
        <>
          <div className="flex items-center gap-2">
            <span className="text-sm">Conformers (1–10)</span>
            <Input type="number" min={1} max={10} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-20" />
            <Button onClick={run} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Retrieve conformers
            </Button>
          </div>
          {err && <ErrorNote>{err} In-browser conformer generation is not available in this build.</ErrorNote>}
          {list.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <Viewer3D sdf={list[sel].sdf} opts={opts} height={460} />
              <div className="panel p-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground">
                      <th className="p-1">#</th>
                      <th className="p-1">MMFF94 E</th>
                      <th className="p-1">ΔE</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((c, i) => (
                      <tr key={c.id} onClick={() => setSel(i)} className={`cursor-pointer ${sel === i ? "bg-accent" : "hover:bg-accent/50"}`}>
                        <td className="p-1">{i + 1}</td>
                        <td className="p-1 font-mono">{c.energy?.toFixed(3) ?? "n/a"}</td>
                        <td className="p-1 font-mono">{c.energy != null ? (c.energy - minE).toFixed(3) : "—"}</td>
                        <td className="p-1">
                          <button aria-label="Download SDF" onClick={(e) => (e.stopPropagation(), downloadText(`conformer_${i + 1}.sdf`, c.sdf))}>
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-muted-foreground">Energies as reported by PubChem (PUBCHEM_MMFF94_ENERGY, kcal/mol).</p>
              </div>
            </div>
          )}
          <Note>
            Force-field energies are model quantities, not experimental thermodynamic values. A small diverse sample of conformers is not guaranteed to
            include the global energy minimum.
          </Note>
        </>
      )}
    </div>
  );
}
