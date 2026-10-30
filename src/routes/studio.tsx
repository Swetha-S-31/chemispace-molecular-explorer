import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Minus, Plus, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { EmptyMolecule, ErrorNote, MoleculeInput, MolSvg, Note, PageHeader, SendTo, useCurrentAnalysis } from "@/components/chem/molecule-ui";
import { molSvg } from "@/lib/rdkit";
import { downloadText, downloadUrl } from "@/lib/chem";
import { actions } from "@/lib/store";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "2D Molecule Studio — ChemiSpace" },
      { name: "description", content: "Validate SMILES, render 2D structures with atom indices and functional-group highlighting, export SVG/PNG/MOL." },
      { property: "og:title", content: "2D Molecule Studio — ChemiSpace" },
      { property: "og:description", content: "Validate and render 2D molecular structures." },
    ],
  }),
  component: Studio,
});

export async function svgToPng(svg: string, w: number, h: number): Promise<string> {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement("canvas");
  c.width = w * 2;
  c.height = h * 2;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}

function Studio() {
  const { rd, analysis, current, parseError } = useCurrentAnalysis();
  const [indices, setIndices] = useState(false);
  const [group, setGroup] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const atoms = group != null && analysis ? analysis.functionalGroups[group]?.atoms : [];
  const fileBase = (current?.name || "molecule").replace(/\W+/g, "_");

  const exportSvg = () => {
    const svg = molSvg(rd, analysis!.input, { width: 600, height: 450, indices, atoms })!.replace("<rect", "<rect style='fill:#fff'");
    downloadText(`${fileBase}.svg`, svg, "image/svg+xml");
  };
  const exportPng = async () => {
    const svg = molSvg(rd, analysis!.input, { width: 600, height: 450, indices, atoms })!;
    downloadUrl(`${fileBase}.png`, await svgToPng(svg, 600, 450));
  };

  return (
    <div>
      <PageHeader title="2D Molecule Studio" subtitle="SMILES validation, canonicalization and 2D depiction by RDKit." />
      <div className="panel mb-6 p-4">
        <MoleculeInput />
      </div>
      <Note tone="warning">
        Interactive drawing (Ketcher sketcher) is not integrated yet. Enter structures as SMILES or import MOL/SDF files.
      </Note>
      <div className="mt-6">
        {parseError && <ErrorNote>{parseError}</ErrorNote>}
        {!analysis ? (
          !parseError && <EmptyMolecule />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="panel p-4">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Button size="icon" variant="outline" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}>
                  <Minus className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(3, z + 0.25))}>
                  <Plus className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="outline" aria-label="Fit to view" onClick={() => setZoom(1)}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <div className="ml-2 flex items-center gap-2">
                  <Switch id="idx" checked={indices} onCheckedChange={setIndices} />
                  <Label htmlFor="idx">Atom indices</Label>
                </div>
                <div className="ml-auto flex gap-2">
                  <Button size="sm" variant="outline" onClick={exportSvg}>
                    <Download className="h-4 w-4" /> SVG
                  </Button>
                  <Button size="sm" variant="outline" onClick={exportPng}>
                    <Download className="h-4 w-4" /> PNG
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => downloadText(`${fileBase}.mol`, analysis.molblock)}>
                    <Download className="h-4 w-4" /> MOL
                  </Button>
                </div>
              </div>
              <div className="mol-canvas h-[460px] overflow-auto">
                <div style={{ width: `${zoom * 100}%` }} className="mx-auto">
                  <MolSvg smiles={analysis.input} width={600} height={450} indices={indices} atoms={atoms} />
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="panel space-y-2 p-4 text-sm">
                <div className="text-xs text-muted-foreground">Canonical SMILES</div>
                <div className="break-all font-mono">{analysis.canonical}</div>
                <div className="pt-2 text-xs text-muted-foreground">Formula</div>
                <div>{analysis.formula}</div>
                {analysis.inchikey && (
                  <>
                    <div className="pt-2 text-xs text-muted-foreground">InChIKey</div>
                    <div className="break-all font-mono text-xs">{analysis.inchikey}</div>
                  </>
                )}
                <div className="flex gap-2 pt-3">
                  <Button
                    size="sm"
                    onClick={() => {
                      actions.save(current?.name || analysis.formula, analysis.input, "Default");
                      toast.success("Saved to projects");
                    }}
                  >
                    <Save className="h-4 w-4" /> Save
                  </Button>
                  <SendTo />
                </div>
              </div>
              {analysis.warnings.map((w) => (
                <Note key={w} tone="warning">
                  {w}
                </Note>
              ))}
              <div className="panel p-4">
                <div className="mb-2 text-sm font-medium">Functional groups (click to highlight)</div>
                {analysis.functionalGroups.length === 0 && <p className="text-sm text-muted-foreground">None detected from the built-in SMARTS list.</p>}
                <div className="flex flex-wrap gap-1.5">
                  {analysis.functionalGroups.map((g, i) => (
                    <button
                      key={g.name}
                      onClick={() => setGroup(group === i ? null : i)}
                      className={`rounded-full border px-2.5 py-1 text-xs ${group === i ? "border-warning text-warning" : "border-border text-muted-foreground hover:text-foreground"}`}
                    >
                      {g.name} ×{g.count}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
