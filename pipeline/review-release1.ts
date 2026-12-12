/**
 * C of the review plan (docs/REVIEW_ANALYSES_PLAN.md): the like-for-like comparison with release 1, a
 * waterfall from the 2016 table to Table 3 that changes one thing at a step. Light: runs on a laptop from
 * files already in the repository (`public/data/build1/`, read by pipeline/steps/release1.ts).
 *
 *   bun run review-release1 c0 [<out dir>]
 *
 * **C0** asks the first question of that waterfall: can the 2016 count be reproduced from the release it
 * came from, under the rules the 2016 paper states? It reported "more than 3,780 statistically significant
 * correlations between mtDNA features and longevity across taxonomic groups", over scopes that included
 * families and, as far as the paper says, with no multiple-testing correction.
 *
 * **What the 2016 paper does not say, and this does not invent.** It never states how many species a group
 * needed before it was tabulated. That one number moves the count by thousands, so C0 is reported as a
 * curve over it rather than at one value chosen to land near 3,780, and the row that matches the 2016
 * count is named as the one that matches, not as the rule the 2016 authors used. The paper also does not
 * say whether the count is of Pearson correlations, of Spearman, or of both, so both are counted and the
 * Pearson column is the headline, that being what "correlation ... with log-transformed lifespan" says.
 *
 * Everything here is release 1's own: its values, its lifespans, its species, its taxonomy. Nothing of
 * build 2 enters C0.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { correlationPValue, pearson, spearman } from "./lib/stats";
import { isPerGeneCodon } from "./steps/correlations";
import { type Release1, readRelease1 } from "./steps/release1";

export const OUT_DIR = "docs/analyses/release1-compare";
/** The smallest group sizes C0 reports the count at. The 2016 paper states none of them. */
export const MIN_SPECIES = [3, 5, 10, 20, 30, 50];
export const RANKS = ["class", "order", "family"] as const;
export type Rank = (typeof RANKS)[number];

export interface Scope {
  key: string;
  rank: Rank | "all";
  members: number[];
  /**
   * Whether the features of a single protein gene are tested in this scope. Table 3 tests them in the
   * all-species and class scopes only (steps/correlations.ts), and every step from C1 on follows that,
   * since C1 is where the scopes become Table 3's. C0, which is the 2016 rule, tests them everywhere.
   */
  perGeneCodons: boolean;
}

/** The 2016 scopes: all species, and every class, order and family with at least `min` species. */
export function scopesOf(species: { id: number; class: string; order: string; family: string }[], min: number): Scope[] {
  const out: Scope[] = [{ key: "all", rank: "all", members: species.map((s) => s.id), perGeneCodons: true }];
  for (const rank of RANKS) {
    const groups = new Map<string, number[]>();
    for (const s of species) {
      const name = s[rank];
      if (name === "" || name === "NA") continue;
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name)!.push(s.id);
    }
    for (const [name, members] of [...groups].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      if (members.length >= min) out.push({ key: `${rank}:${name}`, rank, members, perGeneCodons: rank === "class" });
    }
  }
  return out;
}

export interface C0Row {
  minSpecies: number;
  scopes: number;
  tests: number;
  pearson: number;
  spearman: number;
}

/** The smallest number of species a test needs, as the site build uses it (steps/correlations.ts). */
export const MIN_PAIRS = 10;

export function countSignificant(r: Release1, min: number, alpha = 0.05): C0Row & { byRank: Map<string, { tests: number; hits: number }> } {
  const life = new Map<number, number>();
  for (const s of r.species) {
    if (s.maxLongevityYears !== null && s.maxLongevityYears > 0) life.set(s.id, Math.log10(s.maxLongevityYears));
  }
  return { minSpecies: min, ...countWith(scopesOf(r.species, min), r.values, life, alpha) };
}

/**
 * The 2016 rule over any set of scopes, values and lifespans: Pearson (and, beside it, Spearman) against
 * log10 lifespan, p < alpha, no multiple-testing correction, a test needing `MIN_PAIRS` species. The
 * waterfall's steps differ only in what they pass in here.
 */
