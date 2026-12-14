import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { detectableRhoT, noncentralTPower } from "../lib/stats";
import { HEAD, RHOS, STEPS, betaFor, bhRejectsWith, bhThreshold, detectable, readCells, reading, summarise, withoutOne } from "../power-simulation";

// Real data: the calibration run's own per-scope tables (array job 6489844 from fb54cec on b6c6ec6). Their
// p_value and q_value columns are the real analysis's, written by another code path than the one under test.
const SCOPES_DIR = "docs/analyses/pic-calibration/scopes";

function scopeRows(file: string): { p: number; q: number; scope: string }[] {
  const [head, ...body] = readFileSync(join(SCOPES_DIR, file), "utf8").trimEnd().split("\n");
  const col = new Map(head!.split("\t").map((c, i) => [c, i] as const));
  return body.filter((l) => l !== "").map((l) => {
    const cells = l.split("\t");
    return { scope: cells[col.get("scope")!]!, p: Number(cells[col.get("p_value")!]), q: Number(cells[col.get("q_value")!]) };
  });
}

describe("the scope's own FDR cutoff", () => {
  const files = readdirSync(SCOPES_DIR).filter((f) => f.endsWith(".tsv")).sort();

  test("there are scopes to read", () => {
    expect(files.length).toBeGreaterThan(20);
  });

  test("in every scope the cutoff accepts exactly the tests the build gave q < 0.05", () => {
    let withPasses = 0;
    for (const f of files) {
      const rows = scopeRows(f);
      const t = bhThreshold(rows.map((r) => r.p));
      const byQ = rows.filter((r) => r.q < 0.05).length;
      if (t === null) {
        expect(byQ).toBe(0);
        continue;
      }
      withPasses++;
      // The same rows both ways, not just the same count.
      const inP = new Set(rows.filter((r) => r.p <= t).map((r) => r.p));
      expect(rows.filter((r) => r.q < 0.05).every((r) => inP.has(r.p))).toBe(true);
      expect(rows.filter((r) => r.p <= t).length).toBe(byQ);
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThanOrEqual(0.05);
    }
    expect(withPasses).toBeGreaterThan(10);
  });

  test("the cutoff is the largest p that Benjamini-Hochberg accepts, and no larger", () => {
    // Worked by hand: M = 5, alpha = 0.05, so the bars are .01 .02 .03 .04 .05.
    expect(bhThreshold([0.001, 0.019, 0.5, 0.6, 0.7])).toBe(0.019);
    expect(bhThreshold([0.001, 0.021, 0.5, 0.6, 0.7])).toBe(0.001);
    // A later p that passes its own bar pulls every smaller one in with it (the step-up).
    expect(bhThreshold([0.009, 0.021, 0.029, 0.6, 0.7])).toBe(0.029);
    expect(bhThreshold([0.2, 0.3, 0.4])).toBe(null);
    expect(bhThreshold([])).toBe(null);
    // alpha is honoured.
    expect(bhThreshold([0.009, 0.5], 0.01)).toBe(null);
    expect(bhThreshold([0.004, 0.5], 0.01)).toBe(0.004);
  });
});

describe("the data arm's beta", () => {
  test("beta is zero only at rho zero and grows with rho", () => {
    expect(betaFor(0, 1.3)).toBe(0);
    const bs = [0.05, 0.1, 0.2, 0.5].map((r) => betaFor(r, 1.3));
    for (let i = 1; i < bs.length; i++) expect(bs[i]!).toBeGreaterThan(bs[i - 1]!);
  });

  test("beta puts the intended correlation on the contrasts", () => {
    // The contrast correlation of beta * L + e against L, in expectation over contrasts of variance 1 each:
    // beta * s / sqrt(beta^2 s^2 + 1). Inverting it must give rho back.
    for (const s of [0.6, 1, 2.4]) {
      for (const rho of RHOS) {
        const b = betaFor(rho, s);
        expect((b * s) / Math.sqrt(b * b * s * s + 1)).toBeCloseTo(rho, 12);
      }
    }
  });
});

