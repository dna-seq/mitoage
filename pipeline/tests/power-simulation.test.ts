import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { HEAD, RHOS, STEPS, betaFor, bhThreshold, detectable, readCells, reading, summarise } from "../power-simulation";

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
  const curve = (...powers: number[]) => powers.map((power, i) => ({ rho: RHOS[i]!, power }));

  test("it interpolates between the two grid points that bracket the target", () => {
    // 0.6 at rho 0.2 and 1.0 at rho 0.3: 0.8 falls exactly halfway.
    expect(detectable(curve(0.05, 0.1, 0.2, 0.4, 0.6, 1, 1))).toBeCloseTo(0.25, 12);
  });

  test("a grid point exactly at the target is that point", () => {
    expect(detectable(curve(0.05, 0.1, 0.2, 0.4, 0.8, 1, 1))).toBe(0.2);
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
    expect(detectable(curve(0.05, 0.1, 0.2, 0.4, 0.6, 1, 1), 0.4)).toBe(0.15);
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
    base.fdr_p_threshold = "0.0173";
    for (const [k, v] of Object.entries(over)) base[k] = String(v);
    return base;
  };

  test("a summary row per scope and model, with the rho = 0 rejection beside it", () => {
    const cells = [
      ...RHOS.map((rho, i) => cell({ rho, pic_reject: i === 0 ? 0.049 : 0.5, power_both: [0.01, 0.05, 0.2, 0.4, 0.6, 1, 1][i]! })),
      ...RHOS.map((rho) => cell({ model: "data", rho, pic_reject: 0.3, power_both: 0.1 })),
    ];
    const [head, ...body] = summarise(cells).trimEnd().split("\n");
    expect(head!.split("\t")).toContain("rho80_power_both");
    expect(body.length).toBe(2);
    const first = new Map(head!.split("\t").map((c, i) => [c, body[0]!.split("\t")[i]!] as const));
    expect(first.get("model")).toBe("model");
    expect(first.get("rho0_pic_reject")).toBe("0.049");
    expect(Number(first.get("rho80_power_both"))).toBeCloseTo(0.25, 6);
    expect(first.get("reading")).toContain("underpowered");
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
