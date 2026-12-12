/**
 * Release 1 — the 2015 MitoAge export, frozen in `public/data/build1/` — read as feature values on the
 * same keys build 2 uses, so that the two can be put through the same correlation code. This is the input
 * of C in the review plan (docs/REVIEW_ANALYSES_PLAN.md): a step-by-step comparison of release 1's table
 * with Table 3, changing one thing at a time.
 *
 * **Strand.** The 2015 base columns are complement-labelled (Supplementary Methods S5): the column "G"
 * holds the count of C on the RefSeq strand, and so on. `pipeline/steps/regions.ts` already fixes that for
 * the site build, and the same fix is applied here. It was checked against build 2 before being relied on:
 * over the 901 species both releases share, the GC balance and the AT balance of all protein-coding genes
 * disagree in sign with build 2 for 901 of 901 as the columns are labelled, and agree for 901 of 901 once
 * complemented. The test beside this file runs that check.
 *
 * **Codon usage is not relabelled.** The plan left this to be checked, and it is: taken as given, release
 * 1's codon frequencies differ from build 2's by 0.0014 percentage points per codon on average over those
 * same species, where reverse-complementing each codon moves them by 1.57. They are already on the coding
 * strand.
 *
 * **Amino acids come from release 1's own protein strings**, the `Amino Acids` column of each codon-usage
 * table, as a share of that string's length. Build 2 derives them from codon counts through the species'
 * NCBI translation table, which release 1 does not record; translating release 1's codons would mean
 * assuming a table it never stated.
 *
 * **What release 1 has no value for** is left null, never zero: the non-coding length (it records no
 * annotation lengths) and any region a species has no row for. `readRelease1` reports both counts.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { type CodonUsage, type FeatureDef, type Region, type RegionStats } from "../../src/data/schema";
import { AMINO_ACIDS, CODONS } from "../lib/genetic-code";
import { readParquet } from "../lib/parquet";
import { gcPercent, round, skew } from "../lib/stats";
import { buildFeatureDefs } from "./features";
import { REGIONS } from "./regions";

export const BUILD1_DIR = "public/data/build1";
/** The table every release-1 species has a row in; its species list is release 1's. */
export const SPECIES_TABLE = "total_mtDNA_base_composition";

export interface Release1Species {
  /** An index of this reading, assigned in accession order. Not a MitoAge id. */
  id: number;
  /** The RefSeq accession without its version: the key that joins release 1 to build 2. */
  accession: string;
  /** The AnAge id the 2015 export carries, kept because the export carries it. */
  hagrid: number | null;
  scientificName: string;
  class: string;
  order: string;
  family: string;
  /** Release 1's own maximum longevity, in years. */
  maxLongevityYears: number | null;
}

export interface Release1 {
  species: Release1Species[];
  defs: FeatureDef[];
  /** Feature key -> one value per species, in `species` order; null where release 1 has none. */
  values: Map<string, (number | null)[]>;
  /** Rows dropped because another row of the same table already had that accession, by table. */
  duplicateRows: Map<string, number>;
  /** Rows dropped because their accession is in no species row, by table. */
  unknownAccession: Map<string, number>;
  /** Feature keys with no value for any species, so a reader is not left guessing why a column is empty. */
  emptyFeatures: string[];
}

const accessionOf = (v: unknown) => String(v ?? "").split(".")[0]!;
const numberOrNull = (v: unknown) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** The region a build-1 table is of, or null when the file is not one of its tables. */
export function regionOfTable(file: string): { region: Region; kind: "base" | "codon" } | null {
  const m = /^(.+?)_(base_composition|codon_usage)\.parquet$/.exec(file);
  if (!m) return null;
  const region = m[1] as Region;
  if (!REGIONS.includes(region)) return null;
  return { region, kind: m[2] === "base_composition" ? "base" : "codon" };
}

/**
 * The true RefSeq-strand counts of a 2015 base-composition row. The columns are complement-labelled, so
 * the column "G" is counted as C and the column "A" as T (S5, and the check in this file's header).
 */
export function fixedCounts(row: Record<string, unknown>): { a: number; c: number; g: number; t: number; other: number } {
  const n = (k: string) => numberOrNull(row[k]) ?? 0;
  const other = Object.keys(row).find((k) => k.startsWith("Other")) ?? "Other";
  return { a: n("T"), c: n("G"), g: n("C"), t: n("A"), other: numberOrNull(row[other]) ?? 0 };
}

