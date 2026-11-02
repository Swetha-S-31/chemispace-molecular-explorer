import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/chem/molecule-ui";
import { actions, useStore } from "@/lib/store";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Quizzes & Assessments — ChemiSpace" },
      { name: "description", content: "Randomized cheminformatics quizzes with feedback, explanations, timed mode and score history." },
      { property: "og:title", content: "Quizzes — ChemiSpace" },
      { property: "og:description", content: "Test your cheminformatics knowledge." },
    ],
  }),
  component: Quiz,
});

type Q = { q: string; o: string[]; a: number; e: string; lvl: "easy" | "medium" | "hard" };
// Starter question bank (editable). Based on the original assessment plus additions.
const BANK: Q[] = [
  { lvl: "easy", q: "What is the full form of SMILES?", o: ["Simplified Molecular Input Line Entry System", "Standard Molecular Information Language Encoding System", "Simple Molecular Identification and Labeling System"], a: 0, e: "SMILES = Simplified Molecular Input Line Entry System." },
  { lvl: "easy", q: "Which SMILES represents ethanol?", o: ["CCO", "c1ccccc1", "CC(=O)O"], a: 0, e: "Two carbons and a hydroxyl oxygen: CCO." },
  { lvl: "easy", q: "Which SMILES represents benzene?", o: ["c1ccccc1", "CCO", "O=C=O"], a: 0, e: "Six aromatic carbons in a ring." },
  { lvl: "easy", q: "In SMILES, parentheses indicate:", o: ["Branches", "Molecular weight", "Atom colour"], a: 0, e: "Parentheses enclose branches off the main chain." },
  { lvl: "easy", q: "What does HBD mean?", o: ["Hydrogen Bond Donor", "Heavy Bond Descriptor", "Hydrogen Bond Distance"], a: 0, e: "HBD counts N–H/O–H donors." },
  { lvl: "easy", q: "What does HBA mean?", o: ["Hydrogen Bond Acceptor", "Heavy Bond Atom", "Hydrogen Bond Analysis"], a: 0, e: "HBA counts acceptor atoms such as N and O." },
  { lvl: "medium", q: "Which descriptor is associated with lipophilicity?", o: ["LogP", "TPSA", "HBD"], a: 0, e: "LogP is the octanol/water partition coefficient." },
  { lvl: "medium", q: "What does TPSA stand for?", o: ["Topological Polar Surface Area", "Total Pi Surface Area", "Thermal Property Surface Analysis"], a: 0, e: "TPSA sums polar-atom surface contributions." },
  { lvl: "medium", q: "A double bond contains how many π bonds?", o: ["1", "2", "0"], a: 0, e: "One σ + one π." },
  { lvl: "medium", q: "A triple bond contains how many π bonds?", o: ["2", "1", "3"], a: 0, e: "One σ + two π." },
  { lvl: "medium", q: "Which model best shows approximate molecular volume?", o: ["Space filling", "Wireframe", "SMILES text"], a: 0, e: "Space-filling uses van der Waals radii." },
  { lvl: "medium", q: "What does [C@@H] encode in SMILES?", o: ["Tetrahedral stereochemistry", "A charged carbon", "An isotope"], a: 0, e: "@ and @@ specify chirality order." },
  { lvl: "hard", q: "Tanimoto similarity is defined as:", o: ["Shared bits / bits in either", "Shared bits / total length", "Bits in A − bits in B"], a: 0, e: "|A∩B| / |A∪B|." },
  { lvl: "hard", q: "Approximate C–C–C bond angle in an sp3 alkane?", o: ["~109.5°", "~120°", "~180°"], a: 0, e: "Tetrahedral geometry." },
  { lvl: "hard", q: "Veber's criteria limit TPSA to:", o: ["≤ 140 Å²", "≤ 90 Å²", "≤ 500 Å²"], a: 0, e: "TPSA ≤ 140 Å² and ≤ 10 rotatable bonds." },
  { lvl: "hard", q: "What does an ETKDG/force-field 3D model represent?", o: ["A computed conformer", "An X-ray structure", "The guaranteed global minimum"], a: 0, e: "It is one computed geometry, method-dependent." },
];

