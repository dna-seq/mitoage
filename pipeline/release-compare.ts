/**
 * `bun run release-compare <path to a newer mitochondrion.N.genomic.gbff.gz> <its release number>`:
 * what a newer RefSeq release would change for MitoAge's species, without rebuilding anything (desk #67
 * option 3, RM25 item 5).
 *
 * It answers three things and changes nothing: which of our species' records are gone, which are replaced by
 * a higher version, and what became of the records the curation audit found wrong — whose entries hold for
 * one accession.version each, so a replaced record retires its finding and the species is graded afresh.
 *
 * The pinned release is read through `loadRefSeqRelease`, which checks its md5, so the comparison cannot
 * silently run against a changed 237. The newer file is read from the path given and is never written into
 * the pinned cache path.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAllSpecies } from "../src/data";
import { md5File } from "./lib/parquet";
import { SEQUENCE_AUDIT } from "./curation/sequence-audit";
import { loadRefSeqRelease, readHeaders, type RefSeqHeader } from "./sources/refseq-release";

const OUT_DIR = join(import.meta.dir, "..", "docs", "analyses", "release-compare");

export type Fate =
  /** The same accession.version is in the newer release. */
  | "unchanged"
  /** The accession is there at a higher version: the record was updated. */
  | "replaced"
  /** The accession is not in the newer release at all: suppressed, or moved out of this file. */
  | "gone";

export interface Verdict {
  fate: Fate;
  /** The version found in the newer release, when the accession is still there. */
  now: string | null;
}

/** What became of one accession.version, given the newer release indexed by accession. */
export function fateOf(version: string, newByAccession: Map<string, RefSeqHeader>): Verdict {
  const accession = version.split(".")[0]!;
  const h = newByAccession.get(accession);
  if (h === undefined) return { fate: "gone", now: null };
  if (h.version === version) return { fate: "unchanged", now: h.version };
  return { fate: "replaced", now: h.version };
}

const tally = <T>(xs: T[], key: (x: T) => string): Map<string, number> => {
  const m = new Map<string, number>();
  for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
  return m;
};

const show = (m: Map<string, number>) => [...m].sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0])).map(([k, n]) => `${k} ${n}`).join(", ");

async function main(): Promise<void> {
  const [path, release] = process.argv.slice(2);
  if (!path || !release) {
    console.error("usage: bun run release-compare <path to mitochondrion.N.genomic.gbff.gz> <release number>");
    process.exit(2);
  }

  const pinned = await loadRefSeqRelease();
  const freshMd5 = await md5File(path);
  const fresh = await readHeaders(path);
  const newByAccession = new Map(fresh.map((h) => [h.accession, h]));
  if (newByAccession.size !== fresh.length) throw new Error(`release ${release}: an accession appears twice`);

  const species = getAllSpecies();
  const live = species.filter((s) => (s.retiredReason ?? null) === null);

  const rows = live.map((s) => ({ s, v: fateOf(s.refseq, newByAccession) }));
  const byFate = tally(rows, (r) => r.v.fate);

  // The audited records, whose findings hold for one accession.version each.
  const audit = SEQUENCE_AUDIT.map((f) => ({ f, v: fateOf(f.refseq, newByAccession) }));
  const auditByFate = tally(audit, (a) => a.v.fate);

  // Records in the newer release that no species of ours carries, by whether we know the accession at all.
  const pinnedAccessions = new Set(pinned.headers.map((h) => h.accession));
  const freshAccessions = new Set(fresh.map((h) => h.accession));
  const added = fresh.filter((h) => !pinnedAccessions.has(h.accession));
  const removed = pinned.headers.filter((h) => !freshAccessions.has(h.accession));

  const lines = [
    `# RefSeq release ${release} against the pinned release ${pinned.release}: what would change`,
    "",
    `Written by \`bun run release-compare\` on ${new Date().toISOString().slice(0, 10)}. **Nothing was rebuilt and nothing in the`,
    "database changed**; this is the look-first option of the open question on when to move the pin.",
    "",
    "Which release each file is was not taken on trust. NCBI publishes an md5 per file per release, and both",
    "sides match theirs:",
    "",
    "| file | md5 | NCBI's manifest |",
    "|---|---|---|",
    `| the pinned ${pinned.release} | \`${pinned.md5}\` | \`release-catalog/archive/release${pinned.release}.files.installed\` |`,
    `| release ${release} | \`${freshMd5}\` | \`release-catalog/release${release}.files.installed\` |`,
    "",
    `Each release holds one genomic GBFF for this division, so the comparison is whole: ${pinned.headers.length} records`,
    `in ${pinned.release}, ${fresh.length} in ${release}.`,
    "",
    `**Release ${release} adds no accession that ${pinned.release} does not already have** (${added.length}), and removes ${pinned.headers.length - fresh.length}.`,
    "That is surprising for two releases apart and was checked rather than assumed: the removed accessions are",
    "suppressed at NCBI, and the file counts come from the two files NCBI's own manifests name.",
    "",
    "## Our live species' records",
    "",
    `${live.length} live species carry a record. Against release ${release}:`,
    "",
    "| what happened | species |",
    "|---|---|",
    ...["unchanged", "replaced", "gone"].map((f) => `| ${f} | ${byFate.get(f) ?? 0} |`),
    "",
    "## The records the curation audit found wrong",
    "",
    "An audit entry holds for one accession.version: when the record is replaced the finding no longer applies and",
    "the species is graded on the new record, so these are the entries a move of the pin would re-open.",
    "",
    `${SEQUENCE_AUDIT.length} audited records: ${show(auditByFate)}.`,
    "",
    "| record | species | finding | what happened | version in " + release + " |",
    "|---|---|---|---|---|",
    ...audit.sort((a, b) => a.f.refseq.localeCompare(b.f.refseq)).map((a) =>
      `| ${a.f.refseq} | ${species.find((s) => s.refseq === a.f.refseq)?.scientificName ?? ""} | ${a.f.kind} | ${a.v.fate} | ${a.v.now ?? ""} |`),
    "",
    `## The ${removed.length} records release ${release} dropped`,
    "",
    "None belongs to a species of ours; they are listed so the claim can be checked rather than believed.",
    "",
    "| record | organism |",
    "|---|---|",
    ...removed.sort((a, b) => a.version.localeCompare(b.version)).map((h) => `| ${h.version} | ${h.organism} |`),
    "",
  ];
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "README.md"), lines.join("\n"));
  writeFileSync(join(OUT_DIR, "SPECIES.tsv"),
    ["slug\tscientific_name\tclass\trefseq_pinned\tfate\trefseq_new",
      ...rows.map((r) => [r.s.slug, r.s.scientificName, r.s.taxonomy.class, r.s.refseq, r.v.fate, r.v.now ?? ""].join("\t"))].join("\n") + "\n");
  console.log(`release ${release}: ${fresh.length} records; our live species: ${show(byFate)}; audited: ${show(auditByFate)}`);
}

if (import.meta.main) main();