export function countWith(
  scopes: Scope[],
  values: Map<string, (number | null)[]>,
  life: Map<number, number>,
  alpha = 0.05,
  /** "2016": every feature in every scope, as the 2016 site tabulated them. "table3": Table 3's rule. */
  perGene: "2016" | "table3" = "2016",
): Omit<C0Row, "minSpecies"> & { byRank: Map<string, { tests: number; hits: number }> } {
  const allKeys = [...values.keys()].sort();
  let tests = 0, pear = 0, spear = 0;
  const byRank = new Map<string, { tests: number; hits: number }>();
  for (const scope of scopes) {
    const seat = byRank.get(scope.rank) ?? { tests: 0, hits: 0 };
    byRank.set(scope.rank, seat);
    const keys = perGene === "table3" && !scope.perGeneCodons ? allKeys.filter((k) => !isPerGeneCodon(k)) : allKeys;
    for (const key of keys) {
      const arr = values.get(key)!;
      const xs: number[] = [];
      const ys: number[] = [];
      for (const i of scope.members) {
        const v = arr[i];
        const y = life.get(i);
        if (v === null || v === undefined || y === undefined) continue;
        xs.push(v);
        ys.push(y);
      }
      if (xs.length < MIN_PAIRS) continue;
      const rr = pearson(xs, ys);
      if (!Number.isFinite(rr)) continue; // a feature that does not vary in this group
      tests++;
      seat.tests++;
      if (correlationPValue(rr, xs.length) < alpha) {
        pear++;
        seat.hits++;
      }
      const rho = spearman(xs, ys);
      if (Number.isFinite(rho) && correlationPValue(rho, xs.length) < alpha) spear++;
    }
  }
  return { scopes: scopes.length, tests, pearson: pear, spearman: spear, byRank };
}

export const C0_HEAD = ["min_species_in_a_group", "scopes", "tests", "significant_pearson", "significant_spearman", "share_pearson"];

export function c0Tsv(rows: C0Row[]): string {
  const lines = [C0_HEAD.join("\t")];
  for (const r of rows) {
    lines.push([r.minSpecies, r.scopes, r.tests, r.pearson, r.spearman, r.tests ? (r.pearson / r.tests).toFixed(3) : ""].join("\t"));
  }
  return `${lines.join("\n")}\n`;
}

/** Which reported count, if any, the 2016 figure of "more than 3,780" falls between. Unknown stays unknown. */
export function reading(rows: C0Row[], target = 3780): string {
  const sorted = [...rows].sort((a, b) => a.minSpecies - b.minSpecies);
  const above = sorted.filter((r) => r.pearson >= target);
  const below = sorted.filter((r) => r.pearson < target);
  if (above.length === 0) return `no group size reaches ${target}: the 2016 count is not reproduced from release 1 under this rule`;
  if (below.length === 0) return `every group size reaches ${target}, so the count does not pin the 2016 rule down`;
  const last = above[above.length - 1]!;
  const first = below[0]!;
  return `${target} falls between a group size of ${last.minSpecies} (${last.pearson}) and ${first.minSpecies} (${first.pearson}); the 2016 paper states neither`;
}

// ---------------------------------------------------------------- C1 to C3: one change a step

/**
 * The species both releases hold and build 2 still keeps: release 1's row joined to a build-2 species by
 * RefSeq accession, the build-2 species not retired. The plan expects 903 of release 1's 922; what it is
 * here is what the committed build gives, and `sharedSpecies` reports the two losses apart — a release-1
 * accession build 2 never had, and one whose species build 2 retired.
 */
export interface SharedSpecies {
  /** The index within the shared set, which every C1-to-C3 array is in the order of. */
  id: number;
  accession: string;
  release1Id: number;
  build2Index: number;
  class: string;
  order: string;
  family: string;
  /** Release 1's own maximum longevity, in years. */
  life1: number | null;
  /** Build 2's, from AnAge only, as the plan's C3 asks: null when this species is not in that dataset. */
  life2: number | null;
}

export interface Shared {
  species: SharedSpecies[];
  notInBuild2: number;
  retiredInBuild2: number;
}

