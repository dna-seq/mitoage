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
}

/** The 2016 scopes: all species, and every class, order and family with at least `min` species. */
export function scopesOf(species: Release1["species"], min: number): Scope[] {
  const out: Scope[] = [{ key: "all", rank: "all", members: species.map((s) => s.id) }];
  for (const rank of RANKS) {
    const groups = new Map<string, number[]>();
    for (const s of species) {
      const name = s[rank];
      if (name === "" || name === "NA") continue;
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name)!.push(s.id);
    }
    for (const [name, members] of [...groups].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      if (members.length >= min) out.push({ key: `${rank}:${name}`, rank, members });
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
  const scopes = scopesOf(r.species, min);
  const keys = [...r.values.keys()].sort();
  let tests = 0, pear = 0, spear = 0;
  const byRank = new Map<string, { tests: number; hits: number }>();
  for (const scope of scopes) {
    const seat = byRank.get(scope.rank) ?? { tests: 0, hits: 0 };
    byRank.set(scope.rank, seat);
    for (const key of keys) {
      const arr = r.values.get(key)!;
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
  return { minSpecies: min, scopes: scopes.length, tests, pearson: pear, spearman: spear, byRank };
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

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd !== "c0") {
    console.error("usage: bun run review-release1 c0 [<out dir>]");
    process.exit(2);
  }
  const out = args[0] ?? OUT_DIR;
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
