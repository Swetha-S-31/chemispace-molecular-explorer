export interface DescInfo {
  key: string;
  label: string;
  unit?: string;
  def: string;
  why: string;
  digits?: number;
}

export const DESCRIPTORS: DescInfo[] = [
  { key: "amw", label: "Molecular weight", unit: "g/mol", digits: 2, def: "Average mass of the molecule using natural isotope abundances.", why: "Size influences absorption, diffusion and permeability." },
  { key: "exactmw", label: "Exact (monoisotopic) mass", unit: "Da", digits: 4, def: "Mass using the most abundant isotope of each element.", why: "Used to match peaks in high-resolution mass spectrometry." },
  { key: "CrippenClogP", label: "cLogP (Crippen)", digits: 2, def: "Calculated octanol/water partition coefficient (Wildman–Crippen atom contributions).", why: "Estimates lipophilicity, which affects solubility and membrane permeation." },
  { key: "CrippenMR", label: "Molar refractivity", unit: "m³/mol (rel.)", digits: 2, def: "Crippen atom-contribution estimate of molar refractivity.", why: "Relates to polarizability and molecular volume." },
  { key: "tpsa", label: "TPSA", unit: "Å²", digits: 2, def: "Topological polar surface area: summed surface contributions of polar N and O atoms (and attached H).", why: "Correlates with passive membrane and blood–brain-barrier permeation." },
  { key: "lipinskiHBD", label: "H-bond donors (Lipinski)", digits: 0, def: "Count of N–H and O–H groups.", why: "Donors reduce permeability; used in the Rule of Five." },
  { key: "lipinskiHBA", label: "H-bond acceptors (Lipinski)", digits: 0, def: "Count of N and O atoms.", why: "Acceptors affect solubility and permeability; used in the Rule of Five." },
  { key: "NumHBD", label: "H-bond donors (strict)", digits: 0, def: "RDKit pattern-based H-bond donor count.", why: "A more chemically refined donor count than Lipinski's." },
  { key: "NumHBA", label: "H-bond acceptors (strict)", digits: 0, def: "RDKit pattern-based H-bond acceptor count.", why: "A more chemically refined acceptor count." },
  { key: "NumRotatableBonds", label: "Rotatable bonds", digits: 0, def: "Single, non-ring bonds between two non-terminal heavy atoms.", why: "Measures flexibility; used in Veber's oral bioavailability guideline." },
  { key: "FractionCSP3", label: "Fraction Csp3", digits: 3, def: "Fraction of carbon atoms that are sp3 hybridized.", why: "Higher values indicate more 3D, less flat molecules." },
  { key: "NumHeavyAtoms", label: "Heavy atoms", digits: 0, def: "Number of non-hydrogen atoms.", why: "A simple size measure." },
  { key: "NumAtomsWithH", label: "Total atoms (incl. H)", digits: 0, def: "All atoms after adding explicit hydrogens.", why: "Total composition of the molecule." },
  { key: "NumRings", label: "Rings", digits: 0, def: "Number of rings in RDKit's smallest set of smallest rings.", why: "Ring count affects rigidity and shape." },
  { key: "NumAromaticRings", label: "Aromatic rings", digits: 0, def: "Number of aromatic rings.", why: "Many aromatic rings can lower solubility." },
  { key: "NumHeteroatoms", label: "Heteroatoms", digits: 0, def: "Atoms that are not carbon or hydrogen.", why: "Heteroatoms drive polarity and reactivity." },
  { key: "NumAtomStereoCenters", label: "Stereocentres", digits: 0, def: "Number of atoms that are (potential) stereocentres.", why: "Stereochemistry determines 3D shape and biological recognition." },
  { key: "NumAmideBonds", label: "Amide bonds", digits: 0, def: "Number of amide C(=O)–N bonds.", why: "Common in peptides and drugs; relevant for stability." },
  { key: "labuteASA", label: "Labute ASA", unit: "Å²", digits: 2, def: "Approximate accessible surface area (Labute method).", why: "Overall molecular surface estimate." },
];

export function fmt(v: number | undefined, digits = 2): string {
  if (v == null || Number.isNaN(v)) return "—";
  return digits === 0 ? String(Math.round(v)) : v.toFixed(digits);
}
