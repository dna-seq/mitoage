import { describe, expect, test } from "bun:test";
import { CODONS, aminoAcidCounts, countCodons, geneticCode } from "../lib/genetic-code";
import { extractFeature, parseGenBank, parseLocation } from "../lib/genbank";
import {
  type PhyloNode,
  benjaminiHochberg,
  compileTree,
  correlationPValue,
  countBases,
  detectableRhoT,
  gcPercent,
  noncentralTCdf,
  noncentralTPower,
  normalCdf,
  probit,
  tCritical,
  partialCorrelation,
  pearson,
  contrastCorrelation,
  partialContrastCorrelation,
  picContrasts,
  picCorrelation,
  picFast,
  signFlipPValue,
  rank,
  skew,
  spearman,
  tTestTwoTailed,
} from "../lib/stats";
import { featureSpan } from "../steps/genome";
import { fixCsvLabels } from "../steps/regions";
import { slugify, uniqueSpeciesSlugs } from "../steps/taxonomy";

describe("composition", () => {
  test("countBases and GC", () => {
    const b = countBases("AACGTTNg");
    expect(b).toEqual({ a: 2, c: 1, g: 2, t: 2, other: 1 });
    expect(gcPercent(b)).toBeCloseTo((100 * 3) / 7, 10);
    expect(skew(b.g, b.c)).toBeCloseTo(1 / 3, 10);
    expect(skew(0, 0)).toBeNull();
  });

  test("CSV label fix maps complement-labelled columns (human rCRS)", () => {
    const fixed = fixCsvLabels({
      hagrid: 3221, labelG: 5181, labelC: 2169, labelA: 4094, labelT: 5124, other: 1,
      lengthBp: 16569, gcPercent: 44.36, nonCodingBp: 1211, nonCodingNoDloopBp: 89,
    });
    expect(fixed).toEqual({ a: 5124, c: 5181, g: 2169, t: 4094, other: 1 });
  });
});

describe("correlation statistics", () => {
  const x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const y = [2.1, 3.9, 6.2, 8.1, 9.8, 12.2, 13.8, 16.1, 18.2, 19.9];

  test("pearson and spearman", () => {
    expect(pearson(x, x)).toBeCloseTo(1, 12);
    expect(pearson(x, x.map((v) => -v))).toBeCloseTo(-1, 12);
    expect(pearson(x, y)).toBeGreaterThan(0.99);
    expect(spearman(x, x.map((v) => v ** 3))).toBeCloseTo(1, 12);
    expect(Array.from(rank([10, 20, 20, 5]))).toEqual([2, 3.5, 3.5, 1]);
  });

  // A constant vector has no correlation, whatever the constant is. Testing `sxx === 0` exactly misses
  // every constant a double cannot hold: the deviations from the mean are then ~1e-18 rather than 0, and
  // the quotient comes back as a correlation near ±1 instead of NaN. 0.053 is one such value, and it is a
  // real feature value in the build: 46 of 2,135 constant-feature rows passed this guard (D37, desk #229).
  test("a constant vector gives no correlation, at a value binary cannot represent", () => {
    const y = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    for (const c of [0.053, 0.1, 0.7, 1 / 3, 2.9]) {
      const flat = new Array(y.length).fill(c);
      expect(pearson(flat, y)).toBeNaN();
      expect(pearson(y, flat)).toBeNaN();
    }
    // The dyadic cases the old guard did catch must keep working.
    expect(pearson(new Array(y.length).fill(0), y)).toBeNaN();
    expect(pearson(new Array(y.length).fill(0.25), y)).toBeNaN();
    // And a vector that merely varies little is still a correlation, not a refusal.
    const faint = y.map((_, i) => 0.053 + (i === 0 ? 1e-9 : 0));
    expect(Number.isNaN(pearson(faint, y))).toBe(false);
  });

  test("p-values match reference values", () => {
    // t = 2.228, df = 10 -> p = 0.05 (two-tailed)
    expect(tTestTwoTailed(2.228138852, 10)).toBeCloseTo(0.05, 6);
    expect(tTestTwoTailed(0, 5)).toBeCloseTo(1, 12);
    // r = 0.632, n = 10 -> p = 0.05
    expect(correlationPValue(0.6319, 10)).toBeCloseTo(0.05, 3);
  });

  test("partial correlation removes a shared driver", () => {
    const z = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const a = z.map((v, i) => v + [0.1, -0.2, 0.3, -0.1, 0.2, -0.3, 0.1, 0.2, -0.2, 0][i]!);
    const b = z.map((v, i) => 2 * v + [-0.1, 0.1, 0.2, -0.3, 0.1, 0.2, -0.1, -0.2, 0.3, 0.1][i]!);
    expect(pearson(a, b)).toBeGreaterThan(0.98);
    expect(Math.abs(partialCorrelation(a, b, z))).toBeLessThan(0.6);
  });

  test("Benjamini-Hochberg", () => {
    const q = benjaminiHochberg([0.01, 0.04, 0.03, 0.005, Number.NaN]);
    expect(q[3]).toBeCloseTo(0.02, 12);
    expect(q[0]).toBeCloseTo(0.02, 12);
    expect(q[2]).toBeCloseTo(0.04, 12);
    expect(q[1]).toBeCloseTo(0.04, 12);
    expect(Number.isNaN(q[4]!)).toBe(true);
  });
});