function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function Quiz() {
  const { quiz: history } = useStore();
  const [lvl, setLvl] = useState<"all" | Q["lvl"]>("all");
  const [timed, setTimed] = useState(false);
  const [qs, setQs] = useState<(Q & { order: number[] })[] | null>(null);
  const [ans, setAns] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [left, setLeft] = useState(0);

  const start = () => {
    const pool = BANK.filter((q) => lvl === "all" || q.lvl === lvl);
    setQs(shuffle(pool).slice(0, 8).map((q) => ({ ...q, order: shuffle(q.o.map((_, i) => i)) })));
    setAns({});
    setDone(false);
    setLeft(timed ? 180 : 0);
  };
  const finish = () => {
    if (!qs) return;
    setDone(true);
    actions.addQuiz({ at: new Date().toISOString(), score: qs.filter((q, i) => ans[i] === q.a).length, total: qs.length, difficulty: lvl });
  };
  useEffect(() => {
    if (!timed || !qs || done) return;
    if (left <= 0) return finish();
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, timed, qs, done]);

  const score = qs ? qs.filter((q, i) => ans[i] === q.a).length : 0;
  return (
    <div className="space-y-6">
      <PageHeader title="Quizzes & Assessments" subtitle="Starter bank of 16 questions; 8 drawn at random per attempt." />
      <div className="panel flex flex-wrap items-center gap-3 p-4">
        {(["all", "easy", "medium", "hard"] as const).map((l) => (
          <Button key={l} size="sm" variant={lvl === l ? "default" : "outline"} onClick={() => setLvl(l)}>
            {l}
          </Button>
        ))}
        <div className="flex items-center gap-2">
          <Switch id="t" checked={timed} onCheckedChange={setTimed} />
          <Label htmlFor="t">Timed (3 min)</Label>
        </div>
        <Button onClick={start} className="ml-auto">
          {qs ? "New quiz" : "Start quiz"}
        </Button>
      </div>
      {qs && (
        <div className="space-y-3">
          {timed && !done && <div className="text-sm text-warning">Time left: {left}s</div>}
          {qs.map((q, i) => (
            <div key={i} className="panel p-4">
              <div className="text-sm font-medium">
                {i + 1}. {q.q}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {q.order.map((j) => {
                  const chosen = ans[i] === j;
                  const v = done ? (j === q.a ? "default" : chosen ? "destructive" : "outline") : chosen ? "secondary" : "outline";
                  return (
                    <Button key={j} size="sm" variant={v} disabled={done} onClick={() => setAns({ ...ans, [i]: j })} className={chosen && !done ? "border-primary" : ""}>
                      {q.o[j]}
                    </Button>
                  );
                })}
              </div>
              {done && <p className={`mt-2 text-xs ${ans[i] === q.a ? "text-success" : "text-destructive"}`}>{q.e}</p>}
            </div>
          ))}
          {!done ? (
            <Button onClick={finish} disabled={Object.keys(ans).length < qs.length}>
              Submit ({Object.keys(ans).length}/{qs.length} answered)
            </Button>
          ) : (
            <div className="panel p-4 text-lg">
              Score: {score}/{qs.length} ({Math.round((score / qs.length) * 100)}%)
            </div>
          )}
        </div>
      )}
      {history.length > 0 && (
        <div className="panel p-4">
          <div className="mb-2 text-sm font-medium">History (this browser)</div>
          {history.slice(0, 10).map((h) => (
            <div key={h.at} className="flex justify-between text-sm text-muted-foreground">
              <span>{new Date(h.at).toLocaleString()}</span>
              <span>
                {h.difficulty} · {h.score}/{h.total}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
