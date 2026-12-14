import { describe, expect, test } from "bun:test";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REVERSED, SCOPES_DIR, boundedTables, dominanceTables, fisherInterval, jointTable, populationMismatch, readDetectable, readScope, readScopeTests, readScopes, reading, toTsv, verdictFor } from "../review-analyses";

// Real data: the calibration run's own per-scope tables, and the summary that run wrote from them.
const SUMMARY = "docs/analyses/pic-calibration/summary.tsv";
const rows = readScopes(SCOPES_DIR);

/** docs/analyses/pic-calibration/summary.tsv, by scope. Written by pic-calibration.ts, not by the code under test. */
function summary(): Map<string, Map<string, string>> {
  const [head, ...body] = readFileSync(SUMMARY, "utf8").trimEnd().split("\n");
  const cols = head!.split("\t");
  const out = new Map<string, Map<string, string>>();
  for (const line of body) {
    const cells = line.split("\t");
    const m = new Map(cols.map((c, i) => [c, cells[i] ?? ""] as const));
    out.set(cells[0]!, m);
  }
  return out;
}

describe("A1: the counts are Table 3's counts", () => {
  const sum = summary();

  test("every scope of the calibration run is read", () => {
    const files = readdirSync(SCOPES_DIR).filter((f) => f.endsWith(".tsv"));
    expect(rows.length).toBe(files.length);
    expect(new Set(rows.map((r) => r.scope)).size).toBe(rows.length);
    expect(new Set(rows.map((r) => r.scope))).toEqual(new Set(sum.keys()));
  });

  test("tests, FDR, Both, Both (sign-flip) and PIC + mass agree with the calibration run's own summary", () => {
    for (const r of rows) {
      const s = sum.get(r.scope)!;
      expect([r.scope, r.tests]).toEqual([r.scope, Number(s.get("tests"))]);
      expect([r.scope, r.fdr]).toEqual([r.scope, Number(s.get("fdr"))]);
      expect([r.scope, r.bothT]).toEqual([r.scope, Number(s.get("both_t"))]);
      expect([r.scope, r.bothSignflip]).toEqual([r.scope, Number(s.get("both_signflip"))]);
      expect([r.scope, r.picMass]).toEqual([r.scope, Number(s.get("both_pic_mass"))]);
    }
  });

  test("All three is a subset of Both and of PIC + mass, and is smaller than neither alone can make it", () => {
    for (const r of rows) {
      expect(r.bothAndMass).toBeLessThanOrEqual(r.bothT);
      expect(r.bothAndMass).toBeLessThanOrEqual(r.picMass);
      // Inclusion-exclusion over the FDR-passing tests: neither count can hide more than the FDR set holds.
      expect(r.bothAndMass).toBeGreaterThanOrEqual(Math.max(0, r.bothT + r.picMass - r.fdr));
    }
  });
});

