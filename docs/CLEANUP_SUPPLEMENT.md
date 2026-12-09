# Supplement: the curation cleanup of MitoAge and its review

**Draft, for the maintainer's reading.** RM25 item 7, written because he asked on 2026-11-19 that "all the
cleanup and reviewing should be included in a separate supplement". Nothing here is a new result: every
number is read from a committed table of this repository, and the last section says which file each one
comes from, so a reader can re-derive the lot without trusting this text.

**Assumptions it was written under**, so they are easy to overturn: that the supplement accompanies the
database paper rather than standing alone; that it reports the cleanup as carried out, including what was
left undone, rather than arguing the database is clean; and that the records found wrong are summarised
here and read in full from the generated tables, which are written by script and never edited by hand. A
different structure costs a rewrite of the prose, not of the facts.

**What it is not.** It is not a statement that the data are correct. Three of its sections exist to say the
opposite in specific terms: what was checked, what was not, and which findings nobody has yet read.

---

## 1. Why the cleanup happened

The first author of the 2015 MitoAge reported mistakes in nomenclature, synonyms and "other species and
sequence aspects" of the original curation. His own list was not available to this work, so the cleanup
could not simply apply it; it had to re-derive the problems from the sources. The maintainer asked on
2026-11-18 that the pipeline "guard this as well", and that the result be given to users rather than hidden:
"we should give all, but give confidence level (like classiciation)", and no row removed for its grade.

That shaped the whole design. **No species is dropped for its grade.** Every record stays in the database
with a level and the reasons that gave it, and the analyses carry a high-confidence dataset beside the
default one so a reader can see whether a result depends on the doubtful rows.

## 2. Method

The cleanup ran in two rounds and a screen, each with a different weakness, which is why there are three.

**Round 1, 2026-11-18, by an independent agent, by script.** Every species of the committed build checked
against the pinned sources — the NCBI taxonomy dump of 2026-11-13, RefSeq mitochondrion release 237, AnAge
build 15, FishBase and SeaLifeBase 26.06, the committed alignments — and NCBI's record summaries of that
day. One row per species, one column per check, and a proposed grade with the rule that gave it. **It
changed nothing in the build**; it produced a table.

**Round 2, by the lead, with separate code.** The findings that mattered most were re-derived rather than
accepted: the three reverse-complement records (total GC skew +0.27 to +0.28 where other vertebrates are
negative), and the identities of *Vipera berus* with *Echis coloratus*, *Tadorna tadorna* with *Anas
platyrhynchos*, *Seriolella porosa* with *Piaractus brachypomus* and *Metachirus nudicaudatus* with
*Didelphis marsupialis*. The remaining findings are the auditor's, verified by it as it states — a
distinction kept deliberately, because a finding re-derived by a second implementation and one taken on
report are not equally strong.

**The screen, 2026-11-20 and 21.** Both rounds compared with independent sequences only the records of
near-identical pairs, which can only find a wrong name where two of our own species collide. The screen
removes that limit: every live record's COX1 and CYTB against GenBank sequences of the species it is named
for, and of each other species of its genus in the database. 4,650 searches over 2,325 species returned
44,193 sequences; 416 searches found none. Whole genomes and RefSeq records are excluded by a 300–3,000 base
length bound, so the record under test cannot be compared with itself.

**The screen is not a finding and nothing in the build is flagged from it.** A row joins the audited list
only after a person has read it, and at the time of writing **no row has been read by a person**.

## 3. What was found

**Names: clean.** 2,342 of 2,344 names equal NCBI's name for their species taxid, and the other two were
already flagged. What a taxonomist may still object to is the authority rather than the spelling: NCBI's
names differ from AnAge's for 97 species and from FishBase's or SeaLifeBase's for 31 — synonyms, spellings
and recent genus splits.

**Lifespans attached through another name: sound.** All 115 synonym matches and all 26 common-name matches
are the same taxon, and no source record feeds two species.