describe("phylogenetic independent contrasts", () => {
  // ((1:1,2:1):1,(3:1,4:1):1)
  const tree: PhyloNode = {
    length: 0,
    children: [
      { length: 1, children: [{ length: 1, children: [], leaf: 1 }, { length: 1, children: [], leaf: 2 }] },
      { length: 1, children: [{ length: 1, children: [], leaf: 3 }, { length: 1, children: [], leaf: 4 }] },
    ],
  };
  test("contrasts on a balanced tree", () => {
    const x = new Map([[1, 1], [2, 3], [3, 5], [4, 9]]);
    const y = new Map([[1, 2], [2, 6], [3, 10], [4, 18]]);
    const r = picCorrelation(tree, x, y);
    expect(r?.contrasts).toBe(3);
    expect(r?.r).toBeCloseTo(1, 12); // y = 2x exactly
  });
  test("compiled version agrees", () => {
    const xs = [1, 3, 5, 9];
    const ys = [2, 5, 4, 11];
    const slow = picCorrelation(tree, new Map(xs.map((v, i) => [i + 1, v])), new Map(ys.map((v, i) => [i + 1, v])));
    const fast = picFast(compileTree(tree, (leaf) => leaf - 1), xs, ys);
    expect(fast?.r).toBeCloseTo(slow!.r, 12);
    expect(fast?.p).toBeCloseTo(slow!.p, 12);
  });
});