describe("A1: the chance bounds", () => {
  test("each bound is the half-sum over the FDR-passing tests, recomputed here from the file", () => {
    for (const file of readdirSync(SCOPES_DIR).filter((f) => f.endsWith(".tsv")).sort()) {
      const text = readFileSync(join(SCOPES_DIR, file), "utf8");
      const [head, ...body] = text.trimEnd().split("\n");
      const col = new Map(head!.split("\t").map((c, i) => [c, i] as const));
      let bm = 0;
      let shuffled = 0;
      let passingWithoutNull = 0;
      for (const line of body) {
        const cells = line.split("\t");
        const at = (c: string) => Number(cells[col.get(c)!] === "" ? NaN : cells[col.get(c)!]);
        if (!(at("q_value") < 0.05)) continue;
        const b = at("bm_reject");
        const p = at("perm_reject");
        if (!Number.isFinite(b) || !Number.isFinite(p)) { passingWithoutNull += 1; continue; }
        bm += b / 2;
        shuffled += p / 2;
      }
      const r = rows.find((x) => x.scope === readScope(text).scope)!;
      expect([file, r.chanceBm]).toEqual([file, bm]);
      expect([file, r.chanceShuffled]).toEqual([file, shuffled]);
      expect([file, r.fdrWithoutNull]).toEqual([file, passingWithoutNull]);
    }
  });

  test("a bound is a count of tests: never negative, never above the FDR-passing tests it sums over", () => {
    for (const r of rows) {
      expect(r.chanceLower).toBeGreaterThanOrEqual(0);
      expect(r.chanceUpper).toBeGreaterThanOrEqual(0);
      expect(r.chanceUpper).toBeLessThanOrEqual(r.fdr);
      expect(r.chanceLower).toBeLessThanOrEqual(r.fdr);
    }
  });

  test("the bracket is taken as it falls, and the column says which null gave the upper bound", () => {
    for (const r of rows) {
      expect([r.scope, r.chanceUpper]).toEqual([r.scope, Math.max(r.chanceBm, r.chanceShuffled)]);
      expect([r.scope, r.chanceLower]).toEqual([r.scope, Math.min(r.chanceBm, r.chanceShuffled)]);
      const named = r.upperFrom === "shuffled" ? r.chanceShuffled : r.upperFrom === "Brownian" ? r.chanceBm : r.chanceUpper;
      expect([r.scope, named]).toEqual([r.scope, r.chanceUpper]);
      if (r.chanceBm === r.chanceShuffled) expect(r.upperFrom).toBe("equal");
    }
  });

  test("a scope where the Brownian null rejects more than the shuffle is read from the Brownian one", () => {
    const head = "scope\tfeature\tpearson_r\tq_value\tpic_r\tpic_p_value\tsignflip_p\tbm_reject\tperm_reject\tmass_r\tmass_p";
    const r = readScope([head, "s\tf1\t-0.3\t0.001\t-0.2\t0.01\t0.01\t0.40\t0.08\t-0.1\t0.2"].join("\n"));
    expect(r.chanceBm).toBeCloseTo(0.2, 12);
    expect(r.chanceShuffled).toBeCloseTo(0.04, 12);
    expect(r.chanceUpper).toBeCloseTo(0.2, 12);
    expect(r.upperFrom).toBe("Brownian");
  });

  test("the share is the upper bound over the observed count, and is empty where there is nothing to divide", () => {
    for (const r of rows) {
      if (r.bothT === 0) expect(r.upperShare).toBeNull();
      else expect(r.upperShare).toBeCloseTo(r.chanceUpper / r.bothT, 12);
    }
  });
});

describe("A1: a test with no recorded null is kept out of the sums, not read as zero", () => {
  const head = "scope\tfeature\tpearson_r\tq_value\tpic_r\tpic_p_value\tsignflip_p\tbm_reject\tperm_reject\tmass_r\tmass_p";
  // Two FDR-passing tests, both passing the contrast test with the species-level sign. The second has no
  // null recorded: its calibration row never ran.
  const withNull = "s\tf1\t-0.3\t0.001\t-0.2\t0.01\t0.01\t0.05\t0.30\t-0.1\t0.2";
  const noNull = "s\tf2\t-0.3\t0.001\t-0.2\t0.01\t0.01\t\t\t-0.1\t0.2";

  test("it still counts in the FDR and Both totals", () => {
    const r = readScope([head, withNull, noNull].join("\n"));
    expect(r.fdr).toBe(2);
    expect(r.bothT).toBe(2);
  });

  test("it is named, and the bounds come from the one test that has a null", () => {
    const r = readScope([head, withNull, noNull].join("\n"));
    expect(r.fdrWithoutNull).toBe(1);
    expect(r.chanceLower).toBeCloseTo(0.025, 12);
    expect(r.chanceUpper).toBeCloseTo(0.15, 12);
  });

  test("dropping the test that has a null leaves bounds of zero, which is why the count beside them is needed", () => {
    const r = readScope([head, noNull].join("\n"));
    expect(r.fdrWithoutNull).toBe(1);
    expect(r.chanceUpper).toBe(0);
    expect(r.bothT).toBe(1);
  });

  test("a file missing a column the reading needs is refused, not read around", () => {
    expect(() => readScope(`scope\tfeature\tpearson_r\tq_value\ns\tf1\t-0.3\t0.001`)).toThrow("no column pic_r");
    expect(() => readScope("")).toThrow();
  });
});

