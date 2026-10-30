import { describe, expect, it } from "vitest";
import { angle, distance, hillFormula, lipinski, sdfToXyz, tanimoto, toCSV, veber } from "@/lib/chem";

describe("chem helpers", () => {
  it("builds Hill formulas", () => {
    expect(hillFormula(["C", "C", "O", "H", "H", "H", "H", "H", "H"])).toBe("C2H6O");
    expect(hillFormula(["Na", "Cl"])).toBe("ClNa");
  });
  it("computes Tanimoto", () => {
    expect(tanimoto("1100", "1100")).toBe(1);
    expect(tanimoto("1100", "0011")).toBe(0);
    expect(tanimoto("1110", "0110")).toBeCloseTo(2 / 3);
  });
  it("applies Lipinski thresholds with ≤1 violation allowed", () => {
    const ok = lipinski({ amw: 180, CrippenClogP: 1.3, lipinskiHBD: 1, lipinskiHBA: 4 });
    expect(ok.pass).toBe(true);
    const bad = lipinski({ amw: 800, CrippenClogP: 7, lipinskiHBD: 1, lipinskiHBA: 4 });
    expect(bad.violations).toBe(2);
    expect(bad.pass).toBe(false);
  });
  it("applies Veber thresholds", () => {
    expect(veber({ NumRotatableBonds: 11, tpsa: 50 }).pass).toBe(false);
    expect(veber({ NumRotatableBonds: 3, tpsa: 140 }).pass).toBe(true);
  });
  it("measures geometry", () => {
    expect(distance([0, 0, 0], [3, 4, 0])).toBe(5);
    expect(angle([1, 0, 0], [0, 0, 0], [0, 1, 0])).toBeCloseTo(90);
  });
  it("converts SDF to XYZ", () => {
    const sdf = "t\n\n\n  1  0  0  0  0  0  0  0  0  0999 V2000\n    1.0000    2.0000    3.0000 O   0  0\nM  END\n";
    expect(sdfToXyz(sdf).split("\n")[2]).toContain("O");
  });
  it("escapes CSV", () => {
    expect(toCSV([{ a: "x,y", b: 1 }])).toBe('a,b\n"x,y",1');
  });
});