export function sharedSpecies(
  release1: Release1,
  build2: { refseq: string | null; retired: boolean; anageLifespan: number | null }[],
): Shared {
  const byAccession = new Map<string, number>();
  build2.forEach((b, i) => {
    const acc = String(b.refseq ?? "").split(".")[0];
    if (acc) byAccession.set(acc, i);
  });
  const species: SharedSpecies[] = [];
  let notInBuild2 = 0, retiredInBuild2 = 0;
  for (const s of release1.species) {
    const i = byAccession.get(s.accession);
    if (i === undefined) {
      notInBuild2++;
      continue;
    }
    if (build2[i]!.retired) {
      retiredInBuild2++;
      continue;
    }
    species.push({
      id: species.length, accession: s.accession, release1Id: s.id, build2Index: i,
      class: s.class, order: s.order, family: s.family,
      life1: s.maxLongevityYears, life2: build2[i]!.anageLifespan,
    });
  }
  return { species, notInBuild2, retiredInBuild2 };
}

/** Table 3's scopes: all species, and every class and order with at least 20 of them. */
export const MIN_SCOPE_SPECIES = 20;
export function tableThreeScopes(species: { id: number; class: string; order: string; family: string }[]): Scope[] {
  return scopesOf(species, MIN_SCOPE_SPECIES).filter((s) => s.rank !== "family");
}

/** One feature's values moved onto the shared set's own indices. */
export function reindex(values: Map<string, (number | null)[]>, keys: string[], pick: (s: SharedSpecies) => number, species: SharedSpecies[]): Map<string, (number | null)[]> {
  const out = new Map<string, (number | null)[]>();
  for (const key of keys) {
    const src = values.get(key);
    if (!src) continue;
    out.set(key, species.map((s) => src[pick(s)] ?? null));
  }
  return out;
}

export const lifeMap = (species: SharedSpecies[], of: (s: SharedSpecies) => number | null): Map<number, number> => {
  const m = new Map<number, number>();
  for (const s of species) {
    const v = of(s);
    if (v !== null && v > 0) m.set(s.id, Math.log10(v));
  }
  return m;
};

export const STEP_HEAD = ["step", "what_changed", "species", "scopes", "tests", "significant_pearson", "significant_spearman", "share_pearson"];

export interface StepRow {
  step: string;
  changed: string;
  species: number;
  scopes: number;
  tests: number;
  pearson: number;
  spearman: number;
}

export function stepsTsv(rows: StepRow[]): string {
  const lines = [STEP_HEAD.join("\t")];
  for (const r of rows) {
    lines.push([r.step, r.changed, r.species, r.scopes, r.tests, r.pearson, r.spearman, r.tests ? (r.pearson / r.tests).toFixed(3) : ""].join("\t"));
  }
  return `${lines.join("\n")}\n`;
}

// ---------------------------------------------------------------- C4 and C5: the controls, then the new species

export const FUNNEL_HEAD = ["step", "what_changed", "species", "scopes", "tests", "p<.05", "fdr", "both", "all_three"];

export interface FunnelRow {
  step: string;
  changed: string;
  species: number;
  scopes: number;
  tests: number;
  atP: number;
  fdr: number;
  both: number;
  allThree: number;
}

export function funnelTsv(rows: FunnelRow[]): string {
  const lines = [FUNNEL_HEAD.join("\t")];
  for (const r of rows) lines.push([r.step, r.changed, r.species, r.scopes, r.tests, r.atP, r.fdr, r.both, r.allThree].join("\t"));
  return `${lines.join("\n")}\n`;
}

/**
 * Table 3's funnel, counted from the rows the site build's own correlation code produces. C4 and C5 call
 * `computeCorrelations` rather than repeating its rules here: the scopes, the per-scope feature list, the
 * Benjamini-Hochberg blocks and the contrast tests are then the ones behind Table 3 by construction, and
 * C5 on the whole feature set has to come out as Table 3 itself, which is the check in the test beside
 * this file. Only lifespan rows are counted.
 */
