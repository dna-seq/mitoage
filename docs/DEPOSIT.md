# The Zenodo deposit: what is prepared, and what is the maintainer's

RM9. `plans/DATA_BUILD2_DECISIONS.md` section 7 says each build is intended for a Zenodo DOI, and the
manuscript's availability section says so to readers. This file is the preparation; publishing a deposit
is outside this seat's grant, as a tag and a release are (`CLAUDE.md` section 2).

**Checked on 2026-12-16 and again on 2026-12-25, so that nothing here rests on an assumption:** a Zenodo search for `mitoage`
returns **no records at all**. Nothing has been deposited, and no concept DOI exists to add a version to.

## Why it is on the path to submission, not after it

Three places in the draft depend on it:

- The availability section tells readers each build "is intended to receive a Zenodo DOI", with an author
  note beside it saying the DOIs are planned, not minted.
- Data and software citations 38 to 42 are placed in the reference list with no version-level DOI.
- The supplement asks for the correlation table, which the site build computes and does not commit
  (D3), to be deposited so that it has a citable copy.

A referee who checks the availability statement finds a promise. That is the whole of the work left.

## What would be deposited

| record | what it holds | where it comes from |
| --- | --- | --- |
| the data build | the 79 files `bun run hf` packages: the data tables as the site serves them, the alignments as FASTA and as one parquet table, `mitoage.sqlite`, the dataset card | this repository, at the commit the deposit names |
| the code | the repository at a tag, as GitHub's Zenodo integration archives it | a tag, which is the maintainer's |
| the correlation table | `dist/data/correlations.parquet`, built by the site build and deliberately not committed | the same site build as the data build |

One build, one deposit version, as D6 already has it for Hugging Face: one dataset revision matches one
build.

## The metadata, drafted

- **Title:** MitoAge 2: mitochondrial DNA features and animal longevity for 2,325 species
- **Authors:** as the manuscript carries them — Anton Kulaga, Dmitri Toren, Nikolay Usanov, Robi Tacutu,
  with their affiliations. *This mirrors the paper rather than deciding anything; whether the data record
  carries the same four names and the same order is the authors' to confirm before anything is published.*
- **Resource type:** dataset for the data build, software for the code record.
- **Version:** the build's own identifier, the repository commit the package was made from, with the
  Hugging Face revision named in the description so the two copies can be matched.
- **Related identifiers:** the Hugging Face dataset as "is identical to", the repository as "is supplement
  to", the paper's preprint or DOI as "is supplement to" once it exists.
- **Description:** what the build is, how many species, what was re-derived, and the pinned sources with
  their versions, taken from the dataset card so the two never disagree.
- **Keywords:** mitochondrial DNA, longevity, comparative genomics, phylogenetic comparative methods,
  maximum lifespan.

## The licences

The build's licence is mixed (D6): the lifespan values of 549 species come from FishBase and SeaLifeBase
under CC BY-NC 4.0, and the rest carries no non-commercial condition. **One record declares all of its
licences** (the Hugging Face card states the same mix), and the description says which rows each one covers; the
per-row `lifespan_license` column carries the same thing in the data.

This file said until 2026-12-25 that Zenodo takes one licence for a record, and held a three-way choice for
the maintainer on that ground. The premise was wrong: Zenodo's help, "Mixed license uploads"
(https://help.zenodo.org/docs/deposit/describe-records/licenses/), says to declare all the licences.

## The steps, and whose they are

1. **His:** connect the repository to Zenodo once (Zenodo's GitHub integration, the repository's switch
   turned on), or supply a Zenodo token for a direct upload, as he did for Hugging Face under D9.
2. **His:** push the tag, which is what makes GitHub hand the archive to Zenodo. Tags are the
   maintainer's by section 2 and nothing here changes that.
3. **This seat's, once 1 is done:** package the build (`bun run build`, `bun run hf`,
   `bun run sqlite`), write the description and the related identifiers from the dataset card, upload,
   verify every file against the local copy by checksum before the record is published, and record the
   DOI in `docs/DECISIONS.md` and in the manuscript's availability section and reference list.

Until step 1, the draft keeps saying the DOIs are planned, which is true.
