import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyMolecule, MoleculeInput, MolSvg, PageHeader, useCurrentAnalysis, useRDKit } from "@/components/chem/molecule-ui";
import { analyze, molSvg } from "@/lib/rdkit";
import { downloadText, lipinski, toCSV, veber } from "@/lib/chem";
import { DESCRIPTORS, fmt } from "@/lib/descriptors";
import { useStore } from "@/lib/store";
import { svgToPng } from "./studio";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Exports — ChemiSpace" },
      { name: "description", content: "Generate PDF molecular reports and export CSV, JSON, SVG and MOL files." },
      { property: "og:title", content: "Reports & Exports — ChemiSpace" },
      { property: "og:description", content: "PDF, CSV and JSON molecular reports." },
    ],
  }),
  component: Reports,
});

function Reports() {
  const { rd, analysis, current } = useCurrentAnalysis();
  useRDKit();
  const { compare } = useStore();
  const [author, setAuthor] = useState("");
  const [reg, setReg] = useState("");
  const label = current?.name || analysis?.formula || "molecule";
  const base = label.replace(/\W+/g, "_");

  const json = () => ({
    label,
    student: { name: author || null, roll_no: reg || null },
    generated: new Date().toISOString(),
    software: { rdkit: analysis!.rdkitVersion, app: "ChemiSpace 1.0" },
    methods: "All descriptors computed with RDKit MinimalLib; fingerprints Morgan r=2, 2048 bits.",
    input_smiles: analysis!.input,
    canonical_smiles: analysis!.canonical,
    inchi: analysis!.inchi,
    inchikey: analysis!.inchikey,
    formula: analysis!.formula,
    descriptors: analysis!.descriptors,
    lipinski: lipinski(analysis!.descriptors),
    veber: veber(analysis!.descriptors),
    functional_groups: analysis!.functionalGroups.map((g) => ({ name: g.name, count: g.count })),
    alerts: analysis!.alerts.map((a) => a.name),
    warnings: analysis!.warnings,
  });

  const pdf = async (multi: boolean) => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const mols = multi ? compare : [{ name: label, smiles: analysis!.input }];
    if (!mols.length) return toast.error("Comparison list is empty — add molecules in Structure Comparison.");
    for (let k = 0; k < mols.length; k++) {
      const r = analyze(rd, mols[k].smiles);
      if (!r.ok) continue;
      const a = r.analysis;
      if (k) doc.addPage();
      let y = 50;
      doc.setFontSize(18).text("ChemiSpace Molecular Report", 40, y);
      doc.setFontSize(9).setTextColor(110).text(`Generated ${new Date().toLocaleString()} · RDKit ${a.rdkitVersion}`, 40, (y += 16));
      if (author || reg) doc.text(`Name: ${author}${reg ? `   Roll No.: ${reg}` : ""}`, 40, (y += 12));
      doc.setTextColor(0).setFontSize(13).text(mols[k].name || a.formula, 40, (y += 24));
      const png = await svgToPng(molSvg(rd, a.input, { width: 400, height: 300 })!, 400, 300);
      doc.addImage(png, "PNG", 40, (y += 10), 240, 180);
      doc.setFontSize(8);
      let ty = y + 4;
      [`Formula: ${a.formula}`, `Canonical SMILES: ${a.canonical}`, `InChIKey: ${a.inchikey ?? "n/a"}`].forEach((t) => {
        const lines = doc.splitTextToSize(t, 250);
        doc.text(lines, 300, (ty += 12));
        ty += (lines.length - 1) * 10;
      });
      y += 200;
      doc.setFontSize(11).text("Computed descriptors", 40, y);
      doc.setFontSize(9);
      DESCRIPTORS.forEach((d, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        doc.text(`${d.label}: ${fmt(a.descriptors[d.key], d.digits)} ${d.unit ?? ""}`, 40 + col * 270, y + 16 + row * 13);
      });
      y += 16 + Math.ceil(DESCRIPTORS.length / 2) * 13 + 10;
      const lip = lipinski(a.descriptors);
      const veb = veber(a.descriptors);
      doc.setFontSize(11).text("Drug-likeness screening", 40, y);
      doc.setFontSize(9).text(`Lipinski: ${lip.violations} violation(s) — ${lip.pass ? "pass" : "fail"}.  Veber: ${veb.pass ? "pass" : "fail"}.`, 40, (y += 14));
      doc.text(`Functional groups: ${a.functionalGroups.map((g) => g.name).join(", ") || "none"}`, 40, (y += 12));
      doc.text(`Structural alerts: ${a.alerts.map((g) => g.name).join(", ") || "none"}`, 40, (y += 12));
      a.warnings.forEach((w) => doc.text(doc.splitTextToSize(`Warning: ${w}`, 515), 40, (y += 12)));
      doc.setFontSize(7).setTextColor(110);
      doc.text(
        doc.splitTextToSize(
          "Limitations: all values are computed by RDKit from the input structure and are not experimental measurements. Drug-likeness rules are screening heuristics and do not indicate activity, safety or efficacy.",
          515,
        ),
        40,
        800,
      );
      doc.setTextColor(0);
    }
    doc.save(multi ? "chemispace_multi_report.pdf" : `${base}_report.pdf`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Exports" subtitle="Generate real files from the active molecule." />
      <div className="panel p-4">
        <MoleculeInput compact />
      </div>
      {!analysis ? (
        <EmptyMolecule />
      ) : (
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <div className="panel p-3">
            <MolSvg smiles={analysis.input} width={260} height={200} />
            <div className="px-1 pt-2 text-sm">{label}</div>
          </div>
          <div className="space-y-4">
            <div className="panel grid gap-2 p-4 sm:grid-cols-2">
              <Input placeholder="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} />
              <Input placeholder="Roll number" value={reg} onChange={(e) => setReg(e.target.value)} />
            </div>
            <div className="panel flex flex-wrap gap-2 p-4">
              <Button onClick={() => pdf(false)}>
                <FileDown className="h-4 w-4" /> PDF report
              </Button>
              <Button variant="outline" onClick={() => pdf(true)}>
                Multi-molecule PDF ({compare.length})
              </Button>
              <Button variant="outline" onClick={() => downloadText(`${base}.json`, JSON.stringify(json(), null, 2), "application/json")}>
                JSON
              </Button>
              <Button
                variant="outline"
                onClick={() => downloadText(`${base}_properties.csv`, toCSV([{ label, smiles: analysis.canonical, formula: analysis.formula, ...analysis.descriptors }]), "text/csv")}
              >
                CSV
              </Button>
              <Button variant="outline" onClick={() => downloadText(`${base}.svg`, molSvg(rd, analysis.input, { width: 600, height: 450 })!, "image/svg+xml")}>
                SVG
              </Button>
              <Button variant="outline" onClick={() => downloadText(`${base}.mol`, analysis.molblock)}>
                MOL
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">3D snapshots and 3D structure files are exported from the 3D Explorer.</p>
          </div>
        </div>
      )}
    </div>
  );
}