describe("the smallest rho at 80% power", () => {
  /** A curve written out as its points, so it does not move when the grid does. */
  const at = (...pairs: [number, number][]) => pairs.map(([rho, power]) => ({ rho, power }));
  const curve = (...powers: number[]) => powers.map((power, i) => ({ rho: RHOS[i]!, power }));

  test("it crosses where the test itself crosses, which a straight line in power does not", () => {
    // The all-species contrast test as B1 measured it: 62% at rho = 0.05, 99.6% at 0.10, on 2,145
    // contrasts. What the test's own distribution gives is computed here from the contrast count alone,
    // by a path that shares no code with the interpolation, and the two must agree to a few thousandths.
    // A straight line through the two powers puts the crossing at 0.074, which is 0.014 out.
    const truth = detectableRhoT(2145)!;
    expect(truth).toBeCloseTo(0.0604, 4);
    const got = detectable(at([0.05, 0.62], [0.1, 0.996]))!;
    expect(Math.abs(got - truth)).toBeLessThan(0.003);
  });

  test("the same crossing on a finer grid, where the bracket is tight", () => {
    // Powers of the same test at the grid points added on 2026-12-13, from the noncentral t itself.
    const p = (rho: number) => noncentralTPower(2144, (rho * Math.sqrt(2145)) / Math.sqrt(1 - rho * rho));
    const got = detectable(at([0.05, p(0.05)], [0.06, p(0.06)], [0.07, p(0.07)], [0.08, p(0.08)]))!;
    expect(Math.abs(got - detectableRhoT(2145)!)).toBeLessThan(0.001);
  });

  test("a power of 1 is read as the resolution of the replicates, not as certainty", () => {
    // With 1,000 replicates, 1.0 means "at least 1 - 1/2000", and the crossing sits above where a power
    // of exactly 1 would put it. More replicates move it, and that is the whole of the difference.
    const coarse = detectable(at([0.1, 0.5], [0.2, 1]), 0.8, 1000)!;
    const finer = detectable(at([0.1, 0.5], [0.2, 1]), 0.8, 100000)!;
    expect(coarse).toBeGreaterThan(0.1);
    expect(coarse).toBeLessThan(0.2);
    expect(finer).toBeLessThan(coarse);
  });

  test("a grid point exactly at the target is that point", () => {
    expect(detectable(at([0.05, 0.4], [0.2, 0.8], [0.3, 1]))).toBe(0.2);
  });

  test("a curve that never reaches the target says so instead of extrapolating", () => {
    expect(detectable(curve(0, 0, 0, 0.1, 0.2, 0.4, 0.7))).toBe(Infinity);
  });

  test("a step with no power at all is unknown, not zero", () => {
    expect(detectable([])).toBe(null);
    expect(detectable(curve(NaN, NaN, NaN, NaN, NaN, NaN, NaN))).toBe(null);
  });

  test("the first point already above the target is not interpolated below the grid", () => {
    expect(detectable(curve(0.9, 1, 1, 1, 1, 1, 1))).toBe(0);
  });

  test("the target is a parameter", () => {
    expect(detectable(at([0.1, 0.4], [0.2, 0.4], [0.3, 0.4], [0.4, 0.4]), 0.4)).toBe(0.1);
  });
});

describe("the reading of a scope", () => {
  test("each of the three readings, and unknown kept unknown", () => {
    expect(reading(null, "model")).toContain("no FDR pass");
    expect(reading(Infinity, "data")).toContain("no evolutionary correlation up to 0.50");
    expect(reading(0.2, "model")).toContain("bounded");
    expect(reading(0.2001, "model")).toContain("underpowered");
    expect(reading(0.05, "data")).toContain("bounded");
  });
});

describe("reading a run's cells", () => {
  const cell = (over: Record<string, string | number>) => {
    const base: Record<string, string> = Object.fromEntries(HEAD.map((h) => [h, ""]));
    base.scope = "order:Carnivora";
    base.model = "model";
    base.species = "122";
    base.real_median_n = "123";
    base.contrasts = "121";
    base.fdr_p_threshold = "0.0173";
    for (const [k, v] of Object.entries(over)) base[k] = String(v);
    return base;
  };

  test("a summary row per scope and model, with the rho = 0 rejection beside it", () => {
    const cells = [
      ...RHOS.map((rho, i) => cell({ rho, pic_reject: i === 0 ? 0.049 : 0.5, power_both: rho < 0.25 ? 0.3 : 0.8 })),
      ...RHOS.map((rho) => cell({ model: "data", rho, pic_reject: 0.3, power_both: 0.1 })),
    ];
    const [head, ...body] = summarise(cells).trimEnd().split("\n");
    expect(head!.split("\t")).toContain("rho80_power_both");
    expect(body.length).toBe(2);
    const first = new Map(head!.split("\t").map((c, i) => [c, body[0]!.split("\t")[i]!] as const));
    expect(first.get("model")).toBe("model");
    expect(first.get("rho0_pic_reject")).toBe("0.049");
    // 0.25 is a grid point whose power is the target exactly, so it is read off, not interpolated.
    expect(Number(first.get("rho80_power_both"))).toBeCloseTo(0.25, 6);
    expect(first.get("reading")).toContain("underpowered");
    // The analytic column is of the contrast test alone, worked out from the contrast count beside it.
    expect(Number(first.get("rho80_pic_reject_t"))).toBeCloseTo(detectableRhoT(121)!, 3);
    // The data arm never gets there and is not made to.
    expect(body[1]!.split("\t")[head!.split("\t").indexOf("rho80_power_both")]).toBe(">0.50");
  });

  test("an empty funnel column is left empty, never read as zero power", () => {
    const cells = RHOS.map((rho) => cell({ rho, fdr_p_threshold: "", pic_reject: 0.05, power_both: "" }));
    const line = summarise(cells).trimEnd().split("\n")[1]!.split("\t");
    const head = summarise(cells).trimEnd().split("\n")[0]!.split("\t");
    expect(line[head.indexOf("rho80_power_both")]).toBe("");
    expect(line[head.indexOf("reading")]).toContain("no FDR pass");
  });

  test("a missing column is refused, not filled in", () => {
    const dir = "/tmp/power-sim-test-missing-column";
    const fs = require("node:fs") as typeof import("node:fs");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(join(dir, "a.tsv"), "scope\tmodel\trho\n all\tmodel\t0\n");
    expect(() => readCells(dir)).toThrow("no column reps");
    fs.rmSync(dir, { recursive: true, force: true });
  });

  test("every step the summary reports is a column the run writes", () => {
    for (const s of STEPS) expect(HEAD.includes(s)).toBe(true);
  });
});