**Sequence records: the real problem.** 13 live species carry a mitogenome that by its own sequence is
another species' or a chimera; 3 are deposited as the reverse complement, so every skew computed for them
had the wrong sign; 3 are truncated. **18 of these 19 were in the default correlation dataset and only one
carried a flag.**

**Higher ranks mix two schemes.** 39 families, holding 268 species, sit under two order values, and 44 new
species have no order at all.

**Lifespan values.** The AnAge-first rule keeps a value at least 1.5 times lower than another source's for
87 species (at least twice for 26); 35 kept values are ringing-scheme minimum ages, six of them far below
their clade.

### The records found wrong

The full list, one entry per record with its evidence in the words the finding was written in, is
`pipeline/curation/sequence-audit.ts` (44 records) and the drafted reports in
`docs/analyses/record-reports/REPORTS.md`. The principal findings:

| Record(s) | What the sequence says |
| --- | --- |
| *Vipera berus* NC_036956.1, *Echis coloratus* NC_060592.1, *Echis carinatus* NC_060591.1 | 99.97–100% pairwise over the 13 protein genes: three names, one genome; which name is right is not resolved |
| *Tadorna tadorna* NC_024750.1 | 99.96% to *Anas platyrhynchos*; the record's breed is a domestic duck |
| *Seriolella porosa* NC_025665.1 | 99–100% to *Piaractus brachypomus*, another order, in 12 of 13 genes |
| *Metachirus nudicaudatus* NC_006516.1 | 99.7% to *Didelphis marsupialis* |
| *Carcharhinus acronotus* NC_024055.1, *Negaprion brevirostris* NC_072260.1 | 99.8%; the *Negaprion* record is the likelier mislabel — an inference, not a reading |
| *Netuma thalassina* NC_030323.1, *Arius maculatus* NC_045222.1 | 99.8% across two genera; not resolved |
| *Agapornis lilianae* NC_045369.1, *A. pullarius* NC_045368.1 | no differences at all in 11,280 bases |
| *Netta rufina* NC_024922.1 | a chimera: COX2 99.6% and COX1 94.4% to a pheasant, the rest 93–98% to *Aythya* |
| *Carassius auratus* NC_002079.1, *Bubalus bubalis* NC_006295.1 | flagged before this work and still in the default dataset |
| *Pseudocaranx dentex* NC_058961.1, *Dasycercus cristicauda* NC_057634.1, *Pseudoscaphirhynchus hermanni* NC_058992.1 | deposited as the reverse complement |
| *Bagrus docmak* NC_061386.1, *Paleosuchus palpebrosus* NC_009729.1, *Homarus gammarus* NC_020020.1 | truncated: 12,946 bp with no rRNA; 14,935 bp with no control region; 14,316 bp with ND2 absent |

Weaker candidates, graded B rather than treated as findings: 36 pairs within one genus at 99.5% or more;
single genes matching another family (*Plectropomus leopardus* ND4L, *Sillago sihama* CYTB); 41 records of a
subspecies and 9 of a breed, in 22 of which a species-level record existed in the release and was not used;
26 linear records; 23 with 50 or more ambiguous bases; 61 genome sizes outside 0.95–1.15 of their order's
median; 20 species with a gene annotated twice. Sixty clusters at 99% identity hold 131 species.

All 19 retirements and all 46 renames are justified by the sources; the other 2,326 accessions are live at
the same version under the same organism.

## 4. The levels and their rules

Four levels, assigned by rule in `bun run data`, each carrying the reasons that gave it. **The level is the
worst of its reasons**, and no row is removed for it.

| Level | Meaning |
| --- | --- |
| high | none of the reasons below |
| caveat | usable, with a named caveat |
| low | the lifespan value is weak; the mitochondrial data are not in question |
| unreliable | the record is retired, or its sequence is not this species' genome as it stands |

Two choices in that table are deliberate and worth stating, because both could reasonably have gone the
other way. A **reverse-complement record is a caveat, not unreliable**: the sequence is the species' genome,
and the build reads its base counts on the conventional strand, so what was wrong was our reading, not the
record. And **`low` separates a weak lifespan from a doubtful genome**, so that a species with an excellent
mitogenome and a poor longevity record is not confused with the opposite.

