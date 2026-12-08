/**
 * The source record and submitter of a RefSeq record (RM25 item 8).
 *
 * The fixtures are the real text of records fetched from NCBI, trimmed to the parts the parsers read, so a
 * change in what GenBank actually writes shows up here rather than in a silently empty column.
 */
import { describe, expect, test } from "bun:test";
import { parseDirectSubmission, parseSourceAccession, STATUS_SAYS, withoutContactDetails, type OriginStatus } from "../sources/refseq-origin";

/** NC_001947.1, as NCBI returns it: the COMMENT wraps mid-sentence. */
const REFSEQ_DERIVED = `LOCUS       NC_001947              16787 bp    DNA     circular VRT 03-APR-2023
DEFINITION  Pelomedusa subrufa mitochondrion, complete genome.
ACCESSION   NC_001947
VERSION     NC_001947.1
COMMENT     PROVISIONAL REFSEQ: This record has not yet been subject to final
            NCBI review. The reference sequence was derived from AF039066.
            COMPLETENESS: full length.
FEATURES             Location/Qualifiers
     source          1..16787
`;

/** The other form NCBI uses, with a version on the accession. */
const REFSEQ_IDENTICAL = `LOCUS       NC_020656              16620 bp    DNA     circular MAM 01-FEB-2023
VERSION     NC_020656.1
COMMENT     REVIEWED REFSEQ: This record has been curated by NCBI staff. The
            reference sequence is identical to HM236188.2.
FEATURES             Location/Qualifiers
`;

/** AF039066.1, the source record, with the three references it carries. */
const SOURCE = `LOCUS       AF039066               16787 bp    DNA     circular VRT 25-JUL-2016
VERSION     AF039066.1
REFERENCE   1  (bases 1 to 16787)
  AUTHORS   Zardoya,R. and Meyer,A.
  TITLE     Cloning and characterization of a microsatellite in the
            mitochondrial control region of the African side-necked turtle,
            Pelomedusa subrufa
  JOURNAL   Gene 216 (1), 149-153 (1998)
   PUBMED   9714782
REFERENCE   2  (bases 1 to 16787)
  AUTHORS   Zardoya,R. and Meyer,A.
  TITLE     Complete mitochondrial genome suggests diapsid affinities of
            turtles
  JOURNAL   Proc. Natl. Acad. Sci. U.S.A. 95 (24), 14226-14231 (1998)
   PUBMED   9826682
REFERENCE   3  (bases 1 to 16787)
  AUTHORS   Zardoya,R.
  TITLE     Direct Submission
  JOURNAL   Submitted (17-DEC-1997) Biodiversidad, Museo Nacional de Ciencias
            Naturales, Jose Gutierrez Abascal, 2, Madrid 28006, Spain
FEATURES             Location/Qualifiers
     source          1..16787
`;

describe("the source record a RefSeq record was made from", () => {
  test("reads an accession whose sentence wraps across lines", () => {
    expect(parseSourceAccession(REFSEQ_DERIVED)).toEqual({ accession: "AF039066", relation: "derived from" });
  });

  test("reads the 'is identical to' form and drops the version", () => {
    // The version is dropped on purpose: the cache resolves an unversioned accession to the highest it holds,
    // and a report names the record, not one of its versions.
    expect(parseSourceAccession(REFSEQ_IDENTICAL)).toEqual({ accession: "HM236188", relation: "identical to" });
  });

  test("a record naming no source gives null, which is not an error", () => {
    expect(parseSourceAccession("LOCUS  X\nCOMMENT  Nothing to say here.\n")).toBeNull();
  });

  test("does not mistake the two relations for each other", () => {
    expect(parseSourceAccession(REFSEQ_DERIVED)!.relation).not.toBe("identical to");
    expect(parseSourceAccession(REFSEQ_IDENTICAL)!.relation).not.toBe("derived from");
  });
});