describe("A1: the reading was fixed before the run", () => {
  test("under a fifth stands, half or more is not interpreted, between them has no rule", () => {
    expect(reading(100, 19.9)).toBe("count stands, bound beside it");
    expect(reading(100, 20)).toBe("between the plan's two rules: no reading was fixed for this");
    expect(reading(100, 49.9)).toBe("between the plan's two rules: no reading was fixed for this");
    expect(reading(100, 50)).toBe("count not interpreted");
    expect(reading(100, 500)).toBe("count not interpreted");
  });

  test("no Both passes is said as that, never as a count that stands", () => {
    expect(reading(0, 0)).toBe("no Both passes to interpret");
    expect(reading(0, 3)).toBe("no Both passes to interpret");
  });

  test("every scope of the real run gets one of the four readings", () => {
    const allowed = new Set(["count stands, bound beside it", "count not interpreted", "between the plan's two rules: no reading was fixed for this", "no Both passes to interpret"]);
    for (const r of rows) expect([r.scope, allowed.has(r.reading)]).toEqual([r.scope, true]);
  });
});

describe("A1: the table it writes", () => {
  const tsv = toTsv(rows);
  const lines = tsv.trimEnd().split("\n");

  test("one header, one row per scope, one marked sum", () => {
    expect(lines.length).toBe(rows.length + 2);
    expect(lines[0]!.split("\t")[0]).toBe("scope");
    expect(lines[lines.length - 1]!.split("\t")[0]).toBe("(sum over the scopes)");
    for (const l of lines) expect(l.split("\t").length).toBe(lines[0]!.split("\t").length);
  });

  test("the sum row adds the scopes' own cells", () => {
    const head = lines[0]!.split("\t");
    const cells = lines[lines.length - 1]!.split("\t");
    const at = (c: string) => Number(cells[head.indexOf(c)]);
    expect(at("both")).toBe(rows.reduce((s, r) => s + r.bothT, 0));
    expect(at("chance_upper")).toBeCloseTo(rows.reduce((s, r) => s + r.chanceUpper, 0), 1);
    expect(at("chance_brownian")).toBeCloseTo(rows.reduce((s, r) => s + r.chanceBm, 0), 1);
    expect(at("both_and_mass")).toBe(rows.reduce((s, r) => s + r.bothAndMass, 0));
  });
});

// ---------------------------------------------------------------- B2: bounded or inconclusive

describe("B2: the interval of a contrast correlation", () => {
  test("it is Fisher's interval, checked against a worked example", () => {
    // r = 0.5 on a Pearson correlation of 28 observations (df 26) is the textbook (0.156, 0.736). The
    // contrast test's df is m - 1, so the same df is m = 27 contrasts.
    const ci = fisherInterval(0.5, 27)!;
    expect(ci.lo).toBeCloseTo(0.156, 3);
    expect(ci.hi).toBeCloseTo(0.736, 3);
  });

  test("it is symmetric in sign and contains r", () => {
    const pos = fisherInterval(0.3, 50)!;
    const neg = fisherInterval(-0.3, 50)!;
    expect(neg.lo).toBeCloseTo(-pos.hi, 12);
    expect(neg.hi).toBeCloseTo(-pos.lo, 12);
    expect(pos.lo).toBeLessThan(0.3);
    expect(pos.hi).toBeGreaterThan(0.3);
  });

  test("it narrows as the contrasts grow", () => {
    const wide = fisherInterval(0.2, 10)!;
    const narrow = fisherInterval(0.2, 500)!;
    expect(narrow.hi - narrow.lo).toBeLessThan(wide.hi - wide.lo);
  });

  test("too few contrasts or an impossible r is no interval, not a guess", () => {
    expect(fisherInterval(0.5, 3)).toBe(null);
    expect(fisherInterval(1, 50)).toBe(null);
    expect(fisherInterval(NaN, 50)).toBe(null);
  });
});

