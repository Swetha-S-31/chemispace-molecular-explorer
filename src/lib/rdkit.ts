// Browser-only RDKit.js (WASM) loader + molecule analysis.
// All calculations come from RDKit's MinimalLib; nothing is hardcoded.
import { hillFormula, parseMolblockAtoms, FUNCTIONAL_GROUPS, STRUCTURAL_ALERTS } from "./chem";

const RDKIT_VERSION = "2025.3.4-1.0.0";
const BASE = `https://unpkg.com/@rdkit/rdkit@${RDKIT_VERSION}/dist`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RD = any;
let loading: Promise<RD> | null = null;

export function loadRDKit(): Promise<RD> {
  if (typeof window === "undefined") return Promise.reject(new Error("RDKit runs in the browser only"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  if (w.RDKit) return Promise.resolve(w.RDKit);
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `${BASE}/RDKit_minimal.js`;
    s.async = true;
    s.onload = () => {
      w.initRDKitModule({ locateFile: () => `${BASE}/RDKit_minimal.wasm` })
        .then((rd: RD) => {
          w.RDKit = rd;
          resolve(rd);
        })
        .catch(reject);
    };
    s.onerror = () => {
      loading = null;
      reject(new Error("Could not download the chemistry engine (RDKit). Check your internet connection."));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export interface Analysis {
  input: string;
  canonical: string;
  formula: string;
  inchi: string | null;
  inchikey: string | null;
  molblock: string;
  numBonds: number;
  fragments: number;
  descriptors: Record<string, number>;
  functionalGroups: { name: string; count: number; atoms: number[] }[];
  alerts: { name: string; atoms: number[] }[];
  warnings: string[];
  fingerprint: string;
  rdkitVersion: string;
}

export type ParseResult = { ok: true; analysis: Analysis } | { ok: false; error: string };

export function analyze(rd: RD, input: string): ParseResult {
  const smi = input.trim();
  if (!smi) return { ok: false, error: "Enter a SMILES string, e.g. CCO for ethanol." };
  if (smi.length > 2000) return { ok: false, error: "Input too long (max 2000 characters)." };
  let mol: RD = null;
  try {
    mol = rd.get_mol(smi);
  } catch {
    mol = null;
  }
  if (!mol || !mol.is_valid()) {
    mol?.delete?.();
    return {
      ok: false,
      error:
        "RDKit could not parse this SMILES. Check for unclosed rings (e.g. c1ccccc1), unbalanced brackets, invalid valences (e.g. 5-bonded carbon) or unknown element symbols.",
    };
  }
  try {
    const descriptors = JSON.parse(mol.get_descriptors()) as Record<string, number>;
    const molblock = mol.get_molblock();
    const withH = mol.add_hs();
    const { symbols, bondCount } = parseMolblockAtoms(withH);
    const heavy = parseMolblockAtoms(molblock);
    let inchi: string | null = null;
    let inchikey: string | null = null;
    try {
      inchi = mol.get_inchi() || null;
      inchikey = inchi ? rd.get_inchikey_for_inchi(inchi) || null : null;
    } catch {
      /* InChI unsupported for this structure */
    }
    const canonical = mol.get_smiles();
    const fragments = canonical.split(".").length;
    const warnings: string[] = [];
    if (fragments > 1)
      warnings.push(
        `Structure has ${fragments} disconnected components (e.g. salt or mixture). Descriptors are computed for the whole input; no salt stripping was applied.`,
      );
    if (/\[\d+[A-Z]/.test(smi)) warnings.push("Isotope labels detected; masses reflect the specified isotopes.");
    if (descriptors.NumUnspecifiedAtomStereoCenters > 0)
      warnings.push(`${descriptors.NumUnspecifiedAtomStereoCenters} stereocentre(s) have unspecified configuration.`);
    if (/[+-]\]/.test(smi)) warnings.push("Charged atoms present; LogP/TPSA heuristics are less reliable for ions.");

    const match = (smarts: string): number[][] => {
      const q = rd.get_qmol(smarts);
      try {
        const res = JSON.parse(mol.get_substruct_matches(q));
        return (Array.isArray(res) ? res : []).map((m: { atoms: number[] }) => m.atoms);
      } catch {
        return [];
      } finally {
        q.delete();
      }
    };
    const functionalGroups = FUNCTIONAL_GROUPS.map((g) => {
      const m = match(g.smarts);
      return { name: g.name, count: m.length, atoms: [...new Set(m.flat())] };
    }).filter((g) => g.count > 0);
    const alerts = STRUCTURAL_ALERTS.map((a) => ({ name: a.name, atoms: [...new Set(match(a.smarts).flat())] })).filter(
      (a) => a.atoms.length > 0,
    );
    const fingerprint = mol.get_morgan_fp(JSON.stringify({ radius: 2, nBits: 2048 }));
    withH && void 0;
    return {
      ok: true,
      analysis: {
        input: smi,
        canonical,
        formula: hillFormula(symbols),
        inchi,
        inchikey,
        molblock,
        numBonds: heavy.bondCount,
        fragments,
        descriptors: { ...descriptors, NumAtomsWithH: symbols.length, NumBondsWithH: bondCount },
        functionalGroups,
        alerts,
        warnings,
        fingerprint,
        rdkitVersion: rd.version(),
      },
    };
  } finally {
    mol.delete();
  }
}

export interface SvgOpts {
  width?: number;
  height?: number;
  atoms?: number[];
  indices?: boolean;
}

export function molSvg(rd: RD, smiles: string, o: SvgOpts = {}): string | null {
  const mol = rd.get_mol(smiles);
  if (!mol || !mol.is_valid()) return null;
  try {
    return mol.get_svg_with_highlights(
      JSON.stringify({
        width: o.width ?? 400,
        height: o.height ?? 300,
        atoms: o.atoms ?? [],
        addAtomIndices: !!o.indices,
        addStereoAnnotation: true,
        clearBackground: false,
        bondLineWidth: 1.6,
        highlightColour: [0.62, 0.45, 0.0],
      }),
    );
  } finally {
    mol.delete();
  }
}

export function substructMatch(rd: RD, smiles: string, smarts: string): { valid: boolean; atoms: number[] } {
  const mol = rd.get_mol(smiles);
  const q = rd.get_qmol(smarts);
  try {
    if (!q || !q.is_valid()) return { valid: false, atoms: [] };
    if (!mol || !mol.is_valid()) return { valid: true, atoms: [] };
    const r = JSON.parse(mol.get_substruct_matches(q));
    return { valid: true, atoms: [...new Set((Array.isArray(r) ? r : []).flatMap((m: { atoms: number[] }) => m.atoms))] as number[] };
  } finally {
    mol?.delete();
    q?.delete();
  }
}

export function reactionSvg(rd: RD, rxn: string, width = 800, height = 260): string | null {
  if (typeof rd.get_rxn !== "function") throw new Error("This RDKit build does not support reactions.");
  const r = rd.get_rxn(rxn);
  if (!r) return null;
  try {
    return r.get_svg(width, height);
  } finally {
    r.delete();
  }
}