describe("the submitter of a source record", () => {
  test("picks the Direct Submission reference, not the published papers", () => {
    const s = parseDirectSubmission(SOURCE)!;
    expect(s.authors).toBe("Zardoya,R.");
    expect(s.date).toBe("17-DEC-1997");
    expect(s.address).toBe("Biodiversidad, Museo Nacional de Ciencias Naturales, Jose Gutierrez Abascal, 2, Madrid 28006, Spain");
  });

  test("the authors are the submission's, not the first paper's", () => {
    // Reference 1 and 2 are "Zardoya,R. and Meyer,A."; only reference 3 is the submission.
    expect(parseDirectSubmission(SOURCE)!.authors).not.toContain("Meyer");
  });

  test("a record with no Direct Submission gives null", () => {
    const noSubmission = SOURCE.split("REFERENCE   3")[0]!;
    expect(parseDirectSubmission(noSubmission)).toBeNull();
  });

  test("an address that wraps is joined into one line", () => {
    expect(parseDirectSubmission(SOURCE)!.address).not.toContain("\n");
    expect(parseDirectSubmission(SOURCE)!.address).toContain("Museo Nacional");
  });
});

describe("personal contact details are not republished", () => {
  // These drafts are committed to a public repository. The institution is what a report needs; the
  // submitter's e-mail, telephone and fax are not ours to republish in bulk, and stay in the GenBank record.
  const REAL = "Masaki Miya, Natural History Museum & Institute, Chiba, Department of Zoology; 955-2 Aoba-cho, Chuo-ku, Chiba, Chiba 260-8682, Japan (E-mail:someone@example.org, Tel:81-43-265-3111(ex.257), Fax:81-43-266-2481)";

  test("a trailing bracket of contact details goes, with its nested bracket", () => {
    const out = withoutContactDetails(REAL);
    expect(out).toBe("Masaki Miya, Natural History Museum & Institute, Chiba, Department of Zoology; 955-2 Aoba-cho, Chuo-ku, Chiba, Chiba 260-8682, Japan");
    expect(out).not.toContain("ex.257");
  });

  test("no address keeps an e-mail, a telephone or a fax, however it is written", () => {
    for (const a of [REAL,
      "Some Institute, Town, Country, E-mail: a@b.cd",
      "Some Institute; Town (Tel:+1 555 0100)",
      "Some Institute, Town, Phone: 555, Fax: 556"]) {
      const out = withoutContactDetails(a);
      expect(out).not.toMatch(/@/);
      expect(out).not.toMatch(/\b(?:E-?mail|Tel|Fax|Phone)\s*:/i);
      expect(out).not.toMatch(/555|0100/);
    }
  });

  test("the institution and postal address survive", () => {
    expect(withoutContactDetails(REAL)).toContain("Natural History Museum");
    expect(withoutContactDetails(REAL)).toContain("Japan");
  });

  test("an address with no contact details is untouched", () => {
    const plain = "Biodiversidad, Museo Nacional de Ciencias Naturales, Jose Gutierrez Abascal, 2, Madrid 28006, Spain";
    expect(withoutContactDetails(plain)).toBe(plain);
  });

  test("the parser applies it, so nothing reaches the drafts unfiltered", () => {
    const withContact = SOURCE.replace("Naturales, Jose Gutierrez Abascal, 2, Madrid 28006, Spain",
      "Naturales, Madrid 28006, Spain (E-mail:someone@example.org)");
    expect(parseDirectSubmission(withContact)!.address).not.toContain("@");
  });
});

describe("every status says something different", () => {
  test("no two statuses share a wording, so a reader can tell them apart", () => {
    const said = Object.values(STATUS_SAYS);
    expect(new Set(said).size).toBe(said.length);
  });

  test("each status is accounted for", () => {
    const all: OriginStatus[] = ["found", "no_submitter", "source_not_fetched", "no_source_line", "refseq_not_fetched"];
    for (const s of all) expect(STATUS_SAYS[s]).toBeTruthy();
  });
});
