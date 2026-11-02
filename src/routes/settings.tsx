import { createFileRoute } from "@tanstack/react-router";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { PageHeader, useRDKit } from "@/components/chem/molecule-ui";
import { actions } from "@/lib/store";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings & Help — ChemiSpace" },
      { name: "description", content: "How ChemiSpace works, engine versions, limitations and local data controls." },
      { property: "og:title", content: "Settings & Help — ChemiSpace" },
      { property: "og:description", content: "Help, versions and data controls." },
    ],
  }),
  component: Settings,
});

function Settings() {
  const { rd } = useRDKit();
  return (
    <div className="space-y-6">
      <PageHeader title="Settings & Help" />
      <div className="panel space-y-3 p-5 text-sm text-muted-foreground">
        <h2 className="font-medium text-foreground">How it works</h2>
        <p>Chemistry runs in your browser with RDKit (WebAssembly) {rd ? `v${rd.version()}` : "(loading…)"}. 3D viewing uses 3Dmol.js. Database lookups and 3D conformers come from PubChem.</p>
        <h2 className="pt-2 font-medium text-foreground">Known limitations</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>No interactive structure sketcher yet — use SMILES or MOL/SDF import.</li>
          <li>3D models and conformers require the compound to exist in PubChem; no in-browser ETKDG embedding/MMFF optimization.</li>
          <li>PAINS filters, ADME/toxicity predictions, PDB/MOL2/PLY export and reaction atom-mapping are not implemented.</li>
          <li>Data is saved only in this browser; there are no accounts.</li>
        </ul>
      </div>
      <div className="panel flex items-center justify-between p-5">
        <div>
          <div className="font-medium">Clear local data</div>
          <div className="text-sm text-muted-foreground">Removes saved molecules, history and quiz results.</div>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Clear</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear all local data?</AlertDialogTitle>
              <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => actions.clearAll()}>Clear</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
