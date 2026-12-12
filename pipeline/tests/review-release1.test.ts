import { describe, expect, test } from "bun:test";
import { C0_HEAD, FUNNEL_HEAD, MIN_PAIRS, MIN_SPECIES, c0Tsv, countFunnel, countSignificant, countWith, funnelTsv, lifeMap, reading, reindex, scopesOf, sharedSpecies, stepsTsv, tableThreeScopes } from "../review-release1";
import { BUILD1_DIR, type Release1, readRelease1 } from "../steps/release1";

const release1 = await readRelease1(BUILD1_DIR);
const { getAllSpecies } = await import("../../src/data");
const buildSpecies = getAllSpecies();

const fake = (n: number, rank: "class" | "order" | "family", name: string, from = 0): Release1["species"] =>
  Array.from({ length: n }, (_, i) => ({
    id: from + i, accession: `NC_${from + i}`, hagrid: null, scientificName: `s${from + i}`,
    class: rank === "class" ? name : "C", order: rank === "order" ? name : "O",
    family: rank === "family" ? name : "F", maxLongevityYears: 10,
  }));

describe("the 2016 scopes", () => {
  test("all species, then every class, order and family big enough", () => {
    const species = [...fake(4, "family", "Fa"), ...fake(2, "family", "Fb", 4)];
    const scopes = scopesOf(species, 3);
    expect(scopes[0]!.key).toBe("all");
    expect(scopes[0]!.members.length).toBe(6);
    const keys = scopes.map((s) => s.key);
    expect(keys).toContain("family:Fa");
    // Fb has two species and the floor is three.
    expect(keys).not.toContain("family:Fb");
    // Every species shares a class and an order in this fixture, so both are one group of six.
    expect(scopes.find((s) => s.key === "class:C")!.members.length).toBe(6);
    expect(scopes.find((s) => s.key === "order:O")!.members.length).toBe(6);
  });

  test("the floor is applied, and nothing else drops a group", () => {
    const species = fake(7, "family", "Fa");
    expect(scopesOf(species, 7).map((s) => s.key)).toContain("family:Fa");
    expect(scopesOf(species, 8).map((s) => s.key)).not.toContain("family:Fa");
  });

  test("a species with no name at a rank is in no group of that rank", () => {
    const species = fake(5, "family", "");
    expect(scopesOf(species, 1).map((s) => s.key).filter((k) => k.startsWith("family:"))).toEqual([]);
    expect(scopesOf(species.map((s) => ({ ...s, family: "NA" })), 1).map((s) => s.key).filter((k) => k.startsWith("family:"))).toEqual([]);
  });

  test("the order is fixed, so two runs give the same table", () => {
    expect(scopesOf(release1.species, 20).map((s) => s.key)).toEqual(scopesOf(release1.species, 20).map((s) => s.key));
  });
});

describe("C0 on release 1's own data", () => {
  const at = new Map(MIN_SPECIES.map((m) => [m, countSignificant(release1, m)]));

  test("a bigger floor can only remove scopes and tests", () => {
    const sorted = MIN_SPECIES.slice().sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++) {
      const prev = at.get(sorted[i - 1]!)!;
      const cur = at.get(sorted[i]!)!;
      expect(cur.scopes).toBeLessThanOrEqual(prev.scopes);
      expect(cur.tests).toBeLessThanOrEqual(prev.tests);
      expect(cur.pearson).toBeLessThanOrEqual(prev.pearson);
    }
  });

  test("a floor under the number of species a test needs changes nothing", () => {
    // A test needs MIN_PAIRS species whatever the group's floor is, so the floors below it must agree.
    const below = MIN_SPECIES.filter((m) => m <= MIN_PAIRS);
    expect(below.length).toBeGreaterThan(1);
    const first = at.get(below[0]!)!;
    for (const m of below) {
      expect(at.get(m)!.tests).toBe(first.tests);
      expect(at.get(m)!.pearson).toBe(first.pearson);
    }
  });

  test("no scope runs more tests than release 1 has features with a value", () => {
    const withValues = release1.defs.length - release1.emptyFeatures.length;
    for (const m of MIN_SPECIES) {
      const row = at.get(m)!;
      expect(row.tests).toBeLessThanOrEqual(row.scopes * withValues);
      expect(row.pearson).toBeLessThanOrEqual(row.tests);
      expect(row.spearman).toBeLessThanOrEqual(row.tests);
    }
  });

  test("the per-rank tallies add up to the whole", () => {
    for (const m of MIN_SPECIES) {
      const row = at.get(m)!;
      let tests = 0, hits = 0;
      for (const v of row.byRank.values()) {
        tests += v.tests;
        hits += v.hits;
      }
      expect(tests).toBe(row.tests);
      expect(hits).toBe(row.pearson);
    }
  });

  test("a stricter alpha finds fewer, and the loosest never finds more than there are tests", () => {
    const strict = countSignificant(release1, 20, 0.01);
    const loose = countSignificant(release1, 20, 0.5);
    const all = countSignificant(release1, 20, 1);
    expect(strict.pearson).toBeLessThan(at.get(20)!.pearson);
    expect(at.get(20)!.pearson).toBeLessThan(loose.pearson);
    expect(loose.pearson).toBeLessThan(all.pearson);
    // Not every test: a correlation of exactly zero has p = 1, which is not below any alpha.
    expect(all.pearson).toBeLessThanOrEqual(all.tests);
    expect(all.pearson / all.tests).toBeGreaterThan(0.99);
  });
});