describe("B2: the tests it reads", () => {
  const files = readdirSync(SCOPES_DIR).filter((f) => f.endsWith(".tsv")).sort();
  const byScope = new Map(rows.map((r) => [r.scope, r] as const));

  test("every scope's lost tests are exactly its FDR passes that are not Both", () => {
    for (const f of files) {
      const read = readScopeTests(readFileSync(join(SCOPES_DIR, f), "utf8"));
      const cal = byScope.get(read.scope)!;
      expect(read.rows.length + read.tooFewContrasts).toBe(cal.fdr - cal.bothT);
    }
  });

  test("each row's interval contains its contrast correlation", () => {
    for (const f of files) {
      for (const r of readScopeTests(readFileSync(join(SCOPES_DIR, f), "utf8")).rows) {
        expect(r.lo).toBeLessThanOrEqual(r.picR);
        expect(r.hi).toBeGreaterThanOrEqual(r.picR);
        expect(r.maxAbs).toBeGreaterThanOrEqual(Math.abs(r.picR));
      }
    }
  });

  test("a missing column is refused, not filled in", () => {
    expect(() => readScopeTests("scope\tfeature\n all\tx\n")).toThrow("no column n");
    expect(() => readScopeTests("scope\tfeature\tn\n all\tx\t10\n")).toThrow("no column m");
  });
});

describe("B2: reading B1's detectable sizes", () => {
  const write = (text: string) => {
    const path = `/tmp/review-analyses-detectable-${Math.random().toString(36).slice(2)}.tsv`;
    writeFileSync(path, text);
    return path;
  };

  const DET_HEAD = "scope\tmodel\tspecies\treal_median_n\trho80_pic_reject\trho80_power_both\n";

  test("the contrast step and the whole funnel are read apart, and each can be unknown", () => {
    const p = write(
      DET_HEAD +
        "all\tdata\t2145\t2174\t0.074\t>0.50\nall\tmodel\t2145\t2174\t0.069\t0.301\nx\tdata\t40\t38\t\t\n",
    );
    const det = readDetectable(p);
    // The verdict column is the contrast step's; the funnel's is kept beside it, not merged into it.
    expect(det.get("all")!.get("data")!.contrast).toBe(0.074);
    expect(det.get("all")!.get("data")!.funnel).toBe(Infinity);
    expect(det.get("all")!.get("model")!.contrast).toBe(0.069);
    expect(det.get("all")!.get("data")!.species).toBe(2145);
    expect(det.get("all")!.get("data")!.realMedianN).toBe(2174);
    expect(det.get("x")!.get("data")!.contrast).toBe(null);
    expect(det.get("x")!.get("data")!.funnel).toBe(null);
    rmSync(p);
  });

  test("a missing column is refused", () => {
    const p = write("scope\tmodel\trho80_pic_reject\n all\tdata\t0.1\n");
    expect(() => readDetectable(p)).toThrow("no column rho80_power_both");
    rmSync(p);
  });

  test("the population the power run simulated must be the one the calibration tested", () => {
    const det = (species: number, realMedianN: number) => ({
      contrast: 0.1, funnel: 0.3, species, realMedianN,
    });
    // The calibration of 2026-12-12 read against the power run beside it: 2,174 species per test against
    // 2,146, and a test of 2,182 contrasts where the simulation had 2,146 species to give them.
    expect(populationMismatch("all", { medianN: 2174, maxM: 2182 }, det(2146, 2145)))
      .toContain("2146 species cannot give");
    // The count alone differing is enough; it need not be impossible to be wrong.
    expect(populationMismatch("Mammalia", { medianN: 615, maxM: 600 }, det(610, 610)))
      .toContain("the calibration's median species per test is 615");
    // The same run against itself passes: more contrasts than species is the impossibility, and one
    // contrast fewer than species is what a tree of that many tips actually gives.
    expect(populationMismatch("all", { medianN: 2174, maxM: 2173 }, det(2174, 2174))).toBe(null);
    // What is not known is not a mismatch.
    expect(populationMismatch("x", { medianN: NaN, maxM: NaN }, det(50, 50))).toBe(null);
  });
});

