/**
 * Which GenBank record a RefSeq record was made from, and who submitted it (RM25 item 8).
 *
 * A report on a RefSeq record goes to NCBI, but the sequence itself is corrected on the request of the
 * submitter of the GenBank record it was derived from, so a draft report is not actionable until both are
 * known. A RefSeq record names its source in its COMMENT ("The reference sequence was derived from X", or
 * "is identical to X"); the submitter is the REFERENCE of that source record whose title is "Direct
 * Submission".
 *
 * Every step here can fail on its own, and each failure is reported as itself: a record whose source is
 * unknown is never written as a record with no submitter, and a source record that could not be fetched is
 * never written as one that names no submitter. `status` carries which.
 */
import { fetchGenBank } from "./ncbi";

export type OriginStatus =
  /** The source record and its submitter were both read. */
  | "found"
  /** The source record was read and holds no Direct Submission reference. */
  | "no_submitter"
  /** The source accession is known; its record was not available (not cached, and the fetch did not return it). */
  | "source_not_fetched"
  /** The RefSeq record was read and its COMMENT names no source record. */
  | "no_source_line"
  /** The RefSeq record itself was not available, so nothing downstream could be read. */
  | "refseq_not_fetched";

export interface Submission {
  /** As GenBank writes them, e.g. "Zardoya,R. and Meyer,A." */
  authors: string;
  /** As GenBank writes it, e.g. "17-DEC-1997". */
  date: string;
  /** The institution and postal address, whitespace collapsed, with personal contact details removed. */
  address: string;
}

/**
 * Drop the e-mail, telephone and fax of a submission's address.
 *
 * Some submitters write their own contact details into the address, and these drafts are committed to a
 * public repository. Who submitted a record and from which institution is what a report needs; the personal
 * contact details of a named third party are not, and republishing them in bulk is not ours to do. They stay
 * where they already are, in the GenBank record itself, for whoever actually sends the report.
 */
export function withoutContactDetails(address: string): string {
  return address
    // A trailing or inline bracket holding any of them, allowing one nested bracket such as "(ex.257)".
    .replace(/\s*\((?=[^()]*(?:E-?mail|Tel|Fax|Phone)\s*:)[^()]*(?:\([^()]*\)[^()]*)*\)/gi, "")
    // The same written loose, up to the next comma or the end.
    .replace(/[,;]?\s*(?:E-?mail|Tel|Fax|Phone)\s*:[^,;]*/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[\s,;]+$/, "")
    .trim();
}

export interface Origin {
  refseq: string;
  /** The accession the RefSeq record was made from, without version; null when none is named. */
  source: string | null;
  /** How the COMMENT puts it; null when no source is named. */
  relation: "derived from" | "identical to" | null;
  submission: Submission | null;
  status: OriginStatus;
}

/** Plain words for a status, for a reader of the drafts. */
export const STATUS_SAYS: Record<OriginStatus, string> = {
  found: "read from the records",
  no_submitter: "the source record names no direct submission",
  source_not_fetched: "the source record was not fetched, so its submitter is not known",
  no_source_line: "the RefSeq record names no source record",
  refseq_not_fetched: "the RefSeq record was not fetched, so its source is not known",
};

const SOURCE_RE = /reference sequence (?:was )?(derived from|is identical to)\s+([A-Z]{1,6}_?\d{5,8})(?:\.\d+)?/i;

/**
 * The accession a RefSeq record was made from, read from its COMMENT. Returns null when the COMMENT names
 * none — which is a fact about the record, not a failure to read it.
 */
export function parseSourceAccession(gb: string): { accession: string; relation: "derived from" | "identical to" } | null {
  // The COMMENT wraps across lines, so match against the text with its line breaks and indentation collapsed.
  const flat = gb.replace(/\s+/g, " ");
  const m = SOURCE_RE.exec(flat);
  if (!m) return null;
  const relation = /identical/i.test(m[1]!) ? "identical to" : "derived from";
  return { accession: m[2]!.toUpperCase(), relation };
}

/**
 * The Direct Submission reference of a GenBank record: who sent it, when, and from where. Returns null when
 * the record holds no such reference.
 */
export function parseDirectSubmission(gb: string): Submission | null {
  // REFERENCE blocks start at column 0; the fields under them are indented. Split on the block starts.
  const blocks = gb.split(/\nREFERENCE\s/).slice(1);
  for (const block of blocks) {
    const body = block.split(/\nFEATURES\s/)[0]!;
    // What actually tells a submission from a published paper is the JOURNAL line below: a paper's names a
    // journal, a submission's begins "Submitted (DD-MMM-YYYY)". This title check is a cheap extra and is not
    // load-bearing — removing it leaves every test passing, which was checked rather than assumed. It is kept
    // for a record that carries two submissions, where the titled one is the one meant.
    if (!/\n\s+TITLE\s+Direct Submission/.test(body)) continue;
    const authors = /\n\s+AUTHORS\s+([\s\S]*?)(?=\n\s+(?:TITLE|JOURNAL|PUBMED|REMARK)\s)/.exec(body)?.[1];
    const journal = /\n\s+JOURNAL\s+([\s\S]*?)(?=\n\s+(?:TITLE|AUTHORS|PUBMED|REMARK)\s|\n\S|$)/.exec(body)?.[1];
    if (journal === undefined) continue;
    const flat = journal.replace(/\s+/g, " ").trim();
    const m = /^Submitted\s+\(([^)]+)\)\s*(.*)$/.exec(flat);
    if (!m) continue;
    return {
      authors: (authors ?? "").replace(/\s+/g, " ").trim(),
      date: m[1]!.trim(),
      address: withoutContactDetails(m[2]!.trim().replace(/\.$/, "")),
    };
  }
  return null;
}

/**
 * For each RefSeq accession (with version), the record it was made from and that record's submitter.
 *
 * It fetches through the cache of `fetchGenBank`, so a run whose records are all cached needs no network.
 * Nothing is guessed: an accession that could not be read at any step comes back with the status saying
 * where it stopped.
 */
export async function origins(refseqs: string[]): Promise<Map<string, Origin>> {
  const out = new Map<string, Origin>();
  const { texts } = await fetchGenBank(refseqs);

  const sourceOf = new Map<string, { accession: string; relation: "derived from" | "identical to" }>();
  for (const acc of refseqs) {
    const gb = texts.get(acc);
    if (gb === undefined) {
      out.set(acc, { refseq: acc, source: null, relation: null, submission: null, status: "refseq_not_fetched" });
      continue;
    }
    const src = parseSourceAccession(gb);
    if (src === null) {
      out.set(acc, { refseq: acc, source: null, relation: null, submission: null, status: "no_source_line" });
      continue;
    }
    sourceOf.set(acc, src);
  }

  const wanted = [...new Set([...sourceOf.values()].map((s) => s.accession))].sort();
  const sources = wanted.length ? (await fetchGenBank(wanted)).texts : new Map<string, string>();

  for (const [acc, src] of sourceOf) {
    const gb = sources.get(src.accession);
    if (gb === undefined) {
      out.set(acc, { refseq: acc, source: src.accession, relation: src.relation, submission: null, status: "source_not_fetched" });
      continue;
    }
    const submission = parseDirectSubmission(gb);
    out.set(acc, {
      refseq: acc,
      source: src.accession,
      relation: src.relation,
      submission,
      status: submission === null ? "no_submitter" : "found",
    });
  }
  return out;
}