describe("sign-flip p value of contrasts", () => {
  // A ladder tree of 12 leaves: (((((1,2),3),4)...),12), unit branches, so 11 contrasts.
  const ladder = (k: number): PhyloNode => {
    let node: PhyloNode = { length: 1, children: [], leaf: 1 };
    for (let i = 2; i <= k; i++) node = { length: 1, children: [node, { length: 1, children: [], leaf: i }] };
    return { ...node, length: 0 };
  };
  const t = compileTree(ladder(12), (leaf) => leaf - 1);
  const xs = [0.3, 1.1, -0.4, 2.0, 0.9, -1.3, 0.2, 1.7, -0.8, 0.5, 1.4, -0.1];
  const ys = [1.0, 0.2, 0.7, 1.9, -0.6, -0.9, 0.8, 1.2, 0.1, -0.3, 2.2, 0.4];
  /** The exact sign-flip p value: every one of the 2^m sign patterns, counted. */
  const exact = (cx: Float64Array, cy: Float64Array) => {
    const m = cx.length;
    const prod = Array.from(cx, (v, i) => v * cy[i]!);
    const obs = Math.abs(prod.reduce((a, b) => a + b, 0));
    let hits = 0;
    for (let mask = 0; mask < 1 << m; mask++) {
      let s = 0;
      for (let i = 0; i < m; i++) s += mask & (1 << i) ? prod[i]! : -prod[i]!;
      if (Math.abs(s) >= obs * (1 - 1e-12)) hits++;
    }
    return hits / (1 << m);
  };
  test("agrees with exact enumeration of all sign patterns", () => {
    const { cx, cy } = picContrasts(t, xs, ys);
    expect(cx.length).toBe(11);
    const want = exact(cx, cy);
    const got = signFlipPValue(cx, cy, 40000, 7)!;
    // Monte Carlo standard error at 40,000 flips is at most 0.0025.
    expect(Math.abs(got - want)).toBeLessThan(0.01);
  });
  test("the contrasts are the ones picFast correlates", () => {
    const { cx, cy } = picContrasts(t, xs, ys);
    const fast = picFast(t, xs, ys)!;
    const viaContrasts = contrastCorrelation(cx, cy)!;
    expect(viaContrasts.r).toBe(fast.r);
    expect(viaContrasts.contrasts).toBe(fast.contrasts);
  });
  test("one shared contrast does not pass for many: t test rejects, sign flips do not", () => {
    const m = 30;
    const cx = new Float64Array(m);
    const cy = new Float64Array(m);
    for (let i = 1; i < m; i++) {
      cx[i] = Math.sin(i * 1.7) * 0.3;
      cy[i] = Math.cos(i * 2.3) * 0.3;
    }
    cx[0] = 5;
    cy[0] = 5;
    expect(contrastCorrelation(cx, cy)!.p).toBeLessThan(1e-6);
    expect(signFlipPValue(cx, cy, 9999, 1)!).toBeGreaterThan(0.4);
  });
  test("depends on the sizes of the products, not on their signs or order", () => {
    const { cx, cy } = picContrasts(t, xs, ys);
    const p = signFlipPValue(cx, cy, 9999, 42)!;
    expect(signFlipPValue(cx, cy, 9999, 42)).toBe(p);
    expect(signFlipPValue(cx, cy.map((v) => -v), 9999, 42)).toBe(p);
    expect(p).toBeGreaterThan(0);
    expect(p).toBeLessThanOrEqual(1);
  });
  test("no p value without three contrasts or with a constant trait", () => {
    expect(signFlipPValue([1, 2], [1, 2], 99, 1)).toBeNull();
    expect(signFlipPValue([1, 2, 3], [0, 0, 0], 99, 1)).toBeNull();
    expect(signFlipPValue([], [], 99, 1)).toBeNull();
  });
});

describe("contrasts with body mass partialled out", () => {
  // A tree with a polytomy and a zero-length pair, so the recursion's every branch is used.
  const tree: PhyloNode = {
    length: 0,
    children: [
      { length: 2, children: [
        { length: 1, children: [], leaf: 1 },
        { length: 1.5, children: [], leaf: 2 },
        { length: 0.5, children: [], leaf: 3 },
      ] },
      { length: 1, children: [
        { length: 0, children: [], leaf: 4 },
        { length: 0, children: [], leaf: 5 },
        { length: 3, children: [], leaf: 6 },
      ] },
      { length: 4, children: [
        { length: 1, children: [], leaf: 7 },
        { length: 2, children: [
          { length: 0.7, children: [], leaf: 8 },
          { length: 1.2, children: [], leaf: 9 },
        ] },
      ] },
      { length: 2.5, children: [], leaf: 10 },
    ],
  };
  const t = compileTree(tree, (leaf) => leaf - 1);
  const xs = [0.3, 1.1, -0.4, 2.0, 0.9, -1.3, 0.2, 1.7, -0.8, 0.5];
  const ys = [1.0, 0.2, 0.7, 1.9, -0.6, -0.9, 0.8, 1.2, 0.1, -0.3];
  const zs = [2.1, 1.4, 0.9, 3.3, 2.8, 0.2, 1.5, 2.9, 0.4, 1.1];
  const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => Array.from(a).reduce((s, v, i) => s + v * b[i]!, 0);

  test("x and y contrasts are the two-trait ones when every species has a mass", () => {
    const two = picContrasts(t, xs, ys);
    const three = picContrasts(t, xs, ys, zs);
    expect(Array.from(three.cx)).toEqual(Array.from(two.cx));
    expect(Array.from(three.cy)).toEqual(Array.from(two.cy));
    expect(three.cz.length).toBe(two.cx.length);
  });
  test("a species without a mass drops out of all three, as if its feature were missing", () => {
    const zMissing = zs.map((v, i) => (i === 7 ? NaN : v));
    const xMissing = xs.map((v, i) => (i === 7 ? NaN : v));
    const three = picContrasts(t, xs, ys, zMissing);
    const two = picContrasts(t, xMissing, ys);
    expect(Array.from(three.cx)).toEqual(Array.from(two.cx));
    expect(Array.from(three.cy)).toEqual(Array.from(two.cy));
    // The mass contrasts are the mass's own two-trait contrasts on the same species.
    expect(Array.from(three.cz)).toEqual(Array.from(picContrasts(t, zMissing, ys).cx));
  });
  test("equals the correlation through the origin of the residuals on the mass contrasts", () => {
    const { cx, cy, cz } = picContrasts(t, xs, ys, zs);
    const bx = dot(cx, cz) / dot(cz, cz);
    const by = dot(cy, cz) / dot(cz, cz);
    const rx = Array.from(cx, (v, i) => v - bx * cz[i]!);
    const ry = Array.from(cy, (v, i) => v - by * cz[i]!);
    const want = dot(rx, ry) / Math.sqrt(dot(rx, rx) * dot(ry, ry));
    const got = partialContrastCorrelation(cx, cy, cz)!;
    expect(got.r).toBeCloseTo(want, 12);
    const df = cx.length - 2;
    expect(got.p).toBeCloseTo(tTestTwoTailed(want * Math.sqrt(df / (1 - want * want)), df), 12);
    expect(got.contrasts).toBe(cx.length);
  });
  test("no value with fewer than four contrasts or a mass that does not vary", () => {
    expect(partialContrastCorrelation([1, 2, 3], [1, 0, 2], [0.5, 1, 1])).toBeNull();
    expect(partialContrastCorrelation([1, 2, 3, 4], [1, 0, 2, 1], [0, 0, 0, 0])).toBeNull();
  });
});