describe("B2: the verdict of one test", () => {
  test("a scope whose test sees nothing up to the grid's top bounds nothing", () => {
    // The interval does lie inside an infinite detectable size; that is not a result, and is not called one.
    expect(verdictFor(0.1, Infinity)).toContain("nothing is bounded");
    expect(verdictFor(0.49, Infinity)).toContain("nothing is bounded");
  });

  test("bounded and inconclusive turn on the detectable size, and unknown stays unknown", () => {
    expect(verdictFor(0.1, 0.124)).toBe("bounded");
    expect(verdictFor(0.124, 0.124)).toBe("inconclusive");
    expect(verdictFor(0.2, 0.124)).toBe("inconclusive");
    expect(verdictFor(0.1, null)).toBe("no detectable size for this scope");
  });
});

describe("the sign reversals the funnel discards", () => {
  test("a reversal is counted, and is not one of the Both passes", () => {
    for (const r of rows) {
      expect(r.oppositeSign).toBeGreaterThanOrEqual(0);
      expect(r.oppositeSign + r.bothT).toBeLessThanOrEqual(r.fdr);
      expect(r.oppositeStrong).toBeLessThanOrEqual(r.oppositeSign);
    }
  });

  test("the counts are the calibration's own, scope by scope", () => {
    const sum = summary();
    for (const r of rows) expect(r.oppositeSign).toBe(Number(sum.get(r.scope)!.get("opposite_t")));
  });

  test("the table carries them where a reader of Both will see them", () => {
    const head = toTsv(rows).split("\n")[0]!.split("\t");
    expect(head.indexOf("opposite_sign")).toBe(head.indexOf("both") + 1);
  });
});

