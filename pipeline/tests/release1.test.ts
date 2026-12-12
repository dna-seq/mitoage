import { describe, expect, test } from "bun:test";
import { AMINO_ACIDS, CODONS } from "../lib/genetic-code";
import { getAllSpecies, getFeatureValueArrays } from "../../src/data";
import { BUILD1_DIR, countProtein, fixedCounts, readRelease1, regionOfTable } from "../steps/release1";

const release1 = await readRelease1(BUILD1_DIR);

describe("release 1 as feature values", () => {
  test("every species of the 2015 export, once", () => {
    expect(release1.species.length).toBe(923);
    expect(new Set(release1.species.map((s) => s.accession)).size).toBe(release1.species.length);
    expect(release1.species.every((s) => s.maxLongevityYears !== null)).toBe(true);
    // Sorted by accession, and the id is the position.
    release1.species.forEach((s, i) => expect(s.id).toBe(i));
  });

  test("a second row for an accession is dropped and counted, not silently merged", () => {
    expect(release1.duplicateRows.get("rRNA-16S_base_composition.parquet")).toBe(3);
    expect([...release1.unknownAccession.keys()]).toEqual([]);
  });

  test("what release 1 cannot give is empty, and says which", () => {
    // It records no annotation lengths, so the non-coding length has no value for any species.
    expect(release1.emptyFeatures).toEqual(["noncoding:total_mtDNA"]);
    const dloop = release1.values.get("size:D_Loop")!;
    expect(dloop.filter((v) => v !== null).length).toBe(573);
    expect(dloop.length).toBe(release1.species.length);
  });

  test("the feature keys are build 2's own", () => {
    for (const k of ["gc:total_pc", "gcSkew:total_mtDNA", "codon:ND6:AUU", "aa:CYTB:L"]) {
      expect(release1.values.has(k)).toBe(true);
    }
  });
});

describe("the tables are read for what they are", () => {
  test("a base table, a codon table, and a file that is neither", () => {
    expect(regionOfTable("total_pc_base_composition.parquet")).toEqual({ region: "total_pc", kind: "base" });
    expect(regionOfTable("ND6_codon_usage.parquet")).toEqual({ region: "ND6", kind: "codon" });
    expect(regionOfTable("rRNA-12S_base_composition.parquet")).toEqual({ region: "rRNA-12S", kind: "base" });
    expect(regionOfTable("README.md")).toBe(null);
    expect(regionOfTable("Nonsense_base_composition.parquet")).toBe(null);
  });

  test("the base columns are read complemented", () => {
    // "G" holds C, "C" holds G, "A" holds T, "T" holds A.
    expect(fixedCounts({ G: 1, C: 2, A: 3, T: 4, "Other (W\\M\\Y\\R\\S...)": 5 })).toEqual({ a: 4, c: 1, g: 2, t: 3, other: 5 });
    expect(fixedCounts({ G: "", C: null, A: 3, T: 4 })).toEqual({ a: 4, c: 0, g: 0, t: 3, other: 0 });
  });

  test("a protein string is counted over the twenty, and nothing else", () => {
    const p = countProtein("MLLX*A");
    expect(p.length).toBe(4);
    expect(p.counts.M).toBe(1);
    expect(p.counts.L).toBe(2);
    expect(p.counts.A).toBe(1);
    expect(Object.keys(p.counts).sort()).toEqual([...AMINO_ACIDS].sort());
    expect(countProtein("")).toEqual({ counts: p.counts && Object.fromEntries(AMINO_ACIDS.map((a) => [a, 0])), length: 0 });
  });
});

// Real data on both sides: release 1 against the committed build, over the species they share.
describe("checked against build 2 before it is relied on", () => {
  const species = getAllSpecies();
  const { values } = getFeatureValueArrays();
  const build2 = new Map<string, number>();
  species.forEach((s, i) => {
    const acc = String(s.refseq ?? "").split(".")[0];
    if (acc) build2.set(acc, i);
  });
  const shared = release1.species.filter((s) => build2.has(s.accession));

  test("the two releases share the species the plan says they do", () => {
    expect(shared.length).toBeGreaterThan(890);
    expect(shared.length).toBeLessThanOrEqual(release1.species.length);
  });

  test("the balances agree with build 2 only once the labels are complemented", () => {
    // The reader complements them. Undoing that must disagree just as completely, or the fix is not what
    // makes the two agree and the whole relabelling rests on nothing.
    let agree = 0, disagreeUndone = 0, n = 0;
    for (const s of shared) {
      const i = build2.get(s.accession)!;
      const mine = release1.values.get("gcSkew:total_pc")![s.id];
      const theirs = values.get("gcSkew:total_pc")![i];
      if (mine === null || mine === undefined || theirs === null || theirs === undefined) continue;
      n++;
      if (Math.sign(mine) === Math.sign(theirs)) agree++;
      if (Math.sign(-mine) !== Math.sign(theirs)) disagreeUndone++;
    }
    expect(n).toBeGreaterThan(890);
    expect(agree).toBe(n);
    expect(disagreeUndone).toBe(n);
  });

  test("the AT balance too", () => {
    let agree = 0, n = 0;
    for (const s of shared) {
      const i = build2.get(s.accession)!;
      const mine = release1.values.get("atSkew:total_pc")![s.id];
      const theirs = values.get("atSkew:total_pc")![i];
      if (mine === null || mine === undefined || theirs === null || theirs === undefined) continue;
      n++;
      if (Math.sign(mine) === Math.sign(theirs)) agree++;
    }
    expect(n).toBeGreaterThan(890);
    expect(agree).toBe(n);
  });

  test("codon usage needs no relabelling: as given it matches, reverse-complemented it does not", () => {
    const comp: Record<string, string> = { A: "U", U: "A", G: "C", C: "G" };
    const revComp = (c: string) => [...c].reverse().map((x) => comp[x]!).join("");
    let asGiven = 0, flipped = 0, n = 0;
    for (const s of shared) {
      const i = build2.get(s.accession)!;
      for (const c of CODONS) {
        const mine = release1.values.get(`codon:total_pc:${c}`)![s.id];
        const theirs = values.get(`codon:total_pc:${c}`)![i];
        const other = release1.values.get(`codon:total_pc:${revComp(c)}`)![s.id];
        if (mine === null || mine === undefined || other === null || other === undefined || theirs === null || theirs === undefined) continue;
        n++;
        asGiven += Math.abs(mine - theirs);
        flipped += Math.abs(other - theirs);
      }
    }
    expect(n).toBeGreaterThan(50000);
    // Percentage points per codon. The two releases are not identical — the records moved — so this is
    // "the same quantity", not "the same number".
    expect(asGiven / n).toBeLessThan(0.05);
    expect(flipped / n).toBeGreaterThan(20 * (asGiven / n));
  });

  test("GC content is unaffected by the labels, as the plan says, and matches", () => {
    let diff = 0, n = 0;
    for (const s of shared) {
      const i = build2.get(s.accession)!;
      const mine = release1.values.get("gc:total_pc")![s.id];
      const theirs = values.get("gc:total_pc")![i];
      if (mine === null || mine === undefined || theirs === null || theirs === undefined) continue;
      n++;
      diff += Math.abs(mine - theirs);
    }
    expect(n).toBeGreaterThan(890);
    expect(diff / n).toBeLessThan(0.05);
  });
});
