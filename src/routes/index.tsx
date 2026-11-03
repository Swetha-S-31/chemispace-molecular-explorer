import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BarChart3, Box, Database, GitCompare, PenTool, Search, Upload } from "lucide-react";
import { MoleculeInput, MolSvg } from "@/components/chem/molecule-ui";
import { actions, useStore } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ChemiSpace — Explore Molecules. Understand Chemistry." },
      { name: "description", content: "Load a SMILES, view it in 2D and 3D, compute RDKit descriptors and compare molecules." },
      { property: "og:title", content: "ChemiSpace — Explore Molecules" },
      { property: "og:description", content: "Interactive 2D/3D cheminformatics workspace powered by RDKit." },
    ],
  }),
  component: Dashboard,
});

const QUICK = [
  { to: "/studio", label: "Draw / View 2D", icon: PenTool },
  { to: "/explorer", label: "Explore in 3D", icon: Box },
  { to: "/properties", label: "Analyze Properties", icon: BarChart3 },
  { to: "/compare", label: "Compare Molecules", icon: GitCompare },
  { to: "/studio", label: "Import Structure", icon: Upload },
] as const;

const FEATURES = [
  { to: "/similarity", t: "Similarity search", d: "Morgan fingerprints, Tanimoto ranking and SMARTS substructure matching.", icon: Search },
  { to: "/database", t: "PubChem lookup", d: "Search by name, CID, SMILES, InChIKey or formula with source links.", icon: Database },
  { to: "/compare", t: "Structure–property charts", d: "Sortable tables, scatter and bar charts, CSV export.", icon: GitCompare },
] as const;

function Dashboard() {
  const s = useStore();
  const nav = useNavigate();
  return (
    <div className="space-y-8">
      <section className="hero-bg panel overflow-hidden p-6 md:p-10">
        <p className="text-xs font-medium uppercase tracking-widest text-primary">ChemiSpace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-5xl">
          Explore Molecules. <span className="text-accent-purple">Understand Chemistry.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Enter a SMILES string to validate it with RDKit, render it in 2D and 3D, and compute molecular descriptors.
        </p>
        <div className="mt-6">
          <MoleculeInput onLoaded={() => nav({ to: "/studio" })} />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {QUICK.map(({ to, label, icon: Icon }) => (
          <Link key={label} to={to} className="panel flex items-center gap-3 p-4 text-sm transition-colors hover:border-primary/50">
            <Icon className="h-4 w-4 text-primary" /> {label}
          </Link>
        ))}
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          ["Molecules analysed", s.analyses],
          ["Saved molecules", s.saved.length],
          ["Quizzes taken", s.quiz.length],
        ].map(([l, v]) => (
          <div key={l} className="panel p-5">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="mt-1 text-2xl font-semibold">{v}</div>
            <div className="text-xs text-muted-foreground">in this browser</div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Recent molecules</h2>
        {s.recent.length === 0 ? (
          <div className="panel p-8 text-center text-sm text-muted-foreground">
            Nothing here yet — load an example above to get started.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
            {s.recent.map((r) => (
              <button
                key={r.smiles}
                onClick={() => {
                  actions.setCurrent(r.smiles, r.name);
                  nav({ to: "/studio" });
                }}
                className="panel p-2 text-left transition-colors hover:border-primary/50"
              >
                <MolSvg smiles={r.smiles} width={200} height={150} />
                <div className="truncate px-1 pt-1 text-xs">{r.name || r.smiles}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {FEATURES.map(({ to, t, d, icon: Icon }) => (
          <Link key={t} to={to} className="panel p-5 transition-colors hover:border-primary/50">
            <Icon className="h-5 w-5 text-accent-purple" />
            <div className="mt-3 font-medium">{t}</div>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </Link>
        ))}
      </section>

      <footer className="border-t border-border pt-6 text-center text-sm text-muted-foreground">
        This website was created by <span className="font-medium text-foreground">Hari Hareshwar</span> and{" "}
        <span className="font-medium text-foreground">Swetha</span>.
      </footer>
    </div>
  );
}
