import { describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { acrossSpecies, jointPasses, summarise } from "../pic-calibration";
import { benjaminiHochberg } from "../lib/stats";

// The committed calibration run: one TSV per scope, written by `pic-calibration.ts calibrate` on the cluster.
const SCOPES = join(import.meta.dir, "../../docs/analyses/pic-calibration/scopes");

const parse = (text: string) => {
  const [head, ...body] = text.trimEnd().split("\n");
  const cols = head!.split("\t");
  return body.map((l) => Object.fromEntries(l.split("\t").map((v, i) => [cols[i]!, v])));
};

describe("PIC calibration summary", () => {
  test("counts each scope's tests as the definitions say, on rows taken from the real run", () => {
    // A small real scope, cut to the rows that exercise every branch: significant both ways, a missing mass test.
    const text = readFileSync(join(SCOPES, "class_Mammalia.tsv"), "utf8").trimEnd().split("\n");
    const dir = mkdtempSync(join(tmpdir(), "pic-summary-"));
    writeFileSync(join(dir, "class_Mammalia.tsv"), `${text.slice(0, 301).join("\n")}\n`);
    const rows = parse(readFileSync(join(dir, "class_Mammalia.tsv"), "utf8"));
    const n = (r: Record<string, string>, c: string) => (r[c] === "" ? NaN : Number(r[c]));
    const fdr = rows.filter((r) => n(r, "q_value") < 0.05);
    const agree = (r: Record<string, string>, c: string) => n(r, c) * n(r, "pearson_r") > 0;
    const expected = {
      tests: rows.length,
      fdr: fdr.length,
      pic_t: rows.filter((r) => n(r, "pic_p_value") < 0.05).length,
      both_t: fdr.filter((r) => n(r, "pic_p_value") < 0.05 && agree(r, "pic_r")).length,
      opposite_t: fdr.filter((r) => n(r, "pic_p_value") < 0.05 && !agree(r, "pic_r")).length,
      both_pic_mass: fdr.filter((r) => n(r, "mass_p") < 0.05 && agree(r, "mass_r")).length,
    };
    const [got] = parse(summarise(dir));
    for (const [k, v] of Object.entries(expected)) expect(Number(got![k])).toBe(v);
    expect(expected.both_t + expected.opposite_t).toBeLessThanOrEqual(Math.min(expected.fdr, expected.pic_t));
    expect(expected.both_t).toBeGreaterThan(0);
    expect(expected.opposite_t).toBeGreaterThan(0);
  });

  test("over the whole run, the scopes' counts add up and the rows come largest first", () => {
    const out = parse(summarise(SCOPES));
    expect(out.map((r) => r.scope).sort()).toEqual(readdirSync(SCOPES).map((f) => f.replace(/\.tsv$/, "").replace("_", ":")).sort());
    const total = readdirSync(SCOPES).reduce((s, f) => s + parse(readFileSync(join(SCOPES, f), "utf8")).length, 0);
    expect(out.reduce((s, r) => s + Number(r.tests), 0)).toBe(total);
    for (let i = 1; i < out.length; i++) expect(Number(out[i - 1]!["p<.05"])).toBeGreaterThanOrEqual(Number(out[i]!["p<.05"]));
    // A scope with no masses (Bivalvia) counts no mass tests, and its null shares skip the test without replicates.
    const biv = out.find((r) => r.scope === "class:Bivalvia")!;
    expect(biv.mass_tests).toBe("0");
    expect(Number(biv.bm_null_pct)).toBeGreaterThan(4);
  });

  test("an empty folder and a table without a needed column are refused", () => {
    const empty = mkdtempSync(join(tmpdir(), "pic-summary-"));
    expect(() => summarise(empty)).toThrow(/no scope TSVs/);
    const bad = mkdtempSync(join(tmpdir(), "pic-summary-"));
    writeFileSync(join(bad, "all.tsv"), "scope\tfeature\nall\tgc:total\n");
    expect(() => summarise(bad)).toThrow(/no column/);
  });
});

describe("A4: the across-species test the joint null count needs", () => {
  test("it is the correlation of the pairs where both values are known", () => {
    // Index 2 has no feature value and index 4 no lifespan, so both drop out and the answer is the
    // correlation of the remaining three pairs, which lie on a line.
    const x = [1, 2, NaN, 3, 9];
    const y = [2, 4, 7, 6, NaN];
    const got = acrossSpecies(x, y, [0, 1, 2, 3, 4]);
    expect(got.n).toBe(3);
    expect(got.r).toBeCloseTo(1, 12);
    expect(got.p).toBeLessThan(0.05);
  });

  test("fewer than three pairs is not a correlation of zero", () => {
    const got = acrossSpecies([1, 2, NaN], [1, NaN, 3], [0, 1, 2]);
    expect(got.n).toBe(1);
    expect(got.r).toBeNaN();
    expect(got.p).toBeNaN();
  });

  test("only the members given are read", () => {
    // The fourth species would make the correlation negative; it is not in the scope, so it is not used.
    const x = [1, 2, 3, 100];
    const y = [1, 2, 3, -100];
    expect(acrossSpecies(x, y, [0, 1, 2]).r).toBeCloseTo(1, 12);
    expect(acrossSpecies(x, y, [0, 1, 2, 3]).r).toBeLessThan(0);
  });
});

describe("A4: counting the passes of a null replicate jointly", () => {
  // Four features, two replicates. Replicate 0: the p values pass BH for the first two features
  // (0.001 <= 1/4 * 0.05 and 0.02 <= 2/4 * 0.05 is false, so BH's step-up accepts only through 0.001...
  // the block is checked below against benjaminiHochberg itself rather than by hand arithmetic).
  const p = [
    Float64Array.from([0.001, 0.9]),
    Float64Array.from([0.002, 0.9]),
    Float64Array.from([0.60, 0.9]),
    Float64Array.from([0.90, 0.9]),
  ];

  test("a feature counts only when it passes the correction and agrees in sign", () => {
    const sig = [
      Uint8Array.from([1, 0]),   // passes the correction and agrees
      Uint8Array.from([0, 0]),   // passes the correction, no sign agreement: not counted
      Uint8Array.from([1, 0]),   // agrees, but its p value does not pass
      Uint8Array.from([1, 0]),
    ];
    const q = benjaminiHochberg([0.001, 0.002, 0.60, 0.90]);
    expect(q[0]!).toBeLessThan(0.05);
    expect(q[1]!).toBeLessThan(0.05);
    expect(q[2]!).toBeGreaterThan(0.05);
    // Replicate 0 contributes 1, replicate 1 contributes 0, so the mean over two replicates is 0.5.
    expect(jointPasses(p, sig, 2).mean).toBeCloseTo(0.5, 12);
  });

  test("it is a count per replicate, not a rate per feature", () => {
    const sig = [Uint8Array.from([1, 0]), Uint8Array.from([1, 0]), Uint8Array.from([0, 0]), Uint8Array.from([0, 0])];
    const got = jointPasses(p, sig, 2);
    expect(got.mean).toBeCloseTo(1, 12);      // two in one replicate, none in the other
    expect(got.sd).toBeCloseTo(Math.sqrt(2), 12);
  });

  test("no replicate passing anything is zero, with no spread", () => {
    const none = [Uint8Array.from([0, 0]), Uint8Array.from([0, 0]), Uint8Array.from([0, 0]), Uint8Array.from([0, 0])];
    expect(jointPasses(p, none, 2)).toEqual({ mean: 0, sd: 0 });
  });
});
