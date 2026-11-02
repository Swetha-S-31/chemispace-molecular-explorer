import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ExternalLink, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ErrorNote, MolSvg, PageHeader } from "@/components/chem/molecule-ui";
import { searchPubChem, type Namespace, type PubChemRecord } from "@/lib/pubchem";
import { actions, useStore } from "@/lib/store";

export const Route = createFileRoute("/database")({
  head: () => ({
    meta: [
      { title: "Chemical Database (PubChem) — ChemiSpace" },
      { name: "description", content: "Look up compounds in PubChem by name, CID, SMILES, InChIKey or formula and send them to analysis tools." },
      { property: "og:title", content: "Chemical Database — ChemiSpace" },
      { property: "og:description", content: "PubChem compound lookup." },
    ],
  }),
  component: Database,
});

function Database() {
  const [ns, setNs] = useState<Namespace>("name");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<PubChemRecord[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const { compare } = useStore();

  const go = async () => {
    if (!q.trim()) return setErr("Enter a search term.");
    setLoading(true);
    setErr(null);
    try {
      setRows(await searchPubChem(ns, q.trim()));
    } catch (e) {
      setRows(null);
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Chemical Database" subtitle="Live lookup via PubChem PUG REST (NCBI). Offline? Import MOL/SDF in the 2D Studio instead." />
      <form className="panel flex flex-col gap-2 p-4 sm:flex-row" onSubmit={(e) => (e.preventDefault(), go())}>
        <Select value={ns} onValueChange={(v) => setNs(v as Namespace)}>
          <SelectTrigger className="h-11 sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="cid">PubChem CID</SelectItem>
            <SelectItem value="smiles">SMILES</SelectItem>
            <SelectItem value="inchikey">InChIKey</SelectItem>
            <SelectItem value="formula">Formula</SelectItem>
          </SelectContent>
        </Select>
        <Input className="h-11 flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. caffeine, 2244, C8H10N4O2" />
        <Button className="h-11" type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Search
        </Button>
      </form>
      {err && <ErrorNote>{err}</ErrorNote>}
      <div className="grid gap-4 md:grid-cols-2">
        {rows?.map((r) => (
          <div key={r.cid} className="panel flex gap-4 p-4">
            <div className="w-36 shrink-0">{r.smiles && <MolSvg smiles={r.smiles} width={200} height={160} />}</div>
            <div className="min-w-0 flex-1 space-y-1 text-sm">
              <div className="font-medium">{r.title || r.iupac}</div>
              <div className="text-xs text-muted-foreground">
                CID {r.cid} · {r.formula} · {r.mw} g/mol
              </div>
              <div className="break-all font-mono text-xs text-muted-foreground">{r.inchikey}</div>
              <div className="flex flex-wrap gap-2 pt-2">
                {(["/studio", "/explorer", "/properties"] as const).map((to) => (
                  <Button key={to} size="sm" variant="outline" onClick={() => (actions.setCurrent(r.smiles, r.title), nav({ to }))}>
                    {to.slice(1)}
                  </Button>
                ))}
                <Button size="sm" variant="outline" onClick={() => (actions.setCompare([...compare, { name: r.title, smiles: r.smiles }]), nav({ to: "/compare" }))}>
                  compare
                </Button>
              </div>
              <a href={`https://pubchem.ncbi.nlm.nih.gov/compound/${r.cid}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary">
                Source: PubChem <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