describe("what the count says about the 2016 figure", () => {
  const row = (minSpecies: number, pearson: number) => ({ minSpecies, scopes: 1, tests: 10000, pearson, spearman: pearson });

  test("the three readings, and none of them picks a rule the paper does not state", () => {
    expect(reading([row(3, 9000), row(20, 6000)])).toContain("does not pin the 2016 rule down");
    expect(reading([row(3, 100), row(20, 50)])).toContain("not reproduced");
    const between = reading([row(3, 9000), row(20, 3000)]);
    expect(between).toContain("between a group size of 3");
    expect(between).toContain("states neither");
  });
});

describe("the table it writes", () => {
  test("a header, a row per floor, and the share", () => {
    const tsv = c0Tsv([{ minSpecies: 20, scopes: 22, tests: 1000, pearson: 250, spearman: 300 }]);
    const [head, line] = tsv.trimEnd().split("\n");
    expect(head!.split("\t")).toEqual(C0_HEAD);
    expect(line!.split("\t")).toEqual(["20", "22", "1000", "250", "300", "0.250"]);
  });

  test("no tests means no share, not a division by zero", () => {
    // No trimEnd here: it would strip the empty last cell's tab along with the newline.
    const line = c0Tsv([{ minSpecies: 99, scopes: 0, tests: 0, pearson: 0, spearman: 0 }]).split("\n")[1]!;
    expect(line.split("\t")[5]).toBe("");
  });
});

// ---------------------------------------------------------------- C1 to C5

describe("the species both releases hold", () => {
  const build2 = [
    { refseq: "NC_1.1", retired: false, anageLifespan: 10 },
    { refseq: "NC_2.2", retired: true, anageLifespan: 20 },
    { refseq: "NC_3.1", retired: false, anageLifespan: null },
  ];
  const r1 = {
    ...release1,
    species: [
      { id: 0, accession: "NC_1", hagrid: null, scientificName: "a", class: "C", order: "O", family: "F", maxLongevityYears: 11 },
      { id: 1, accession: "NC_2", hagrid: null, scientificName: "b", class: "C", order: "O", family: "F", maxLongevityYears: 21 },
      { id: 2, accession: "NC_3", hagrid: null, scientificName: "c", class: "C", order: "O", family: "F", maxLongevityYears: 31 },
      { id: 3, accession: "NC_9", hagrid: null, scientificName: "d", class: "C", order: "O", family: "F", maxLongevityYears: 41 },
    ],
  };

  test("a retired species and one build 2 never had are dropped, each counted on its own", () => {
    const shared = sharedSpecies(r1, build2);
    expect(shared.species.map((s) => s.accession)).toEqual(["NC_1", "NC_3"]);
    expect(shared.retiredInBuild2).toBe(1);
    expect(shared.notInBuild2).toBe(1);
    // Both lifespans travel, and build 2's is null where that species is not in the AnAge-only set.
    expect(shared.species[0]!.life1).toBe(11);
    expect(shared.species[0]!.life2).toBe(10);
    expect(shared.species[1]!.life2).toBe(null);
    // The id is the position in the shared set; the two source indices are kept apart.
    expect(shared.species.map((s) => s.id)).toEqual([0, 1]);
    expect(shared.species[1]!.release1Id).toBe(2);
    expect(shared.species[1]!.build2Index).toBe(2);
  });

  test("the accession's version does not matter to the join", () => {
    expect(sharedSpecies(r1, [{ refseq: "NC_1.7", retired: false, anageLifespan: 1 }]).species.length).toBe(1);
  });

  test("on the real pair of releases, the losses add up", () => {
    const all = buildSpecies;
    const shared = sharedSpecies(release1, all.map((s) => ({
      refseq: s.refseq ?? null, retired: s.provenance?.recordStatus === "retired", anageLifespan: s.maxLongevityYears,
    })));
    expect(shared.species.length + shared.notInBuild2 + shared.retiredInBuild2).toBe(release1.species.length);
    expect(shared.species.length).toBeGreaterThan(800);
  });
});