describe("B2 refuses to combine two runs of different builds", () => {
  // A calibration scope file with the columns B2 reads. Three tests, all FDR passes that the contrast
  // test lost, so every one of them reaches a verdict.
  const calib = (scope: string, n: number, m: number) =>
    "scope\tfeature\tn\tm\tpearson_r\tq_value\tpic_r\tpic_p_value\tperm_reject\n" +
    [["a", 0.3], ["b", -0.25], ["c", 0.2]]
      .map(([f, r]) => `${scope}\t${f}\t${n}\t${m}\t${r}\t0.01\t0.01\t0.6\t0.04`)
      .join("\n") + "\n";
  const det = (scope: string, species: number, realMedianN: number) =>
    "scope\tmodel\tspecies\treal_median_n\trho80_pic_reject\trho80_power_both\n" +
    `${scope}\tdata\t${species}\t${realMedianN}\t0.140\t0.400\n` +
    `${scope}\tmodel\t${species}\t${realMedianN}\t0.139\t0.390\n`;

  const scratch = (name: string) => {
    const dir = `${tmpdir()}/review-analyses-${name}-${Math.random().toString(36).slice(2)}`;
    mkdirSync(join(dir, "scopes"), { recursive: true });
    return dir;
  };

  test("the same build goes through and gives a verdict per test", () => {
    const dir = scratch("same");
    writeFileSync(join(dir, "scopes", "class_Aves.tsv"), calib("class:Aves", 401, 395));
    writeFileSync(join(dir, "detectable.tsv"), det("class:Aves", 396, 401));
    const { tests, scopes } = boundedTables(join(dir, "scopes"), join(dir, "detectable.tsv"));
    expect(tests.trimEnd().split("\n").length).toBe(4);
    expect(scopes).toContain("class:Aves");
    rmSync(dir, { recursive: true });
  });

  test("a different median species per test is refused, naming both numbers", () => {
    const dir = scratch("median");
    writeFileSync(join(dir, "scopes", "class_Aves.tsv"), calib("class:Aves", 414, 395));
    writeFileSync(join(dir, "detectable.tsv"), det("class:Aves", 396, 401));
    expect(() => boundedTables(join(dir, "scopes"), join(dir, "detectable.tsv")))
      .toThrow(/median species per test is 414, the power run's is 401/);
    rmSync(dir, { recursive: true });
  });

  test("more contrasts than the simulation had species is refused as impossible", () => {
    const dir = scratch("contrasts");
    writeFileSync(join(dir, "scopes", "class_Aves.tsv"), calib("class:Aves", 401, 420));
    writeFileSync(join(dir, "detectable.tsv"), det("class:Aves", 396, 401));
    expect(() => boundedTables(join(dir, "scopes"), join(dir, "detectable.tsv")))
      .toThrow(/420 contrasts, which 396 species cannot give/);
    rmSync(dir, { recursive: true });
  });
});

describe("B2 keeps a significant reversal out of the negative population", () => {
  test("a reversed test gets its own verdict, whatever its interval allows", () => {
    // The same interval that makes an ordinary test bounded. A reversed test is not bounded by it: the
    // contrast test rejected, pointing the other way, which is a result and not a failure to find one
    // (the outside review's finding 13).
    expect(verdictFor(0.1, 0.124)).toBe("bounded");
    expect(verdictFor(0.1, 0.124, true)).toBe(REVERSED);
    expect(verdictFor(0.2, 0.124, true)).toBe(REVERSED);
    // And it stays its own verdict where nothing could have been bounded anyway.
    expect(verdictFor(0.1, null, true)).toBe(REVERSED);
    expect(verdictFor(0.1, Infinity, true)).toBe(REVERSED);
  });

  test("the reversals of the real tables are exactly the significant opposite-sign ones", () => {
    let seen = 0;
    for (const f of readdirSync(SCOPES_DIR).filter((x) => x.endsWith(".tsv"))) {
      for (const r of readScopeTests(readFileSync(join(SCOPES_DIR, f), "utf8")).rows) {
        expect(r.reversed).toBe(r.picP < 0.05 && Math.sign(r.picR) !== Math.sign(r.pearsonR));
        if (r.reversed) seen++;
      }
    }
    // Against the calibration's own count of the same thing, computed by the other code path in this
    // file, rather than against a number typed in: the lost population carries every reversal that has an
    // interval, so it is above zero and at most that count. (It is 366 on this build, where the review
    // read 357 on the one before, which is why no literal belongs here.)
    const opposite = rows.reduce((s, r) => s + r.oppositeSign, 0);
    expect(seen).toBeGreaterThan(0);
    expect(seen).toBeLessThanOrEqual(opposite);
  });

  test("the scope table counts a reversal in its own column, not among the bounded", () => {
    const dir = `${tmpdir()}/review-analyses-reversed-${Math.random().toString(36).slice(2)}`;
    mkdirSync(join(dir, "scopes"), { recursive: true });
    // Two lost tests of one scope: the first lost for want of signal, the second significant on contrasts
    // with the sign the other way. Both have intervals well inside the detectable size, so under the old
    // rule both counted as bounded and the reversal disappeared into the negative population.
    writeFileSync(join(dir, "scopes", "class_Aves.tsv"),
      "scope\tfeature\tn\tm\tpearson_r\tq_value\tpic_r\tpic_p_value\tperm_reject\n" +
      "class:Aves\ta\t401\t395\t0.3\t0.01\t0.01\t0.6\t0.04\n" +
      "class:Aves\tb\t401\t395\t0.3\t0.01\t-0.02\t0.01\t0.04\n");
    writeFileSync(join(dir, "detectable.tsv"),
      "scope\tmodel\tspecies\treal_median_n\trho80_pic_reject\trho80_power_both\n" +
      "class:Aves\tdata\t396\t401\t0.140\t0.400\n" +
      "class:Aves\tmodel\t396\t401\t0.139\t0.390\n");
    const { tests, scopes } = boundedTables(join(dir, "scopes"), join(dir, "detectable.tsv"));
    const cols = scopes.trimEnd().split("\n")[0]!.split("\t");
    const cells = scopes.trimEnd().split("\n")[1]!.split("\t");
    expect(cells[cols.indexOf("reversed")]).toBe("1");
    expect(cells[cols.indexOf("bounded")]).toBe("1");
    expect(cells[cols.indexOf("inconclusive")]).toBe("0");
    expect(tests).toContain(REVERSED);
    rmSync(dir, { recursive: true });
  });
});

describe("A4 beside A1", () => {
  const scratch = () => {
    const dir = `${tmpdir()}/joint-${Math.random().toString(36).slice(2)}`;
    mkdirSync(join(dir, "joint"), { recursive: true });
    return dir;
  };
  const joint = (scope: string, bm: number, sh: number) =>
    "scope\tnull\treplicates\tfdr_passes_observed\tjoint_both_mean\tjoint_both_sd\ta1_product\n" +
    `${scope}\tbrownian\t1000\t100\t${bm}\t5\t1\n${scope}\tshuffled\t1000\t100\t${sh}\t1\t50\n`;
  const calibrated = (scope: string, bothT: number, upper: number) => ([{
    scope, tests: 1, fdr: 1, bothT, oppositeSign: 0, oppositeStrong: 0, chanceLower: 1,
    chanceShuffled: upper, chanceUpper: upper, chanceUpperFrom: "shuffled", upperShare: upper / bothT,
    reading: reading(bothT, upper), bothSignflip: 0, bothAndMass: 0, picMass: 0, fdrWithoutNull: 0,
  }] as unknown as Parameters<typeof jointTable>[0]);

  test("a scope withheld on A1's bound and kept on the measured one is marked as changing side", () => {
    const dir = scratch();
    writeFileSync(join(dir, "joint", "all.tsv"), joint("all", 30, 0.1));
    // 200 Both passes, A1's upper bound 150 (three quarters: not interpreted), measured joint 30 (an
    // eighth: the count stands). That is the disagreement the column exists to show.
    const out = jointTable(calibrated("all", 200, 150), join(dir, "joint"));
    const cells = out.trimEnd().split("\n")[1]!.split("\t");
    const cols = out.split("\n")[0]!.split("\t");
    expect(cells[cols.indexOf("a1_reading")]).toBe("count not interpreted");
    expect(cells[cols.indexOf("joint_reading")]).toBe("count stands, bound beside it");
    expect(cells[cols.indexOf("changes_side")]).toBe("yes");
    expect(cells[cols.indexOf("joint_shuffled")]).toBe("0.10");
    rmSync(dir, { recursive: true });
  });

  test("a scope the two agree on is not marked", () => {
    const dir = scratch();
    writeFileSync(join(dir, "joint", "x.tsv"), joint("x", 2, 0));
    const out = jointTable(calibrated("x", 100, 3), join(dir, "joint"));
    const cols = out.split("\n")[0]!.split("\t");
    expect(out.trimEnd().split("\n")[1]!.split("\t")[cols.indexOf("changes_side")]).toBe("no");
    rmSync(dir, { recursive: true });
  });

  test("a scope with no joint counts is refused, not left blank", () => {
    const dir = scratch();
    writeFileSync(join(dir, "joint", "x.tsv"), joint("x", 2, 0));
    expect(() => jointTable(calibrated("y", 100, 3), join(dir, "joint"))).toThrow("no joint counts");
    rmSync(dir, { recursive: true });
  });

  test("the stored table's readings are the plan's rule applied to each bound", () => {
    const [head, ...body] = readFileSync("docs/analyses/review-analyses/joint-chance.tsv", "utf8").trimEnd().split("\n");
    const cols = head!.split("\t");
    const rows = body.filter((l) => l !== "").map((l) => {
      const cells = l.split("\t");
      return Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? ""])) as Record<string, string>;
    });
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.a1_reading).toBe(reading(Number(r.both_observed), Number(r.a1_upper)));
      expect(r.joint_reading).toBe(reading(Number(r.both_observed), Number(r.joint_brownian)));
      expect(r.changes_side).toBe(r.a1_reading === r.joint_reading ? "no" : "yes");
    }
  });
});