describe("genetic code and codons", () => {
  test("vertebrate mitochondrial code", () => {
    const c = geneticCode(2);
    expect(c["AGA"]).toBe("*");
    expect(c["UGA"]).toBe("W");
    expect(c["AUA"]).toBe("M");
    expect(geneticCode(5)["AGG"]).toBe("S");
    expect(geneticCode(9)["AAA"]).toBe("N");
    expect(CODONS).toHaveLength(64);
  });
  test("codon and amino-acid counts", () => {
    const { counts } = countCodons("ATGTGAAGATTA", 1);
    expect(counts["AUG"]).toBe(1);
    expect(counts["UGA"]).toBe(1);
    const aa = aminoAcidCounts(counts, 2);
    expect(aa["M"]).toBe(1);
    expect(aa["W"]).toBe(1);
    expect(aa["*"]).toBe(1);
    expect(aa["L"]).toBe(1);
  });
});

describe("GenBank locations", () => {
  test("complement(join()) order and wrap-around spans", () => {
    const { segments } = parseLocation("complement(join(10..20,30..40))");
    expect(segments).toEqual([
      { start: 30, end: 40, strand: -1 },
      { start: 10, end: 20, strand: -1 },
    ]);
    expect(featureSpan(parseLocation("join(16024..16569,1..576)").segments, 16569)).toEqual({ start: 16024, end: 576, strand: 1 });
    expect(featureSpan(segments, 100)).toEqual({ start: 10, end: 40, strand: -1 });
    expect(parseLocation("<1..>50").partial).toBe(true);
  });
  test("extractFeature reverse-complements minus strand", () => {
    expect(extractFeature("AAACCCGGGTTT", parseLocation("complement(1..6)").segments)).toBe("GGGTTT");
  });
  test("minimal record", () => {
    const rec = parseGenBank(
      [
        "LOCUS       TEST                      12 bp    DNA     circular VRT 01-JAN-2020",
        "DEFINITION  Test mitochondrion,",
        "            complete genome.",
        "VERSION     NC_000000.1",
        "FEATURES             Location/Qualifiers",
        "     CDS             1..9",
        '                     /gene="COI"',
        '                     /product="cytochrome c oxidase subunit',
        '                     I"',
        "ORIGIN",
        "        1 atgaaatag a",
        "//",
      ].join("\n"),
    );
    expect(rec.length).toBe(12);
    expect(rec.circular).toBe(true);
    expect(rec.definition).toBe("Test mitochondrion, complete genome.");
    expect(rec.features[0]?.qualifiers["product"]?.[0]).toBe("cytochrome c oxidase subunit I");
    expect(rec.sequence).toBe("ATGAAATAGA");
  });
});

