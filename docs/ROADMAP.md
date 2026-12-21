# Roadmap

Open work only, in order. Each item is a section `## RMn — name` with a line saying its state and its
owner. A done item leaves this file; `docs/CHANGELOG.md` says what landed.

## RM2 — Bring the explorer's payload under its page-weight target

**State:** waits until 2027-03-16: later work, nobody waits on it. Desk #44's term ran out unanswered on 2026-12-16 and its default became D30 — the file stays one piece and the check goes on warning on the unpacked size. Remeasured that day: 2.69 MB unpacked, 0.78 MB as a browser downloads it. Nothing blocks this; it is work for later, and the split costs a visitor a delay at every region change · **Owner:** lead

`/data/explorer.json` is 2.7 MB with build 2, against 1.5 MB (open questions, item 9); the check in
`pipeline/validate.ts` counts the unpacked bytes. Measured on 2026-11-17: the site serves it gzip-compressed and a
browser downloads 0.8 MB. Of the 2.7 MB, 2.35 MB are the values of 165 features, about 14 to 18 kB each. The question
on the desk is what the target limits: the download (met; change the check, close this) or the unpacked file (split
the values by region, on the site's side, as the extended features and the per-gene codon tables already are).

## RM6 — The upstream sources, checked weekly

**State:** waits until 2026-12-26: checked on 2026-12-19, nothing new · **Owner:** lead

The priming's weekly look for a release newer than each pin; the dates and findings are in
`docs/seats/LEAD_NOTES.md`. A newer release becomes its own item.

## RM26 — RefSeq release 238

**State:** parked: desk #67 lapsed on 2026-12-20 and its default became D34, so the pin stays on 237. There is no date because there is nothing to wait for — the comparison of 2026-12-08 found 238 adds no accession, all 2,325 of our species' records are unchanged and so are all 44 audited ones, so moving the pin would be a no-op rather than a correction. **Unparked by RM6's weekly check finding a release that does change something for our species**, which becomes its own item; the maintainer can also unpark it at any time if he wants the pin current for its own sake · **Owner:** maintainer

Found by the weekly check on 2026-11-20: RefSeq release 238 is out; the build is pinned to 237. A rebuild on it
changes which records the species have (new species with a mitogenome, replaced and suppressed accessions), and
with them every table, the alignments and the tree. It also re-opens the list of audited records, whose entries
hold for one accession.version each. When to move the pin, with the manuscript's numbers on 237, is the
maintainer's to say.

## RM25 — A data-quality grade for every species, and the checks that give it

**State:** urgent, and every open part of it waits on a person, so nothing here is a seat's to build: desk #78 (which source gives a species its lifespan), desk #186 (how the 35 record reports go to NCBI), desk #185 (the figures), and three readings the maintainer and the first author decide who does — the screen's rows, the 7 unresolved pairs, and the cleanup supplement · **Owner:** lead

The maintainer, 2026-11-18: the first author of the 2015 MitoAge reported mistakes in nomenclature, synonyms and
"other species and sequence aspects" of the curation (his list is not with us yet); "we have to update the
pipeline code to guard this as well, and also do selective manual inspections". Today the build grades only the
lifespan value (`lifespan_quality`) and carries flags on 50 species; nothing grades the naming, the match of a
lifespan record to a species, or the sequence record, and the analyses' default dataset filters on none of them.

The maintainer's calls, 2026-11-18: "we should give all, but give confidence level (like classiciation) and for
fast to compute things we have to provide extra recomputed with high quality data only"; "on the database level we
probalby should have a color or an icon (whateve fits better for styles) for the data quliaty level". So no row is
removed for its grade: every species stays in the database with its level and the reason for it.

Done by 2026-11-19 (changelog): the audit in two rounds (`docs/analyses/curation-audit-2026-11-18/`); the level
and its reasons as rules of `bun run data` with a list of 44 audited records; the reverse-complemented records
read on the conventional strand; the mark, the selector of levels on the species lists and the plot, and the
notice on a species page; a third correlation dataset, `high_confidence`. Left:

1. Read the screen of every record against independent sequences (`docs/analyses/independent-screen/`, run on
   2026-11-21): 1,771 of 2,325 records agree, 519 do not and 35 could not be assessed. Nobody read a row yet. First
   the 14 records whose both genes fit another species of their genus better than their own (the README's table),
   then the 17 with one such gene; a row joins the list of audited records only after a person read it. Who reads
   is the maintainer's and the first author's to say.
2. Maximum lifespan and sampling effort: sample size and the kind of record are reasons already where they are
   extreme (a tiny sample, a ringing recovery, another source 1.5 times higher). H27 of
   `dna-seq/mitoage-pipelines` ran on 2026-11-20: with the highest observed value in place of AnAge's, 1,302 of
   1,368 results hold and none changes direction. The maintainer, 2026-11-19: "maybe for 3 we switch to more
   reliable sources than anage": which source gives a species its lifespan is his call, `blocked: desk #78`
   (default: AnAge first stays, the highest observed value becomes a second column of the downloads). H27's
   extension the same day took the sets to H2's column screen and H20's pair fits: none of their results moves.
   The sample-size covariate ran on 2026-11-21: the slopes of H1 and H11 stay where they were with it. H27 is
   complete; this item waits on #78 alone.
3. (done, 2026-11-21: see the changelog)
4. Heavy runs (selection, Coevol, co-evolution) are named with the species they would lose and rerun only where
   that can move a result (H27's "not rerun" list).
5. The manuscript's species counts and the supplement's "97 review items" follow the new build in the next round.
   Measured on 2026-12-08 (`bun run release-compare`, `docs/analyses/release-compare/`): against RefSeq 238
   nothing moves — all 2,325 live species keep their accession.version and so do all 44 audited records — so
   this item does not in fact wait on the pin, and item 7's record list is stable under a move to 238.
   Done for the manuscript on 2026-12-10 in round v0.5 (f05ef80): the review's `unreliable` rule had taken the
   default dataset from 2,211 species to 2,174, so every count of Table 3 was recomputed rather than reworded,
   the PGLS column was rerun on the cluster, and S17 states the cleanup and the four levels. Only the figures
   still show v0.4's numbers, and under D23 they are redrawn on the current build: the capture runs on this
   machine now. **Done on 2026-12-15**: the layout question was taken by its own default after a day with
   no answer — the species table's header labels wrap, which is what let it fit its card, and all five
   figures and the supplement's were captured from a build of this clone. The other two ways of drawing
   panel A stay open and cost minutes. What the capture reports and nobody has judged yet: the smallest
   printed text is 4.9 pt in Figure 3A and 3.1 pt in 3B, under what most journals ask.
6. Inspection by eye of the 7 pairs the second round left unresolved: the list, with what the screen adds for each
   record and what to look at, is in `docs/analyses/independent-screen/README.md`. Who inspects is the maintainer's
   and the first author's to say.
7. A separate supplement on the cleanup and its review (the maintainer, 2026-11-19: "all the cleanup and reviewing
   should be included in a separate supplement"): the audit's method, every record found wrong with its evidence,
   the levels and their rules, what was not checked, and how each result moves on high-confidence data. It takes
   in the record audit of the earlier round (RM23; Supplementary Methods S16 and Table S4 of v0.3).
   **Drafted 2026-12-08: `docs/CLEANUP_SUPPLEMENT.md`.** Every number is read from a committed table and the last
   section names the file each one comes from. Waits on the maintainer's reading: the assumptions it was written
   under are stated at the top, and a different structure costs the prose, not the facts. Its record list is stable
   under a move of the pin to RefSeq 238 (item 5), so it does not wait on that.
8. Telling the depositors and the databases. The maintainer, 2026-11-19, asked whether "in the future we can mail
   people who deposited stuff or moderators that sequences have errors". Possible: GenBank corrects a record on
   its submitter's request, and NCBI takes third-party reports on RefSeq records. The seat drafts, per record,
   the evidence in a form a curator can check (the record, the independent sequences, the identities); sending
   is the maintainer's, under his name, and nothing is sent before he says so. First the records settled by
   independent sequences or already on a published list; the unresolved pairs are not reported.
   Drafted on 2026-11-22: `docs/analyses/record-reports/` (`bun run record-reports`) holds 35 drafts and the 9
   records without one, each with the reason. The GenBank record each RefSeq record was made from, and that
   record's submitter, were looked up on 2026-12-08 and are in every draft's "Send to" line: all 44 resolved,
   42 distinct submitters. Personal contact details written into a submission's address (e-mail, telephone,
   fax) are stripped before the drafts are committed, since these files are public; they stay in the GenBank
   record for whoever sends the report. **His word on sending is given** (D25, 2026-12-13: "It is fine - send",
   all 35 including the 14 that rest on identity numbers alone). What is left is the shape of the
   correspondence — one batch letter to NCBI or 35 separate reports — which is desk #186,
   https://github.com/longevity-genie/desk/issues/186, and nothing is sent meanwhile.

## RM9 — A DOI for each build

**State:** waits until 2026-12-25: asked in the chat on 2026-12-18, since the three steps left are the maintainer's; raised again on the 25th if no answer. RM4 ended on 2026-12-16, so this no longer waits on it. The preparation is written (`docs/DEPOSIT.md`): what each record holds, the metadata drafted from the manuscript and the dataset card, and the licence question the mixed data raises, with its three options and no recommendation yet. Checked that day: Zenodo holds no MitoAge record at all, so there is no concept DOI to add a version to. What is left is the maintainer's — the Zenodo connection or a token, the licence choice, and the tag — and it is asked when he takes it up rather than banked on his desk now · **Owner:** lead

`plans/DATA_BUILD2_DECISIONS.md`, section 7: each build is intended for a Zenodo DOI. The seat prepares
the deposit's files and text; publishing is outside its grant.

## RM12 — Longevity in the alignments: sites, selection pressure, convergence

**State:** blocked: desk #126, https://github.com/longevity-genie/desk/issues/126 — **every analysis of this plan is answered, and the last one found nothing**. #126 asks whether the item closes and whether that negative goes on the site. If nobody answers, the item stays open, nothing new starts and nothing goes on the site. · **Owner:** lead

Where it stands, in short. Full numbers are in the changelog, in `docs/ANALYSIS_FINDINGS.md` and in each hypothesis's `results/` folder in `dna-seq/mitoage-pipelines`.

- **Step 5, convergence: nothing found** (H40, answered 2026-12-01, job 6683407, `results/h40/`). Registered before any code existed, with four dated amendments. Mammals p = 0.680 on 25 origins, birds p = 0.895 on 45, the observed convergence sitting *below* the permutations in both; matched short-lived relatives 0.755 and 0.874. **The negative is readable because a control was registered to make it so:** 2,352 of 74,621 mammal and 2,355 of 67,910 bird branch combinations clear both cutoffs, so the method does detect convergence on these genes at this depth. One control failed in the job; both failures were defects of the control, repaired after the primary was already visible, which amendment 4 states plainly rather than hiding. PCOC and RERconverge are not run and nobody has asked for them.
- **Step 4, lifespan as a continuous trait: half answered, half declared unreadable** (H3). The ages-estimated chains converged on 2026-11-27 (every effective sample size 165 or more): with body mass held, nothing about lifespan reaches a posterior probability of 0.975 — the dN/dS rise sits at 0.92 and the raw dS fall goes with mass — and the numbers had not moved since 1,100 points (`results/h3/coevol-2026-11-27/`). The ages-held chains never mixed, tree length falling to an effective size of 4, and were stopped on 2026-11-28 under desk #96's own default (`results/h3/coevol-fixed-2026-11-28/`). **That half says it could not be read, not that there is no relationship**, and is recorded that way.
- **Step 5's earlier reading, selection pressure** (H26, 2026-11-20). RELAX finds selection *relaxed* on the long-lived clades (mammals K = 0.74 above all 20 control draws, birds K = 0.94 above 19 of 20) — the opposite of the published prediction — with no positive selection at the origins and no dN/dS shift on bird sister pairs. H21 to H25 were read on 2026-11-23: nothing supported, and their coevolution side is **not assessed** because the nuclear alignments cover too few species.
- Steps 1 to 4 ran as H0 to H3 and H7.

The maintainer, 2026-11-13: "As we have MSA can you plan an analysis to reveal longevity insights? I also
assume we can apply sone philogeny methods to check for longevity related evolutionary pressure and to check
for convergent evolution of unrelated species selected for longevity". The plan was posted in
`#mitoalignments>general chat` the same day; he has not answered it yet, and its order is the default.
Python reads the data with polars and polars-bio (his word: "For python default library to read must be
polarsbio"), from the Hugging Face dataset (D6).

Fixed before any result is seen: the tree is the dated species tree of the build, never one made from these
genes; lifespan is log maximum lifespan and its residual on body mass, records of high or acceptable quality
only; mammals and birds first, then fishes and reptiles, all species together only as a last look; a column
rule (filled share, agreement between aligners) set before testing; body mass, base composition and strand
bias in every model, body temperature for cold-blooded classes; the 13 genes are one linked molecule, so
gene-level results are not independent tests.

1. The aligner (the maintainer asked whether newer tools do better; no Rust one was found): the 13 proteins
   with MAFFT's fast mode (the pin), a more accurate MAFFT mode, FAMSA2 and Muscle5; how many columns agree
   and where they do not, reported in the channel; the pin changes only on a clear difference.
2. Positive controls: cysteine, methionine and threonine content against lifespan with phylogenetic
   regression must come out as published (Jobson 2010, Aledo 2012 for the nucleotide-bias control). If they
   do not, stop: the method is wrong.
3. Site by site: each column against lifespan with the tree and body mass in the model, corrected for the
   number of columns; hits compared with the positions of Mariadassou & Pellay 2014
   (doi:10.1016/j.exger.2014.03.009), whose full text is needed.
4. Selection pressure, on the codon alignments, per class: Coevol (dN/dS along the tree jointly with
   lifespan and body mass; a sample of a few hundred species), HyPhy RELAX (relaxed or intensified selection
   on long-lived branches), aBSREL or BUSTED-PH (episodes of positive selection tied to the trait).
5. Convergence: lineages that became long-lived independently, picked by lifespan relative to body mass,
   each paired with a short-lived relative; CSUBST (convergent codon substitutions against chance), PCOC
   (sites whose amino-acid preference shifts the same way), RERconverge (gene-level, weak with 13 linked
   genes).
6. Where the hits sit on the solved structures of complexes I, III, IV and V (joins RM11).

Done so far (2026-11-13 and 14, reported in `#mitoalignments`): steps 1 and 2; step 3 for mammals and
birds. Substitution rates, which the survey of the literature after the MitoAge paper raised as its own
question, are answered separately in H7 (`mitoage longevity rates`): on 339 sister pairs of the dated tree
lifespan does not predict the rate under any of four normalisations. **H48 has now rerun that test with dN
and dS from a codon model** (D26), the method H7 named as its own limit: the concatenated answer is
confirmed, two of H7's four single-gene passes reproduce with the same signs and slopes, and all of them
rest on the deep cherries H7 flagged as beyond its estimator's range. Step 3 was first run on a tree built from the 13 proteins and on every lifespan record, against the
rules above, and gave cytochrome b 43 as its one site; rerun on the dated tree with the quality filter, that
site does not pass (q = 0.29), COX1 419 sits at the threshold in its place, and the summary is that no
single residue is robustly associated with lifespan. Step 4 (RELAX) gave two genes in one draw of species
and none in a second. Lifespan as a continuous trait (Coevol, 106 mammals, two chains) ran on the cluster
but had not converged (effective sample size 7 for dN/dS): provisional numbers in `docs/ANALYSIS_FINDINGS.md`
H3, not to be quoted until the chains are resumed to an effective sample size above 100. Next: that, and step 5.

Each tool's current version and limits are checked before use: the method names above are from memory of the
literature. Reported in `#mitoalignments`; nothing goes on the site before the maintainer has seen it.

## RM11 — mitoport: mitochondrial and nuclear partners against lifespan

**State:** blocked: desk #191, https://github.com/longevity-genie/desk/issues/191 — try the structural compatibility measure, which needs a FoldX academic licence in the maintainer's name, or close that line; if nobody answers, the line closes and this item finishes. Everything a seat could run is run: desk #182, https://github.com/longevity-genie/desk/issues/182, is delivered both halves, and the widening's rechecks are done (H49, then H50 on 2026-12-14). This line has no robust positive result. Left: the interface energy on the cybrid table, which waits on that licence, and the contact maps of complexes I, III and V, which belong to RM17 · **Owner:** lead

- **The widening: measured, and the trade is cheap** (2026-12-13, job 6841022 from cdff526,
  `results/rm11-widen/` in `dna-seq/mitoage-pipelines`). The species are lost in one step with two
  thresholds, both parameters now (`mitoage mitoport align --core-share --drop-share`, defaults unchanged).
  The published pair gives 46 species, exactly the matrix that failed its safety check, so the grid is
  comparable with it. **Moving the gene-drop share from 0.12 to 0.08 costs three nuclear genes of 114 and
  gives 60 species, above the 56 the run whose check passed had**; 0.05 costs nine more for 77. Below that
  the gene set collapses (0.0 leaves 21 genes), so the species count is not the thing to maximise.
  Loosening the core alone buys nine species and below 0.8 buys nothing. Nothing is read yet: whether a
  wider matrix passes the safety check is the next run, and it gets an entry registered first, stating the
  detectable effect at its species count and which complex subunits the dropped genes cost.

Where it stands, in order of what was settled last. Full numbers are in the changelog and in each hypothesis's `results/` folder in `dna-seq/mitoage-pipelines`; this is the short form.

- **Complex IV, coupling against lifespan: null** (H41, 2026-12-04; entry fa3998b before the code, result d903614, branch lengths from job 6732850). The score is each species' own term in H5's Spearman correlation, verified to average back to `erc.tsv`. The positive control passed (p = 0.0021), so the number was read: slope −0.017, p = 0.97 on 49 mammals with mass in the model. At 49 species the interval excludes only a large effect, which is said rather than reported as a flat negative.
- **The cytochrome b oddity: chased once, unexplained** (H42, 2026-12-05; 7c7db42, e9af342, 850beab). Four unrelated groups slope negative with lifespan against the cytochrome b series, cytosolic controls included, and those touch nothing mitochondrial. All four share one factor, so H42 tested it alone. Its positive control failed (+0.035 per log10 mass, p = 0.60, where a negative slope was required), so no lifespan number was read. **Closed since** (H45's re-read 2026-12-11 on 45 mammals, H50 on 87): that control was a ratio of two quantities that fall together and could not have passed, and measured under a control that does pass, no mitochondrial gene's rate tracks lifespan — cytochrome b +0.051, 95% interval [−0.736, +0.837].
- **Contact residues: stopped, on two independent measures** (2026-11-30, jobs 6680785 and 6680787). The per-residue embeddings at contact positions say what the sequence measure says — complex IV's interface excess is +0.0015 against the controls' −0.0011, where the sequence measure gives +0.0486 against +0.0136 — so the coupling is a whole-protein property and the contact-residue branch stays closed.
- **The cybrids, read from the nuclear side: no gene named** (H35 part 1, H36 steps 1 and 2). Counts of facing differences and the in-silico swap come back empty, and the limit is 29 cybrids and two usable hosts, not the models. H36 step 3 belongs to the item below instead.
- **The learned-model tests carry no information about incompatibility, either way** (restated 2026-12-11 from `docs/METHOD_REVIEW.md` §2 in `dna-seq/mitoage-pipelines`). H28 (StaB-ddG on the hosts' complexes), H31 (KronGenome on the host's mitochondrial genome), H34 part B (the membrane-aware model) and H36 step 3 (SaProt on the joined chains) each ended "does not count" because a learned model failed to beat a count of differences or a conservation score. **That is a statement about the instrument, not about the biology**: none of them tested whether mito-nuclear mismatch causes dysfunction, only whether a particular model can see it. H29 is the calibration that makes this explicit — given variants already known to be pathogenic or benign, the model sat far below conservation — so these four are not to be counted as evidence of "no incompatibility signal". Any future model-based probe passes a calibration set with known answers *before* it is applied, and its entry says so in advance.
- Ran earlier, all in `dna-seq/mitoage-pipelines`: rate covariation (H5), embeddings (H6), contact mismatch against lifespan (H9), complexes I, III and V at the residue level (H14), the published cybrids (H16).
- **Complex III was never outstanding for this test** (found 2026-12-07). The item had conflated two lines: the *embedding* set, where complex III's partners lost four of nine proteins because the alignments and the embeddings are not of the same sequences, and the *branch-length* set, where it lost none. H41 scored it — slope −1.13415, p 0.03986 — and that number is uninterpretable as coupling for the reason H42 exists: the cytosolic controls, which touch nothing mitochondrial, slope harder on the same series (−1.43, p 0.0012).
- **Complexes I and V: not assessed** (H43, 2026-12-07; entry 9016f3c before the code, result 57a5036, branch lengths from job 6757014). Both positive controls failed — complex I p = 0.29 in the right direction, complex V p = 0.58 and *below* its controls — so by the registered rule no lifespan number was read for either. Both primaries were null anyway and the tables say so.
- **The failure is the matrix, not the complexes.** The same run read complex IV again on the same species and control set and **it fails too**, p = 0.18, where H41 passed at p = 0.0021. `mitoport align` keeps only species present in every retained gene, so adding 52 genes cut the matrix to 46 species and 21 cytosolic controls, from 56 and 30. The pre-run coverage estimate of 56 was wrong and the entry records that.
- **One real thing came out of it, and it is not a lifespan result.** At the branch level, over 80 branches rather than the 41 terminal ones that carry a lifespan, complex I's nuclear subunits do follow their own mitochondrial genes: median +0.12 against the cytosolic controls, p = 0.0032. It does not survive the cut to terminal branches — H41's third stated weakness, now measured rather than predicted.
- **And the obvious explanation for that is wrong** (H46, 2026-12-11; entry and outcome table registered before the code, result in `results/h46/`). The natural account is that terminal branches are short, a coupling score is a correlation of two rates, and a correlation of noisy rates is attenuated — so the signal should reappear on the terminal branches carrying the most substitution. It does not. The coupling score does not track substitution load at all (complex I's own: rho **+0.016**, p = 0.92, the flattest of fourteen scores), and on the longest half complex I's subunits track their mitochondrial genes *less* than the cytosolic controls do (p = 0.839, +0.0667 against +0.0879). **The control is what makes this a refutation rather than a null**: complex IV's coupling is recovered at n = 23 on the short half as well as the long (p = 0.0098 and 0.0062), so short terminal branches demonstrably can carry a coupling signal. Whatever separates complex I's 80-branch result from its terminal-branch failure, it is not branch length. No cluster time: 101 existing gene trees, 53 seconds.

- **The rechecks the widening called for are done** (decided 2026-12-13 after H49; the last one run
  2026-12-14 as H50, `results/h50-rates-wider/` in `dna-seq/mitoage-pipelines`). Three were named and only
  one earned a run:
  - **H42, run — and the reason first written here was wrong.** RM11 named it because its control failed
    and no lifespan number was read. That control was a ratio, and `docs/METHOD_REVIEW.md` §1 shows it
    **could not have passed at any species count**: the mitochondrial and nuclear rates fall with mass
    together, so their ratio is flat. So H50 did not rerun the ratio; it reran the measurement that had
    already answered H42 (H45's normalisation, 2026-12-11) on H47's widened matrix, 87 species against 45,
    with the control passing at p = 3.9e-13. **No mitochondrial gene's rate tracks lifespan** (smallest
    q = 0.51 over thirteen) and **cytochrome b is +0.051, 95% interval [−0.736, +0.837]**. H42's question
    is answered and closed: a bounded no, where before it was an unreadable test.
  - **H45, not worth its own run, and it came free with H50's.** Its control had passed and it had an
    answer, so a wider matrix would move a number, not a verdict — and the same readout carries it.
    **Its nuclear half holds** (cytosolic median −0.487, p = 0.016 with time divided out) and **its
    sharpest statement does not**: cytosolic below mitochondrial is p = 0.076 there against 0.0050 before,
    on a matrix with 13 control proteins where H45 had 22. That qualifier is in the findings document.
  - **H46, no longer worth what it was.** It refutes an explanation for the gap between complex I's
    80-branch result and its terminal-branch failure, and H49 showed the 80-branch result itself does not
    survive the wider gene set (p = 0.063 over 177 branches). The thing being explained is in doubt, so
    re-running the explanation's refutation answers less than it did. H46's own findings stand and are not
    withdrawn.

- **Option 2's first step is one `mitoport align` run per complex, and nothing cheaper** (checked 2026-12-10,
  before registering anything). Whether adding one complex's genes at a time keeps enough species turns on
  what `align` actually does, and two quicker-looking measurements both answer a different question: the H43
  run's alignments are already pruned to its 46 species, so every gene set intersects to 46 there, and the
  strict intersection of the *selected* sequences gives 3, against the 56 H41 really had. The rule
  (`mitoport/align.py`) is: drop each gene's sequences too divergent from human or covering under 70 % of it;
  take the core of species present in at least 90 % of nuclear genes; **drop a gene missing more than 12 % of
  that core**; then intersect the kept genes, the core and the dated tree's tips. Gene-dropping and the core
  are why per-gene coverage misled H43, and they are why neither shortcut predicts the answer. `align` prints
  "species in every kept gene N", so each run reports its own number: that is the measurement, and the
  registered entry is written after it, not before.
- **Measured, 2026-12-11 (job 6810143, `align` only, nothing else computed and nothing read).** Complex I
  alone: 99 genes in, 101 kept, **51 species**. Complex V alone: 77 genes in, 82 kept, **40 species**.
  Against H41's 56 and H43's 46. So the two complexes answer differently, which no one predicted:
  **adding complex I's genes alone recovers 5 of the 10 species H43 lost, and adding complex V's alone
  loses 6 more than H43 did**, although it adds a quarter as many genes. The cause is in the rule: a gene
  missing more than 12 % of the core is dropped, and complex I's two worst (NDUFA11, NDUFB5) are dropped
  and so cost nothing, while all 15 of complex V's survive the threshold and each one narrows the
  intersection. **Option 2 is therefore not worth running for complex V**: 40 species is below the 46 at
  which H43's safety check already failed, so it would buy a weaker matrix than the run that failed. For
  complex I it was worth running, at 51, and it ran: **H44**, where the method worked (complex IV's control
  passed at p = 0.0004 over 46 species) but complex I's own control failed at p = 0.79, so again no
  lifespan number was read. Nothing of option 2 is outstanding.

Started 2026-11-13, reported in `#mitoage>mitoport`: nuclear subunits from NCBI's ortholog sets (184 of 627
mammals have them); rate covariation on 62 mammals shows complex IV's nuclear subunits following the
mitochondrial COX genes and no others (the positive control); complex III shows nothing. Next: more
species by pairwise pruning, contact against non-contact residues, then lifespan; embeddings asked of the
kron seat. The maintainer widened the idea the same day: "paired selection between mitochondria proteins
and their nuclear interaction partners ... both with evolutionary pressure methods and esm coembedding
like approaches".

The maintainer's idea (2026-11-13): borrow from `longevity-genie/longevity-port-pipelines`, narrowed to
mitochondria, "to see how interactions between mitgenes and nuclear genes differ in organisms to search for
longevity connections". Proposed there: one complex first (cytochrome c oxidase), contact residues from a
solved structure, the species of build 2 that also have nuclear orthologs, co-change at contacts against
lifespan on the dated tree with buried non-contact positions as the control, and a stop rule. The maintainer
added that the port project's null need not hold for mitochondria and that cybrids give measured
compatibility; so the first step became a calibration: for the published cybrid series (apes on a human
nucleus, rodents on a mouse nucleus, about 12 pairs with activity per complex; a helper's literature table
is in `#mitoage>mitoport`, unchecked), does a contact-residue mismatch score per complex order the pairs as
the measurements do. The port
project's own result is a caution: its interface screen found no longevity signal. Open: nuclear orthologs
are a new data source (the maintainer's), and where the code lives (a separate repository is the default).

Run on the cluster on 2026-11-14 and 15 by another agent (Claude Science), then ported to
`dna-seq/mitoage-pipelines` as `mitoport contacts`, `burial`, `iface-align` and `iface`, whose rerun reproduces
it; the first run's tables and the cluster paths are in `docs/analyses/cluster-2026-11-15/`, the numbers in
`docs/ANALYSIS_FINDINGS.md` H5 and H9. Complex IV only: 298 COX1-3 residues of PDB 5Z62 touch a nuclear
subunit. The group contrast reproduces (complex IV's nuclear subunits couple with the COX genes at +0.58
against +0.03 for cytosolic controls), but contact residues do not couple more than burial-matched
non-contact ones (excess +0.049 against +0.016 for the cytosolic controls, p = 0.43), so the coupling is a whole-protein property,
not an interface one. Lifespan on the contact-minus-control mismatch, 1,373 species with body mass: slope
−0.024 log10 years per standard deviation, 95% interval [−0.050, +0.002], a bounded null. **The stop rule is
reached for the contact-residue branch**: it is not pursued further. Still open: contact maps for complexes I,
III and V.

The cybrid calibration ran on 2026-11-15 (`mitoport cybrid`, `docs/ANALYSIS_FINDINGS.md` H16). It covered six
papers, 30 measured (host, donor, complex) points and four donors that gave no cybrid, and the literature table
was rebuilt from the papers rather than taken from the helper's. A count of differing contact residues does about
as well as divergence over whole proteins, and like divergence it cannot say which complex fails in a pair, so the
counts used so far are not a measure of incompatibility. Open: an interface energy on the threaded chimeric
complexes (FoldX or Rosetta), on haumea, scored against the same table.

The cheaper scores were tried first, on 2026-11-16 (H17, fixed in advance; haumea jobs 6493605 and 6493606): the
co-evolved residue pairs a chimera loses at the contacts, and ESM-2's reading of the donor's residues in the host's
proteins, alone and beside the nuclear partner. Neither beats divergence on the cybrid table by the rule set before
the run. The interface energy, or molecular dynamics at a few sites, stays open; FoldX needs an academic licence
that the maintainer registers for at https://foldxsuite.crg.eu/academic-license-info.

## RM17 — A complexes section: mitochondrial and nuclear subunits, compared across species

**State:** blocked: desk #220, https://github.com/longevity-genie/desk/issues/220 — the contact maps cannot be regenerated until the published dataset carries the current build, which is his to upload. Assessed on 2026-12-16; the three parts left are not alike. The contact maps of complexes I, III and V are the buildable one — the per-residue table exists for complex IV alone, and `mitoage mitoport burial` in the analysis-code repository is what writes it — and they are a site feature now, not a result, since RM11's contact-residue branch reached its stop rule. The 3D viewer goes to the maintainer as a picture before anything is built, by his standing rule on interface ideas. The nuclear subunits' sequences wait on no one only because nobody is building them: they need an ortholog source (NCBI covers 183 of our 627 mammals, Ensembl 65 with one-to-one pairs), which is his to choose and will be asked when the work starts rather than banked on the desk now. Desk #42's term ran out unanswered on 2026-12-16 and its default became D29: the section stays out of the top menu, reached from the genes page, the coevolution page and the footer, as checked in `src/lib/site.ts` that day. The first version is live since 2026-11-16 (changelog, D21): the four complexes' subunits and complex IV's contacts residue by residue. Left, each waiting on the maintainer's word after he has seen it: a 3D viewer, the contact maps of complexes I, III and V on the pages, the nuclear subunits' sequences · **Owner:** lead

The maintainer: "can we extend mitoage website with page on interactions with complexes and provide
complexes for all those species in comparative way?" Proposed to him: a page per complex (I, III, IV, V)
with its mitochondrial and nuclear subunits, which species have which, each subunit's alignment in the
viewer; the solved structure in a 3D viewer, coloured by conservation or by one species' differences,
contacts between mitochondrial and nuclear subunits marked; per species, contact residues that differ,
next to lifespan. Limits said to him: nuclear subunits exist for about 180 of the mammals, not for all
species; one solved structure for every species, no predicted structure per species; nuclear orthologs
and structures are new sources for the pipeline, his decision as with build 2. Source of orthologs,
measured the same day for COX4I1: NCBI covers 183 of our 627 mammals, Ensembl release 116 covers 65 and
says which pairs are one-to-one; proposed: NCBI for breadth, Ensembl as the referee. It depends on RM11's
data.

**Looked into on 2026-12-16, and the shape of the work is now known.** The analysis-code repository already
holds per-residue tables for the other three complexes, from H14's run (`results/job1-contacts/maps/iface-I`,
`iface-III`, `iface-V`, commit 8eeaf6f): complex I's seven genes with 621 contact residues, cytochrome b with
104, ATP6 and ATP8 with 129. Their columns are the ones this repository's step already reads, their row counts
match `CHAINS.tsv` exactly, and every row passes the step's guards, so the site's own code needs no change.
**They still cannot simply be copied in.** The same run's complex IV table differs from the committed
`SITES.tsv` in two columns — occupancy and identity to human — because those are computed over the species of
the analysis, and the two runs had different species. Appending would put one complex's shares on one species
set beside three complexes' shares on another, with nothing on the page saying so. What the structure gives
(the groups, the contact partners, the accessibilities) is identical and build-independent; only the two
across-species shares are not.

So the work is to regenerate all four complexes on one build, `mitoport burial --complex I|III|IV|V` in the
analysis-code repository, and bring the four tables in together. **What stops that today:** that repository's
input build is a copy of the published Hugging Face dataset, which predates the curation review's recomputation
of 2026-12-10, so a rerun now would produce one more set of numbers on one more species set. It wants the
current build in its inputs first. Not started, and not to be started piecemeal.

**What that waits on, checked against the hub on 2026-12-16 and not on this file's memory:**
`longevity-genie/mitoage` is at revision `446dad6`, last modified **2026-11-19**, 79 files — so the published
dataset is four weeks behind the site's own build and behind the species set every count in the paper now uses.
(An earlier version of this paragraph called that upload "RM20's"; RM20 is the npm release of the MCP server,
and its own upload is long done.) By D6 the upload is the maintainer's to run, and the three times a session
ran it instead (D9 twice, D17) were each on his instruction, each entry ending "the next upload is by hand
unless the maintainer says otherwise". So this is not a step this seat takes on its own: it is asked, and the
ask is on his desk.

The per-residue table it needs exists for complex IV only: `docs/analyses/cluster-2026-11-15/SITES.tsv`, every
COX1-3 residue of PDB 5Z62 with its MitoAge alignment column, burial in the complex and alone, its nuclear
contact partners, occupancy and identity to human (`mitoage mitoport burial` in `dna-seq/mitoage-pipelines`
writes it; it is not produced by this repository's pipeline). Complexes
I, III and V have no contact map yet; complex II has no mitochondrial subunit.

Started by D20 (2026-11-16): `/coevolution/` shows mitoage-pipelines' per-protein coevolution tables and each species'
contact-pair discordance at complex IV, with the contact map as a download; a page per complex, the subunits per
species, the alignment of each nuclear subunit and the structure viewer are still to come.

## RM20 — Release mitoage-mcp to npm

**State:** waits until 2026-12-26: the upload and the pin are done (D9); what is left is a repository secret and a tag, both the maintainer's by section 2 and neither a decision to put to him — so this carries no desk question, only a weekly nudge, last sent 2026-12-19 · **Owner:** maintainer

Build 2 is on Hugging Face at revision `c525adbff8c12b19981fdada7f1615c2559b7140` with
`mitoage.sqlite`, and `mcp/src/dataset.ts` names that revision and the file's SHA-256, so the server
runs with nothing set. What is left is the release itself: add `NPM_TOKEN` as a repository secret, then
`git tag mcp-v0.1.0 && git push origin mcp-v0.1.0`. The workflow checks that the tag matches the
version and that the revision is a full commit SHA before it publishes. The npm name `mitoage-mcp` was
free on 2026-11-15 and is not reserved. Once it is published, add it to the manuscript's numbered
references beside 40-42, which was left out while the URL would have 404ed.

## RM22 — Calibrated counts, power and a like-for-like comparison with release 1

**State:** blocked: desk #193, https://github.com/longevity-genie/desk/issues/193, with #210 and #214 behind it — every analysis of the plan is done — A2 stopped at its own precondition — and D23's regeneration is done except the figures, which wait on desk #185, https://github.com/longevity-genie/desk/issues/185. Every finding of that review which is a seat's to act on is done (3, 4, 5, 6, 7, 9, 12 and 13, the last four as A4, B4, B5 and the reversal split), and three of them are in the manuscript: the Discussion now divides the mixture it used to name, and the supplement says what the body-mass step removes and how many passes rest on one node. B3 ran on 2026-12-14 as H51 of the pipelines repository, and its table of retested relationships is ready for the manuscript except two rows that wait on three papers this machine cannot open (asked of him in chat). Left: three calls that are his, all now on the desk and none of them a defect to repair — desk #193, https://github.com/longevity-genie/desk/issues/193, which chance bound the supplement quotes (the body text keeps printing its counts either way; the question's first premise was wrong and was corrected on it); desk #210, https://github.com/longevity-genie/desk/issues/210, whether the All three column starts requiring the partial correlation's sign to agree (the review's finding 14); and desk #214, https://github.com/longevity-genie/desk/issues/214, what the paper prints about the same-sign gate and the direct phylogenetic correction (the review's findings 1 and 2, recomputed on the current build: 366 reversals discarded and printed nowhere, 1,603 passes against 808 under a direct correction, 511 of the 905 extra in the one scope whose test is not calibrated). The review's fourteen findings are now written down with names, what each measured and what became of it, in `docs/METHODS_REVIEW.md`; the two that left a seat-sized residue are closed (2026-12-16): finding 10's fixtures for a missing tip, a unary node and a zero-length pair, and finding 11's second way of computing the across-species partial correlation, which agrees to twelve digits on ordinary data and parts in the fourth figure at the degeneracy. One thing stays unknown and is named as such in `docs/METHODS_REVIEW.md`: how many rows of the real table sit near that degeneracy, which needs each feature's correlation with body mass recomputed across species · **Owner:** lead

The v0.3 skeptic's verdict: the counts come from an uncalibrated test, the negative reading has no power
estimate, and the question the paper poses (how much of the loss drift causes) is not answered. The plan is in
`docs/REVIEW_ANALYSES_PLAN.md`:

- **A:** expected chance passes beside every count, a phylogenetic permutation p value and, if the maintainer
  agrees, PGLS over the whole table.
- **B:** power of each step of the funnel by simulation on the tree, and which lost correlations are bounded
  rather than underpowered; the retests' smallest detectable effects set against the published ones.
- **C:** a waterfall from release 1's values to build 2's Table 3 on the 903 shared species, one change per step.

How each outcome will be read is fixed in the plan before anything runs. Which count leads is settled (D16: the t test,
with chance bounds beside every count). PGLS over the whole table runs (D18).
Settled and done there: the rate test was rerun with a codon model (D26, H48 in
`dna-seq/mitoage-pipelines`, job 6853218). Its control passed at r = 0.904 against the 0.9 fixed in advance,
**H7's headline is confirmed** — nothing on the concatenated genes anywhere — and two of H7's four
single-gene passes reproduce under the new estimator while the one that pointed the other way disappears.
H7 no longer waits on a method question.

- **A1 is done** (2026-12-12, `docs/analyses/review-analyses/`), and left one question for the maintainer:
  `all3` in `docs/manuscript/numbers.ts` applies no sign check to the partial correlation, where every
  neighbouring column requires the species-level sign. 68 of the 522 All three passes are significant with
  the opposite sign; with the check the column reads 454, and 165 rather than 214 for all species. The
  claims the Results make about named features survive, so this is a count, not a wrong statement — but it
  is a count in Table 3, Table S1 and its CSV, the captions of Figures 1 and 2, and five sentences of the
  Results. One line to change, published numbers to move: his call, not a seat's. **Asked on 2026-12-15 as
  desk #210, https://github.com/longevity-genie/desk/issues/210** (default on silence: the column keeps its
  present rule). Two corrections made when the question was written, both by reading the paper itself: the
  Abstract carries 390, not 522, and Figure 5 is the plot explorer, so neither moves; and the asymmetry is
  not undisclosed — the Results, Table 3's note and Figure 2's caption each print 454 beside 522, and the
  caption names the two codons that reverse (UGG, GGG), which is why the recommendation is to leave it.
  Recomputed on the current build before asking: 522 → 454 over 32 scopes, 214 → 165 for all species,
  89 → 72 for ray-finned fish, 138 → 137 for mammals; Figure 2's twenty codons → eighteen.

- **B1 and B2 are done, rerun on the current build after an outside review found a fault in each**
  (2026-12-13, `docs/analyses/power-simulation/`, `docs/analyses/review-analyses/`), and they change what
  the funnel means. The contrast test sees a correlation of 0.060 in the all-species scope at 80% power;
  the step before it passes 88% of replicates when there is nothing to find; and "Both", which asks the
  contrast sign to match an across-species sign that is mostly ancestry, needs about 0.49. Of the
  correlations lost on contrasts, 745 are bounded and 662 inconclusive — but the plan's own 10% rule
  leaves out 2,006 more, including the all-species scope. For the maintainer: this is the strongest
  argument yet for leading with a contrast-based count rather than "Both", which D16 settled the other
  way; whether to reopen D16 is his call, and nothing is changed in the manuscript meanwhile.

- **A2 does not run, and its own gate is what stopped it** (2026-12-13, `docs/analyses/perm-kernel/`). The
  plan required the permutation kernel's one parameter to be matched to lifespan's observed Pagel's λ per
  scope, and said to stop at A1 if it could not be. It cannot: at the kernel's most phylogenetic setting the
  permuted lifespan keeps λ = 0.016 against an observed 0.972 for all species, and 26 of 31 scopes cannot
  reach their own λ at any setting. The kernel's pull falls like 1/n, so on these scopes it is a plain
  shuffle, which A1 already has. For the maintainer: nothing narrows A1's six-fold disagreement between its
  two nulls, and the paper's honest line stays "the count is not interpreted". A kernel that would survive
  1/n exists but choosing one now is choosing a null after seeing the data, so it is not chosen.

- **C is done** (2026-12-13, `docs/analyses/release1-compare/`). Re-deriving the values and the lifespans
  changes the 2016-rule count by +3%, both times upward; the controls alone remove 86% of it. The paper's
  "sources that move" is not what separates the 2016 count from Table 3 — shared ancestry is, and the
  Introduction and Discussion both say otherwise. The check that C5 reproduces Table 3 failed on today's
  build (808 "Both" against the published 900) because six commits had changed the build since the
  calibration; under D23 the calibration, A1, B1, B2, Table 3 and Supplementary Table S1 are all on the
  current build now, and Table 3 was verified cell by cell against a build run from this clone.

## RM23 — The records the audit questions

**State:** blocked: desk #186, https://github.com/longevity-genie/desk/issues/186 — the maintainer said send (D25, desk #178, https://github.com/longevity-genie/desk/issues/178); the shape of the correspondence, one batch letter or 35 separate reports, is not a seat's to pick, and nothing is sent meanwhile · **Owner:** lead

The record audit (mitoage-pipelines H13, run on build 0f4e970; Supplementary Methods S16 and Table S4 of round
v0.3) found records that are probably wrong: near-identical records under different genera (*Echis coloratus* and
*Vipera berus* identical over 11,265 bases; *Tadorna tadorna* a mallard's), a butterfish record that looks like a
characiform's, three vertebrate records deposited reverse-complemented, and genes left unannotated. The build keeps
them as RefSeq deposits them. What is left:

- Done on 2026-11-19 under RM25: the per-record level with the audit's finding on the species pages, and the base
  counts of the three reversed deposits on the conventional strand.
- **Annotation gaps: nothing to patch, and two of them were never gaps** (settled 2026-12-12). The audit
  compared a record's genes with its family's by subtracting two multisets of names, so a record annotating
  a gene once against a family record annotating it twice read as missing it (fixed with tests in
  `1198bd0` of `dna-seq/mitoage-pipelines`; 2 of its 13 "gene content" flags were this artefact).
  **ND6 of *Phalacrocorax auritus* is present** — a full feature row and a sequence in the ND6 alignment —
  and so is *Ostrea edulis*'s 12S; the duplicated annotations are in the other records. **CYTB of
  *Pluvialis fulva*** is not an unannotated gene but a frameshifted pseudogene the record itself marks as
  such, already carried in `GENE_GAPS`. **The two rRNAs of *Crocidura russula*** are genuinely missing from
  the current record, which annotates no rRNA or tRNA at all, and the parrot ND6 precedent does not reach
  them: that patch was safe because a complete reading frame ending in a stop and translating to a
  relative's protein can be checked, and a non-coding gene offers no such check. They stay stated as
  missing. v0.5's Supplementary Table S4 is corrected; v0.3 and v0.4 are frozen.
- Whether to report the candidates to NCBI (RefSeq's record-feedback route) is the maintainer's call; nothing is
  sent before that.

## RM24 — One taxonomy for a species' order and family

**State:** parked: the free ride this item was waiting for does not exist. Its state said either change could ride along with the rebuild release 238 would force, and D34 measured that premise and found it wrong — 238 changes nothing for our species, so it forces no rebuild and there is nothing to ride. A taxonomy change now pays for its own rerun of `bun run data`, and acting on it anyway would contradict D32, which is the standing decision. **Unparked by the next full rebuild of the data for any reason, when the change is free again, or by the maintainer raising it**; desk #43 closed unanswered on 2026-12-16 after thirty days and its default became D32, the two taxonomies side by side. The item is parked rather than ended because that default was the question's weakest option and a family shown as two groups is still wrong on the site; it is not asked again unless the counts move · **Owner:** lead

32 families (227 of the 2,344 species) are filed under two orders, and ten genera under two families: 23 of
the families are ray-finned fishes (Scombridae under Perciformes and Scombriformes), 7 are mammals (Delphinidae
under Cetacea and Artiodactyla, Soricidae under Soricomorpha and Eulipotyphla). Recounted on the current build on 2026-12-16; it was 39 families and 268 species when counted on 2026-11-16, and the three named families are unchanged to the species. A family's page, an order's page and every per-order number split such a group.

The split follows one line exactly (counted on the committed species table, 2026-11-16): the 922 species kept
from build 1 take their order and family from AnAge, or from build 1 where AnAge has none, and the 1,422 new
species take them from the NCBI lineage (`pipeline/steps/build2.ts`). No family mixes the two within one of
its orders. 44 species have no order and 6 no family, all from NCBI lineages without that rank.

The question on the desk: NCBI's order and family for every species (recommended: the one source that covers
all of them; Cetacea, Soricomorpha and Erinaceomorpha stop being orders and their addresses get redirects), or
the build 1 scheme first within a family, or as it is. Either change is a rerun of `bun run data`, which the cluster can
do since 2026-11-17 (`bun run inputs`), and which this change now pays for by itself (D34).

## RM27 — The highest observed lifespan, beside the chosen one, in the downloads

**State:** parked: it lands with the next rebuild of the data, the same trigger as RM24, because the species table is written by `bun run data` and a generated file is never edited by hand. Nothing waits on it: D35 settled the rule itself, and the value is already derivable by anyone who downloads the observations table · **Owner:** lead

D35, from desk #78's lapsed default. A species keeps AnAge's maximum lifespan as its value; this adds, beside
it, the highest value any source reports for that species, so a reader can apply the other rule without
re-deriving it.

Everything it needs is committed already: `public/data/lifespan_observations.parquet` holds every source's
value per species, 7,541 rows over 2,344 species, each with its source, record type, quality and licence,
and `is_chosen` marking the one the build picked. The column is the maximum of `value_years` per species,
and the step that writes the species table is where it belongs.

Two things to settle while building it, neither a question for the maintainer: whether the column carries the
source of that highest value beside the number (it is useful and costs one more column), and whether a species
whose highest value *is* the chosen one repeats the number or is left empty (repeating it is simpler to read
and to join against).

## RM28 — Readable names for the coevolution readouts and the review's arms

**State:** planned in 2026-12-22: nothing blocks it; it waits only for the regression rerun of RM29 to land first, so the supplementary is edited once rather than twice · **Owner:** lead

*Corrected 2026-12-21, the day after it was filed.* This item was first parked on the ground that the
labels sit in a round that had gone to the co-authors. That was wrong: `docs/manuscript/NOTES.md` records
that v0.5 was opened by hand on 2026-12-10 and **nothing was pushed to Drive**, so v0.5 is the open
working round and the last one the co-authors hold is v0.4, of 2026-11-17. There is nothing to wait for,
and the renaming is ordinary editing of the working round.

Anton's standing rule of 2026-12-20: "we must have HUMAN_READABLE names of experiments, not a,b,c,d, not
cryptic ids, some words I can actually read." Two places in this repository break it.

The supplementary's coevolution section labels its readouts `C1`, `G1`, `G2`, `M1`, `M2`, `S1`, `S2` and
`T1` to `T3`, defines them in one dense paragraph, and then uses the bare labels as the row headings of the
results table, where a reader meets `C1, complex I` with no word saying what was tested. Each needs a name
that says the change being tested, with the label kept only where a cross-reference needs it. His other
standing rule of the same day applies to the same rows: the comparison's control (the 30 cytosolic controls
of S12.9) is named in the definition paragraph but not where the numbers are given, and it belongs in both.

`C1` is also overloaded: in the supplementary it is the subunits against the cytosolic controls, and in
`docs/REVIEW_ANALYSES_PLAN.md` and `docs/analyses/release1-compare/` it is a step of the like-for-like
comparison with release 1. Two documents of one project give one token two meanings.

The command tables of `README.md` and `CLAUDE.md` were the third place and are fixed already: each arm now
carries its name, and the bare code follows only as a pointer.

## RM29 — Rerun the phylogenetic regression so the analysis files describe the fixed build

**State:** urgent: `docs/analyses/pgls/` now describes the build before the correlation fix, and `docs/manuscript/numbers.ts` refuses to produce any manuscript number until it matches again · **Owner:** lead

`fc79b9c` fixed the constant-vector guard in `pearson`, which changes the build: 15,903 lifespan tests
where the previous build had 15,905, and 1,367 q values moved by more than 1e-6 relative. The phylogenetic
regression of D18 is not recomputed by the site build — it is a cluster array job whose results are
committed — so its 15,905 rows no longer line up with the 15,903 the build now has.

`numbers.ts` already refuses rather than printing a mixed set: *"docs/analyses/pgls does not describe this
build: 0 rows missing, 1367 differing, 15905 PGLS rows against 15903"*. That guard is why this is an item
and not a silent inconsistency, and nothing of the manuscript can be regenerated until it passes.

The work: `sbatch --array=1-32 pipeline/pgls-table.sbatch` from a fresh clone of `main` on the cluster
(the cluster runs only code on `main`, and never pulls into a clone a job runs from), then
`bun run pipeline/pgls-table.ts summarize out/pgls out/pgls-summary.tsv` on the login node, the results
committed naming the commit they ran from, and finally Table 3 and Supplementary Table S1 regenerated —
their PGLS column and every count the fix moved.
