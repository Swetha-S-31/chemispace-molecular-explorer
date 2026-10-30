// Pure, testable cheminformatics helpers (no RDKit dependency).

export function parseMolblockAtoms(molblock: string): { symbols: string[]; bondCount: number } {
  const lines = molblock.split("\n");
  const counts = lines[3] ?? "";
  if (counts.includes("V3000")) {
    const symbols: string[] = [];
    let bondCount = 0;
    let inAtoms = false;
    for (const l of lines) {
      if (l.includes("BEGIN ATOM")) inAtoms = true;
      else if (l.includes("END ATOM")) inAtoms = false;
      else if (inAtoms && l.startsWith("M  V30")) symbols.push(l.trim().split(/\s+/)[3]);
      const m = l.match(/COUNTS\s+\d+\s+(\d+)/);
      if (m) bondCount = Number(m[1]);
    }
    return { symbols, bondCount };
  }
  const nAtoms = parseInt(counts.slice(0, 3), 10) || 0;
  const nBonds = parseInt(counts.slice(3, 6), 10) || 0;
  const symbols: string[] = [];
  for (let i = 0; i < nAtoms; i++) symbols.push((lines[4 + i] ?? "").slice(31, 34).trim());
  return { symbols, bondCount: nBonds };
}

/** Hill-system molecular formula: C first, then H, then alphabetical. */
export function hillFormula(symbols: string[]): string {
  const c: Record<string, number> = {};
  for (const s of symbols) if (s) c[s] = (c[s] ?? 0) + 1;
  const keys = Object.keys(c);
  const order = c.C ? ["C", ...(c.H ? ["H"] : []), ...keys.filter((k) => k !== "C" && k !== "H").sort()] : keys.sort();
  return order.map((k) => k + (c[k] > 1 ? c[k] : "")).join("");
}

export function tanimoto(a: string, b: string): number {
  if (a.length !== b.length) throw new Error("Fingerprints must be the same length");
  let both = 0;
  let either = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] === "1";
    const y = b[i] === "1";
    if (x && y) both++;
    if (x || y) either++;
  }
  return either === 0 ? 0 : both / either;
}

export interface Rule {
  name: string;
  value: number;
  limit: number;
  pass: boolean;
  unit?: string;
}

export function lipinski(d: Record<string, number>): { rules: Rule[]; violations: number; pass: boolean } {
  const rules: Rule[] = [
    { name: "Molecular weight ≤ 500", value: d.amw, limit: 500, pass: d.amw <= 500, unit: "g/mol" },
    { name: "cLogP ≤ 5", value: d.CrippenClogP, limit: 5, pass: d.CrippenClogP <= 5 },
    { name: "H-bond donors ≤ 5", value: d.lipinskiHBD, limit: 5, pass: d.lipinskiHBD <= 5 },
    { name: "H-bond acceptors ≤ 10", value: d.lipinskiHBA, limit: 10, pass: d.lipinskiHBA <= 10 },
  ];
  const violations = rules.filter((r) => !r.pass).length;
  return { rules, violations, pass: violations <= 1 };
}

export function veber(d: Record<string, number>): { rules: Rule[]; pass: boolean } {
  const rules: Rule[] = [
    { name: "Rotatable bonds ≤ 10", value: d.NumRotatableBonds, limit: 10, pass: d.NumRotatableBonds <= 10 },
    { name: "TPSA ≤ 140 Å²", value: d.tpsa, limit: 140, pass: d.tpsa <= 140, unit: "Å²" },
  ];
  return { rules, pass: rules.every((r) => r.pass) };
}

export const FUNCTIONAL_GROUPS = [
  { name: "Hydroxyl (alcohol)", smarts: "[CX4][OX2H]" },
  { name: "Phenol", smarts: "c[OX2H]" },
  { name: "Carboxylic acid", smarts: "[CX3](=O)[OX2H1]" },
  { name: "Ester", smarts: "[#6][CX3](=O)[OX2H0][#6]" },
  { name: "Amide", smarts: "[NX3][CX3](=[OX1])" },
  { name: "Aldehyde", smarts: "[CX3H1](=O)[#6]" },
  { name: "Ketone", smarts: "[#6][CX3](=O)[#6]" },
  { name: "Ether", smarts: "[OD2]([#6])[#6]" },
  { name: "Primary amine", smarts: "[NX3;H2;!$(NC=O)][#6]" },
  { name: "Secondary amine", smarts: "[NX3;H1;!$(NC=O)]([#6])[#6]" },
  { name: "Tertiary amine", smarts: "[NX3;H0;!$(NC=O);!$(N=*)]([#6])([#6])[#6]" },
  { name: "Nitrile", smarts: "[NX1]#[CX2]" },
  { name: "Nitro", smarts: "[$([NX3](=O)=O),$([NX3+](=O)[O-])]" },
  { name: "Halide", smarts: "[#6][F,Cl,Br,I]" },
  { name: "Aromatic ring", smarts: "a1aaaaa1" },
  { name: "Alkene", smarts: "[CX3]=[CX3]" },
  { name: "Alkyne", smarts: "[CX2]#[CX2]" },
  { name: "Thiol", smarts: "[#16X2H]" },
  { name: "Sulfonamide", smarts: "S(=O)(=O)N" },
];