The proposed grades of round 1 fell out as 1,718 species usable, 467 usable with a caveat, and 159 to be
left out of regressions and machine learning — of which only 26 were in the default dataset at the time.

**An aspect no rule looks at is not thereby clean.** The level says what was found by the checks that ran;
the downloads' README says so in the same words, and the next section is the list.

## 5. What was not checked

This is the section that keeps the rest honest.

- Other naming authorities: IOC, the Mammal Diversity Database, the Reptile Database, Amphibian Species of
  the World, the Catalog of Fishes. Only NCBI, AnAge, FishBase and SeaLifeBase were compared.
- Published lists of misidentified mitogenomes, beyond those already reached.
- Records whose true species is not in the database at all — the screen can only compare against the genus
  members we carry.
- Internal stops and nuclear copies, by translation.
- Double counting of duplicated control regions or genes.
- Lifespan values against the primary literature.
- Which of two near-identical records carries the wrong name — in most such pairs this is still open.
- The 519 screen rows that disagree, the 14 records whose both genes fit another species of their genus
  better than their own, and the 17 with one such gene: **none has been read by a person**, so none has
  become a finding.

## 6. How the results move on cleaned data

The question a reader will ask is whether the published numbers depend on the doubtful rows. They do not,
on every test that has been run.

- **Lifespan source.** Re-running with the highest observed lifespan in place of AnAge's value: **1,302 of
  1,368 results hold and none changes direction.**
- **Sampling effort.** With AnAge's sample size as a covariate: **187 of 206 results of H1 and H11 hold**,
  19 hold less precisely, none moves, and the slopes do not shrink.
- **The doubtful records themselves.** Carried to the column screen and the sister-pair fits: none of their
  results moves without the unreliable records, or on high-confidence records only.

A third correlation dataset, `high_confidence`, ships with the build so this can be checked rather than
believed.

## 7. Reporting the wrong records to the databases

The maintainer asked on 2026-11-19 whether "in the future we can mail people who deposited stuff or
moderators that sequences have errors". It is possible: GenBank corrects a record on its submitter's
request, and NCBI takes third-party reports on RefSeq records.

Drafts exist for 35 of the 44 audited records, each with the finding, the evidence in a form a curator can
check, the screen's comparisons, and the record to correct with its submitter and institution. The other 9
have no draft, each with its reason — the right name is not settled, or the evidence is the record itself or
other RefSeq records only. The unresolved pairs are not reported at all.

**Nothing has been sent, and sending is the maintainer's, under his name.** Personal contact details that
some submitters write into their submission address are stripped from the committed drafts; they remain in
the GenBank record for whoever sends the report.

## 8. Where every number here comes from

| Section | File |
| --- | --- |
| Rounds 1 and 2, the findings, the proposed grades | `docs/analyses/curation-audit-2026-11-18/README.md`, `SPECIES_QUALITY.tsv`, `SPECIES_QUALITY_ROUND2.tsv` |
| The audited records, one entry each | `pipeline/curation/sequence-audit.ts` |
| The screen, its method and its rows | `docs/analyses/independent-screen/README.md`, `SCREEN.tsv`, `COMPARISONS.tsv` |
| The levels and their rules | `pipeline/steps/confidence.ts`, `src/lib/confidence.ts` |
| The drafted reports and their addressees | `docs/analyses/record-reports/REPORTS.md`, `REPORTS.tsv` |
| How the results move | H27 and its extension in `dna-seq/mitoage-pipelines`, restated here: the lifespan-source re-run in `docs/ROADMAP.md` (RM25 item 2) and the sample-size covariate in `docs/CHANGELOG.md`; the `high_confidence` dataset of this build |
| Near-identical species | `docs/analyses/possible-duplicates/` |

The counts of sections 3 and 4 are the committed tables' own; they are not recomputed here, and if a table
and this text ever disagree, the table is right and this file is stale.
