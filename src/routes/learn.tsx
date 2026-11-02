import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MolSvg, PageHeader } from "@/components/chem/molecule-ui";
import { actions } from "@/lib/store";

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Learning Centre — ChemiSpace" },
      { name: "description", content: "Short lessons on cheminformatics, SMILES, descriptors, 3D geometry, fingerprints and drug-likeness." },
      { property: "og:title", content: "Learning Centre — ChemiSpace" },
      { property: "og:description", content: "Cheminformatics lessons with live examples." },
    ],
  }),
  component: Learn,
});

const LESSONS = [
  {
    t: "What is cheminformatics?",
    body: "Cheminformatics applies computing to chemical information: storing structures, calculating properties, searching databases and modelling molecules. It underpins virtual screening, materials discovery and chemical education.",
    ex: { name: "Caffeine", smiles: "Cn1cnc2c1c(=O)n(C)c(=O)n2C" },
    q: { q: "Which is a typical cheminformatics task?", o: ["Similarity searching", "Titration", "Distillation"], a: 0 },
  },
  {
    t: "SMILES notation",
    body: "SMILES writes a molecule as text. Atoms are element symbols (lowercase = aromatic), '=' and '#' are double and triple bonds, parentheses are branches, digits close rings, and @/@@ encode tetrahedral stereochemistry. Example: CCO is ethanol, c1ccccc1 is benzene.",
    ex: { name: "Isobutanol", smiles: "CC(C)CO" },
    q: { q: "In SMILES, ring closures are written with…", o: ["Digits", "Parentheses", "Square brackets"], a: 0 },
  },
  {
    t: "2D versus 3D structures",
    body: "A 2D depiction shows connectivity and stereo wedges but not real geometry. A 3D model assigns coordinates to every atom; computed 3D models come from conformer generation and force-field optimization and depend on the method used.",
    ex: { name: "Ibuprofen", smiles: "CC(C)Cc1ccc(cc1)[C@@H](C)C(=O)O" },
    q: { q: "A computed 3D conformer is…", o: ["One modelled geometry", "The experimental crystal structure", "Always the global minimum"], a: 0 },
  },
  {
    t: "Molecular descriptors",
    body: "Descriptors are numbers computed from structure: molecular weight, cLogP (lipophilicity), TPSA (polar surface), H-bond donors/acceptors, rotatable bonds. They are estimates used for comparison and screening, not measurements.",
    ex: { name: "Paracetamol", smiles: "CC(=O)Nc1ccc(O)cc1" },
    q: { q: "TPSA mainly reflects contributions from…", o: ["Polar N and O atoms", "Carbon atoms", "Aromatic rings"], a: 0 },
  },
  {
    t: "Fingerprints and similarity",
    body: "A fingerprint encodes structural features as bits. Morgan (circular) fingerprints record atom environments up to a radius. The Tanimoto coefficient = shared bits / bits set in either molecule, ranging from 0 to 1.",
    ex: { name: "Dopamine", smiles: "NCCc1ccc(O)c(O)c1" },
    q: { q: "Tanimoto similarity of identical fingerprints is…", o: ["1", "0", "0.5"], a: 0 },
  },
  {
    t: "Drug-likeness screening",
    body: "Lipinski's Rule of Five (MW ≤ 500, cLogP ≤ 5, HBD ≤ 5, HBA ≤ 10) and Veber's criteria (≤ 10 rotatable bonds, TPSA ≤ 140 Å²) flag molecules less likely to be orally absorbed. They are heuristics with many exceptions.",
    ex: { name: "Aspirin", smiles: "CC(=O)Oc1ccccc1C(=O)O" },
    q: { q: "Lipinski allows at most how many violations?", o: ["1", "0", "3"], a: 0 },
  },
];

function Learn() {
  const nav = useNavigate();
  const [ans, setAns] = useState<Record<number, number>>({});
  return (
    <div className="space-y-6">
      <PageHeader title="Learning Centre" subtitle="Short lessons with live RDKit examples." />
      {LESSONS.map((l, i) => (
        <article key={l.t} className="panel grid gap-4 p-5 md:grid-cols-[1fr_220px]">
          <div>
            <div className="text-xs text-primary">Lesson {i + 1}</div>
            <h2 className="text-lg font-semibold">{l.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.body}</p>
            <div className="mt-4 text-sm">{l.q.q}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {l.q.o.map((o, j) => (
                <Button
                  key={o}
                  size="sm"
                  variant={ans[i] === j ? (j === l.q.a ? "default" : "destructive") : "outline"}
                  onClick={() => setAns({ ...ans, [i]: j })}
                >
                  {o}
                </Button>
              ))}
            </div>
            {ans[i] != null && <p className="mt-2 text-xs text-muted-foreground">{ans[i] === l.q.a ? "Correct." : `Not quite — the answer is "${l.q.o[l.q.a]}".`}</p>}
          </div>
          <div>
            <MolSvg smiles={l.ex.smiles} width={240} height={180} />
            <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => (actions.setCurrent(l.ex.smiles, l.ex.name), nav({ to: "/properties" }))}>
              Analyse {l.ex.name}
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
