import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, XCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { EmptyMolecule, ErrorNote, MoleculeInput, MolSvg, Note, PageHeader, SendTo, Term, useCurrentAnalysis } from "@/components/chem/molecule-ui";
import { DESCRIPTORS, fmt } from "@/lib/descriptors";
import { lipinski, veber, type Rule } from "@/lib/chem";

export const Route = createFileRoute("/properties")({
  head: () => ({
    meta: [
      { title: "Molecular Properties & Drug-likeness — ChemiSpace" },
      { name: "description", content: "RDKit-computed descriptors, Lipinski and Veber screening, functional groups and structural alerts." },
      { property: "og:title", content: "Molecular Properties — ChemiSpace" },
      { property: "og:description", content: "Computed descriptors and medicinal-chemistry screening." },
    ],
  }),
  component: Properties,
});

function RuleRow({ r }: { r: Rule }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0">
      <span className="flex items-center gap-2">
        {r.pass ? <CheckCircle2 className="h-4 w-4 text-success" /> : <XCircle className="h-4 w-4 text-destructive" />}
        {r.name}
      </span>
      <span className="font-mono">{fmt(r.value, Number.isInteger(r.value) ? 0 : 2)}</span>
    </div>
  );
}

function Properties() {
  const { analysis, current, parseError } = useCurrentAnalysis();
  const d = analysis?.descriptors;
  const lip = d ? lipinski(d) : null;
  const veb = d ? veber(d) : null;
  return (
    <div>
      <PageHeader title="Molecular Properties" subtitle="All values are computed by RDKit from the structure — they are not experimental measurements." />
      <div className="panel mb-6 p-4">
        <MoleculeInput compact />
      </div>
      {parseError && <ErrorNote>{parseError}</ErrorNote>}
      {!analysis || !d ? (
        <EmptyMolecule />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <div className="panel p-3">
              <MolSvg smiles={analysis.input} width={300} height={240} />
              <div className="px-1 pt-2 text-sm font-medium">{current?.name || analysis.formula}</div>
              <div className="px-1 pb-2 text-xs text-muted-foreground">{analysis.formula}</div>
              <SendTo />
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ["MW", fmt(d.amw), "g/mol"],
                ["cLogP", fmt(d.CrippenClogP), ""],
                ["TPSA", fmt(d.tpsa), "Å²"],
                ["HBD / HBA", `${d.lipinskiHBD} / ${d.lipinskiHBA}`, ""],
                ["Rot. bonds", String(d.NumRotatableBonds), ""],
                ["Fsp3", fmt(d.FractionCSP3, 3), ""],
                ["Rings (arom.)", `${d.NumRings} (${d.NumAromaticRings})`, ""],
                ["Bonds (heavy)", String(analysis.numBonds), ""],
              ].map(([l, v, u]) => (
                <div key={l} className="panel p-4">
                  <div className="text-xs text-muted-foreground">{l}</div>
                  <div className="mt-1 text-xl font-semibold">
                    {v} <span className="text-xs font-normal text-muted-foreground">{u}</span>
                  </div>
                </div>
              ))}
              <div className="panel col-span-2 p-4 md:col-span-4">
                <div className="text-xs text-muted-foreground">Identifiers</div>
                <div className="mt-1 break-all font-mono text-xs">SMILES: {analysis.canonical}</div>
                <div className="break-all font-mono text-xs">InChI: {analysis.inchi ?? "not available"}</div>
                <div className="break-all font-mono text-xs">InChIKey: {analysis.inchikey ?? "not available"}</div>
              </div>
            </div>
          </div>
          {analysis.warnings.map((w) => (
            <Note key={w} tone="warning">
              {w}
            </Note>
          ))}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="panel p-4">
              <div className="mb-2 flex items-center justify-between">
                <Term label="Lipinski Rule of Five" tip="Orally active drugs usually violate no more than one of these four limits." />
                <span className={lip!.pass ? "text-sm text-success" : "text-sm text-destructive"}>
                  {lip!.violations} violation{lip!.violations === 1 ? "" : "s"} — {lip!.pass ? "passes" : "fails"}
                </span>
              </div>
              {lip!.rules.map((r) => (
                <RuleRow key={r.name} r={r} />
              ))}
            </div>
            <div className="panel p-4">
              <div className="mb-2 flex items-center justify-between">
                <Term label="Veber criteria" tip="Rotatable bonds ≤ 10 and TPSA ≤ 140 Å² are associated with good oral bioavailability in rats." />
                <span className={veb!.pass ? "text-sm text-success" : "text-sm text-destructive"}>{veb!.pass ? "passes" : "fails"}</span>
              </div>
              {veb!.rules.map((r) => (
                <RuleRow key={r.name} r={r} />
              ))}
            </div>
            <div className="panel p-4">
              <div className="mb-2 font-medium">Functional groups</div>
              {analysis.functionalGroups.length === 0 ? (
                <p className="text-sm text-muted-foreground">None detected.</p>
              ) : (
                analysis.functionalGroups.map((g) => (
                  <div key={g.name} className="flex justify-between py-1 text-sm">
                    <span>{g.name}</span>
                    <span className="font-mono">{g.count}</span>
                  </div>
                ))
              )}
            </div>
            <div className="panel p-4">
              <div className="mb-2 font-medium">Structural alerts</div>
              {analysis.alerts.length === 0 ? (
                <p className="text-sm text-success">No alerts from the built-in list of 9 reactive-group patterns.</p>
              ) : (
                analysis.alerts.map((a) => (
                  <div key={a.name} className="py-1 text-sm text-warning">
                    {a.name}
                  </div>
                ))
              )}
              <p className="mt-2 text-xs text-muted-foreground">PAINS filtering is not available in this build.</p>
            </div>
          </div>
          <Note>
            Drug-likeness rules are screening heuristics only. They do not demonstrate biological activity, safety, efficacy or clinical suitability. No
            ADME/toxicity predictions are made.
          </Note>

          <div className="panel p-4">
            <div className="mb-2 font-medium">All descriptors</div>
            <Accordion type="multiple">
              {DESCRIPTORS.map((x) => (
                <AccordionItem key={x.key} value={x.key}>
                  <AccordionTrigger className="py-3 text-sm hover:no-underline">
                    <span className="flex w-full justify-between pr-4">
                      <span>{x.label}</span>
                      <span className="font-mono">
                        {fmt(d[x.key], x.digits)} <span className="text-muted-foreground">{x.unit}</span>
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    <p>{x.def}</p>
                    <p className="mt-1">
                      <span className="text-foreground">Why it matters:</span> {x.why}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <p className="mt-3 text-xs text-muted-foreground">Computed with RDKit {analysis.rdkitVersion} (MinimalLib).</p>
          </div>
        </div>
      )}
    </div>
  );
}