/** A small, explicit list of common reactive/toxicophore alerts. Not PAINS. */
export const STRUCTURAL_ALERTS = [
  { name: "Michael acceptor (α,β-unsaturated carbonyl)", smarts: "[CX3]=[CX3][CX3]=O" },
  { name: "Aldehyde", smarts: "[CX3H1](=O)[#6]" },
  { name: "Epoxide", smarts: "C1OC1" },
  { name: "Aziridine", smarts: "C1NC1" },
  { name: "Acyl halide", smarts: "C(=O)[Cl,Br,I]" },
  { name: "Aromatic nitro", smarts: "c[N+](=O)[O-]" },
  { name: "Azo group", smarts: "[#6]N=N[#6]" },
  { name: "Isocyanate", smarts: "N=C=O" },
  { name: "Peroxide", smarts: "OO" },
];

export const EXAMPLES = [
  { name: "Aspirin", smiles: "CC(=O)Oc1ccccc1C(=O)O" },
  { name: "Caffeine", smiles: "Cn1cnc2c1c(=O)n(C)c(=O)n2C" },
  { name: "Ibuprofen", smiles: "CC(C)Cc1ccc(cc1)[C@@H](C)C(=O)O" },
  { name: "Paracetamol", smiles: "CC(=O)Nc1ccc(O)cc1" },
  { name: "Ethanol", smiles: "CCO" },
  { name: "Benzene", smiles: "c1ccccc1" },
  { name: "Glucose", smiles: "OC[C@H]1OC(O)[C@H](O)[C@@H](O)[C@@H]1O" },
  { name: "Nicotine", smiles: "CN1CCC[C@H]1c1cccnc1" },
  { name: "Dopamine", smiles: "NCCc1ccc(O)c(O)c1" },
  { name: "Penicillin G", smiles: "CC1(C)S[C@@H]2[C@H](NC(=O)Cc3ccccc3)C(=O)N2[C@H]1C(=O)O" },
];

export function toCSV(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

export function sdfToXyz(sdf: string, title = "molecule"): string {
  const lines = sdf.split("\n");
  const n = parseInt(lines[3].slice(0, 3), 10);
  const out: string[] = [String(n), title];
  for (let i = 0; i < n; i++) {
    const l = lines[4 + i];
    const x = parseFloat(l.slice(0, 10));
    const y = parseFloat(l.slice(10, 20));
    const z = parseFloat(l.slice(20, 30));
    const s = l.slice(31, 34).trim();
    out.push(`${s.padEnd(3)} ${x.toFixed(4).padStart(10)} ${y.toFixed(4).padStart(10)} ${z.toFixed(4).padStart(10)}`);
  }
  return out.join("\n") + "\n";
}

type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V) => Math.sqrt(dot(a, a));
export const distance = (a: V, b: V) => norm(sub(a, b));
export function angle(a: V, b: V, c: V) {
  const u = sub(a, b);
  const v = sub(c, b);
  return (Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (norm(u) * norm(v))))) * 180) / Math.PI;
}
export function dihedral(a: V, b: V, c: V, d: V) {
  const b0 = sub(a, b);
  const b1 = sub(c, b);
  const b2 = sub(d, c);
  const n1 = cross(b0, b1);
  const n2 = cross(b1, b2);
  const m1 = cross(n1, [b1[0] / norm(b1), b1[1] / norm(b1), b1[2] / norm(b1)]);
  return (-Math.atan2(dot(m1, n2), dot(n1, n2)) * 180) / Math.PI;
}

export function downloadText(filename: string, text: string, mime = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function downloadUrl(filename: string, url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}
