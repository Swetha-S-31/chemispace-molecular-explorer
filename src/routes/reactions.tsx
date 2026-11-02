import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorNote, Note, PageHeader, useRDKit } from "@/components/chem/molecule-ui";
import { reactionSvg } from "@/lib/rdkit";
import { downloadText } from "@/lib/chem";

export const Route = createFileRoute("/reactions")({
  head: () => ({
    meta: [
      { title: "Reaction Explorer — ChemiSpace" },
      { name: "description", content: "Validate and render reaction SMILES with reactants, arrow and products." },
      { property: "og:title", content: "Reaction Explorer — ChemiSpace" },
      { property: "og:description", content: "Render reaction SMILES with RDKit." },
    ],
  }),
  component: Reactions,
});

const EX = [
  ["Esterification", "CC(=O)O.OCC>>CC(=O)OCC.O"],
  ["Aspirin synthesis", "OC(=O)c1ccccc1O.CC(=O)OC(C)=O>>CC(=O)Oc1ccccc1C(=O)O.CC(=O)O"],
  ["Diels–Alder", "C=CC=C.C=C>>C1=CCCCC1"],
];

function Reactions() {
  const { rd } = useRDKit();
  const [rxn, setRxn] = useState(EX[0][1]);
  const [svg, setSvg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!rd) return;
    try {
      if (!rxn.includes(">")) throw new Error("Reaction SMILES need the form reactants>agents>products, e.g. A.B>>C.");
      const s = reactionSvg(rd, rxn);
      if (!s) throw new Error("RDKit could not parse this reaction SMILES.");
      setSvg(s);
      setErr(null);
    } catch (e) {
      setSvg(null);
      setErr((e as Error).message);
    }
  }, [rd, rxn]);
  return (
    <div className="space-y-6">
      <PageHeader title="Reaction Explorer" subtitle="Render reaction SMILES (reactants>>products)." />
      <Input value={rxn} onChange={(e) => setRxn(e.target.value)} className="h-11 font-mono" aria-label="Reaction SMILES" />
      <div className="flex flex-wrap gap-2">
        {EX.map(([n, s]) => (
          <Button key={n} size="sm" variant="outline" onClick={() => setRxn(s)}>
            {n}
          </Button>
        ))}
      </div>
      {err && <ErrorNote>{err}</ErrorNote>}
      {svg && (
        <div className="panel p-4">
          <div className="mol-canvas [&_svg]:h-auto [&_svg]:w-full [&_svg]:invert [&_svg]:hue-rotate-180" dangerouslySetInnerHTML={{ __html: svg }} />
          <Button className="mt-3" size="sm" variant="outline" onClick={() => downloadText("reaction.svg", svg, "image/svg+xml")}>
            <Download className="h-4 w-4" /> SVG
          </Button>
        </div>
      )}
      <Note>Rendering a reaction does not mean it is chemically feasible or experimentally validated. Atom-mapping analysis is not implemented.</Note>
    </div>
  );
}