describe("slugs", () => {
  test("slugify and uniqueness", () => {
    expect(slugify("Homo sapiens")).toBe("homo-sapiens");
    expect(slugify("Canis lupus familiaris")).toBe("canis-lupus-familiaris");
    expect(slugify("Ateles geoffroyi (x)")).toBe("ateles-geoffroyi-x");
    const s = uniqueSpeciesSlugs([
      { id: 1, scientificName: "Mus musculus", refseq: "NC_005089.1" },
      { id: 2, scientificName: "Mus  musculus", refseq: "NC_000001.1" },
    ]);
    expect(s.get(1)).toBe("mus-musculus");
    expect(s.get(2)).toBe("mus-musculus-nc-000001-1");
  });
});

describe("the normal distribution, and the power of a t test", () => {
  // Every expected value below was computed with SciPy 1.x (scipy.stats.norm, scipy.stats.t,
  // scipy.stats.nct) on 2026-12-13 and is quoted here as that library printed it. SciPy is a second
  // implementation, not this one rearranged: it is the only thing in these tests that could have caught
  // the straight-line reading of a power curve that B1 shipped, and it did.
  test("the normal distribution function and its inverse", () => {
    const cdf: [number, number][] = [
      [-2.5, 0.006209665326], [-1, 0.158655253931], [0, 0.5], [1.2, 0.884930329778], [3, 0.998650101968],
    ];
    for (const [z, p] of cdf) expect(normalCdf(z)).toBeCloseTo(p, 7);
    const inv: [number, number][] = [
      [0.01, -2.326347874041], [0.2, -0.841621233573], [0.5, 0], [0.8, 0.841621233573], [0.975, 1.959963984540],
    ];
    for (const [p, z] of inv) expect(probit(p)).toBeCloseTo(z, 8);
    // Outside (0, 1) there is no answer, and none is invented.
    expect(probit(0)).toBeNaN();
    expect(probit(1)).toBeNaN();
    expect(probit(-0.1)).toBeNaN();
  });

  test("the two round-trip: probit is the inverse of normalCdf", () => {
    for (const z of [-3, -1.5, -0.2, 0, 0.7, 2.4]) expect(probit(normalCdf(z))).toBeCloseTo(z, 6);
  });

  test("the noncentral t, against SciPy, including the large df the scopes have", () => {
    expect(noncentralTCdf(2.0, 10, 1.5)).toBeCloseTo(0.659154072442, 9);
    expect(noncentralTCdf(-1.0, 25, 2.0)).toBeCloseTo(0.001531237375, 10);
    expect(noncentralTCdf(1.96, 2144, 2.8)).toBeCloseTo(0.200495555062, 9);
    // At zero noncentrality it is Student's t, whose two-tailed p value this repository already has.
    for (const [t, df] of [[1.5, 8], [2.4, 40], [0.3, 300]] as [number, number][]) {
      expect(1 - noncentralTCdf(t, df, 0) + noncentralTCdf(-t, df, 0)).toBeCloseTo(tTestTwoTailed(t, df), 9);
    }
  });

  test("the critical t and the power of the test at a given noncentrality", () => {
    expect(tCritical(10)).toBeCloseTo(2.228138851986, 9);
    expect(tCritical(2144)).toBeCloseTo(1.961071068612, 9);
    expect(noncentralTPower(600, 2.8)).toBeCloseTo(0.798297388461, 9);
    // With no effect the test rejects at its own alpha, and nowhere near the target power.
    expect(noncentralTPower(600, 0)).toBeCloseTo(0.05, 9);
  });

  test("the smallest correlation a contrast test of m contrasts detects at 80% power", () => {
    // The four scopes B1 reports on, by their contrast counts. These are the numbers that showed B1's
    // published 0.074, 0.124, 0.141 and 0.099 to be too large.
    const want: [number, number][] = [[2145, 0.060407], [601, 0.113720], [396, 0.139743], [807, 0.098260], [50, 0.374732]];
    for (const [m, rho] of want) expect(detectableRhoT(m)!).toBeCloseTo(rho, 5);
    // What it returns is the crossing: the power there is the target.
    for (const [m] of want) {
      const r = detectableRhoT(m)!;
      expect(noncentralTPower(m - 1, (r * Math.sqrt(m)) / Math.sqrt(1 - r * r))).toBeCloseTo(0.8, 6);
    }
    // More contrasts never need a larger correlation.
    const curve = [50, 100, 400, 1000, 2145].map((m) => detectableRhoT(m)!);
    for (let i = 1; i < curve.length; i++) expect(curve[i]!).toBeLessThan(curve[i - 1]!);
  });

  test("too few contrasts to test is unknown, not a number", () => {
    expect(detectableRhoT(3)).toBe(null);
    expect(detectableRhoT(NaN)).toBe(null);
  });
});

