import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Trash2, Upload, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { MolSvg, Note, PageHeader } from "@/components/chem/molecule-ui";
import { actions, useStore, type SavedMol } from "@/lib/store";
import { downloadText } from "@/lib/chem";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Saved Projects — ChemiSpace" },
      { name: "description", content: "Organize saved molecules into projects; export and import project files." },
      { property: "og:title", content: "Saved Projects — ChemiSpace" },
      { property: "og:description", content: "Your saved molecules and collections." },
    ],
  }),
  component: Projects,
});

function Projects() {
  const { saved, current } = useStore();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [project, setProject] = useState("Default");
  const groups = saved.reduce<Record<string, SavedMol[]>>((g, m) => ((g[m.project] ??= []).push(m), g), {});

  const imp = async (f?: File) => {
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data.molecules)) throw new Error();
      actions.importSaved(data.molecules.filter((m: SavedMol) => typeof m.smiles === "string").map((m: SavedMol) => ({ ...m, id: crypto.randomUUID() })));
      toast.success("Imported");
    } catch {
      toast.error("Not a valid ChemiSpace project file.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Saved Projects" subtitle="Stored in this browser only (local session mode — no account required).">
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => downloadText("chemispace_projects.json", JSON.stringify({ version: 1, molecules: saved }, null, 2), "application/json")}>
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button variant="outline" asChild>
            <label className="cursor-pointer">
              <Upload className="h-4 w-4" /> Import
              <input type="file" accept=".json" className="sr-only" onChange={(e) => imp(e.target.files?.[0])} />
            </label>
          </Button>
        </div>
      </PageHeader>
      {current && (
        <form className="panel flex flex-col gap-2 p-4 sm:flex-row" onSubmit={(e) => (e.preventDefault(), actions.save(name || current.name || current.smiles, current.smiles, project), toast.success("Saved"))}>
          <Input placeholder={`Name for ${current.smiles}`} value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Project" value={project} onChange={(e) => setProject(e.target.value)} className="sm:w-48" />
          <Button type="submit">Save active molecule</Button>
        </form>
      )}
      {saved.length === 0 && <Note>No saved molecules yet. Load one, then save it here or from the 2D Studio.</Note>}
      {Object.entries(groups).map(([p, items]) => (
        <section key={p}>
          <h2 className="mb-2 font-medium">{p}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {items.map((m) => (
              <div key={m.id} className="panel p-2">
                <button className="w-full text-left" onClick={() => (actions.setCurrent(m.smiles, m.name), nav({ to: "/studio" }))}>
                  <MolSvg smiles={m.smiles} width={220} height={160} />
                  <div className="truncate px-1 pt-1 text-sm">{m.name}</div>
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="ghost" className="text-muted-foreground">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {m.name}?</AlertDialogTitle>
                      <AlertDialogDescription>This removes it from this browser.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => actions.removeSaved(m.id)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
