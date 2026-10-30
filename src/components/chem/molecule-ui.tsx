import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, Atom, Box, FlaskConical, Info, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { analyze, loadRDKit, molSvg, type Analysis, type SvgOpts } from "@/lib/rdkit";
import { EXAMPLES } from "@/lib/chem";
import { actions, useStore } from "@/lib/store";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useRDKit(): { rd: any; error: string | null } {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rd, setRd] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    loadRDKit().then(setRd, (e) => setError(String(e.message ?? e)));
  }, []);
  return { rd, error };
}

/** Analysis of the shared current molecule. */
export function useCurrentAnalysis() {
  const { rd, error } = useRDKit();
  const { current } = useStore();
  const res = useMemo(() => (rd && current ? analyze(rd, current.smiles) : null), [rd, current]);
  return { rd, engineError: error, current, analysis: res?.ok ? res.analysis : null, parseError: res && !res.ok ? res.error : null };
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function MolSvg({ smiles, className = "", ...o }: { smiles: string; className?: string } & SvgOpts) {
  const { rd, error } = useRDKit();
  const svg = useMemo(() => (rd ? molSvg(rd, smiles, o) : null), [rd, smiles, o.width, o.height, o.indices, JSON.stringify(o.atoms)]);
  if (error) return <div className="text-sm text-destructive">{error}</div>;
  if (!rd) return <Skeleton className={`aspect-[4/3] w-full ${className}`} />;
  if (!svg) return <div className="p-4 text-sm text-muted-foreground">Cannot render this structure.</div>;
  return (
    <div
      className={`[&_svg]:h-auto [&_svg]:w-full [&_svg]:invert [&_svg]:hue-rotate-180 ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
export function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warning" }) {
  const c = tone === "warning" ? "border-warning/40 bg-warning/10 text-warning" : "border-info/30 bg-info/10 text-info";
  return (
    <div className={`flex gap-2 rounded-lg border p-3 text-sm ${c}`}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function Term({ label, tip }: { label: string; tip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger className="cursor-help underline decoration-muted-foreground/50 decoration-dotted underline-offset-4">
        {label}
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{tip}</TooltipContent>
    </Tooltip>
  );
}

function readMolFile(file: File): Promise<string> {
  if (file.size > 2_000_000) return Promise.reject(new Error("File too large (max 2 MB)."));
  if (!/\.(mol|sdf|sd)$/i.test(file.name)) return Promise.reject(new Error("Only .mol and .sdf files are supported."));
  return file.text();
}

/** SMILES input that validates with RDKit and sets the shared current molecule. */
export function MoleculeInput({ onLoaded, compact = false }: { onLoaded?: (a: Analysis) => void; compact?: boolean }) {
  const { rd, error: engineError } = useRDKit();
  const { current } = useStore();
  const [value, setValue] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (current) {
      setValue(current.smiles);
      setName(current.name);
    }
  }, [current?.smiles]);

  const submit = (smi = value, nm = name) => {
    if (!rd) return;
    const r = analyze(rd, smi);
    if (!r.ok) return setError(r.error);
    setError(null);
    actions.setCurrent(r.analysis.input, nm);
    onLoaded?.(r.analysis);
  };

  const onFile = async (f?: File) => {
    if (!f || !rd) return;
    try {
      const text = await readMolFile(f);
      const block = text.split("$$$$")[0];
      const mol = rd.get_mol(block);
      if (!mol || !mol.is_valid()) throw new Error("RDKit could not read the first structure in this file.");
      const smi = mol.get_smiles();
      mol.delete();
      const title = block.split("\n")[0].trim() || f.name.replace(/\.\w+$/, "");
      setValue(smi);
      setName(title);
      submit(smi, title);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-3">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Input
          aria-label="SMILES"
          placeholder="Enter SMILES, e.g. CC(=O)Oc1ccccc1C(=O)O"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-11 flex-1 font-mono"
        />
        {!compact && (
          <Input aria-label="Label" placeholder="Label (optional)" value={name} onChange={(e) => setName(e.target.value)} className="h-11 sm:w-44" />
        )}
        <Button type="submit" className="h-11" disabled={!rd}>
          {!rd ? <Loader2 className="h-4 w-4 animate-spin" /> : <FlaskConical className="h-4 w-4" />}
          Load molecule
        </Button>
        <Button asChild variant="outline" className="h-11">
          <label className="cursor-pointer">
            <Upload className="h-4 w-4" /> MOL/SDF
            <input type="file" accept=".mol,.sdf,.sd" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
        </Button>
      </form>
      {engineError && <ErrorNote>{engineError}</ErrorNote>}
      {error && <ErrorNote>{error}</ErrorNote>}
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLES.map((e) => (
          <button
            key={e.name}
            type="button"
            onClick={() => {
              setValue(e.smiles);
              setName(e.name);
              submit(e.smiles, e.name);
            }}
            className="rounded-full border border-border bg-secondary px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
          >
            {e.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EmptyMolecule() {
  return (
    <div className="panel flex flex-col items-center gap-3 p-10 text-center">
      <Atom className="h-8 w-8 text-primary" />
      <p className="text-sm text-muted-foreground">No molecule loaded yet. Enter a SMILES above or pick an example.</p>
    </div>
  );
}

export function SendTo() {
  const nav = useNavigate();
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => nav({ to: "/explorer" })}>
        <Box className="h-4 w-4" /> 3D
      </Button>
      <Button size="sm" variant="outline" asChild>
        <Link to="/properties">Properties</Link>
      </Button>
      <Button size="sm" variant="outline" asChild>
        <Link to="/reports">Report</Link>
      </Button>
    </div>
  );
}