/** Amino acid counts of one of release 1's own protein strings, and the length they are a share of. */
export function countProtein(protein: string): { counts: Record<string, number>; length: number } {
  const counts: Record<string, number> = {};
  for (const aa of AMINO_ACIDS) counts[aa] = 0;
  let length = 0;
  for (const ch of protein.toUpperCase()) {
    if (counts[ch] === undefined) continue; // a stop, an X, or anything not one of the twenty
    counts[ch]!++;
    length++;
  }
  return { counts, length };
}

export async function readRelease1(dir = BUILD1_DIR): Promise<Release1> {
  const speciesRows = (await readParquet(join(dir, `${SPECIES_TABLE}.parquet`))) as Record<string, unknown>[];
  if (speciesRows.length === 0) throw new Error(`${SPECIES_TABLE} has no rows`);
  const seen = new Set<string>();
  const species: Release1Species[] = [];
  for (const r of speciesRows) {
    const accession = accessionOf(r.Ref);
    if (accession === "" || seen.has(accession)) continue;
    seen.add(accession);
    species.push({
      id: 0, accession, hagrid: numberOrNull(r.HAGRID),
      scientificName: String(r.Species ?? ""), class: String(r.Class ?? ""),
      order: String(r.Order ?? ""), family: String(r.Family ?? ""),
      maxLongevityYears: numberOrNull(r["Maximum longevity (yrs)"]),
    });
  }
  species.sort((a, b) => (a.accession < b.accession ? -1 : a.accession > b.accession ? 1 : 0));
  species.forEach((s, i) => (s.id = i));
  const index = new Map(species.map((s) => [s.accession, s.id]));

  const stats: RegionStats[] = [];
  const usage: (CodonUsage & { protein: number })[] = [];
  const duplicateRows = new Map<string, number>();
  const unknownAccession = new Map<string, number>();
  const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);

  for (const file of readdirSync(dir).sort()) {
    const what = regionOfTable(file);
    if (!what) continue;
    const rows = (await readParquet(join(dir, file))) as Record<string, unknown>[];
    const used = new Set<string>();
    for (const r of rows) {
      const accession = accessionOf(r.Ref);
      const id = index.get(accession);
      if (id === undefined) {
        bump(unknownAccession, file);
        continue;
      }
      if (used.has(accession)) {
        bump(duplicateRows, file);
        continue;
      }
      used.add(accession);
      if (what.kind === "base") {
        const b = fixedCounts(r);
        stats.push({
          speciesId: id, region: what.region, lengthBp: b.a + b.c + b.g + b.t + b.other,
          a: b.a, c: b.c, g: b.g, t: b.t, other: b.other,
          gcPercent: gcPercent(b), gcSkew: skew(b.g, b.c), atSkew: skew(b.a, b.t),
        });
      } else {
        const counts: Record<string, number> = {};
        for (const c of CODONS) counts[c] = numberOrNull(r[c]) ?? 0;
        const protein = countProtein(String(r["Amino Acids"] ?? ""));
        usage.push({
          speciesId: id, region: what.region as CodonUsage["region"],
          counts, aminoAcids: protein.counts, protein: protein.length,
        });
      }
    }
  }

  // The same shapes buildFeatureValues writes, with release 1's own denominators: a codon as a share of
  // all codons, an amino acid as a share of the protein string release 1 recorded, both rounded as the
  // site build rounds them, so a value here and a value there are comparable digit for digit.
  const defs = buildFeatureDefs();
  const values = new Map<string, (number | null)[]>();
  for (const d of defs) values.set(d.key, new Array<number | null>(species.length).fill(null));
  const set = (key: string, id: number, v: number | null) => {
    const arr = values.get(key);
    if (arr) arr[id] = v;
  };
  for (const s of stats) {
    set(`size:${s.region}`, s.speciesId, s.lengthBp);
    set(`gc:${s.region}`, s.speciesId, round(s.gcPercent, 3));
    set(`gcSkew:${s.region}`, s.speciesId, s.gcSkew === null ? null : round(s.gcSkew, 4));
    set(`atSkew:${s.region}`, s.speciesId, s.atSkew === null ? null : round(s.atSkew, 4));
  }
  for (const u of usage) {
    const total = CODONS.reduce((sum, c) => sum + (u.counts[c] ?? 0), 0);
    if (total > 0) for (const c of CODONS) set(`codon:${u.region}:${c}`, u.speciesId, round((100 * (u.counts[c] ?? 0)) / total, 3));
    if (u.protein > 0) for (const aa of AMINO_ACIDS) set(`aa:${u.region}:${aa}`, u.speciesId, round((100 * (u.aminoAcids[aa] ?? 0)) / u.protein, 3));
  }
  const emptyFeatures = defs.map((d) => d.key).filter((k) => values.get(k)!.every((v) => v === null));
  return { species, defs, values, duplicateRows, unknownAccession, emptyFeatures };
}