describe("Table 3's scopes and its per-gene rule", () => {
  test("families are not Table 3's scopes; the all and class scopes carry the per-gene features", () => {
    const species = Array.from({ length: 25 }, (_, i) => ({ id: i, class: "C", order: "O", family: "F" }));
    const scopes = tableThreeScopes(species);
    expect(scopes.map((s) => s.key)).toEqual(["all", "class:C", "order:O"]);
    expect(scopes.find((s) => s.key === "all")!.perGeneCodons).toBe(true);
    expect(scopes.find((s) => s.key === "class:C")!.perGeneCodons).toBe(true);
    // A single gene of thirteen on one linked molecule is not an independent test in an order.
    expect(scopes.find((s) => s.key === "order:O")!.perGeneCodons).toBe(false);
  });

  test("a scope under twenty species is not one of them", () => {
    expect(tableThreeScopes(Array.from({ length: 19 }, (_, i) => ({ id: i, class: "C", order: "O", family: "F" }))).map((s) => s.key)).toEqual(["all"]);
  });

  test("the per-gene rule changes the count, and only under Table 3's reading", () => {
    const species = Array.from({ length: 25 }, (_, i) => ({ id: i, class: "C", order: "O", family: "F" }));
    const scopes = tableThreeScopes(species);
    const values = new Map<string, (number | null)[]>([
      ["gc:total_pc", species.map((_, i) => i)],
      ["codon:ND6:AUU", species.map((_, i) => i % 7)],
    ]);
    const life = new Map(species.map((s) => [s.id, Math.log10(s.id + 1)]));
    // The order scope drops the per-gene feature under Table 3's rule and keeps it under the 2016 one.
    expect(countWith(scopes, values, life, 0.05, "table3").tests).toBe(5);
    expect(countWith(scopes, values, life, 0.05, "2016").tests).toBe(6);
  });
});

describe("moving values and lifespans onto the shared set", () => {
  const species = [
    { id: 0, accession: "a", release1Id: 2, build2Index: 5, class: "C", order: "O", family: "F", life1: 10, life2: null },
    { id: 1, accession: "b", release1Id: 0, build2Index: 1, class: "C", order: "O", family: "F", life1: 0, life2: 4 },
  ];

  test("a value follows its own side's index", () => {
    const values = new Map<string, (number | null)[]>([["k", [100, 101, 102, 103, 104, 105]]]);
    expect(reindex(values, ["k"], (s) => s.release1Id, species).get("k")).toEqual([102, 100]);
    expect(reindex(values, ["k"], (s) => s.build2Index, species).get("k")).toEqual([105, 101]);
  });

  test("a key the source does not have is left out, not filled with nulls", () => {
    expect(reindex(new Map(), ["k"], (s) => s.id, species).has("k")).toBe(false);
  });

  test("a missing or impossible lifespan is left out of the map, never logged as zero", () => {
    const m = lifeMap(species, (s) => s.life1);
    expect(m.get(0)).toBeCloseTo(1, 12);
    // A lifespan of zero has no logarithm, and null is no lifespan at all.
    expect(m.has(1)).toBe(false);
    expect(lifeMap(species, (s) => s.life2).has(0)).toBe(false);
  });
});

describe("counting the funnel from the build's own correlation rows", () => {
  const row = (over: Partial<Parameters<typeof countFunnel>[0][number]>) => ({
    trait: "maxLongevityYears", pearsonR: 0.3, pValue: 0.001, qValue: 0.01,
    picR: 0.2, picPValue: 0.01, picMassR: 0.2, picMassPValue: 0.01, ...over,
  });

  test("each step is conditional on the one before it", () => {
    expect(countFunnel([row({})])).toEqual({ tests: 1, atP: 1, fdr: 1, both: 1, allThree: 1 });
    // Past the FDR but the contrast test fails: Both and All three both stop here.
    expect(countFunnel([row({ picPValue: 0.4 })])).toEqual({ tests: 1, atP: 1, fdr: 1, both: 0, allThree: 0 });
    // Not past the FDR: nothing after it counts.
    expect(countFunnel([row({ qValue: 0.9 })])).toEqual({ tests: 1, atP: 1, fdr: 0, both: 0, allThree: 0 });
  });

  test("a contrast of the opposite sign is not a pass", () => {
    expect(countFunnel([row({ picR: -0.2 })]).both).toBe(0);
    expect(countFunnel([row({ picMassR: -0.2 })]).allThree).toBe(0);
  });

  test("a missing contrast test is not a pass either, and is not read as zero", () => {
    expect(countFunnel([row({ picPValue: null, picR: null })]).both).toBe(0);
    expect(countFunnel([{ trait: "maxLongevityYears", pearsonR: 0.3, pValue: 0.001, qValue: 0.01, picR: 0.2, picPValue: 0.01 }]).allThree).toBe(0);
  });

  test("only lifespan rows are counted", () => {
    expect(countFunnel([row({ trait: "adultWeightG" }), row({})]).tests).toBe(1);
  });
});

describe("the tables C1 to C5 write", () => {
  test("a row per step, with its share", () => {
    const line = stepsTsv([{ step: "C1", changed: "x", species: 885, scopes: 17, tests: 1000, pearson: 300, spearman: 280 }]).split("\n")[1]!;
    expect(line.split("\t")).toEqual(["C1", "x", "885", "17", "1000", "300", "280", "0.300"]);
  });

  test("the funnel table keeps every step of the funnel", () => {
    const [head, line] = funnelTsv([{ step: "C4", changed: "y", species: 885, scopes: 17, tests: 10, atP: 9, fdr: 8, both: 7, allThree: 6 }]).split("\n");
    expect(head!.split("\t")).toEqual(FUNNEL_HEAD);
    expect(line!.split("\t")).toEqual(["C4", "y", "885", "17", "10", "9", "8", "7", "6"]);
  });
});