export function countFunnel(rows: { trait: string; pearsonR: number; pValue: number; qValue: number; picR: number | null; picPValue: number | null; picMassR?: number | null; picMassPValue?: number | null }[]): Omit<FunnelRow, "step" | "changed" | "species" | "scopes"> {
  const life = rows.filter((r) => r.trait === "maxLongevityYears");
  const sign = (a: number, b: number | null | undefined) => b !== null && b !== undefined && Math.sign(a) === Math.sign(b);
  const lt = (p: number | null | undefined) => p !== null && p !== undefined && p < 0.05;
  const fdr = life.filter((r) => r.qValue < 0.05);
  const both = fdr.filter((r) => lt(r.picPValue) && sign(r.pearsonR, r.picR));
  return {
    tests: life.length,
    atP: life.filter((r) => r.pValue < 0.05).length,
    fdr: fdr.length,
    both: both.length,
    allThree: both.filter((r) => lt(r.picMassPValue) && sign(r.pearsonR, r.picMassR)).length,
  };
}

async function runC1toC3(out: string): Promise<void> {
  const { getAllSpecies, getFeatureValueArrays } = await import("../src/data");
  const { inDataset } = await import("./steps/correlations");
  const release1 = await readRelease1();
  const all = getAllSpecies();
  const { values: build2Values } = getFeatureValueArrays();
  const shared = sharedSpecies(
    release1,
    all.map((s) => ({
      refseq: s.refseq ?? null,
      retired: s.provenance?.recordStatus === "retired",
      anageLifespan: inDataset(s, "anage_only") ? s.maxLongevityYears : null,
    })),
  );
  // The feature set is the same throughout: what release 1 has a value for, and build 2 also computes.
  // Build 2's extended features are left out, as the plan says, so no step gains columns.
  const empty = new Set(release1.emptyFeatures);
  const keys = release1.defs.map((d) => d.key).filter((k) => !empty.has(k) && build2Values.has(k));
  const scopes = tableThreeScopes(shared.species);
  const v1 = reindex(release1.values, keys, (s) => s.release1Id, shared.species);
  const v2 = reindex(build2Values, keys, (s) => s.build2Index, shared.species);
  const life1 = lifeMap(shared.species, (s) => s.life1);
  const life2 = lifeMap(shared.species, (s) => s.life2);

  const steps: { step: string; changed: string; values: Map<string, (number | null)[]>; life: Map<number, number> }[] = [
    { step: "C1", changed: "release 1's values and lifespans, on the species both releases still hold, in Table 3's scopes", values: v1, life: life1 },
    { step: "C2", changed: "the values become build 2's; same species, same lifespans, same scopes", values: v2, life: life1 },
    { step: "C3", changed: "the lifespans become build 2's, from AnAge only; same species, same values, same scopes", values: v2, life: life2 },
  ];
  const rows: StepRow[] = [];
  for (const s of steps) {
    const got = countWith(scopes, s.values, s.life, 0.05, "table3");
    rows.push({ step: s.step, changed: s.changed, species: shared.species.length, scopes: got.scopes, tests: got.tests, pearson: got.pearson, spearman: got.spearman });
    console.log(`${s.step}: ${got.tests} tests, ${got.pearson} significant (${s.changed})`);
  }
  mkdirSync(out, { recursive: true });
  const path = join(out, "c1-c3-waterfall.tsv");
  writeFileSync(path, stepsTsv(rows));
  console.log(`${shared.species.length} species in both releases and still live (${shared.notInBuild2} of release 1's accessions are not in build 2, ${shared.retiredInBuild2} are retired there), ${keys.length} features, ${scopes.length} scopes -> ${path}`);
  console.log(`with lifespans: release 1 ${life1.size}, build 2 AnAge-only ${life2.size}`);
}