/**
 * The three shapes of tree the commissioned methods review asked for fixtures on (finding 10,
 * `docs/METHODS_REVIEW.md`): a tip whose value is missing, a node with one child, and a pair of
 * sisters at distance zero, whose fallback removes a contrast. Each is asserted as a relationship
 * between two trees that must behave alike, computed at run time, rather than against stored numbers.
 */
describe("contrasts on trees that lose a tip, pass through one child, or hold a zero-length pair", () => {
  const leaf = (len: number, id: number): PhyloNode => ({ length: len, children: [], leaf: id });
  const compile = (tree: PhyloNode) => compileTree(tree, (id) => id - 1);
  // Index i of these arrays is the species whose leaf id is i + 1.
  const xs = [0.3, 1.1, -0.4, 2.0, 0.9];
  const ys = [1.0, 0.2, 0.7, 1.9, -0.6];
  const same = (a: { cx: Float64Array; cy: Float64Array }, b: { cx: Float64Array; cy: Float64Array }) => {
    expect(Array.from(a.cx)).toEqual(Array.from(b.cx));
    expect(Array.from(a.cy)).toEqual(Array.from(b.cy));
  };

  test("a tip with no value leaves its sister hanging from the grandparent, branch lengths added", () => {
    // Species 2 has no value, so the clade holding 1 and 2 contributes species 1 alone, and the branch
    // it is reached by must be its own (1) plus the clade's (2).
    const withPair = compile({
      length: 0,
      children: [
        { length: 2, children: [leaf(1, 1), leaf(1.5, 2)] },
        leaf(3, 3),
        leaf(2, 4),
        leaf(1, 5),
      ],
    });
    const collapsed = compile({ length: 0, children: [leaf(3, 1), leaf(3, 3), leaf(2, 4), leaf(1, 5)] });
    const missing = [xs[0]!, NaN, xs[2]!, xs[3]!, xs[4]!];
    same(picContrasts(withPair, missing, ys), picContrasts(collapsed, missing, ys));
    // And it is not trivially equal because nothing was dropped: with species 2 present there is one more.
    expect(picContrasts(withPair, xs, ys).cx.length).toBe(picContrasts(collapsed, missing, ys).cx.length + 1);
  });

  test("a node with a single child is transparent, its length added to the child's", () => {
    const unary = compile({
      length: 0,
      children: [{ length: 1.5, children: [leaf(0.7, 1)] }, leaf(3, 3), leaf(2, 4), leaf(1, 5)],
    });
    const flat = compile({ length: 0, children: [leaf(2.2, 1), leaf(3, 3), leaf(2, 4), leaf(1, 5)] });
    same(picContrasts(unary, xs, ys), picContrasts(flat, xs, ys));
  });

  test("two sisters at distance zero make no contrast and stand in as one tip at their mean", () => {
    const zeroPair = compile({
      length: 0,
      children: [{ length: 1, children: [leaf(0, 1), leaf(0, 2)] }, leaf(2, 3), leaf(1.5, 4), leaf(1, 5)],
    });
    // The same tree with that pair replaced by one tip carrying their mean, at the pair's own branch.
    const asOneTip = compile({ length: 0, children: [leaf(1, 1), leaf(2, 3), leaf(1.5, 4), leaf(1, 5)] });
    const meanX = [(xs[0]! + xs[1]!) / 2, NaN, xs[2]!, xs[3]!, xs[4]!];
    const meanY = [(ys[0]! + ys[1]!) / 2, NaN, ys[2]!, ys[3]!, ys[4]!];
    same(picContrasts(zeroPair, xs, ys), picContrasts(asOneTip, meanX, meanY));

    // The contrast it does not make is a real loss: give the pair the shortest positive branches and
    // the same tree yields one more.
    const tinyPair = compile({
      length: 0,
      children: [
        { length: 1, children: [leaf(Number.MIN_VALUE, 1), leaf(Number.MIN_VALUE, 2)] },
        leaf(2, 3),
        leaf(1.5, 4),
        leaf(1, 5),
      ],
    });
    expect(picContrasts(tinyPair, xs, ys).cx.length).toBe(picContrasts(zeroPair, xs, ys).cx.length + 1);
  });

  test("picCorrelation and picFast read the same tree the same way through all three shapes", () => {
    const tree: PhyloNode = {
      length: 0,
      children: [
        { length: 2, children: [leaf(1, 1), leaf(1.5, 2)] },
        { length: 1.5, children: [leaf(0.7, 3)] },
        { length: 1, children: [leaf(0, 4), leaf(0, 5)] },
      ],
    };
    const slow = picCorrelation(tree, new Map(xs.map((v, i) => [i + 1, v])), new Map(ys.map((v, i) => [i + 1, v])));
    const fast = picFast(compile(tree), xs, ys);
    expect(slow).not.toBeNull();
    expect(fast).not.toBeNull();
    expect(fast!.r).toBeCloseTo(slow!.r, 12);
    expect(fast!.contrasts).toBe(slow!.contrasts);
  });
});

