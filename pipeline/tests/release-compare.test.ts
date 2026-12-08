/**
 * What a newer RefSeq release does to a record we hold (desk #67 option 3, RM25 item 5).
 *
 * The three fates must stay apart: "replaced" retires a curation finding and regrades the species, "gone"
 * removes the record altogether, and "unchanged" leaves both alone. Collapsing any two of them would make a
 * move of the pin look safer or worse than it is.
 */
import { describe, expect, test } from "bun:test";
import { fateOf } from "../release-compare";
import type { RefSeqHeader } from "../sources/refseq-release";

const header = (version: string): RefSeqHeader => ({
  version,
  accession: version.split(".")[0]!,
  length: 16_000,
  topology: "circular",
  updateDate: "2026-09-03",
  definition: "Some species mitochondrion, complete genome",
  organism: "Some species",
  lineage: "Eukaryota; Metazoa",
  taxid: 1,
  refseqStatus: "REVIEWED",
});

const index = (...versions: string[]) => new Map(versions.map((v) => [v.split(".")[0]!, header(v)]));

describe("the fate of one record in a newer release", () => {
  test("the same version is unchanged", () => {
    expect(fateOf("NC_001947.1", index("NC_001947.1"))).toEqual({ fate: "unchanged", now: "NC_001947.1" });
  });

  test("a higher version is replaced, and the new version is reported", () => {
    expect(fateOf("NC_001947.1", index("NC_001947.2"))).toEqual({ fate: "replaced", now: "NC_001947.2" });
  });

  test("an accession absent from the newer release is gone, with no version", () => {
    expect(fateOf("NC_001947.1", index("NC_999999.1"))).toEqual({ fate: "gone", now: null });
  });

  test("replaced and gone are not the same answer", () => {
    // A finding retired because its record was updated is a different fact from a record NCBI withdrew, and
    // the counts drive what a move of the pin costs.
    const replaced = fateOf("NC_001947.1", index("NC_001947.2"));
    const gone = fateOf("NC_001947.1", index());
    expect(replaced.fate).not.toBe(gone.fate);
    expect(replaced.now).not.toBeNull();
    expect(gone.now).toBeNull();
  });

  test("a lower version in the newer release still counts as replaced, not unchanged", () => {
    // Not expected from NCBI, but the rule is "same version or not": a silent equality on the accession
    // alone would call a different record unchanged.
    expect(fateOf("NC_001947.2", index("NC_001947.1")).fate).toBe("replaced");
  });

  test("the accession is matched, not a prefix of it", () => {
    expect(fateOf("NC_0019.1", index("NC_001947.1")).fate).toBe("gone");
  });
});