describe("B5: how often one contrast carries a test", () => {
  const scopeFile = (shares: [number, number][]) =>
    "scope\tfeature\tn\tm\tpearson_r\tq_value\tpic_r\tpic_p_value\tperm_reject\tmax_share_of_cross_product\n" +
    shares.map(([share, q], i) => `class:Aves\tf${i}\t100\t99\t0.3\t${q}\t0.2\t0.01\t0.04\t${share}`).join("\n") + "\n";

  test("a test is dominated when one contrast holds more than all the others together", () => {
    const dir = `${tmpdir()}/dom-${Math.random().toString(36).slice(2)}`;
    mkdirSync(dir, { recursive: true });
    // Four tests: two pass the FDR, and of those one is dominated. Exactly at a half is not over it.
    writeFileSync(join(dir, "class_Aves.tsv"), scopeFile([[0.9, 0.01], [0.5, 0.01], [0.8, 0.9], [0.1, 0.9]]));
    const { scopes, tests } = dominanceTables(dir);
    const cols = scopes.split("\n")[0]!.split("\t");
    const row = scopes.trimEnd().split("\n")[1]!.split("\t");
    expect(row[cols.indexOf("tests")]).toBe("4");
    expect(row[cols.indexOf("over_half")]).toBe("2");
    expect(row[cols.indexOf("fdr_passes")]).toBe("2");
    expect(row[cols.indexOf("fdr_over_half")]).toBe("1");
    expect(row[cols.indexOf("median_share")]).toBe("0.6500");
    // Only the dominated FDR pass is listed, and it is listed once.
    expect(tests.trimEnd().split("\n").length).toBe(2);
    expect(tests).toContain("f0");
    expect(tests).not.toContain("f1");
    rmSync(dir, { recursive: true });
  });

  test("a scope with no FDR pass says so instead of reporting a share of nothing", () => {
    const dir = `${tmpdir()}/dom-${Math.random().toString(36).slice(2)}`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "class_Aves.tsv"), scopeFile([[0.9, 0.9], [0.1, 0.9]]));
    const { scopes } = dominanceTables(dir);
    expect(scopes).toContain("no test of this scope passes the false discovery rate");
    rmSync(dir, { recursive: true });
  });

  test("every test the stored list names really is a dominated FDR pass", () => {
    const [head, ...body] = readFileSync("docs/analyses/review-analyses/contrast-dominance-tests.tsv", "utf8").trimEnd().split("\n");
    const cols = head!.split("\t");
    expect(body.length).toBeGreaterThan(0);
    for (const l of body) {
      const cells = l.split("\t");
      expect(Number(cells[cols.indexOf("share_of_largest_contrast")])).toBeGreaterThan(0.5);
      expect(Number(cells[cols.indexOf("q_value")])).toBeLessThan(0.05);
    }
  });
});