/**
 * The second way of computing a partial correlation that the methods review asked for (finding 11,
 * `docs/METHODS_REVIEW.md`): its denominator can cancel when a feature is nearly determined by body
 * mass. The contrast version already has such a check ("equals the correlation through the origin of
 * the residuals on the mass contrasts"); this is the across-species one, which is the third control of
 * the manuscript's All three column.
 */
describe("the across-species partial correlation, checked against residuals", () => {
  // Least squares with an intercept, written out here so the check does not share code with what it checks.
  const residuals = (v: number[], z: number[]): number[] => {
    const n = v.length;
    const mv = v.reduce((s, a) => s + a, 0) / n;
    const mz = z.reduce((s, a) => s + a, 0) / n;
    let sz = 0;
    let szz = 0;
    for (let i = 0; i < n; i++) {
      sz += (v[i]! - mv) * (z[i]! - mz);
      szz += (z[i]! - mz) ** 2;
    }
    const slope = sz / szz;
    return v.map((a, i) => a - mv - slope * (z[i]! - mz));
  };
  const z = [2.1, 1.4, 0.9, 3.3, 2.8, 0.2, 1.5, 2.9, 0.4, 1.1];
  const x = [0.3, 1.1, -0.4, 2.0, 0.9, -1.3, 0.2, 1.7, -0.8, 0.5];
  const y = [1.0, 0.2, 0.7, 1.9, -0.6, -0.9, 0.8, 1.2, 0.1, -0.3];

  test("it is the correlation of what is left of each trait once the covariate is fitted out", () => {
    expect(partialCorrelation(x, y, z)).toBeCloseTo(pearson(residuals(x, z), residuals(y, z)), 12);
  });

  test("a covariate that determines a trait gives no answer, rather than a large one", () => {
    const determined = z.map((v) => 3 * v - 1);
    expect(Number.isNaN(partialCorrelation(determined, y, z))).toBe(true);
    expect(Number.isNaN(partialCorrelation(x, determined, z))).toBe(true);
  });

  test("near the degeneracy the two routes part company, and the formula is the one that loses digits", () => {
    // Measured here rather than asserted from theory: with the covariate explaining all but a part in
    // 1e13 of the trait, the formula and the residuals disagree in the fourth significant figure
    // (0.07209 against 0.07221 on this fixture), because (1 - r^2) cancels. This is the weak spot the
    // commissioned review named, and this test is what makes it visible rather than a claim. Both
    // routes stay finite and of one sign, which is what the funnel's verdict depends on.
    const nearly = z.map((v, i) => 3 * v - 1 + (i % 2 === 0 ? 1e-6 : -1e-6));
    const formula = partialCorrelation(nearly, y, z);
    const viaResiduals = pearson(residuals(nearly, z), residuals(y, z));
    expect(Number.isFinite(formula)).toBe(true);
    expect(Math.sign(formula)).toBe(Math.sign(viaResiduals));
    expect(Math.abs(formula - viaResiduals)).toBeLessThan(0.01);
    expect(Math.abs(formula - viaResiduals)).toBeGreaterThan(1e-9);
    // Away from the degeneracy the same comparison agrees to twelve digits (the test above).
  });
});