async function runC4toC5(out: string): Promise<void> {
  const { getAllSpecies, getFeatureDefs, getFeatureValueArrays, getPhylogeny } = await import("../src/data");
  const { compileTree } = await import("./lib/stats");
  const { computeCorrelations, inDataset } = await import("./steps/correlations");
  const release1 = await readRelease1();
  const all = getAllSpecies();
  const { values } = getFeatureValueArrays();
  const phylo = getPhylogeny();
  if (!phylo) throw new Error("the build has no dated tree: C4 and C5 need contrasts");
  const shared = sharedSpecies(
    release1,
    all.map((s) => ({
      refseq: s.refseq ?? null,
      retired: s.provenance?.recordStatus === "retired",
      anageLifespan: inDataset(s, "anage_only") ? s.maxLongevityYears : null,
    })),
  );
  // The same feature set as every step above: what release 1 has a value for and build 2 also computes.
  const empty = new Set(release1.emptyFeatures);
  const keys = new Set(release1.defs.map((d) => d.key).filter((k) => !empty.has(k) && values.has(k)));
  const defs = getFeatureDefs().filter((d) => keys.has(d.key));

  /** One step: the site build's own correlation code over a species subset, with the values re-indexed. */
  const run = (keep: (i: number) => boolean, dataset: "anage_only" | "default", useDefs = defs) => {
    const picked = all.map((_, i) => i).filter(keep);
    const species = picked.map((i) => all[i]!);
    const sub = new Map<string, (number | null)[]>();
    for (const d of useDefs) {
      const src = values.get(d.key);
      if (src) sub.set(d.key, picked.map((i) => src[i] ?? null));
    }
    const indexOf = new Map(species.map((s, i) => [s.id, i]));
    const tree = compileTree(phylo.root, (leaf) => indexOf.get(leaf));
    const { rows, scopes } = computeCorrelations(species, useDefs, sub, tree, dataset);
    return { species: species.length, scopes: scopes.length, ...countFunnel(rows) };
  };

  const inShared = new Set(shared.species.map((s) => s.build2Index));
  const rows: FunnelRow[] = [
    { step: "C4", changed: "the controls are applied: the false discovery rate, the contrast test, and body mass partialled out; the species and the data are C3's", ...run((i) => inShared.has(i), "anage_only") },
    { step: "C5 (AnAge only)", changed: "the new species enter, with lifespans from AnAge only", ...run(() => true, "anage_only") },
    { step: "C5 (default)", changed: "and the other lifespan sources are allowed in: Table 3's own species set", ...run(() => true, "default") },
  ];
  for (const r of rows) console.log(`${r.step}: ${r.species} species, ${r.scopes} scopes, ${r.tests} tests, ${r.atP} at p<.05, ${r.fdr} past the FDR, ${r.both} Both, ${r.allThree} with mass`);
  // The check that this is Table 3's own code path and not a retelling of it: the same run on the whole
  // feature set must give Table 3's own counts.
  const whole = run(() => true, "default", getFeatureDefs());
  console.log(`check, the whole feature set on Table 3's species set: ${whole.tests} tests, ${whole.fdr} past the FDR, ${whole.both} Both, ${whole.allThree} All three (Table 3: 15906, 4296, 900)`);
  mkdirSync(out, { recursive: true });
  const path = join(out, "c4-c5-funnel.tsv");
  writeFileSync(path, funnelTsv(rows));
  console.log(`${shared.species.length} species in both releases and still live, ${keys.size} features -> ${path}`);
}

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd !== "c0" && cmd !== "c1c3" && cmd !== "c4c5") {
    console.error("usage: bun run review-release1 c0 [<out dir>] | c1c3 [<out dir>] | c4c5 [<out dir>]");
    process.exit(2);
  }
  const out = args[0] ?? OUT_DIR;
  if (cmd === "c1c3" || cmd === "c4c5") {
    await (cmd === "c1c3" ? runC1toC3(out) : runC4toC5(out));
    process.exit(0);
  }
  const r = await readRelease1();
  const rows: C0Row[] = [];
  for (const min of MIN_SPECIES) {
    const row = countSignificant(r, min);
    rows.push(row);
    const ranks = [...row.byRank].map(([k, v]) => `${k} ${v.hits}/${v.tests}`).join(", ");
    console.log(`min ${min}: ${row.scopes} scopes, ${row.tests} tests, ${row.pearson} significant (${ranks})`);
  }
  mkdirSync(out, { recursive: true });
  const path = join(out, "c0-2016-rule.tsv");
  writeFileSync(path, c0Tsv(rows));
  console.log(`${r.species.length} release-1 species, ${r.defs.length - r.emptyFeatures.length} features with a value -> ${path}`);
  console.log(reading(rows));
}
