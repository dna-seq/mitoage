# Decisions

The calls settled with the maintainer, one section each, `## Dn — the call (date)`, newest last: what
was decided, why, and the alternative it rejected. A call is never edited after the fact; a later one
that changes it says which it amends.

## D1 — The seats kit, with one seat, the lead (2026-11-13)

The repository adopts the seats kit (agent-seat-blueprints): standing roles for agent sessions, each
with a written priming under `docs/seats/`. The maintainer's answers at adoption:

- **Seats:** the lead only ("So far let's have lead"). Offered and not taken now: a correspondence
  seat (the upstream databases' releases and users' reports) and a strategist; either is added later.
- **Machines:** the lead runs on a cluster and, ideally, on the maintainer's laptop too ("I want to be
  able to run both on cluster and laptop"); each machine has its own clone and its own chat account
  for the seat. Rejected: one machine only.
- **Tracked, not an overlay:** the seat table and the primings are committed; the maintainer is the
  only author, so nobody else's sessions change. The kit's plugin is not pinned in the tracked
  `.claude/settings.json`: a clone enables it locally. Either can change later.
- **The lead's grant:** commit, and push `main` as a fast-forward, which deploys the site
  (`docs/seats/LEAD.md`, "Grant"). Rejected: commit only.
- **The id** is `mitoage`: the chat channel, the seat's account `mitoage/lead` and the desk's label.

The last three were the wizard's defaults, left unchanged by the maintainer.

## D2 — The maintainer's global permission to push holds for a session without a seat (2026-11-13)