describe("the second FDR gate: the simulated p value takes a real feature's slot", () => {
  test("a block where nothing passes still rejects a small enough newcomer", () => {
    // The whole point of the review's finding 9. These five p values pass nothing: BH's largest allowed
    // value is 0.05, and 0.2 is the smallest of them.
    const block = [0.2, 0.3, 0.4, 0.6, 0.9];
    expect(bhThreshold(block)).toBe(null);
    // Replacing one of them with 0.001 gives a block of five whose smallest is 0.001 <= 1/5 * 0.05.
    expect(bhRejectsWith(withoutOne(block, 0.9), 0.001)).toBe(true);
    // And one that is small but not small enough is still refused, so the gate is not simply "always yes".
    expect(bhRejectsWith(withoutOne(block, 0.9), 0.02)).toBe(false);
  });

  test("the block keeps its length: the newcomer replaces, it does not add", () => {
    // With 0.009 added to four others the block is five long and 0.009 <= 1/5 * 0.05 = 0.01 passes.
    expect(bhRejectsWith([0.2, 0.3, 0.4, 0.6], 0.009)).toBe(true);
    // Six long, 1/6 * 0.05 = 0.00833, and the same p value fails. A gate that appended instead of
    // replacing would read the first case as the second.
    expect(bhRejectsWith([0.2, 0.3, 0.4, 0.6, 0.7], 0.009)).toBe(false);
  });

  test("it agrees with the plain cutoff when the newcomer is one of the block's own values", () => {
    // Put each real p value back in the slot it came from: the answer must be the one bhThreshold gives.
    const block = [0.0004, 0.004, 0.02, 0.2, 0.3, 0.44, 0.7, 0.9];
    const sorted = [...block].sort((a, b) => a - b);
    const t = bhThreshold(block)!;
    for (const p of block) expect(bhRejectsWith(withoutOne(sorted, p), p)).toBe(p <= t);
  });

  test("a value equal to the cutoff is rejected, one just above it is not", () => {
    const sorted = [0.2, 0.3, 0.4, 0.6];
    expect(bhRejectsWith(sorted, 0.01)).toBe(true);        // exactly 1/5 * 0.05
    expect(bhRejectsWith(sorted, 0.0100001)).toBe(false);
  });

  test("removing a value that is not in the block is an error, never a silent pass", () => {
    expect(() => withoutOne([0.1, 0.2], 0.3)).toThrow("not in the block");
  });
});

describe("the sequential funnel is its own column", () => {
  test("every step of the funnel is summarised, the two gates side by side", () => {
    for (const s of ["power_fdr", "power_both", "power_pic_mass", "power_funnel",
                     "power_fdr_sub", "power_both_sub", "power_funnel_sub"]) {
      expect(STEPS as readonly string[]).toContain(s);
      expect(HEAD).toContain(s);
    }
  });

  test("the funnel cannot be read as above either step it is made of", () => {
    // Not a property of the code under test but of the quantity: a reader who finds power_funnel above
    // power_both in a stored run has found a bug, and this says so where the columns are defined.
    const dir = "docs/analyses/power-simulation/scopes";
    const files = readdirSync(dir).filter((f) => f.endsWith(".tsv"));
    if (files.length === 0) return;
    // A run stored before the column existed is not a failure of this rule; it is a run that cannot be
    // asked. Said out loud rather than passed over as if it had been checked.
    const head = readFileSync(join(dir, files[0]!), "utf8").split("\n")[0]!.split("\t");
    if (!head.includes("power_funnel")) {
      console.log(`${files[0]}: stored before power_funnel existed, so the stored run is not checked here`);
      return;
    }
    for (const c of readCells(dir)) {
      if (c.power_funnel === "" || c.power_both === "") continue;
      expect(Number(c.power_funnel)).toBeLessThanOrEqual(Number(c.power_both) + 1e-12);
      expect(Number(c.power_funnel)).toBeLessThanOrEqual(Number(c.power_pic_mass) + 1e-12);
    }
  });
});

describe("the reading of a scope the frozen cutoff cannot answer", () => {
  test("it reports what the second gate found instead of saying there is nothing to measure", () => {
    expect(reading(null, "model", 0.34)).toContain("0.34");
    expect(reading(null, "model", 0.34)).toContain("taking a real slot");
    expect(reading(null, "data", Infinity)).toContain("nothing up to 0.50");
    // Only when neither gate has a number is there nothing to measure.
    expect(reading(null, "model", null)).toBe("no FDR pass in this scope, and no funnel either way");
    // And the frozen cutoff still governs where it exists.
    expect(reading(0.15, "model", 0.34)).toContain("0.15");
  });
});
