import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { MASS_MINIMUM, lostTo, partialTest, passes, plainTest } from "../mass-attrition";

const OUT = "docs/analyses/review-analyses";
const CALIB = "docs/analyses/pic-calibration/scopes";

function table(path: string) {
  const [head, ...body] = readFileSync(path, "utf8").trimEnd().split("\n");
  const cols = head!.split("\t");
  // By the header's columns, not the line's: the file's last line loses its trailing empty cell to
  // trimEnd, and a row read short would silently shift every column after the gap.
  return body.filter((l) => l !== "").map((l) => {
    const cells = l.split("\t");
    return Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? ""]));
  });
}

describe("which of the two things the mass step did", () => {
  test("a test that survives on the mass-complete species and dies adjusted was killed by the adjustment", () => {
    expect(lostTo(true, true, false)).toBe("adjustment");
  });

  test("a test that dies as soon as the species are restricted was killed by attrition", () => {
    // The adjustment never got the chance: the smaller set already does not show it.
    expect(lostTo(true, false, false)).toBe("attrition");
  });

  test("a test that survives the whole way, or never passed, has nothing to attribute", () => {
    expect(lostTo(true, true, true)).toBe("");
    expect(lostTo(true, false, true)).toBe("");
    expect(lostTo(false, false, false)).toBe("");
    expect(lostTo(false, true, true)).toBe("");
  });

  test("passing means significant and of the species-level sign, as the funnel counts it", () => {
    expect(passes({ r: 0.3, p: 0.01, m: 50 }, 0.4)).toBe(true);
    expect(passes({ r: -0.3, p: 0.01, m: 50 }, 0.4)).toBe(false);   // significant, wrong way
    expect(passes({ r: 0.3, p: 0.06, m: 50 }, 0.4)).toBe(false);    // right way, not significant
    expect(passes({ r: NaN, p: NaN, m: 2 }, 0.4)).toBe(false);      // never computed
  });

  test("a test too small to compute is not a test that failed", () => {
    expect(plainTest([{ cx: 1, cy: 1 }, { cx: 2, cy: 2 }])).toEqual({ r: NaN, p: NaN, m: 2 });
    expect(partialTest([{ cx: 1, cy: 1, cz: 1 }, { cx: 2, cy: 2, cz: 1 }, { cx: 1, cy: 3, cz: 2 }]))
      .toEqual({ r: NaN, p: NaN, m: 3 });
  });

  test("two contrasts in perfect proportion give r = 1 through the origin", () => {
    const got = plainTest([{ cx: 1, cy: 2 }, { cx: 2, cy: 4 }, { cx: 3, cy: 6 }]);
    expect(got.r).toBeCloseTo(1, 12);
    expect(got.m).toBe(3);
  });
});

describe("B4's stored tables", () => {
  const tests = table(join(OUT, "mass-attrition-tests.tsv"));

  test("every test's unadjusted and adjusted tests on the mass-complete species use the same contrasts", () => {
    // The gate the entry fixed before the code: one species list, so one contrast count. The command
    // refuses to write anything when this fails, so a stored table that breaks it means the gate is gone.
    for (const r of tests) expect(r.m_mass).toBe(r.m_adjusted);
  });

  test("the contrast counts and the adjusted correlation reproduce the calibration's own, test by test", () => {
    // The calibration computed `m`, `mass_m` and `mass_r` by another code path on the same build. If this
    // readout disagrees with it, one of the two is wrong and neither number may be read.
    const want = new Map<string, Record<string, string>>();
    for (const f of readdirSync(CALIB).filter((x) => x.endsWith(".tsv"))) {
      for (const r of table(join(CALIB, f))) want.set(`${r.scope}|${r.feature}`, r);
    }
    let checked = 0;
    for (const r of tests) {
      const c = want.get(`${r.scope}|${r.feature}`);
      if (!c) continue;
      expect(r.m_all).toBe(c.m);
      expect(r.m_adjusted).toBe(c.mass_m);
      if (c.mass_r !== "" && r.r_adjusted !== "") {
        expect(Number(r.r_adjusted)).toBeCloseTo(Number(c.mass_r), 4);
      }
      checked++;
    }
    expect(checked).toBeGreaterThan(15000);
  });

  test("a loss is attributed only where the test passed unadjusted and failed adjusted", () => {
    for (const r of tests) {
      if (r.lost_to === "") continue;
      expect(r.passes_all).toBe("yes");
      expect(r.passes_adjusted).toBe("no");
      expect(r.lost_to).toBe(r.passes_mass_species === "yes" ? "adjustment" : "attrition");
    }
  });

  test("the scope table's counts are its own tests', and attrition and adjustment exhaust the losses", () => {
    const scopes = table(join(OUT, "mass-attrition-scopes.tsv"));
    for (const s of scopes) {
      const mine = tests.filter((r) => r.scope === s.scope);
      expect(mine.length).toBe(Number(s.tests));
      const fdr = mine.filter((r) => Number(r.q_value) < 0.05);
      expect(fdr.length).toBe(Number(s.fdr_passes));
      expect(Number(s.lost_to_attrition) + Number(s.lost_to_adjustment)).toBe(Number(s.lost_at_mass_step));
      expect(fdr.filter((r) => r.lost_to === "attrition").length).toBe(Number(s.lost_to_attrition));
      expect(Number(s.under_minimum))
        .toBe(mine.filter((r) => Number(r.n_with_mass) < MASS_MINIMUM).length);
    }
  });

  test("the production minimum is the one the mass test itself uses", () => {
    expect(MASS_MINIMUM).toBe(10);
  });
});