A session that holds no seat finished a change (the species list's FASTA download) and met two
rules. The maintainer's global instructions say to "commit the changes and push them when the task is
done, without asking first", to "push to `main` directly and avoid pull requests", because "I mostly
work alone on my repositories". `CLAUDE.md` §2 left a push to the maintainer unless a seat's priming
granted it. Asked which holds, with the cost named (the push deploys the site), the maintainer
answered: "Push to main".

- **Decided:** where the maintainer's global instructions give that standing permission, a session
  without a seat pushes `main` to `origin` as a fast-forward once its task is done and checked
  (`CLAUDE.md` §2 and §8). The lead's grant (D1) is unchanged.
- **Rejected:** the work stays on its branch until the maintainer pushes it themself.
- **Its limit:** the question was put on one commit. That the answer stands for later sessions is the
  asking session's reading, said to the maintainer before the answer ("I'll record it in `CLAUDE.md`
  so the next session does not ask again"). Tags, releases, branch deletion and history rewriting stay
  the maintainer's.

## D3 — Parquet is the committed data format; derived tables are computed at site build (2026-11-13)

The maintainer, relayed by the lead seat on 2026-11-13: "I am fine with parquet writing".

- **What:** the site's data layer (`src/data/index.ts`) reads the committed parquet downloads in
  `public/data/` (species, region_stats, codon_usage, genome_features) with hyparquet at build time,
  keeping every DataApi signature. Only small JSON stays in `src/data/generated/` (build-info,
  taxonomy tree, dated phylogeny). Feature values, correlations (both datasets, PIC on the committed
  tree) and `explorer.json` are computed during `bun run build` and served from `dist/`
  (`/data/correlations.parquet`, `/data/explorer.json`), not committed.
- **Why:** with build 2 (2,335 species, about 2.5 times build 1) the committed JSON copies
  (`feature-values.json` 6.1 MB, `correlations.json` 5.3 MB in build 1) break the rule that no
  committed file exceeds about 5 MB; the parquet files are the downloads anyway, so the site reads
  one copy of the data instead of two.
- **Rejected:** Git LFS (needs LFS in the deploy workflow and on every clone, and moves the data out
  of plain git), and keeping the committed JSON copies (over the size limit, and a second copy of
  every value).

## D4 — No per-file size limit of our own (2026-11-13)

The maintainer, asked whether the 5 MB limit was a git or LFS restriction and told it was a CLAUDE.md
rule only: "so drop this rule".

- **What:** the rule "never commit a file over about 5 MB; larger files go through Git LFS" is removed
  from CLAUDE.md. The only limits left are GitHub's: it warns about files over 50 MB and rejects files
  over 100 MB. `pipeline/validate.ts` fails on a committed output file at 100 MB and warns at 50 MB.
- **Why:** the limit was not a constraint of git, GitHub or the deploy, and it forced work (D3's
  move away from committed JSON copies was partly driven by it) without a reason the maintainer holds.
- **Rejected:** keeping the 5 MB rule and handling large files with Git LFS or by splitting them into
  chunks. D3 (parquet as the committed format, derived tables computed at site build) stands on its
  own and is kept.


## D5 — Alignments of the mitochondrial genes, made with MAFFT (2026-11-13)

The maintainer asked whether multiple sequence alignments between the mitochondria of different species
could be prepared, used to find insights and offered on the site; then, before any pipeline work, "can you
check if smb already done and published". The check found no live resource with such alignments and one
site-level lifespan screen (Mariadassou & Pellay 2014). The maintainer: "That means we can start a research
arm (and a subchannel) on mitoalignments. I think we can do regular MSA and then we can check if we can do
structural alignments".

- **Decided:** each of the 13 proteins is aligned as amino acids, with the codon alignment it implies, and
  the two rRNAs as nucleotides, across the live species of the build; the files are committed under
  `public/data/alignments/` (`bun run align`). Structural alignment is checked afterwards, as its own item.
- **The aligner is MAFFT, an external program**, pinned by version, with the method named outright
  (FFT-NS-2). It is the one step of the pipeline that is not TypeScript: the code that calls it is, and
  the site build does not need it, since the alignments are committed. This was the lead's proposal, put
  to the maintainer as point 2 of the design and not objected to; the go was given on the design as a whole.
- **Rejected:** a whole-genome alignment (gene order differs between phyla, so its columns would not mean
  much), and an aligner written in TypeScript (far slower and worse on 2,300 sequences).

## D6 — The build is mirrored on Hugging Face; the site keeps building from git (2026-11-13)

The maintainer, on the alignments: "What size is it? Can we push it to hf as dataset?", then, on the
proposal below, "Go". Asked whether a columnar format exists for alignments ("Are there any modern parquet
or zarr like formats for MSA?"): none is a standard; the answer given was parquet with one row per species
and gene.

- The dataset is `longevity-genie/mitoage`, public, and holds the whole build: the data files as the site
  serves them, the alignments as FASTA and as one parquet table, and a card. One dataset matches one build.
- Its licence is stated as mixed: the lifespan values from FishBase and SeaLifeBase are CC BY-NC 4.0.
- `bun run hf` packages it; the upload is one command run by hand with the maintainer's login. Pushed with
  each build.
- The site builds from the files in git and reads nothing from Hugging Face.

Rejected: the alignments alone as the dataset (a second dataset would then be needed for the tables they
join to). The site reading its data from Hugging Face at build time or in the browser (the maintainer asked
"if mitoage overall cann serve hf data from static website or there are issues?"): possible, not done; the
build would need the network and the pages a pinned revision, and at 23 MB of data nothing presses for it;
that it works from the browser was not tested. A matrix store such as Zarr for the alignments: nothing to
gain at 2,316 rows. `alignments.parquet` in git: 22 MB more for a file made from files already there.

## D7 — The extended mtDNA features join the site's feature catalogue

**Decided (maintainer, 2026-11-14):** the extended mtDNA features are ordinary features of the catalogue, not
a parallel set with their own tables. `features_extended.parquet` and `correlations_extended.parquet`, which
the `mtdna-features` branch wrote, do not exist: the features are in `getFeatureDefs()`, so they flow into
`correlations.parquet` and the explorer payload like every other feature, and the pipeline commits only the two
per-species tables they are computed from (`mtdna_structure.parquet`, `protein_gene_features.parquet`).

**Rejected:** a second endpoint carrying the extended correlations, which would have been consistent with D3
but would have left two kinds of feature in one repository. Also rejected: keeping the branch's committed
`correlations_extended.parquet`, which contradicts D3 outright.

**What it costs, and was accepted:** the false discovery rate now runs over the combined set, so published
q values move; the picker needs entries for the new features before they are plottable (RM19); and the
explorer payload would have grown by about 2 MB had the features not been excluded from it until then.

**Why:** one feature set is simpler to explain than two, and the new features answer the same questions about
lifespan that the old ones do.

## D8 — The MCP server lives in this repository, in TypeScript (2026-11-15)

MitoAge gets a Model Context Protocol server. It is a directory of this repository, `mcp/`, a separate
npm package built and released on its own, and it is described in the paper as experimental.

- **Here, not a repository of its own.** The maintainer: "as mcp is more like an extra feature that we
  can say is experimental I assume we can just include it in ts to the website repo". A separate
  repository front-loads a CI, a README, issue triage and a release process on a feature that may find
  no users; a directory costs a workspace entry, and `git subtree split` moves it out later with its
  history if it earns one. **Rejected:** `dna-seq/mitoage-mcp` from the start.
- **TypeScript, not Python.** Section 3 of `CLAUDE.md` allows no Python here, and the server type-checks
  against `src/data/schema.ts` in the same `bun run check` as the site. **Rejected:** a Python server
  delivered by `uvx`, as `opengenes-mcp` and the other Longevity Genie servers are, which would have
  read as a sibling of theirs and given a `pip install` library for free; it would also have meant a
  second toolchain and a second repository.
- **SQLite, not the parquet.** `correlations.parquet` is 203,648 rows and 56 MB as Arrow; a resident
  server should not carry that, and an indexed SQLite answers a lookup at constant memory with no
  native dependency in either language (`node:sqlite` is built in from Node 24; Python's `sqlite3` is
  stdlib). **Rejected:** reading the parquet with hyparquet, and DuckDB — whose npm binding has 61
  published versions and not one without a prerelease suffix.
- **Pinned to a dataset revision, never to a branch.** A database that is cited has to give the same
  answer tomorrow. The release workflow refuses to publish while the revision is unset or is not a full
  commit SHA, and the server refuses to start rather than fetch the newest file. **Rejected:**
  following `main` of the dataset, which is how the file would otherwise be fetched.
- **No tool returns a correlation coefficient alone.** Every one carries its q-value and both controls,
  with the verdict using the definitions the manuscript's Table 3 uses (`q < 0.05`; `pic_p < 0.05` with
  the same sign; `partial_p < 0.05`, the sign said beside it). **Why:** the re-analysis this release is
  about says most raw correlations do not survive those controls, and an agent handed the raw table
  reproduces exactly that error.

**What it costs, and was accepted:** a second package in a repository that had one, and a Node
prerequisite for anyone who takes the Longevity Genie servers as a set.

## D9 — The Hugging Face upload was run in-session, amending D6 (2026-11-15)

D6 says the upload is run by hand. The maintainer instructed otherwise during the MCP work ("I command
you to do upload on my behalf", and then the command itself), and the upload of build 2 with
`mitoage.sqlite` was run from the session with the machine's stored login. **D6 stands as the default**;
this records the one run and the conditions it was done under, rather than changing the rule.

- **The credential was never handled by the session.** No Hugging Face credential is configured in the
  assistant's credential store and none can be requested there (`openalex` and `github` only). The
  machine's own login was resolved by `huggingface_hub` from `HF_HOME`; the token was not read, printed
  or copied. The pipx-installed `hf` CLI could not run at all (`ModuleNotFoundError: huggingface_hub`),
  so the client library was used instead, with the same effect as D6's command line.
- **The upload was verified before anything was pinned to it.** Revision `c525adbff8c12b19981fdada7f1615c2559b7140`,
  79 files; `mitoage.sqlite` 113,618,944 bytes with the hub's LFS SHA-256 equal to the local file's.
- **Rejected:** reading the token out of `~/.cache/huggingface/` to pass it in by hand. A secret is used
  through the client that owns it or not at all, whoever asks.

**What it costs, and was accepted:** one upload whose provenance is this entry rather than a shell
history. The next one follows D6 unless the maintainer says otherwise again.

**A second upload under the same conditions (2026-11-15), the build with the EURING birds.** The maintainer: "Yes,
upload and rerun". Revision `f75bdc9b812d7845d2ccb24a49643d88d00d57b5`, 78 files, packaged on haumea in a fresh
clone of fb54cec (`/data/uq2347/runs/mitoage/site-main`: `bun run build`, `bun run hf`, `bun run sqlite`, Slurm job
6489879) and uploaded through `huggingface_hub` with haumea's stored login, the token not read. Verified file by file
against the hub: LFS SHA-256 equal; `mitoage.sqlite` 116,387,840 bytes, SHA-256 62dd4d871643b0c7…. Its
`species.parquet` (4e4aab66ae53…) is the file the cluster reruns of round v0.3 read (mitoage-pipelines
`results/euring/`, job 6489877). Round v0.3 cites this revision; D17 records the next one.

## D10 — The contrast t test stays the published PIC test (2026-11-15)

`docs/PIC_CALIBRATION.md` found the contrast code correct (it matches R `ape::pic`) and its t test exact
under Brownian motion, but over-rejecting where one sister pair dominates a scope's contrasts. Told that a
sign-flip test would give 531 of 4,299 "Both" instead of 896, the maintainer: "than keep it, we should not
overdrop tings". **`pic_p_value` stays the t test with m − 1 degrees of freedom, and the table's and the
manuscript's PIC, Both and All-three counts (3,008, 896, 547) stay as they are.**

- **Rejected:** replacing `pic_p_value` by the sign-flip p value (PIC 1,255, Both 531, All three 336). It
  drops results in Mammalia too (Both 164 to 153), where the two tests agree on calibration.
- **What it costs, and was accepted:** the fish scopes' contrast rejections (Chondrichthyes 585 of 1,368,
  Rajiformes 74 of 191, Clupeiformes 70 of 200, Actinopterygii 546 of 1,402) are known to include chance: with
  lifespan shuffled across species the same test rejects 22–33% there. Of the 205 FDR-passing all-species
  correlations significant on contrasts with the opposite sign, 50 remain under the sign-flip test. Both
  referee panels raised the calibration; the report and its per-test sign-flip p values
  (`docs/analyses/pic-calibration/`) are the answer kept on file.
- **Both are published (2026-11-15):** asked whether the pipeline can choose the test, the maintainer chose to
  carry both: "2" (a `pic_signflip_p` column beside `pic_p_value`, so the methods can say both were run). The
  t test stays the one the counts above use; `pic_signflip_p` is there for every lifespan row to be read beside it.

## D11 — Lifespan with and without body mass, reported side by side (2026-11-15)

`docs/PIC_CALIBRATION.md` asked whether the paper should report the contrast result with body mass partialled
out, the one without it, or both; its recommendation was both. Asked which, the maintainer answered: "Both,
side by side".

- **Decided:** every lifespan row of `correlations.parquet` carries `pic_mass_r` and `pic_mass_p_value`, the
  contrast correlation with log10 adult weight partialled out (`partialContrastCorrelation` in
  `pipeline/lib/stats.ts`, df = m − 2, at least 10 species with a weight, as for `partial_r`). Table 3 and
  Supplementary Table S1 gain a column "PIC + mass" beside the funnel (393 of 4,299 in the default dataset);
  the funnel's counts (896, 547) and D10 are unchanged.
- **Rejected:** reporting only the mass-corrected result, which would hide that most of the signal is shared
  with body size; and only the uncorrected one, which would overstate what is specific to lifespan (the
  calibration report's reasons).
- **What it costs, and was accepted:** a fourth count beside the three controls, and two more columns in the
  table. The combined test uses the t test and inherits the over-rejection of the fish scopes (D10); it gets
  no sign-flip p value.

## D12 — TimeTree's ages and answers stay published as they are, for now (2026-11-15)

The run `20261115T132217Z-c1672440` (policy fit, finding PF-1; dashboard decision D1) found that the timetree.org
footer, read 2026-11-15, says redistribution of TimeTree data and its transformations is not permitted and that the
data are open for personal research and teaching use. MitoAge 2 publishes the raw TimeTree answers (Hugging Face
`longevity-genie/mitoage-build2-sources`) and the dated tree built with them (`src/data/generated/phylogeny.json`),
and `pipeline/build.ts:251` and the downloads' README call TimeTree a "Free public resource". Asked to choose, the
maintainer chose "Leave the text as it is".

- **Decided:** no change now to the manuscript, the published files or the licence text; the conflict stays open.
- **Rejected:** withdrawing the answers and the node ages and publishing a fetch command, with a request to TimeTree
  for permission (the recommendation); asking TimeTree while keeping the files public; re-dating the tree from an
  openly licensed source (new analysis).
- **What it costs, and was accepted:** the redistribution stays outside TimeTree's stated terms, and a referee or
  TimeTree may raise it; "Free public resource" remains in the build's source list.

## D13 — The sign-flip count gets its own column in Table 3, amending D10's presentation (2026-11-15)

The v0.3 run's referees (SW-1 to SW-3, SK-1, SK-8, CH-1, SKX-1; dashboard decision D2) asked how far to go beyond D10,
since the contrast t test over-rejects with lifespan shuffled (29% in all species, 22-33% in the fish scopes) and the
sign-flip count stood only in sentences. The maintainer chose "Add a sign-flip column to Table 3".

- **Decided:** Table 3 and Supplementary Table S1 gain "Both (sign-flip)" beside "Both": FDR, and `pic_signflip_p`
  < 0.05 with the same sign (533 of 4,299 over the 32 scopes; all species 106, mammals 153), read from the published
  `correlations.parquet` of main's build. The t-test counts stay the headline (896, 547), as D10 decided; Figure 1
  is unchanged.
- **Rejected:** keeping the count in sentences only; making the sign-flip test the headline (reversing D10, with no
  sign-flip version of the 393); recomputing every test as phylogenetic regression with Pagel's lambda on the cluster.
- **What it costs, and was accepted:** a tenth column in Table 3. In a few small scopes the sign-flip count exceeds
  the t-test one (Primates 11 against 8), since the two p values differ in both directions.

## D14 — The site and the manuscript say GC/AT balance; the data files keep `gc_skew` and `at_skew` (2026-11-15)

The maintainer, on the v0.3 abstract: "usually people do not use skewer as term in mito papers and just use CG ratios
or something", then "Rename to GC/AT balance" for the manuscript and "Rename them too" for the site and the data.
Asked how far the rename goes, with the cost of renaming the identifiers named, the maintainer chose "Labels only".

- **Decided:** (G−C)/(G+C) and (A−T)/(A+T) are the GC balance and the AT balance wherever a person reads them: the
  manuscript and its supplement, the site's labels, columns, chart axes, feature names ("GC balance of ND6") and page
  text, the README, and the MCP server's tool descriptions. The About page and the supplement say they are often
  called the GC and AT skew, the name the downloads keep.
- **Rejected:** renaming the identifiers too (the `gc_skew`/`at_skew` columns, the `gcSkew:` feature keys, the
  `skew` feature group). That would need a new data build, a new Hugging Face revision uploaded by hand and the
  manuscript's cited revision changed, mitoage-pipelines changed in step (its reproduction compares the tables by
  column), an MCP release, and it would break shared plot links that carry the old keys.
- **What it costs, and was accepted:** the downloads, the CSV exports and the plot URLs still say skew, documented
  on the About page and in the supplement.

## D15 — The EURING list is read from the Internet Archive's copy (2026-11-15)

euring.org has redirected every page to a maintenance notice since at least 2026-11-13, so build 2 used no
EURING value and its 26 USGS-sourced birds were flagged provisional (RM5). The list of 2023-09-01 is a PDF
(`EURING_longevity_list_20230901.pdf`); the Internet Archive holds captures of it from 2023-12-16 to
2026-10-11, all with one SHA-1 digest. Offered the archived copy, the maintainer chose "Use the snapshot".

- **Decided:** the pinned EURING input is the archive's capture of 2026-10-11, fetched from its raw (`id_`)
  URL, its SHA-1 checked against the archive's digest and its md5 pinned in `pipeline/sources/pinned.ts`. The
  PDF is read by `pipeline/lib/pdf-text.ts`, a small reader for spreadsheet-exported PDFs that refuses
  anything it cannot decode, and parsed by `pipeline/sources/euring.ts` (776 records of 399 species).
- **Rejected:** waiting for euring.org (RM5's date, 2026-11-20, with no sign the site returns); leaving
  EURING out of the precedence; reading the PDF with `pdftotext` (a second external program, against the
  TypeScript-only rule that admits MAFFT alone) or with `pdfjs-dist` (a new dependency).
- **What it costs, and was accepted:** 9 European birds with a RefSeq mitogenome and no AnAge lifespan join
  build 2 (2,335 → 2,344 species; `default` correlation dataset 2,202 → 2,211), so every count and
  correlation of the build moves a little. None of the 26 USGS birds is on the list: their values stay and
  lose the provisional flag. The list states no licence; it is cited as Fransson, Kolehmainen, Moss &
  Robinson (2023). Ages are minimum ages; one cell ("11y im", a quail's second record) keeps its whole
  years.

## D16 — The t test keeps the headline; every count gets chance bounds beside it (2026-11-15)

The v0.3 skeptic called the counts "uncalibrated" (`docs/REVIEW_ANALYSES_PLAN.md`, question 1). Offered three
answers, the maintainer chose "t test + chance bounds".

- **Decided:** Table 3, Supplementary Table S1 and the abstract keep the contrast t test's counts as the
  headline (D10, D13 unchanged). Every count gets, beside it, the number of passes expected by chance in its
  scope: an upper bound from shuffled lifespan and a lower bound from Brownian lifespan on the tree (the plan's
  A1). The sign-flip column stays.
- **Rejected:** a calibrated count as the headline (the sign-flip count, or the phylogenetic permutation's once
  run), which would have amended D10 and D13 and taken the all-species "Both" from 292 to 103 and the
  abstract's "one in five" to about one in eight; and all counts side by side with no headline.
- **What it costs, and was accepted:** one more column in Table 3 and S1. A count whose upper chance bound
  reaches half of it is printed but not interpreted, the plan's reading rule fixed before the bounds are
  computed; the fish scopes are expected to fall there.

## D17 — A third in-session Hugging Face upload, on the maintainer's instruction, amending D6 once more (2026-11-15)

After the gene-annotation patch (03c0949), the maintainer: "upload on my behalf you have my hf key". The build was
packaged on the laptop (`bun run hf`, `bun run sqlite`) and uploaded from the session as under D9 (after f75bdc9, the second): `huggingface_hub` resolved the
machine's stored login itself, and the token was not read, printed or copied.

- **Done:** revision `0f4e970554b2fe0265e718321f422347293dde17` of `longevity-genie/mitoage`, the 78 files of
  `out/hf/`. Every file was checked against the local copy after the upload (the hub's LFS SHA-256, or the git blob
  hash for small files): 0 mismatches. Against f75bdc9 only the files the patch touches changed (the seven data
  tables, `species.csv`, the ND6 alignments and `alignments.parquet`, `mitoage.sqlite`, the two READMEs and
  `alignments.json`).
- **Not changed:** round v0.3 keeps citing f75bdc9 (the build it describes), and the MCP server stays pinned to
  c525adb until a release moves its pin (D8; tags are the maintainer's).
- **D6 stands as the default**, as D9 left it: the next upload is by hand unless the maintainer says otherwise.

## D18 — PGLS with Pagel's lambda is run over every lifespan test of the table (2026-11-15)

Question 2 of `docs/REVIEW_ANALYSES_PLAN.md`: whether to add a second ancestry control that does not rest on the
contrast t test, which D10 found over-rejecting where one sister pair dominates a scope. D13 had rejected it as a
presentation choice for v0.3. The maintainer: "Yes, run PGLS".

- **Decided:** every lifespan test of the correlation table (dataset `default`, 32 scopes) is refitted as PGLS:
  the feature on log10 lifespan, and with log10 body mass added, with lambda estimated by maximum likelihood in
  each. It runs on haumea from `main` (`pipeline/pgls-table.sbatch`). The results go to `docs/analyses/pgls/`.
  How they enter Table 3 and S1 is decided once they are read, by the reading rules of the plan's section A.
- **In this repository, in TypeScript,** not in `mitoage-pipelines` as the plan first said. That way it fits
  the tests Table 3 counts from the same feature code, and with λ = 1 it reproduces the table's own contrast p
  values on every test.
- **Rejected:** not running it, which left the answer to "uncalibrated" to the chance bounds and the
  phylogenetic permutation alone (A1, A2); and the dense Python fit of `mitoage-pipelines`, which would have
  needed every feature definition again in a second language.
- **What it costs, and was accepted:** a model that is not symmetric in feature and lifespan, beside
  correlations that are; and a fourth ancestry count beside PIC, sign-flip and PIC + mass, until the results
  say which belongs in the main text.

## D19 — Table 3 and Supplementary Table S1 carry a PGLS column (2026-11-15)

D18's run (`docs/analyses/pgls/`) gave 893 of the 4,296 FDR-passing correlations passing PGLS with the same sign. That is
nearly the contrast t test's 900, made of different tests (mammals 260 against 164, all species 232 against 292). The
plan's reading rules had not foreseen a match of totals made of different tests. Asked how PGLS enters the tables, the
maintainer: "Add PGLS column".

- **Decided:** Table 3 and S1 end with "PGLS": FDR, and p < 0.05 with the same sign for the lifespan slope. Like PIC +
  mass, it stands beside the funnel and is not a step of it. The Results report the total, the count with body mass
  (430), the overlap with "Both" (576) and the rejection rates where nothing passes the FDR. Statistics, the Discussion
  and Supplementary Methods S10.8 describe it. `docs/manuscript/numbers.ts` counts it from the committed tables.
- **Unchanged:** the t test stays the headline and the abstract keeps its counts (D10, D13, D16).
- **Rejected:** PGLS in the supplement only (S10.8 and S1, with nothing in Table 3), which would have hidden that the
  second control keeps different correlations; and a column with body mass as well, which the maintainer did not ask
  for (the 430 is in the text).
- **What it costs, and was accepted:** an eleventh column in Table 3, and a count the site build does not reproduce. It
  comes from a cluster run, joined to the build by a script that refuses on any mismatch.

## D20 — The coevolution tables of mitoage-pipelines go on the site, from a pinned revision (2026-11-16)

The maintainer asked whether users of the site, interested in longevity or not, can benefit from the coevolution
data of mitoage-pipelines (H5, H6, H9, H12 of its `docs/HYPOTHESES.md`), published on Hugging Face on 2026-11-15
(`longevity-genie/mitoage-pipelines` at `126d237`). Asked four questions, each with options and their costs, the
maintainer chose the recommendation in each:

- **What and where:** a page of its own, `/coevolution/`, with one per-protein table (the rate, embedding and
  residue-coupling tables joined by gene), the medians per group of proteins, the lifespan tests stated as nulls and
  the downloads; each of the 316 species with a contact-pair discordance shows it on its own page. The contact map is
  a download only. **Rejected:** the page alone, with the per-species values in a table there (a species' value then
  found only on the coevolution page); the page, the species and a per-residue contact-map table (it would start
  RM17's complex IV page here, without its 3D viewer design).
- **Source:** a pinned input fetched by its own command, `bun run mitoport`, like `bun run align`: the dataset
  revision and each file's SHA-256 in `pipeline/sources/mitoport.ts`, the tables written as parquet to
  `public/data/mitoport/` and committed, read offline by the site build. **Rejected:** a source inside `bun run data`
  (adding it means rerunning the whole data build, which needs every raw input, and any drift in those would ride
  along); vendoring the TSVs as they are (the copy's link to its revision would be a comment only, and the rule that
  generated files come from a command would bend).
- **The build they come from:** a note at the top of the page and in each species section naming build `c525adb`
  (2,335 species), on which the tables were computed, and the build the site shows; species are matched by slug,
  stable across builds, and any species not in the site's build is counted and named, never dropped silently.
  **Rejected:** a note on the page only (a species page's numbers would not say they come from an earlier build);
  showing nothing until the tables are rerun on the current build (a cluster run, with a GPU job, first).
  **Reversed the same day**, once the maintainer saw the note live: "why do we show shit like [the note] … It is
  for the paper and visitors should not know such technicalities". The page and the species sections no longer name
  builds, revisions or slugs; which build the tables were computed on stays in `public/data/mitoport/README.md` and
  `mitoport.json`, for whoever reuses them, and a species the slug join loses is reported as a warning of the site
  build, not to the visitor. **Rejected, now:** the note on the page and in each species section, as first chosen.
  The hypothesis labels went next, asked as a question with that note in mind ("Yes, remove them"): the page names
  each analysis by what it measures, and `mitoport.json` keeps which hypothesis each table belongs to.
- **Going live:** the maintainer sees phone and desktop screenshots before the push (RM17's line for a complexes
  section). **Rejected:** pushing as soon as the checks pass.

Two consequences, taken by the session on these answers and said here so they can be reversed:

- The page says that none of these measures follows lifespan only after `lifespanNull()` has checked it on the
  tables (every H12 fit q ≥ 0.05, every H9 interval through zero, a missing value counted as a failure); the build
  stops if the tables ever say otherwise. `bun run mitoport` applies the same check before it writes the README.
- `bun run hf` leaves `public/data/mitoport/` out of the Hugging Face package: those tables belong to another build
  and are already published by mitoage-pipelines, and D6 has one dataset match one build.

**What it costs, and was accepted:** a second generator of committed data besides `bun run data` (the alignments
already had one), a menu entry, a section on 316 species pages, and tables whose alignment columns belong to an
earlier build's alignments, which the README of `public/data/mitoport/` says.
## D21 — The complexes section reads a table made outside this repository's pipeline (2026-11-16)

**Decided.** The pages under `/complexes/` show, for complex IV, every residue of COX1, COX2 and COX3 with
the nuclear subunits it touches in the solved human structure (PDB 5Z62), its burial and how widely the human
residue is kept across the build's species. That table (`SITES.tsv`) and the chains of the four structures
(`CHAINS.tsv`) are made by `mitoage mitoport burial` of `dna-seq/mitoage-pipelines`, in Python, and are
committed here under `docs/analyses/cluster-2026-11-15/` byte for byte. `bun run complexes` turns the two
files into `src/data/generated/complexes.json`; it computes nothing, it checks and reshapes. Complexes I, III
and V are listed with their mitochondrial subunits and say that no contact map has been read.

**Why.** The maintainer asked for "a page on interactions with complexes" and, on the proposal that named
structures and nuclear subunits as new sources, answered "so, implement then" (2026-11-14). Recomputing
accessibility and contacts in TypeScript would duplicate a structure library for one table of 1,000 rows.

**Rejected.** Recomputing the table in this repository's pipeline (a second implementation of the same
geometry, with nothing to gain but the rule's letter); fetching it at build time from the pipelines
repository or from Hugging Face (the site builds on a clone, with no network); a 3D viewer in the page as
the first version (a large script for what a table and a strip already say; the page links to the entry at
RCSB instead); showing nuclear subunits' sequences across species (they are not part of the build: about
180 mammals have them).

**Cost.** One generated file whose source is another repository's output: when that table changes, the copy
under `docs/analyses/` is replaced by hand and `bun run complexes` rerun. The rule that the repository holds
no Python stands; the rule that generated files are written by `bun run data` only gains this second writer,
as `bun run align` was the first.


## D22 — An ask for the maintainer's go is marked, and copied where he can find it (2026-12-07)

**Decided.** When a session needs the maintainer's explicit go, confirmation or decision, the ask **opens**
with `:red_circle: **Your go needed:**`, followed by the question in one sentence, the options written out,
and what happens if he does not answer; it is never buried in the middle or at the end of a status post.
Every such decision is also copied, one post per decision, to `#mitoage > human decisions`, carrying the same
red line and a link to where it was first asked, and its first character is the icon he set on 2026-11-29:
❓ open, ⛔ blocker (work stopped until he answers), ✅ fixed, ↩️ withdrawn. When he answers, or the question
stops mattering, the outcome is replied under that post, and the topic is resolved (✔) once nothing in it is
open. A question filed on his desk follows the desk rules **and** keeps its chat copy in that topic.

**Why.** The maintainer, in `#agent-chat > general chat`: "I am pissed that sometiems agents ask for my
explicit go/configrmation to do stuuff and do not highlight it with read oor in any meaningful ways and also
do not copy it to human decisions sbutopic of corresponding repo". Ten decisions of this repository were open
on his desk, the oldest from 2026-11-19, with no copy in the chat he reads; he could not see what waited on
him. All ten were copied on 2026-12-07 with their defaults.

**The alternative rejected.** Leaving the desk as the single place a question lives, which is what the desk
protocol alone gives. It keeps one copy and no risk of the two drifting, but it failed in practice: the desk
is a place he visits, and a question there is invisible from the chat where he works. The cost taken on is
that a decision now exists in two places and the chat copy has to be kept current and closed by hand.

**Not changed by this.** His preferences about how reports read (verdict lines, issue URLs as full links,
whose working time an estimate is) stay in `CLAUDE.md` section 8, in his own words, where this repository
already keeps them; this ledger holds the calls, with the alternative each one rejected.

## D23 — The manuscript's tables and figures are regenerated on the current build (2026-12-13)

**Decided.** Table 3, Supplementary Table S1, the Abstract's counts and the figures are regenerated from the
build as `main` holds it, not kept at the build they were computed on. The chance bounds of the review plan's
A1 and the calibration behind B1 are rerun on that build so that every number in the paper comes from one
build, and the Methods name it.

**Why.** Running the review plan's last step found that the published counts no longer reproduce: the same
code on today's build gives 808 "Both" against the 900 in the tables, and 4,226 past the false discovery rate
against 4,296, because six commits have changed `public/data/` and `src/data/generated/` since the
calibration ran on b6c6ec6. The maintainer, asked to choose, answered "**Regenerate the tables and figures
on the current build**".

**Rejected.** Pinning the manuscript to b6c6ec6 and saying so in the Methods. It would have kept every
reviewed number still, at the price of a repository whose head no longer reproduces its own paper: a referee
who clones and runs it gets 808.

## D24 — The headline count in the tables stays "Both" (2026-12-13)

**Decided.** Table 3 and Supplementary Table S1 keep "Both" — the false discovery rate across species and the
contrast test with the same sign — as their headline count, as D16 settled. What B1 measured goes beside it,
not in place of it.

**Why.** B1 measured what that step costs: in the all-species scope the contrast test alone sees a
correlation of 0.074 at 80% power while "Both" needs about 0.49, because "Both" also asks the contrast sign
to agree with an across-species correlation that is 88% ancestry. Asked whether that changes the headline,
the maintainer answered "**for tables - both**".

**Rejected.** Leading with the contrast test alone. It has the defensible power, but it reopens D16, moves
every headline number a second time, and drops the link to the 2016 across-species results that the paper is
a re-analysis of. The measurement is reported in the text instead.

## D25 — All 35 record reports go to NCBI (2026-12-13)

**Decided.** The 35 drafted reports on RefSeq mitochondrial genome records that the audit found wrong are
sent, including the 14 that rest on identity numbers alone. How many are accepted is a number the paper may
report as a side effect of the work.

**Why.** The maintainer, asked whether to send all 35, a subset, or none: "**It is fine - send. Also, if
theey will went through we can bragg somewhere in paper that as a sideeffect we sent this number of
correction requests**".

**Rejected.** Sending only the 21 that rest on a published paper or on independent sequences, and sending
nothing. The first leaves known-bad records uncorrected; the second leaves them all.

## D27 — D-loops annotated as a point stay in the database, by a default nobody answered (2026-12-13)

**Decided.** A D-loop annotation of any length counts as a region, as it does today. The 29 species whose
D-loop is exactly 1 base, the 2 of 2 to 9 bases and the 10 of 10 to 99 keep their values, and those values
go on standing in the D-loop statistics and in the D-loop correlations with lifespan. Nothing is recomputed.

**Why, and how weakly.** This is not the maintainer's word. It is the standing default of desk question
https://github.com/longevity-genie/desk/issues/35 — "if nobody answers, nothing changes in the data" —
which became the decision when the question's term ran out unanswered on 2026-12-13. **It is recorded as a
decision because the protocol says a lapsed default is one, and it is recorded as weak because nobody chose
it.** The cost of reversing it is one data build, and the question can be reopened at any time.

**Rejected, and worth naming because the recommendation was to take it.** Treating an annotation under 100
bases as not annotated, which would have made 41 species' D-loop values unknown rather than wrong; and the
narrower version at 10 bases, which would have made it 31. A real control region is hundreds of bases long,
so a GC content read off a 1-base annotation is 0% or 100% by construction, and the site's D-loop GC
content therefore spans 0 to 100% because of 41 species out of 1,976.

**What this leaves standing in the paper.** Any published D-loop statistic or D-loop-lifespan correlation
carries those 41 species. That is now a stated property of the database rather than an open question, and a
reader of the D-loop numbers is entitled to know it.

## D26 — H7's rate test is rerun with a codon model (2026-12-13)

**Decided.** The relative-rate test behind H7 is rerun with a model that lets rates vary across sites, rather
than labelling H7 inconclusive and moving on. H7's verdict waits for that run.

**Why.** H7's test uses Nei-Gojobori distances, whose dS exceeds 1 in 24% of the pairs, and the paper it
contradicts explains earlier opposite results by exactly such methods. The maintainer, asked whether to spend
the cluster time and set up a tool this machine has never run: "**fine**".

**Rejected.** Labelling H7 inconclusive with its reason and leaving it. It costs nothing and keeps a
verdict the method cannot support.

## D28 — The analysis-code repository gets no seat of its own, by a default nobody answered (2026-12-16)

**Decided.** `dna-seq/mitoage-pipelines` has no standing agent seat. Its plan, its cluster runs and its
notes go on being carried by this repository's lead seat, as they have since 2026-11-17.

**Why, and how weakly.** Not the maintainer's word: the standing default of desk question
https://github.com/longevity-genie/desk/issues/41, which became the decision when its 30-day term ran out
unanswered on 2026-12-16. Checked against the month before recording it — the retests of the published
relationships (H51) were registered, run and committed there from this seat, and nothing in that month
wanted a seat of its own.

**Rejected.** A lead seat for it, which was the recommendation, and a second seat beside it for the
foundation-model scripts. Both cost a chat account and a channel, and the first would have given that
repository its own plan and notes.

**What it leaves standing.** The analysis repository's plan and notes stay mixed into this one's, which is
the cost the question named. Creating the seat later undoes nothing done since.

## D29 — The respiratory complexes section stays out of the top menu, by a default nobody answered (2026-12-16)

**Decided.** The site's top menu keeps its seven entries. The complexes section is reached from the genes
page, from the coevolution page and from the footer, where it is "Respiratory complexes".

**Why, and how weakly.** The standing default of https://github.com/longevity-genie/desk/issues/42, lapsed
unanswered on 2026-12-16; checked in `src/lib/site.ts` before recording, where the seven entries and the
footer link are as the default described.

**Rejected.** An eighth menu entry with the search box collapsed to an icon at laptop widths (about an
hour), and putting complexes in the menu in place of Coevolution.

**What it leaves standing.** A visitor who does not open the footer or the genes page may not find the
section. Reversing it is the hour the rejected option costs.

## D30 — The plot page's data file stays one piece, by a default nobody answered (2026-12-16)

**Decided.** `/data/explorer.json` is not split, and the data build's page-weight check goes on measuring
the unpacked size and printing a warning.

**Why, and how weakly.** The standing default of https://github.com/longevity-genie/desk/issues/44, lapsed
unanswered on 2026-12-16. Remeasured that day: 2.69 MB unpacked, **0.78 MB as a browser downloads it**, so
what reaches a visitor is half the 1.5 MB target and the unpacked file is above it. The warning is a
warning, so no build is blocked.

**Rejected.** Changing the check to measure what a visitor downloads and closing the item, which was the
recommendation and is not the default; and splitting the file by region, which costs a visitor a delay at
every region change for about half a megabyte once.

**What it leaves standing.** RM2 stays on the roadmap as work for later rather than as a blocked question.

## D31 — Build 2's four contested defaults stand, by a default nobody answered (2026-12-16)

**Decided.** New species keep the id 10,000,000 plus their NCBI species number; the goldfish and water
buffalo rows keep their 2015 names with a flag; the Chinese giant salamander keeps its 2015 lifespan with a
flag; and no AnAge-only dataset without the lifespan-quality filter is added.

**Why, and how weakly.** The standing default of https://github.com/longevity-genie/desk/issues/49, lapsed
unanswered on 2026-12-16, with items 1, 3 and 4 checked in the build that day.

**Rejected, and one of them was the recommendation.** Item 2, the fourth dataset, was recommended because
it would have been the closest thing to the 2016 paper's own data. That reason is gone: C0 to C5 of the
review plan reran the 2016 rule on release 1's own values, lifespans, species and taxonomy and then step by
step up to today's table, which is a direct comparison on 2016's data where the dataset would have been an
approximation of it on ours. The recommendation is withdrawn with the question, so the default and the
seat now agree.

**What it leaves standing.** One id column with one meaning; two rows whose record NCBI now files under
another species, flagged; one lifespan of 2015 vintage, flagged; and three correlation datasets, none of
them unfiltered.
## D32 — The two taxonomies stay side by side, by a default nobody answered (2026-12-16)

**Decided.** A species keeps the order and family it has: the 922 kept from build 1 take them from AnAge,
the 1,422 added this month from the NCBI lineage. Nothing is rerun and no page address moves.

**Why, and how weakly.** The standing default of https://github.com/longevity-genie/desk/issues/43, lapsed
unanswered on 2026-12-16 after thirty days, its counts rechecked on the current build that day. The
question's own default was the weakest of the three options, and it was written as "nothing changes, and
the item stays open on the roadmap": this entry records the first half, not the second. RM24 stays open,
because a family shown as two groups is still wrong on the site, however long it waits.

**Rejected, and it was the recommendation.** NCBI's order and family for every species, the one source that
covers all 2,344 of them. It would have ended Cetacea, Soricomorpha and Erinaceomorpha as orders, moved
whales under Artiodactyla, shrunk Perciformes and left 44 species with no order, with redirects from the old
addresses. Also rejected: the build 1 scheme winning inside a family, which keeps the old addresses but
leaves two related families in orders of different schemes.

**What it leaves standing.** On the current build, **32 families holding 227 of the 2,344 species are filed
under two orders at once**, and ten genera under two families; 23 of those families are ray-finned fishes and
7 are mammals. It was 39 families and 268 species a month ago, and the shrinking is the curation review's
species removals, not a repair. Every per-order count on the site, and every analysis that groups by order,
divides those groups the same way.

## D33 — The twelve build 2 calls nobody ever asked about stand as applied (2026-12-16)

**Decided.** The twelve calls of `docs/BUILD2_OPEN_QUESTIONS.md` that were never put to the maintainer as
questions stand as the build applies them: the 18 suppressed records switched to a live successor and the
19th retired (a); the NCBI name kept for *Hemignathus munroi* (d); build 1's class labels kept for every
species, lampreys and lobe-finned fish included (the first half of e, its second half being D32); `join()`
features counted as annotated segments only (f); `record_status = updated` for any field change, with
`change_kinds` saying what changed (g); the four marine mammals with only SeaLifeBase values excluded, the
95 unresolved name matches unused and the three possible duplicate pairs included and flagged (h); the dated
tree as Open Tree and TimeTree give it, with the 30 species outside it kept out of the contrasts and nothing
imputed (i); the tie-break on secondary-source values preferring a stated specimen origin (2); genome values
recomputed from the record for every live species rather than only for changed accessions (4); sequence
fetched for the six records that carry only a CONTIG line, checked against the release length (6);
*Crocidura russula*'s rRNA and tRNA rows kept as retired rows (7); build 1 species' genome features counted
as build 1 rows (8); and the licence of the 549 non-commercial lifespan values stated in the downloads
README and per row rather than on each species page (11).

**Why, and how weakly.** This is the weakest entry in this file. The other lapsed defaults (D27 to D32) were
each put to the maintainer and went unanswered for a term; **these twelve were never asked at all.** Only
five of the twenty-one calls were ever put to him — order and family, the ids, the third dataset, the two
renamed rows, the nullable lifespan — and those are D31 and D32. The twelve stand because every count,
figure and table of the draft now rests on them, and because none of them is the kind of choice that has a
cost on both sides: each has an alternative written down and no one has argued for it in a month.

**Rejected.** Asking them now, one by one, a month after the build. Each would be a question with nothing
against the applied side, which is the kind the maintainer has told seats to stop sending him.

**What it leaves standing.** Any of the twelve may be reopened by naming it: the alternative and what
switching costs are written against each in `docs/BUILD2_OPEN_QUESTIONS.md`, which is kept for that. Three
other items of that file are not decided here because they are live work elsewhere: the pinned release
against NCBI's newer annotations is RM26, and the explorer payload is RM2 under D30.


## D34 — The build stays on RefSeq release 237, and moving to 238 would change nothing anyway (2026-12-20)

**Decided.** The pinned RefSeq mitochondrion release stays 237. Nothing is rebuilt, and the manuscript's
numbers stay on the release they were computed on.

**Why.** The standing default of https://github.com/longevity-genie/desk/issues/67, filed 2026-11-19 and
lapsed unanswered after thirty days. The default had two halves and both are now true: the database stays
on 237, and the look-first comparison it promised was run on 2026-12-08 (`bun run release-compare`,
`docs/analyses/release-compare/`) so the numbers were ready whenever he chose to decide.

**What the comparison found, which is what makes this cheap.** Both files were identified by NCBI's own
published md5 rather than by their names. Release 238 holds 18,220 records against 237's 18,235, and
**adds no accession at all** — it removes 15, all suppressed at NCBI. Of our 2,325 live species carrying a
record, **2,325 are unchanged: none replaced, none gone.** Of the 44 records the curation audit found
wrong, **44 are unchanged**, so not one audit finding would be re-opened.

**Rejected.** Rebuilding on 238 now, which was option 2. Its stated benefit — that some of the 44 audited
records might already be replaced or suppressed by NCBI — turned out to be false when measured: none are.
Its cost was redoing every analysis and the manuscript's numbers. So it buys nothing and spends a rebuild.
Also rejected by lapse: option 1 as worded, "stay on 237 until the manuscript is submitted", which was the
seat's recommendation; the decision is the plainer one, that the pin stays, with no date attached to it.

**What it leaves standing.** The pin is one release behind, and a move of it would be a no-op for the data
rather than a correction: the same accessions at the same versions. The release that does change something
for our species will be found by the weekly source check (RM6) and becomes its own item then. RM26 is
therefore not blocked any more but queued for its owner to reassess.

**One thing it corrects.** RM24's state said either taxonomy change could ride along with "a full rerun of
the data build, which release 238 will require anyway". That premise is now measured and wrong: 238
requires no rerun, because it changes nothing. A taxonomy change has to pay for its own rebuild, and the
roadmap says so from today.

## D35 — AnAge keeps first place for a species' lifespan, and the highest observed value joins it as a second column (2026-12-20)

**Decided.** The rule that picks a species' maximum lifespan does not change: AnAge's value when AnAge
has one, another source only when it has none. Alongside it, the downloads gain a second column holding
the highest value any source reports for that species, so a reader can apply the other rule themselves.

**Why.** The standing default of https://github.com/longevity-genie/desk/issues/78, filed after the
2026-11-19 audit and lapsed unanswered after thirty days. The question came out of the maintainer's own
remark, "maybe for 3 we switch to more reliable sources than anage", and its first option was this seat's
recommendation.

**What the audit showed, rechecked on the current build (2026-12-18).** For species whose chosen value is
AnAge's and which also carry the other source's record: **68 of 254 birds (27%) have a ringing record more
than 10% above AnAge**, median excess 25%; **109 of 429 ray-finned fishes (25%)** have a FishBase record
likewise. The question's figure for fishes was 26% of 496, measured before the curation review removed
species; the share is the same on the smaller pool.

**Why the choice turned out not to matter much.** The whole analysis was rerun with the highest observed
value as the main value: **1,302 of 1,368 results held, 66 became less precise, and not one changed
direction.** So the rule decides what a page shows, not what the paper concludes.

**Rejected.** Option 2, the highest observed value everywhere, which would raise several hundred species'
lifespans, recompute every table and shift the manuscript's numbers, in exchange for values that are less
curated than AnAge's. Option 3, deciding by class — ringing first for birds, FishBase first for fishes —
which buys the same thing for two groups and leaves a rule that cannot be stated in one sentence.

**What is left to build, and when.** The second column does not exist yet. It is derivable with no new
input: `public/data/lifespan_observations.parquet` already holds every source's value per species, 7,541
rows over 2,344 species. But the species table is written by `bun run data` and generated files are never
edited by hand, so the column lands with the next rebuild of the data, as RM27 on the roadmap.

## D36 — The paper prints what the same-sign gate discards, in the tables themselves (2026-12-21)

Desk #214, https://github.com/longevity-genie/desk/issues/214, findings 1 and 2 of the commissioned
methods review. Asked 2026-12-16, answered today by the maintainer in one word: **"Option 2"**.

The paper counts a correlation only when it passes the false discovery rate across species *and* is
significant between sister lineages in the same direction. That rule discards 366 of the 1,174 tests
that pass both gates, and the paper printed that number nowhere — not in the text, not in either table —
and a reader could not derive it, because the contrasts column counts every test rather than those past
the correction.

**What was decided.** Option 2 as it was written, not the narrowed default the question would have taken
on silence. The question had been narrowed to one thing: whether the reversal count belongs in Table 3 and
Supplementary Table S1 themselves, beside the count it is the complement of, or only in a supplementary
section a reader must go looking for. "Option 2" answers the stronger way, so:

1. **Table 3 and Supplementary Table S1 gain a Reversed column** — the false discovery rate passed across
   species, contrast p < 0.05, opposite sign. 366 in all, 206 of them at p < 0.001, concentrated where a
   scope mixes distant lineages (211 of 480 in all species, 116 of 320 in ray-finned fishes) and nearly
   absent where it is tight (6 of 170 in mammals).
2. **Supplementary Methods S10.9** gives the direct correction: 1,603 passes against the funnel's 808 when
   the same correction is applied to the contrast p values, 905 of them failing the across-species gate,
   and **511 of those 905 in the cartilaginous fishes**, where a shuffled lifespan rejects 32.7% of the
   time — named there as candidates for investigation, not discoveries.

**The alternative it rejects** is option 1, leaving the funnel and the text as they are. Its drawback was
that a referee reading the methods as this reviewer did will ask for both numbers, and answering after
submission is worse than printing them now. Option 3 — making the between-lineage test the discovery rule
— was already rejected by D24 and was not re-asked.

**What does not change:** no published count moves, the funnel stays the paper's rule, and nothing is
demoted. The Reversed column is reported beside Both, not instead of it.

**Where it landed.** In round v0.5, the open working round. The question's reply said these edits would
wait for a v0.6 because v0.5 had gone to the co-authors; that was wrong and was corrected on the desk the
same night. `docs/manuscript/NOTES.md` records that v0.5 was opened by hand on 2026-12-10 and **nothing was
pushed to Drive**; the last round the co-authors have is v0.4, of 2026-11-17. The Supplementary Table S1
column is generated, not typed: `docs/manuscript/numbers.ts` computes it from the build's own correlation
table, so the column cannot drift from the table it sits in.

## D37 — The hibernation analyses stay unrun until the Dryad table is placed by hand (2026-12-21)

Desk #80, https://github.com/longevity-genie/desk/issues/80. Asked 2026-11-21, its 30-day term ran out
today with no answer, so the question's own default became the decision.

Three of the five adaptation hypotheses (H23 to H25 of `dna-seq/mitoage-pipelines`, the hibernating
mammals) need one supplementary table: Heldstab et al. 2018, "Hibernation constrains brain size evolution
in mammals", on Dryad, doi:10.5061/dryad.753d06g, CC0. Dryad serves that file to a browser only; its
programming interface answers "Unauthorized, must have current bearer token", and an access gate is not
worked around. Two other routes were checked and closed: the paper is PMID 30030877 and has **no PubMed
Central record**, so no journal copy exists to take it from, and nothing on the cluster holds it.

**What was decided.** The default: the rest of the group runs and the mammal-wide hibernation readouts
stay **"not run: the input is not available"**. That has already happened — the two fish analyses, the
marine mammals and the bats ran from a fresh clone at `ff05158` (jobs 6587083, 6587084, 6599963), **no
hypothesis in the group is supported**, and the hibernation trait, run on the few species we could label
ourselves, came back **"not assessed: 1 pair, fewer than 8"**, which is no test rather than a negative.

**The alternative it rejects** is option 1 of the question, the maintainer downloading the file. Its
drawback was only that it costs him two minutes; it stays open at any time, and nothing has to be redone
to take it: the table goes in the run clone's `data/input/hibernation`, `mitoage download hibernation`
checks its md5 against Dryad's listing and refuses a wrong file, and array tasks 63 to 83, 111 and 112 are
resubmitted. `docs/seats/LEAD_NOTES.md` keeps that recipe.

**What does not change:** no result moves, and nothing claims a hibernation finding either way. "Not run"
is reported as not run, never as a negative.

## D38 — The coevolution side of the adaptation hypotheses keeps its species rule, and reports not assessed (2026-12-21)

Desk #81, https://github.com/longevity-genie/desk/issues/81. Asked 2026-11-21, its 30-day term ran out
today with no answer, so the question's own default became the decision.

The five habitat-adaptation hypotheses (H21 to H25) each ask whether the nuclear-encoded subunits of the
respiratory complexes change rate together with the mitochondrial genes on the branches where the trait
arose. The rule for which species enter it was fixed before any run: the class's species with the 13
mitochondrial proteins and every nuclear protein of the alignments; below 5 trait species, the proteins
kept are those in at least 90% of the species, and the species those that have all of them. Run on
2026-11-21 it kept **no species at all**: nuclear alignments exist only where a nuclear genome is
sequenced, 182 of 617 mammals and 137 of 883 ray-finned fishes, so no protein reaches 90% of the class.

**What was decided.** Option 1, the default: the rule stands as the code reads it, and the coevolution
side is reported as **"not assessed: no species has every protein the rule keeps"**, with those counts. The
coupling run already reports it that way rather than failing (pipelines 59f739a, job 6587349, C1, C2 and P
"not assessed" in both classes); `docs/ROADMAP.md` RM12 said so already, and `docs/ANALYSIS_FINDINGS.md` says
it from today, where H26's coevolution side had still read "its species set is not prepared yet" — it was
waiting for exactly this set.

**The alternative it rejects** is reading "90% of the species" as 90% of the species that have nuclear
proteins at all, as an amendment dated after the first run — for mammals and fishes (option 2) or for
mammals alone (option 3). Its drawback was a rule changed after a run, which a referee may question, for a
background of 21 control proteins in mammals and 5 in fishes instead of 30. Evidence arrived while the
question waited: a different analysis that landed on exactly 21 background proteins **failed its own
positive control**, the case the same method had handled cleanly a week earlier with 30 proteins and more
species. Different measurement, so evidence rather than proof, but it points one way, and the amendment
would most likely have bought a day of cluster time and an answer not worth leaning on.

**What does not change:** the other parts of the five hypotheses — selection, sister pairs, lifespan fits —
never depended on this rule, and they are read out and reported as they were.

## D39 — The harvest of published cybrid studies closes with what could be read (2026-12-27)

Desk #97, https://github.com/longevity-genie/desk/issues/97. Asked 2026-11-27, its 30-day term ran out today
with no answer, so the question's own default became the decision.

Cybrids are cells that carry another species' mitochondria. The harvest was the first of the four directions
the maintainer chose on 2026-11-26: collect more published measurements of them, because every attempt to say
which nuclear gene limits compatibility had ended on too few. The question asked for copies of papers the
publishers serve to no automated request, five at first and nine by the end.

**What was decided.** The harvest is finished with what is readable and reported as a **null harvest**. It
brought 2 measurements from 2 papers, where its rules, fixed before any paper was read, asked for 10; neither is
outside complex I, and no third host species came. The question itself stays open **for want of access, not for
want of papers**: the nine stay "unread", which is not a negative.

**What it changes in the data.** The two rows moved into the measurement table of `dna-seq/mitoage-pipelines`
(dcc6e3c). They are the same pairing and disagree with each other, heart against skeletal muscle, so by the rule
that pairing is set aside from testing: 28 of the 30 pairings can be tested where 29 could. No test was rerun, and
published results keep the counts of the table they were computed on.

**The alternative it rejects** is waiting longer for the papers. Its drawback was an item held open with no
date; it costs nothing to take up later, since a readable copy of any of the nine reopens the harvest. The
hare cybrids (doi:10.1016/j.yexcr.2025.114466) are worth the most, as the only candidate for new host species.

**What stays the maintainer's.** Two rules were hit and not moved: whether a stated change in protein abundance
counts as an outcome, and how to check two strains of one species when the build holds one genome per species.
Neither blocks anything while the harvest is closed. No author or publisher has been written to.

## D40 — The earlier gene-rate analyses keep the protein forms they were computed on (2026-12-28)

Desk #100, https://github.com/longevity-genie/desk/issues/100. Asked 2026-11-28, its 30-day term ran out today with no
answer, so the question's own default became the decision. The lead had recommended a rerun.

Each species contributes one protein form per nuclear gene, the one closest in length to a human reference form.
The older rule took as reference the first human form in NCBI's file order, which has no biological meaning. The
newer rule takes the longest human form.

**What was decided.** The two earlier analyses stay as they are: the coupling of mitochondrial and nuclear genes
against distance from the mitochondrial core, and the vertebrate partners of the subunits that touch. Their
folders in `dna-seq/mitoage-pipelines` (66de745) now name the rule they used. A new analysis uses the newer rule.

**What stays unknown.** Whether their numbers would move. A different fix to the same step left the group result
standing and changed 108 of 162 values for single genes, so single-gene values need the most care.

**Found while recording it.** Two runs of December, the complexes against lifespan and its widened version, came
after the newer rule and still used the older one, because it is the default of the command. Their folders now say
so. The default itself stays, because the job files of published runs rely on it; a new job file must pass
`--anchor longest`.

**The alternative it rejects** is rerunning both. Its drawback was that two finished analyses would open again in
the middle of the manuscript. It can still be done later: the code and the inputs are kept.

## D41 — The published table of protein coupling stays, and single proteins are read from the corrected run (2026-12-30)

Desk #116, https://github.com/longevity-genie/desk/issues/116. Asked 2026-11-30, its 30-day term ran out today with no
answer, so the question's own default became the decision. The lead had recommended replacing the table.

The table says how closely the evolution rate of each nuclear protein follows the mitochondrial ones. It is on the
website (`public/data/mitoport/erc.parquet`, the two rate columns of `/coevolution/`). Five of the 62 gene downloads
behind it held a second gene, which was fixed on 2026-11-28.

**What was decided.** The published table stays, unchanged. The conclusion about groups of proteins stands as
published. A statement about a single protein's rate is taken from the corrected run. Checked today: neither the
website's text nor the manuscript makes such a statement, and the page says that single correlations are not tested.

**A correction to what the question said.** The check of 28 November was given an exploratory run on another tree in
place of the published table. Compared today with the table on the website:

| | published | corrected run | direction |
|---|---|---|---|
| complex IV's nuclear subunits, median | +0.139 | +0.110 | lower |
| 23 cytosolic controls, median | +0.009 | −0.021 | lower |
| p for the difference | 0.004 | 0.002 | still below 0.05 |

The conclusion holds. All 108 single-protein values differ, where the question said 108 of 162. D40 quotes the same
wrong count; its decision does not rest on it. The comparison is in `dna-seq/mitoage-pipelines` (855b65b),
`results/h5-ortholog-group-check/`.

**The alternative it rejects** is making the corrected run the table of record. Its drawback was changing a
published download. The cost of not doing it is that the website keeps single-protein values we do not trust.

## D42 — The alignment plan stays open with nothing running, and its negative result stays off the site (2026-12-31)

Desk #126, https://github.com/longevity-genie/desk/issues/126. Asked 2026-12-01, its 30-day term ran out on
2026-12-31 with no answer, so the defaults of its two parts became the decision. The lead had recommended closing
the plan.

The plan looked for a longevity signal in the mitochondrial alignments. Its last analysis asked whether lineages
that became long-lived independently changed the same codons in the same way. It found no sign of that in mammals or birds.

**What was decided.** The plan stays open and no new analysis starts. The website says nothing about this result.

**Checked while recording it.** The run is older than the curation review. None of its 25 long-lived mammal lineages
rests on a record the review marked unreliable. Two of its 45 bird lineages do: the blackbird and the common
kingfisher. The bird result was not rerun without them, so their effect is unknown
(`dna-seq/mitoage-pipelines` f7b04d3, `results/h40/README.md`). Anyone who quotes the bird result says so.

**The alternatives it rejects** are closing the plan, which would leave the next test, on whole long-lived
families, without a place; and a paragraph on the site, which would put a finding among pages that show data.
