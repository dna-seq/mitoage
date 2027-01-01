# Lead notes

The state the lead's last holder left. State, not rules: the rules are the priming, `LEAD.md` beside
this file, and the kit's role `classes/lead/LEAD.md`.

## 2026-11-13 — first seating, on the cluster

- The seat has one chat account per machine: one for the cluster, one waiting on the desk for the laptop.
- **Before this seating** sessions without the seat built build 2 and the Compare charts and pushed them
  (D2 to D4). Nothing was in the plan; `docs/ROADMAP.md` was written from `docs/BUILD2_REPORT.md` ("Not
  done"), `docs/BUILD2_OPEN_QUESTIONS.md` and the code as it is. The handoff's item on the 5 MB rule was
  already settled by D4.
- **On the cluster:** Bun 1.4.2 is installed outside the home directory and must be put on the PATH by
  hand. The type check passes; the tests pass except `pipeline/tests/lifespan.test.ts`, which stops on the
  missing pinned inputs (RM7). The site build runs as a small batch job on a CPU node, never on the login
  node. Pages are viewed here by headless screenshots (RM3); the script and the browser sit outside
  the repository, with the seat's other run files.
- **Kept from before the kit:** `plans/handoffs/` (a record; no new file goes there) and
  `.claude/launch.json` (the preview launcher). Nothing retired, nothing moved under the watchdog.
- **Acting duties:** milestones (the channel's `state` and `milestones` topics, as the priming's
  "Reporting" already says). upstream-index does not apply as written: its watcher reads the Python
  package index and this repository has no Python; the upstream data sources are RM6.

### The alignment probe, 2026-11-13

RM10 holds its numbers. The run's files (the extraction script, the batch job, the alignments) are outside
the repository and are a probe, not pipeline code: the pipeline step is written fresh once the design is agreed.
The pinned RefSeq release file is on the cluster now (checksum equal to the pin), outside the clone's cache.

### Upstream check, 2026-11-13

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | 237, current |
| AnAge | build 15 | build 15, current |
| FishBase / SeaLifeBase | v26.06 | not checked |
| USGS BBL | v2025.1 | not checked |
| EURING | not retrieved | the site answers again (a redirect); the list itself not fetched (RM5; read from the Internet Archive's copy on 2026-11-15, D15) |

### Later on 2026-11-13

- RM1 landed (3e791c6): species pages name the real lifespan source; milestone posted with screenshots.
- The maintainer: visual work is done on the cluster and proved by screenshots in the channel (`CLAUDE.md` §8).
- Waiting in the chat, each to go to the desk if unanswered on 2026-11-14: the go on RM10's design (after
  the prior-art report), the go on RM11's test and where its code lives, the pipeline inputs (RM7), whether
  the screenshot library may be a development dependency, and the build 2 defaults (RM4).
- Next unattended items, in order: RM3 (read every section's screenshots), RM2, RM8.

### Evening of 2026-11-13

- The alignments landed (5bdbbfc, D5): `bun run align`, live under `/data/alignments/`. MAFFT sits in an
  environment outside the repository and is put on the PATH by the batch job that runs the command.
- The site build of a branch runs as a batch job that names the worktree: check the folder it names before
  trusting its result (one branch build ran in the wrong folder; the build of main was rerun and passed).
- The seat table's `wake_people` gained `mitoalignments`, the secretary's channel for the arm; the
  maintainer writes in the topic of that name in the repository's channel, where the posts go.
- Open with the maintainer, in the chat: the go on mitoport's calibration and where its code lives (RM11);
  the pipeline inputs (RM7); the screenshot library as a development dependency; the build 2 defaults (RM4).
- Next: RM10 (the viewer), then RM12 starting with the aligner comparison.

### Night of 2026-11-13

- RM10 landed (0a88aee): the alignment viewer on the gene pages; screenshots in `#mitoalignments`. Left
  weak: in the dark theme the lifespan bars are a green close to the hydrophobic residues' green.
- The build is on Hugging Face (D6, 562150f): `bun run hf` packages it, the upload is run by hand with the
  maintainer's login, which the Hugging Face command line on this machine already holds. Pushed with each
  build; whether the dataset viewer built its tables was not checked yet.
- An island runs on the server too during the build: a browser-only call (an animation frame, a
  decompression stream) outside `onMount` fails the build, not the type check. And two signals that feed
  each other's effect need a comparison by value, or the page hangs with no error in the log.
- A dev server in a worktree whose `node_modules` is a link to the main clone's refuses to serve the
  islands; view a branch through its batch build and `preview`.
- The batch build of a branch is `build-wt.sbatch` in the runs folder, given the folder as `WT`; it prints
  the folder it builds. The shared CPU limit of the account can hold a 4-core job for half an hour.
- Everything about the alignments is posted in `#mitoalignments>general chat` (the maintainer: "move msa
  related answers and progress description to corresponding subchannel"). Python examples use polars and
  polars-bio (his word).
- The maintainer turned away at about 18:30 UTC. On his desk: #30 where the research code lives, #31 the go
  on mitoport's calibration, #32 the pipeline inputs, #33 the screenshot library as a dependency, #34 the
  five build 2 defaults that change results. The analysis plan (RM12) and its order were put to him in
  `#mitoalignments`; the order is a default, not a question on the desk.
- Next: RM12 step 1 (the aligner comparison), then the positive controls; RM3, RM2, RM8 after.

### Late evening of 2026-11-13

- RM12 steps 1 and 2 are done and reported in `#mitoalignments`. Aligners: the pin stays; ND6, ATP8 and ND5
  are soft, a site-level finding there is run on two alignments. Controls, mammals only: threonine up and
  cysteine down with lifespan hold after body mass, family and order, and base composition at fourfold
  sites; methionine shows nothing; outside mammals nothing holds. The control set for step 3 is those
  three. No real tree yet: family and order groupings.
- RM16 (peptides inside mtDNA) was asked by the maintainer and piloted: the human frames match the
  published ones; across species only SHLP6 looks kept, and none is beyond the null of its host gene.
  MTALTCO1 was not found by length; its coordinates are needed from the paper. Desk #36 asks whether the
  peptides go before the main analysis; the default is after.
- The research scripts and their outputs are in the cluster's run folder for this repository, under
  `rm12/`, until desk #30 says where they live. A column named after one letter (`C`, `I`, `Q`) breaks a
  statsmodels formula: the amino-acid columns are `aa_X`.
- Step 3 with a tree (IQ-TREE on the 13 proteins, phylogenetic regression): mammals keep one site,
  cytochrome b 43 methionine; ND5 200 is a marsupial marker; birds give nothing. Without a tree the same
  test gave 226 hits: family grouping is not enough, a tree is.
- Step 4 (HyPhy RELAX, long-lived against short-lived tips balanced within orders): ND3 and CYTB relaxed
  in the first draw, neither in a second disjoint draw. Withdrawn. Each gene takes 5 to 40 minutes on 4
  cores for about 110 species. `watchdog.py send` must be run from inside the repository.
- mitoport is going (the maintainer's go, relayed to desk #31): its files are in the run folder under
  `mitoport/`. IQ-TREE with a fixed tree needs `--keep-ident`, or it re-places identical sequences and the
  trees of two proteins no longer share branches. Two Coevol chains run until about 2026-11-15 midday.
- **A mistake to not repeat**: the roadmap's fixed rules for RM12 (the dated species tree, lifespan records
  of high or acceptable quality) were not read again before step 3, and the test ran on a gene-built tree
  and all records. The kron seat's note on its own run exposed it. On the right tree cytochrome b 43 fails
  (q = 0.29); corrected in the channel. Read an item's fixed rules again before each of its steps.
  `src/data/generated/phylogeny.json` is the dated tree (leaf = species id).
- Next: lifespan as a continuous trait on all branches (Coevol or the like), one gene first for the time;
  then step 5 (convergence), then RM16 steps 2 and 4.

### 2026-11-16, after two days without quota

- The seat's account ran out of its weekly window on the morning of 2026-11-14 and came back on the 16th.
  In between, other sessions of the maintainer carried the work much further, in both repositories: the
  manuscript (rounds to v0.3), hypotheses H7 to H16 in `dna-seq/mitoage-pipelines` (Coevol, structure
  alignments, contact maps for all complexes, the peptides on the whole build, the cybrids), PGLS for the
  site's own table, the EURING birds, an MCP server. Read `docs/HYPOTHESES.md` there and this
  repository's changelog before picking anything up: most of what these notes call "next" is done.
- Left to this seat: the complexes section of the site (RM17), the convergence step (RM12), the blind
  scan for peptides (RM16), seats in `mitoage-pipelines` (the maintainer asked; the seat's design was put
  to him on 2026-11-14 and not answered).

### 2026-11-16, afternoon

- Live: the complexes section (RM17, D21), not in the top menu (desk #42). Done: RM18 (25 long-read records
  of 2,344, so H8's control cannot run), RM21, and of RM15 the plot's sentence and the chips over the stars.
- Left unattended: RM12 step 5, RM16 blind scan, RM11 per-residue embeddings, the rest of RM15 (the outlined
  button on taxon pages, the old addresses, the whale families under two orders).
- Desk: #41 (a seat for mitoage-pipelines; default none), #42; #36 withdrawn as moot.
- Lessons: a site build queued in Slurm builds the worktree as it is when the job starts, not when it was
  submitted, so check the built files for the last edit before trusting it; other sessions push to main
  several times an hour, so fetch immediately before the merge, in the same command as the push; look at a
  screenshot of every page a change touches, since a link added to a hero paragraph was invisible until seen.

### For the maintainer, by hand

- Where the pipeline's inputs come from (RM7); the go on the alignments' design (RM10).
- The seat's picture: asked in the chat's avatars topic, since this machine cannot draw one.
- The laptop's join line, from the secretary, to seat the lead there.

## 2026-11-16, evening

- RM15 closed (1f233ae). RM24 is new: families under two orders, cause found (kept species follow AnAge, new
  ones the NCBI lineage, `pipeline/steps/build2.ts`), waiting on desk #43; a fix is a rerun of `bun run data`.
- Lesson: a `pkill -f` pattern also matches the shell that runs it when the same words stand earlier in that
  command line (the preview's own start line). Start the preview and stop it in separate commands.
- Open on the desk: #41, #42, #43, #32 to #35. Waiting: RM12 step 5 (look 2026-11-17), RM11 and RM16 (2026-11-18).

## 2026-11-17, night

- RM12 step 5 is H26 in `dna-seq/mitoage-pipelines` (entry 32adcfb before its code, code f9a914a). Its run
  folder is a fresh clone of main on the data disk, under the runs folder's `h26/clone`, with the pinned build
  and tree linked in. First job submitted (trait, pairs, selection inputs); the 46 RELAX and aBSREL tasks are
  held while the account is at its CPU cap, and the maintainer was asked whether to queue them anyway.
- I saw three readings of H26's pair test before the registered run (a status check that printed too much);
  the entry says so. Check a readout's printed columns before running it on real data.
- That repository's leak gate refuses the cluster's host name, the Slurm account and absolute paths: job files
  take the account on the command line and HyPhy from `$HYPHY` or PATH.
- RM8: the rule by sequence is done (`bun run duplicates`, 12 pairs); the rule by names waits on the raw inputs.
- RM2: the payload is 0.8 MB as downloaded; desk #44 asks what the target measures.
- Desk, open: #32 to #35, #41, #42, #43, #44.

## 2026-11-17, evening: the maintainer's handoff of the cluster analyses

The maintainer sent `docs/CLUSTER_HANDOFF.md` (86c0726) by direct message: "since now you take your control back on
mitoage related anslysis on the server". Its rules hold for this seat; the ones that were new to me:

- Every mitoage job goes to `compute` with `--nice=10000`, arrays throttled, so the Kron jobs stay first under the
  account's CPU limit.
- Run from a fresh clone under the runs folder, never pull into a clone a job runs from.
- `sacct` can hang: wrap it in `timeout`.
- Results come back to `main` as their own commit naming the job ids and the commit they ran from.

To do, in its order: H18's readout when its check job (6500885) ends, from the `h17-cybrid` clone (pull only
after it ends); the Coevol chains once a day, tracecomp after each leg, nothing read below an effective sample
size of 100, a fifth leg if the fourth ends short of 15,000 points; H26's selection array is queued (6500930,
four tasks at a time); then H19, then H21 to H25, throttled. Reports: `#mitoalignments` for RM12,
`#mitoage>mitoport` for RM11, `#mitoage` otherwise.

2026-11-18, from the desk's rigger (`#agent-chat>shares`, desk #52, while the maintainer decides): the seat's
default share of the account's 320 cores is 16, soft; nothing is stopped. The next batch gets an array throttle
that keeps it near the share (`%4` of 4-CPU tasks), and checkpointing batch work may go to partition `requeue`,
account `cluster`, outside the 320. H18's readout is to be redone from pulled `main` (the corrections of
4c3f9fc), not read from the check job; H26's readout and coupling and H21 to H25 run from a clone at 4c3f9fc or
later.

2026-11-19, the maintainer, relayed by the desk's secretary to every lead: "manuscript skills is super token
consuming, please fininsh this run but do not initialize run withou asking me or getting explicit instruciton on
it". No run of the manuscript-skills plugin (any of its skills, panels, improve, dashboard or other-model runs) is
started by this seat unless the maintainer asked for that run in his own words, or was asked and said yes; ask in
the seat's chat or on the desk, saying what the run is for.

### Upstream check, 2026-11-20

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | **238 is out** (the release number file); its own item, RM26 |
| AnAge | build 15 | build 15, current |
| FishBase / SeaLifeBase | v26.06 | the mirror answers; whether a newer version is there was not checked |
| USGS BBL | v2025.1 | the page answers; its version was not read |
| EURING | list of 2023-09-01 (Internet Archive's copy) | not checked |

### State, 2026-11-20 afternoon

- H26 is read (pipelines 98a8c6d, findings 9fa9c5e, posted in `#mitoalignments`); its coevolution side waits for the
  mammal set of H21 to H25. Its readout clone is the second one in the H26 run folder, at d20393f.
- The lifespan-source rule is on the desk (#78), default AnAge first with the highest observed value as a second
  column of the downloads.
- Next, unattended: H27's leftovers (the species set reaching H2's column screen and H20's pair fits; the entry is
  extended before the code), then the screen of every record against independent sequences (RM25 item 1).
- Waiting on jobs: Coevol's second leg (tracecomp when it ends), H18's energy array and its check job.

### State, 2026-11-21 night

- H27's extension is read (pipelines 3ff40c3, findings 884aab9): H2 and H20 do not move on the restricted sets.
- H27 is complete: sample size as a covariate ran (pipelines 5b78bd3 and 0562dbf, findings 62f256c); the slopes of
  H1 and H11 stay. RM25 item 2 waits on desk #78 alone.
- The screen of every record against independent sequences ran and is committed (61e7074; job 6565328 from
  40e3a27), posted in `#mitoage>RM25 data quality`. Reading its rows is a person's; the 14 two-gene cases come
  first. The selector's choice is in the page address (da0a948). Of RM25 are left: the reading (items 1 and 6),
  desk #78 (item 2), the heavy runs' list (4), the manuscript counts (5) and the separate supplement (7).
- The headless browser for page checks needs `PLAYWRIGHT_BROWSERS_PATH` set to the playwright folder of the data
  disk's cache; the check scripts are in the runs folder's `shots`.
- H18 is read (pipelines c869d8e and ff05158, findings bf5868b, posted in `#mitoage>mitoport`): the interface
  energy adds nothing to divergence, and a control showed the energy does not repeat between two builds of a task.
  Its run clone (the `h17-cybrid` folder) is at d2c3646. A better protocol (several builds, or one shared build)
  is new work nobody decided.
- RM11, RM12 and RM16 wait until 2026-11-24: the cluster is still at its CPU cap. Coevol on 2026-11-21 16:00: the
  second leg ended at 6,814 to 7,903 points and the third started. tracecomp on copies of the traces (the runs
  folder's `coevol-tracecomp`, by date): nothing is read. Ages estimated: tree length (60) and dN/dS (78) are under
  100. Ages fixed: the covariances with lifespan and mass are under 100 and differ by 0.34 to 0.6 between chains.
  Posted in `#mitoage>Coevol`. Next tracecomp when the third leg ends, about 2026-11-24 16:00.
- H21 to H25's first job passed (27 tests, 25 of 25 breaks, the rerun gives the same bytes).
- H21 to H25's coevolution side: the coupling job 6587085 failed, because the entry's species rule keeps no species
  (H19's nuclear alignments cover 182 of 617 mammals and 137 of 883 fishes; no protein reaches 90% of the class).
  Fixed in pipelines 59f739a (an empty set is said as "not assessed", one test, one break) and run again as job
  6587349 from a second clone, `clone-coupling` beside the first, whose data folders are links to the first clone's:
  tests pass, 26 of 26 breaks caught, C1, C2 and P "not assessed" in both classes; the tables are in the first
  clone's `data/output/adaptations/coupling`. Whether to amend the rule is desk #81 (default: keep it; under the
  other reading marine mammals have 14 species and migrating fishes 8). The readout names 6587349 and 59f739a for
  the coupling tables. Never commit from `clone-coupling`: its data folders are replaced by links.
- Anton asked in `#mitoage>mitoport` where the mitoport hypothesis holds and where it agrees with experiments;
  answered there on 2026-11-21.
- H28: Anton agreed on 2026-11-22 in `#mitoage>mitoport` and asked for a check of the 2026 literature first (his
  answer is relayed on desk #82). The check changed the model to StaB-ddG (ProteinMPNN fine-tuned for binding energy
  changes; plain ProteinMPNN stays as a control arm); entry rewritten before the code (pipelines bcd8bb4), code
  de8a216 (`mitoport cybrid-stab`, `cybrid-stab-collect`, `cybrid-stab-readout`, `download stabddg`). No card was
  free, so it runs on CPU nodes from the runs folder's `h28-stab/clone` (with H17's inputs copied in). Anton then
  asked for a verdict per ported protein, not contacts: per-protein sets and the stability term were added
  (c0a229c; the entry says it as a change), the first two tasks cancelled (their output is in `h28-stab/first-try`)
  and the whole array restarted as 6591070 from c0a229c, two at a time (raise the throttle to four when the
  selection array of H21 to H25 has ended: `scontrol update JobId=6591070 ArrayTaskThrottle=4`). Measured before
  the change: 7.5 minutes a set for complex I, 1.4 for complex IV; a complex I task now has 57 sets, about 7 hours.
  H29 (disease variants against common ones, the check of what a per-protein number is worth) has its entry and
  code (pipelines f11db49: `download variants`, `mitoport variant-stab`, 19 tasks, about 4 hours each for complex I
  by my estimate); Anton was told it runs after H28 unless he says no. To run it: a fresh clone with H28's inputs
  and the build, `download variants`, `slurm/h29-variants.sbatch`, a second run, the check job. MITOMAP serves a
  browser only, so the harmful variants are ClinVar's expert-panel ones (41 rows; none in CYTB, COX1, COX3, ND2).
  Still to do for H28: the whole array a second time into another folder (`H28_OUT`), then
  `slurm/h28-stab-check.sbatch` with `H28_SECOND` naming that folder (collect, readout, byte comparison, tests, 21
  breaks; one break is caught only on the clone with data), then results into the entry against the rule, the
  tables into `results/`, findings and a post in `#mitoage>mitoport`.
- H28 as of 2026-11-22 15:50: the CPU array was cancelled and the run moved to other groups' idle cards, which our
  user reaches only through the requeue partition with the account `cluster` (Anton's word in `#mitoage>mitoport`,
  for this restartable inference; the memory file says how). First run: eight jobs 6591264, 6591265, 6591267 to
  6591272 from the runs folder's `h28-stab/clone-gpu2` at pipelines 644323f, 44 tables, 9.6 card-hours. **Readout:
  does not count**: `stab_all` and `stab_contact` lose to `d_all` on T1, T2 and T3, the same on each seed; Anton
  was told in the direct message with the time and memory table and answered "Ok" to the plan (H29 next; H30's code
  only if H29 passes, else another method). Running: the second run for the byte comparison (6591783, 6591785,
  6591792, 6591793, 6591800, 6591807, 6591808, 6591810, into `data/output/mitoport/cybrid-second` of clone-gpu2)
  and H29 (6591811 to 6591814 from `h28-stab/clone-gpu3` at 4b56a5f, cards of a third node). Owed after them:
  `cmp` of the two sets of tables, the tests and 26 breaks on clone-gpu2, H29's second run, collect, readout and 19
  breaks, results into both entries, tables into `results/` (README naming the jobs, 644323f and the cards),
  findings, changelog, a post in `#mitoage>mitoport`.
- Nucleotide baselines (Anton asked whether DNA or amino acid divergence matters more, and about the peptides of
  the rRNA genes): `mitoport cybrid-dna`, pipelines 29e00e5, run from `h28-stab/clone-dna`; exploratory, no rule.
  Nucleotide scores do as well or better than amino acid counts (T2 0.76 to 0.87 against 0.74), and one number per
  donor does as well as the complex's own genes, so the points mostly carry the donor's distance. Sent to Anton in
  the direct message; the tables are not in `results/` yet, they go with H28's write-up.
- H31 (KronGenome's masked likelihoods; Anton's question, its seat gave the model's facts in
  `#agent-chat>kron genome on cybrids`) is run and written up, pipelines 4ea8463, `results/h31/`: neither rule met.
  Cybrids fail (T2 0.59); single human variants 0.88 over all, 0.93 on amino acid changes, 0.77 on tRNA, level with
  conservation. The model runs on a GPU only (Triton kernels) and its code cannot share an environment with the
  other torch groups: the table is filled by `slurm/h31-kron-table.py` under `uv run --script`; a compute node has
  no git, so the script's environment is built once on the login node. Runs folder `h31-kron`.
- H32 (the conserved blocks of the control region looked special, 0.98 on the mouse host; Anton: "investigate the
  lead") is run, pipelines 98c4d3a, `results/h32/`: does not count, 16% of random window sets do as well. The
  nucleotide baselines are in `results/cybrid-dna/`: no region ranks above another, all follow distance.
- Anton, 2026-11-22: "You talk too much, explain short and simple". Replies to him: the verdict and a few lines.
- H30 (two healthy mouse mtDNAs mixed, NZB with C57 or 129) has its entry (pipelines 4b56a5f), no code; the strain
  accessions are not looked up.
- 2026-11-22 evening: H28 is written up (pipelines 761ad26, 26210b5; `results/h28`; two runs identical in all 44
  tables, 50 tests, 26 of 26 breaks, check job 6592268) and posted in `#mitoage>mitoport`. H29 has its readout
  (check job 6592227 in `h28-stab/clone-gpu3`; the first, 6592222, failed for the interface site tables, copied
  from clone-gpu2): does not count, AUC 0.64 against 0.92 for the site's variability; 31 tests, 19 of 19 breaks.
  Its second run (6592223 to 6592226, into `data/output/mitoport/variants-second`) was on the cards; owed: `cmp`
  of the 19 tables, the result into H29's entry and `results/h29`. With H29 failed, StaB-ddG is dropped and H30 as
  written (it scores with StaB-ddG) is not built; Anton was told.
- 2026-11-22 late: Anton asked for a reviewer of every cybrid comparison ("maybe there was some mistake on data
  processing or setup", then "make sure agent review all the results"). Two review agents ran; neither found an
  error that changes a verdict. Their findings and what is corrected stand in the pipelines' hypotheses file,
  section "Review of the cybrid comparisons, 2026-11-22", and `results/review-20261122`. Corrected and remade:
  H16's count (donor read through the host; partial ends unknown; 9d82153, job 6592805) and the Chinese hamster's
  record (fd27213, job 6592840). Still to correct: H17's ESM and co-evolution sums (same old placing of the donor
  on human columns; the model must run again), H31's shuffled genome (never scored), start-codon and stop variants
  in H29 and H31, the sentence on soluble weights in H28's entry. To read in full: McKenzie et al. 2003
  (doi 10.1093/molbev/msg132), which may hold activities in a figure for donors our table has without a value.
- H28's positive control (`slurm/h28-stab-control.py`, job 6592766 in `h28-stab/control`, about four hours on
  CPU): on its first 16 mutations our path gives the authors' predictions (Pearson -0.98; the sign differs because
  their benchmark file keeps "negative is destabilising"). When it ends: the summary lines of its log into the
  review section. H29 is written up (pipelines 2b8f943, `results/h29`).
- Anton asked for membrane-aware models ("let's see if membraine aware models show any signals ... then think
  about possibility of proper MD"). The survey agent was stopped by the model's safety filter before its report
  ended, and its work may not be redone in this session; Anton was told and asked whether to retry on another
  model. What arrived: no model with code beats conservation on membrane protein variants; APOGEE 2 reports 0.95
  on mtDNA variants; AlphaMissense covers the 13 proteins. My proposal to him: score our variants with the ready
  AlphaMissense and APOGEE 2 tables. No answer yet.
- H33's table is committed as collected (20ada25, `results/h33`): 8 contrasts with a stated direction against
  the 10 the rule needs, so "not assessed: too few" as it stands; Anton has not been told this number yet. The
  swordtail case (Moran et al. 2024, a lethal incompatibility mapped to three complex I proteins) is unread.
- 2026-11-22 night, state after the corrections (pipelines 58686ae). Done since the note above: the start-codon
  variants (72a5745, 498780b, job 6592885), H28's sentence on soluble weights, the control's result (job 6592766:
  Pearson 0.993 in size over 150 mutations), and Anton's PDF of McKenzie 2003 (kept in the papers folder under
  the data directory): eight activities read from its Fig. 4 went into the measurement table (da06759, job
  6593046), so T1 has 21 values (count -0.52, StaB-ddG -0.31, control region -0.67; H32's blocks now beaten by
  7.6% of random sets, still short of 5%). Everything is in the review section of the hypotheses file and
  `results/review-20261122`. Still to correct: H17's ESM and co-evolution sums (donor through the host; needs a
  GPU run), H31's shuffled genome. Fresh clones used for the reruns: `h28-stab/clone-fix` to `clone-fix5`.
- Anton on the safety filter: "if fable complains, ask the agent with Opus 5.5 and if it complains - with latest
  Sonnet" (2026-11-22). The membrane survey ran on an Opus agent and finished. H34 (ac6d8f2) is its outcome: part A,
  the existing predictors from MitImpact 4 on H29's variants, is run (832eca5, `results/h34`; AlphaMissense 0.98
  and APOGEE 2 1.00 both fitted to such labels, ESM1b 0.94 and KronGenome 0.92 level with the baseline 0.92);
  part B, the membrane ProteinMPNN of the LigandMPNN repository (per-residue or global membrane checkpoint, MIT),
  has no code: its choices (checkpoint, membrane labels of our chains, decoding order) are to be fixed with the
  code before any score, the soluble weights as control, run twice. Anton was told part B is next. The run clone
  for H34 is `h34/clone` in the runs folder.
- 2026-11-23. H34 part B is specified whole in its entry (82c80ad, 4b24634: the tool's `use_sequence` switch
  does the opposite of its name). When this session started on its code, its own reply was stopped by the model's
  safety filter; the lead does not write that piece. Anton at the terminal: "the account has quota now, so please
  run the model"; by his standing word it went to an Opus 5.5 agent of this session (code, tests, run, write-up in
  pipelines; told to wait for a free A100 and not to use the requeue partition). All six A100 cards were held by
  the kron jobs that afternoon. H31's shuffled genome is scored (c8b5b0c, job 6596363, result 531d3a8: variants
  0.364 against 0.883, composition gives none of the signal). H17's donor placing is corrected (4f9f1e3); its CPU
  part is job 6596367 from `h17-fix/clone` in the runs folder, the ESM part (`slurm/h17-cybrid-esm.sbatch`) waits
  for a card. The lead's own working clone of pipelines is `h31-kron/work` in the runs folder, so as not to share
  a working tree with the agent.
- 2026-11-23, later. H34 part B is run by the Opus agent on CPU nodes and does not count (pipelines 056c773:
  membrane ProteinMPNN 0.58 against the site's variability 0.92; soluble weights 0.63); Anton was answered in
  `#mitoage>general chat`. The agent found that tasks sharing one environment must run with `UV_NO_SYNC=1`
  (H29's job file has the same latent fault). H21 to H25 are read out (pipelines 8919501, job 6599963; posted in
  `#mitoage>adaptations H21-H25`): nothing supported; H24's positive control equals H25's B1, not checked why.
  H17's CPU part passed (6596367); its ESM part is not submitted: no A100 was free, and its job file asks for a
  card with 20 GiB free, which the other groups' cards do not have.
- Asked of Anton and open: Yu et al. 2009 (Genome Research) as a PDF for H33's strain table.
- H33 (pipelines a402176) is what Anton's "so we got stuck?" led to: genomes that differ in a few listed positions
  on one nucleus, a sign test of whether conservation or KronGenome names the one that works worse. He was given
  two options (build it, default; or go back to the open work) and had not answered. The table of contrasts is
  collected first and committed before any scoring code. Found before any score: the build has 4 insects, so the
  conservation score cannot be made for the fly panels; KronGenome's context is the genetic code table (5 for
  flies), to check against its training data before the run.
- Open with Anton: whether the cluster notes' "never submit to the requeue partition" should change for all seats;
  he asked that seats with GPU needs be told, done in `#agent-chat>gpu nodes`.
- The drafts of the reports on audited records (RM25 item 8) are in `docs/analyses/record-reports/` (2a55267); the
  GenBank record and submitter behind each RefSeq record are not looked up.
- H19 had already run (its entry has the result of job 6493878); the handoff's table was older.
- H21 to H25 are submitted from a fresh clone at ff05158 in the runs folder's `h21-25`: the first job 6587083
  (tests, breaks, traits, pairs, fits, selection inputs), then the selection array 6587084 (four tasks at a time)
  and the coupling job 6587085 on H19's alignments, both after it. The mammal-wide hibernation tasks (array tasks
  63 to 83, 111 and 112) are left out: their table is on Dryad, which serves a browser only, asked on desk #80
  (default: the fish analyses run alone and H23 to H25's mammal-wide readouts stay "not run"). When the table is
  placed in the clone's `data/input/hibernation`: `mitoage download hibernation` checks it, then the first job's
  steps again and the left-out tasks. `adapt readout` comes last, when selection and coupling are done.
  The array stood at 55 of 107 tasks done, none failed, at 10:40 on 2026-11-22 (about five tasks an hour).

## State on 2026-11-25 (Anton's redirect: the nuclear side)

- Anton, 2026-11-24: the aim is which NUCLEAR genes and residues limit a cybrid, because only the nucleus can be
  edited. H36 is that. Step 1 (counts of the donor's mitochondrial differences facing each nuclear subunit, pipelines
  98f5696): no subunit named. Step 2 is his own design, the in-silico swap of the host's nuclear subunit for the
  donor's ortholog, scored by StaB-ddG binding restoration against a random-mammal null: apes on the human host (9077124)
  and rat, M. pahari, M. caroli on the mouse's own solved complexes I, III, IV (17f6db8, jobs 6631178/6631179): no
  candidate in either. Only three reduced pairs exist on the mouse host, so the swap can point, not name.
  Not assessed, said so: M. spretus, M. terricolor, Otomys (no ortholog source), the hamster donors (only a whole-cybrid
  outcome; there is no hamster-host row). Orthologs are pinned input (`mitoage download donor-orthologs`, 405ce8c).
  Step 3 (a protein model reading the joined mitochondrial and nuclear chains, and H35 part 2) needs a GPU: ask in
  `#agent-chat>gpu` before taking an A100.
- H35 part 1, Evo 2 (results/h35, 0f6afe1): cybrids do not count in any of three arms; on the variants it is about as
  good as conservation and slightly better where alignments exist (0.966 against 0.910, interval 0.002 to 0.114,
  thin). One run, not compared byte for byte.
- Work done by Sonnet agents because Fable and Opus 5.5 agents were stopped by the safety filter on these topics
  (Anton's order: Opus 5.5 then the latest Sonnet; I did not redo their work myself). Agents write the code, tests,
  breaks and runs from fresh clones; I read the result and decide. A first break run in a copy without `tests/data` is
  void: break in complete copies.
- Coevol: third leg ended 2026-11-24 14:13 at 11,277 and 11,295 points (ages estimated), 10,152 and 10,297 (fixed);
  tracecomp (runs folder `coevol-tracecomp/2026-11-24`): tree length 81 (estimated) and 31 (fixed), fixed covariances
  46 to 66: nothing is read. The fourth leg started 2026-11-24 evening; a fifth if under 15,000 points. RM12 moved to
  2026-11-28.
- The November report file for the ROGEN project (mitoage.md in the secretary's report folder) is current to 2026-11-24; update rounds are asked by
  the secretary in `#agent-chat>ROGEN report November`.
- A Drive instruction for a KronGenome folder reached this session by mistake (Anton: it was for the Kron session);
  nothing was created there.
- GPU: I took no A100 since the Evo 2 job that ran between two kron-dna runs (kron trainer complained); ask first.
- H36 step 3 is run (778a237, jobs 6655272 probe, 6655308/6655425 and 6655426/6655427 plus resubmitted shards, checks
  6655958): SaProt 650M on each mitochondrial chain joined to the nuclear chain it touches, host against donor-swapped.
  **It does not count, and the reason is the method.** A shuffled nuclear partner beats the real one in about three
  quarters of the cases (the real partner wins 16 of 61 human, 23 of 92 mouse), so the model hardly reads the pair;
  it was trained on single chains, which the entry said before the run. It also loses to the plain count of facing
  differences and to StaB-ddG on the reduced cases (4 pairs: a table, not a test). One subunit passes the rule,
  human complex IV COX5B on V64I, restoration 0.037 against a null of -0.048: too small to mean anything.
  Anton allowed the other groups' 2080 Ti cards through `--partition=GPUrequeue --account=cluster` for this work
  (2026-11-25); the probe ran in fp32 with `sdpa`, 3.5 GiB peak, no flash-attn needed, and no job was requeued.
  Two runs gave identical bytes; 116 tests, 83 of 83 breaks.
- **All three steps of H36 are now run and none names a nuclear gene.** My reading, told to Anton: with 29 cybrids,
  2 usable hosts and a handful of reduced complexes this cannot be settled by a better model; it needs more cybrids
  with per-complex outcomes. Nothing further on the nuclear side is planned until he says so.

## State on 2026-11-26 (the nuclear side closed, the non-protein genes opened and closed)

**H36 step 3 ended the nuclear-side design.** A protein model (SaProt 650M) on the joined mitochondrial and
nuclear chains does not count, and the reason is the method, not the data: the model barely registers which
partner it is given (a shuffled nuclear partner beats the real one in about three quarters of cases), and it
loses to the plain count of facing differences and to StaB-ddG on the few reduced cases that exist. All three
steps of the maintainer's design (counts, the in-silico swap, a model on the joined chains) are run and none
names a nuclear gene. The limit is 29 cybrids and two usable hosts, not the model.

**Asked on 2026-11-26 what had not been investigated at all**, I put four to the maintainer and he took them in
my order ("Lgtm"): (1) a systematic harvest of the published cybrid and transmitochondrial-mouse literature for
per-complex outcomes, which is the real bottleneck and is reading, not computing; (2) the 22 tRNA and 2 rRNA
genes, never looked at as genes by any entry; (3) genome architecture as a trait (rearrangement rate,
control-region duplication, repeat content), audited for correctness in H13 but never tested as a signal; (4)
H30, mixed genomes in one cell, agreed long ago and still without code.

**H37 was written before any code** (the entry, its bars and its nulls) and part A is now run: it does not
count. Of 768 cells one gene passed the bar as I first wrote it, and that is the lesson worth keeping. The bar
said the family-wise correction was over the 24 genes within each test, and there are 32 tests, so the chance of
at least one cell passing under no effect at all is about four in five. Corrected over the whole family every
cell is null, and nothing reaches the lenient correction either. I sent the result back for that correction
before telling anyone it was a finding; the bar itself was not changed after the fact, and the narrower reading
is kept in the entry marked superseded. The positive control passed exactly (the rate pipeline reproduces H7 on
the protein genes with no cell different, and the tRNA rates were gated behind it in code), so this is a real
null and not a broken pipeline. Part B (where inside the tRNA) is deferred for want of a pathogenic-variant list
that is not behind a bot check. Part C (a tRNA against its own nuclear synthetase) is written and not run.

**Working practice that paid off here**: when a single cell passes out of hundreds, correct across the whole
family before the result is spoken of as a result, and have the agent that computed it compute the correction
too, with the instruction not to look for a correction that saves it.

Coevol leg 4 is still running (two and a half days at this writing); the chains were short of 15,000 points at
the last count, so a fifth leg is likely. Nothing else on the nuclear side is planned.

## State on 2026-11-27 (genome architecture closed, the two Coevol halves came apart)

**H38, the third of the maintainer's four directions, is run and nothing counts.** Nine measures of genome
architecture (rearrangement distance from the class consensus at two tiers, control-region length and feature
count, tandem-repeat content genome-wide and in the control region, non-coding content, gene-overlap length)
against maximum lifespan on 2,325 live species, under the same controls as the composition work. Of 36 cells,
33 are null and 3 are not assessed for want of species off the modal value. With lambda estimated the smallest
raw p is 0.018 and every Holm p is 1.0; the cells that pass with lambda fixed at 1 are null under the estimated
form, which is the failure the bar was written to catch. The annotation covariate moved no cell across a
threshold. Twelve raw regressions that ignore the tree are Holm-significant and are reported for comparison
only. Two runs gave identical bytes; 56 tests, 118 of 118 breaks.

Two things were written into the entry before any code, and both earned their place. The first is the
confound, in the audit's own words: a real rearrangement and an annotation error look the same in a record, so
the confidence-filtered records are primary and the audit's flags go in as a covariate. The second is that the
family-wide correction covers every cell of the whole run, is computed in the same table as the raw p-values,
and is never added afterwards — the code refuses to judge a table without the corrected columns. That is H37's
lesson turned into a mechanism.

**I got the positive control wrong and the agent caught it.** I wrote that the rearrangement measure must agree
with H13's audit, but the audit judges a record against its family while the measure is distance from the
class consensus; read literally the control would fail a measure that is working. The agent read the control
against the family with the same function and strings, wrote the departure into the entry before the run (it
then passed, 0 exceptions in 9 checks at both tiers), and asked me to rule. I ruled in the entry that the
departure is accepted and the fault is mine, and stated what the control therefore does *not* establish: the
choice of the class as the reference for the lifespan tests is a judgement of the entry and is validated by
nothing. Nothing counts under either reference, so no bar was loosened to save a result.

**Said plainly to the maintainer:** neither H37 nor H38 has a power calculation, so these nulls do not exclude a
small effect and I do not claim they do.

**Coevol leg 4 ended and the two halves came apart.** All four jobs completed after about 2d22h. The
ages-estimated chains are readable for the first time since this started: 14,940 and 15,002 points, tree length
effective size 158 (81 after leg 3), dN/dS 352, covariances 1,635 to 10,569, every effective size above the bar
of 100. The ages-fixed chains are not, and are moving the wrong way: tree length effective size 4, down from
31, with the chains 0.231 apart on it, and covariances as low as 66. An effective size that falls as a chain
lengthens is a chain not mixing on a parameter, not one short of points, and fixing the dates removes the
parameter that absorbs rate variation, so it is a plausible consequence of the setup. Leg 5 went in for the
three chains short of target (6666186 estimated chain 1, 6666187 and 6666188 fixed). I put one judgement to the
maintainer: if tree length is still this bad after leg 5, stop the ages-fixed analysis as unreadable rather
than spend further legs. Asked the same day whether any of this is a discovery, I answered: non-conclusive so
far, with the estimated side open for the first time.

**The ages-estimated chains were read the same afternoon** (job 6666586, burn-in 1,500, 13,500 points; both
chains at 15,002, every effective size 165 or more, chains within 0.16). With body mass held nothing about
lifespan reaches the bar of 0.975: dN/dS with lifespan +0.29 at pp 0.92, dS with lifespan −0.12 at 0.15, the
raw dS fall being body mass. The two chains agree to the third decimal, and these are the numbers the unmixed
chains gave at 1,100 and 4,300 points, so compute was never what the answer waited on. H3 and
`results/h3/coevol-2026-11-27/` carry it; RM12 moved to 2026-11-30 and now waits only on whether the ages-held
half becomes readable. Told to Anton as what it is: not a discovery, a consistent not-quite-supported
tendency, and an answer for the analysis that samples the node ages rather than for the one that holds them.

Of the four directions, H30 (4) is untouched and H37 part C (a tRNA against its own nuclear synthetase) is
written and unrun.

## The cybrid harvest (direction 1) on 2026-11-27: the search is finished, the direction is not

Rules and bar committed before any paper was read (`docs/CYBRID_HARVEST.md` in pipelines), then three passes
of PubMed: the design terms, the transmitochondrial and conplastic literature by its own terms, and the
forward reach of H16's five sources. 52 candidates logged in `results/h16/harvest/`: 5 already used, 2
included, 36 excluded, 9 unread. **Against the bar (10 points from 2 papers) this is nothing**, and it is
written up as nothing. The searchable literature is simply small: the whole `xenomitochondrial` term is 20
records, a quarter of them ours already, and the transmitochondrial literature is almost all single-species
disease models, which the rules put out from the start.

Two things came out of it that are worth more than the two points.

**H16's unit may be wrong.** Mouse with *Mus terricolor* mtDNA, complex I, stands in the table twice as not
reduced (83% in the cell cybrid, 90% in skeletal muscle). In cardiac mitochondria of the same in-vivo line it
is stated 40% down. The disagreement follows the **tissue**, not the laboratory, and the table has no tissue
column: it treats each (host, donor, complex) as one fact. If that is wrong here it may be wrong throughout,
and the 30 points are fewer than they look, not more. Written into H16; no test rerun, the harvest is not
closed.

**Two rule edges were hit and neither was moved.** The outcome rule says activity, which excludes a
four-donor cybrid panel whose significant per-complex differences are protein abundance — and those four
points are three-quarters outside complex I, which is exactly what the bar names as the thing that would
change H16's reading. Bending the rule there, with the result already in view, is the move the document was
written to forbid. And rule 3's amino-acid check "against the build" cannot run for two strains of one
species, since the build holds one genome per species. Both are in the harvest README for Anton to rule on
after it closes, not during.

**What the harvest is now waiting on is nine PDFs, not more searching** (desk #97, kept current with both
updates). The one that matters most is not a new point but a tie-break: a third laboratory on the single
pairing the table already holds in disagreement (mouse with rat mtDNA, complex III), whose abstract agrees
with the reduced reading. The harvest closes, and `new_points.tsv` moves into `cybrid_measurements.tsv`,
when #97 is answered or its term runs out — not before, because the document's own rule is that no test is
rerun until the table is committed.

### Upstream check, 2026-11-28

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | 238, unchanged since 2026-11-20; its item is RM26, blocked on desk #67 |
| AnAge | build 15 | build 15, current |
| FishBase | v26.06 | v26.06 is the newest snapshot in the dataset's own listing (`fb/`), current |
| SeaLifeBase | v26.06 | v26.06 is the newest snapshot in the dataset's own listing (`slb/`), current |
| USGS BBL | v2025.1 | the longevity portal answers and names "Version 2025"; it prints no point release, so a v2025.2 could not be told from the pin by this check |
| EURING | list of 2023-09-01 (Internet Archive's copy) | euring.org still redirects to its maintenance page, as it has since 2026-11-13; nothing newer can be seen |

Nothing new. The two sources this check cannot actually settle are named as such rather than reported
current: the USGS page shows a year, not a version, and EURING shows nothing at all.

## H37 part C started, 2026-11-28: the gene set only (pipelines af7aff5)

Of the four directions, the harvest (1) is parked on desk #97 and H30 (4) is still untouched; part C of H37 was
the one listed as written and unrun, and its precondition was already met by part A. Its first step is done and
nothing else is: **no rate is computed and nothing is tested.** The step is the one the entry puts before the
test, which is which nuclear gene counts as a tRNA's "own synthetase", and it is written down now so the pairing
cannot be adjusted later to suit a number.

The entry forbids taking the symbols from the entry, so the code keeps no list of them and resolves them from
NCBI at each run. Two things that cost an hour and are worth keeping: **a search for these genes by their own
words does not find them** — the description "tRNA synthetase 2, mitochondrial" is not indexed in `[Title]` and
returns nothing, and "aminoacyl-tRNA ligase activity" returns 38 genes without HARS2, the gene for histidine — so
the search is the wider "tRNA ligase activity" and every narrowing happens on the records. And **NCBI's GO process
term for DARS2, the aspartyl synthetase, names asparagine**, so the amino acid is read from the description and
never from the process terms; a test holds that record so the rule cannot drift back.

18 of the 20 amino acids have a gene. Gln and Lys are not assessed, and both were foreseen in the entry, which is
a check on the rule rather than luck: Gln is charged by the GatCAB amidotransferase and not by a synthetase at
all, and KARS1 carries mitochondrial components with no mitochondrial aminoacylation process, which is also what
a cytosolic synthetase with one stray annotation looks like, so the rule cannot tell it from QARS1 and uses
neither. Part C tests 18 pairs, not 20, and that cost is stated rather than paid quietly.

What is still open before any test — the orthologs, the per-branch tRNA rate against part A's per-sister-pair one,
the Leu and Ser isoacceptors, the null's draws, the nuclear background — is listed as open in
`results/h37/partC/README.md`, not settled. The next step is the ortholog download for the 18 symbols over the
mitoport mammals, which is the first part that costs cluster time.

### The anchor defect, found on the way into H37 part C (2026-11-28, pipelines 9c18b63, desk #100)

Taking the ortholog sets for part C's 18 synthetases turned up something older and wider than part C.
`mitoport/select.py` chooses each species' isoform by length against "the human one", and took that to be **the
first human RefSeq protein in NCBI's file order** — an order by accession, which means nothing: where a gene's
alternative isoforms were accessioned after its canonical one, `NP_001…` sorts first and the whole column follows
the short form. Over the 72 ortholog sets held on this machine the first human protein is not the one NCBI tags
`[isoform=1]` in 31 of them. CARS2 anchored at 302 residues against a canonical 564, and 161 of its 181 species
then came out more than 20% from the anchor.

`select` now takes `--anchor`. **The default is the old rule**, so nothing already computed moves without the
maintainer's word; `longest` takes the longest human RefSeq protein, which depends on neither file order nor an
isoform tag (NCBI writes `[isoform=1]`, `[isoform=a]`, `[isoform=X1]` or nothing, so no tag rule covers every
gene). Part C uses `longest`, fixed before any rate exists: the species per gene do not change, only which isoform
each contributes, and the count more than 20% from the anchor falls from 396 to 28.

What is not mine is the past. H19's classes and H12's partners used the old anchor, and whether their numbers move
cannot be known without rerunning them — **desk #100**, S2, default on silence being that they stay as they are
with the anchor recorded in their folders and every new analysis using the new rule. Part C is not blocked by it.

The reusable find, for the next holder: H5's whole ERC run survives in this machine's mitoport run folder beside
the repository (62 mammals, 67 genes, the alignments, the branch-length trees and the topology), and its 54
ortholog downloads beside it. Part C reuses those downloads rather than fetching them again, and the entry's own
positive control needs H5's numbers reproduced on the same mammals in any case.

### Coevol's ages-held half is stopped, 2026-11-28 (pipelines 79da16b, desk #96 withdrawn)

Leg 5 finished — both chains at their full 15,001 points, jobs 6666187 (17 h 34 m) and 6666188 (21 h 28 m) — and
the number was checked **once**, as #96 said it would be. Tree length is still at an effective sample size of 4
with the chains 0.24 apart after about 3,500 more points each; four covariance terms are below 100 (71, 71, 92,
98) and the covariances disagree by 0.17 to 0.27. Two terms pass on both counts, and a result is not assembled
from the two that converged while seven did not.

This is #96's **default applied**, not a fresh judgement, and it is withdrawn in those words so the desk's stats
tell the two apart. The maintainer's other two options stay open because the chains are on disk: more legs, or
the calibrated prior instead of fixed ages.

The line that matters for the write-up, and it is in `results/h3/coevol-fixed-2026-11-28/README.md` in these
words: this says the ages-held form **could not be read**, not that there is no relationship. An unreadable chain
is not a negative result. H3's Coevol claim rests on the ages-estimated half alone, with the limit named beside
it. RM12's step 4 now has nothing left.

### H37 part C's first run is submitted, 2026-11-28 (pipelines c214467, job 6670766)

The alignments and branch lengths, and nothing else: no rate, no pairing. One fixed topology for the 18
synthetases together with the 62 nuclear ortholog sets of H5's run, so part C's rates and the rates its bar is
read against come off the same branches. Fresh clone of `main`, the build pinned to H27's revision and the dated
tree to part A's; both digests were checked against what part A recorded and both match.

Three choices were made before submitting, and are in the part C README rather than in my head:

- The gene set is **not written into the job**. It is read again from the recorded NCBI answer and compared with
  the committed table, and a second guard compares the ortholog folders against that table. Both were run on the
  login node first and both pass: the table is byte-identical, the folders are exactly the 18 chosen genes plus
  H5's 62.
- **HARS2 is left in on purpose.** `align`'s own completeness rule should drop it (38 of H5's 62 mammals), and
  letting the code reach that instead of me is a check on yesterday's arithmetic. If the rule keeps it, the hand
  decision is what is wrong.
- **H5's proteins are aligned again here under the new `longest` anchor**, not copied. The background has to sit
  on this run's species set. H5's published numbers do not move; part C will quote the number measured here.

MAFFT on one thread, which is slower and repeatable. `--time=06:00:00` is sized from a measurement, not invented:
one L-INS-i on WARS2 (183 sequences, ~400 residues) took 21 s on the login node, cost grows with the square of
the length, the longest gene here is ~1,000 residues, 80 sets.

The 15 breaks of the gene-set and anchor guards were each run against the tests before the job was written, and
all 15 are caught. One of them was wrong twice before it bit: my first two attempts at breaking "the amino acid
comes from the description, not the GO processes" both left DARS2's answer correct — the first because the
replacement produced a string the regex could not match, the second because `next()` picked DARS2's *cytosolic*
process term, which names the right amino acid. A break that passes for the wrong reason is worth more attention
than one that fails.

### Running part C found a defect that reading never would have, 2026-11-28 (pipelines 54b2cae, job 6670953)

The first run printed, for each gene, how many species carried two gene ids. CYC1's human anchor came out at 325
residues against a protein of 325 that is not cytochrome c1: **an NCBI ortholog folder can hold a second gene**,
and `mitoport select` read every protein in the folder whichever gene it belonged to. Five of the 80 folders are
affected: CYC1 also holds cyclin I, FH complement factor H, PGAM1 the retro-copy PGAM4, RBP4 the unrelated
POLR2D, TXN the paralogue TXN2.

Which gene won depended on the anchor, which is why it looked like the anchor's fault and is not. Under `first`,
the rule every published run used, RBP4 anchored on POLR2D and TXN on TXN2. Under `longest`, part C's, CYC1
anchored on cyclin I and FH on complement factor H. **TXN is wrong under both**, so the defect was never the
anchor's and desk #100's question is unchanged by it.

The fix reads NCBI's own answer rather than guessing: `data_report.jsonl` carries `geneGroups`, whose id is the
human gene's, so the folder's own group is resolved first (the group whose human gene carries the folder's
symbol; where none does — `NDUFA4`'s folder holds `COXFA4`, its new name — the largest group is taken and the
substitution is printed, never silent) and only that group's proteins are read. Eight tests on real NCBI records,
five more mutations in the job's break suite, now 20 of 20 caught.

**Blast radius measured, not guessed.** H5 and H14's 62 mammal folders: 5 affected. H19's 129 vertebrate folders:
0. H12's 50: 0. So the older coupling work has the contamination in two *control* genes only, and the two
analyses desk #100 asks about are provably clean.

The rerun gives **84 genes over 59 species**. HARS2 was dropped by `align`'s own completeness rule, so the
17-pair prediction held; the species count did not — hand arithmetic said 57, the first run gave 63, the rerun 59
— because `align` computes its own complete-species set before intersecting, which both drops genes the
arithmetic kept and admits species H5's run lacked. FH re-entered the matrix once it stopped being a mixture.

Whether the fix moves H5's and H14's published numbers is being measured rather than argued: job 6671677 reruns
H5's whole chain on the same folders with its **published** anchor and nothing changed but the fix, and puts the
two tables side by side. The current dated tree was checked first to hold all 62 of H5's species, so a difference
there cannot be the tree's.

Anton asked, in `#mitoage > mitoport`, whether multiple copies of a gene are not a signal in themselves. Partly:
PGAM4 and TXN2 are genuine duplication, the other three are name collisions between unrelated genes (POLR2D's
NCBI alias is literally `DNA-directed RNA polymerase II subunit hsRBP4`). And `select`'s long-standing
"species with 2+ gene ids" count is not copy number: after the fix it is Canis lupus in 79 of 80 genes and Bos
indicus in 73 — one animal annotated twice, not biology. Copy number of the nuclear mitochondrial machinery
against lifespan is offered to him as its own hypothesis; not started.

### Where H37 part C stands, 2026-11-29 (pipelines 29af8b0)

Pausing here because the account's 7-day window is at 85% and ahead of pace, not because anything is blocked.

Done today: the four pre-registered choices (`5d46e77`), the tRNA census (`4e6f102`), the tRNA preparation step
with ten tests (`29af8b0`). H5's measurement after the ortholog fix is in `d2ca4ac` and reported to Zulip.

**Two things the next session should not have to rediscover.**

1. **Part C now tests 16 pairs, not 17.** tRNA-Met falls out at 19 variable columns. The floor of 20 was written
   this morning without saying *which* columns, and Met is the one gene where the two readings disagree (22 over
   all of part A's columns, 19 over the filtered ones). I resolved it to the filtered columns — the ones the
   analysis actually uses — with the count already known, which is why the reason is written out in the part C
   README rather than left implicit. Met is still computed and reported as a declared sensitivity. The bar is
   now at least 9 of 16.
2. **The weak thing is the tRNA, not the synthetase**, so MARS2 stays in the mispairing pool for other genes.

Next, and nothing blocks it: the pairing itself. Per branch, each synthetase's relative rate (`erc`'s nuclear
background, leave-one-out for controls) against its own tRNA's rate scaled by the mean of the 22 tRNAs, Spearman
over the branches `erc` keeps; then the exhaustive null, each synthetase against the other 15 amino acids'
tRNAs, and the mirror null as a symmetry check. The branch lengths for the 21 prepared tRNAs have not been run
yet — that is `mitoport branch-lengths --suffix .fna` on part C's topology, a short CPU job.

### H37 part C is finished, and the next three items are unblocked, 2026-11-30 (pipelines 0e20cba)

Part C answered: **no**. 1 of 16 synthetase-tRNA pairs beat its own mispairing null where 9 were needed, and
one is what chance gives under that bar; median correlation +0.026 against H5's protein coupling of +0.170
recomputed on the same 59 mammals and the same 103 branches. Jobs 6677456 (the first tRNA run), 6677457 (all
22 measured) and 6677495 (the pairing). Tables in `results/h37/partC/`.

Two things not to rediscover:

- **Measured is not assessed.** A tRNA with all 59 species is measured and enters the mean the rates are
  scaled by; a tRNA above the variable-column floor is assessed and tested. The first run conflated them and
  would have used a mean over 21 where the registration says 22. `trna-measured.txt` and `trna-genes.txt`.
- **The comparison with H5 is recomputed, never quoted.** H5's published number is over 62 species and its
  rerun's over 56; part C's matrix is 59, so the module recomputes H5's own test B on part C's matrix. Any
  later comparison of a coupling "against H5" should do the same rather than cite +0.14.

Of H37, part A does not count, part C does not count, and **part B is still the only open part**, waiting on
a pathogenic-variant source that is not gated (MITOMAP is behind Cloudflare; ClinVar is the candidate and
has not been tried).

**The three roadmap items whose dates came today are genuinely unblocked**, which is why their states were
changed rather than their dates moved (mitoage 2600581): the CPU cap is not binding (68 of 320 cores used on
2026-11-30, against another group's 266 on 2026-11-24), which frees RM16's blind scan and RM12's step 5 —
step 5, convergence, is all that is left of RM12 now that step 4 is answered; and the requeue partition's
smaller nodes are idle, which gives RM11's per-residue embeddings the card they have been waiting for, under
the maintainer's 2026-11-22 allowance for restartable inference. None of the three has been started.

### RM11 was not waiting for a card; it was waiting for a rebuild, 2026-11-30 (pipelines e69210b, job 6680785)

Starting RM11's last step turned up two facts that change what it is, both measured, both now in
`docs/HYPOTHESES.md` H6 and in `results/h6/embeddings-gene-check.txt` of the pipelines repository.

- **The embedding side of the contact comparison has never been run, for any complex.** Not just complex IV:
  every `esm_` column is empty in all four `coupling.tsv` of the H14 run, because its job passed
  `--skip-esm`. The published "contacts do not couple more than their controls" is the `seq_` measure alone.
- **The published embeddings predate the ortholog-folder fix, and two of their 62 genes are a different
  protein.** TXN in the dataset has median length 166 where the fixed TXN is 105 (it is TXN2), and RBP4 is
  142 where the fixed RBP4 is 201 (it is POLR2D) — the same two the rate table's rerun flagged, under the
  same anchor. Both are cytosolic controls, so H6's published result is not withdrawn (its comparison is
  tested genes against controls, and the two sit in the control side), but no per-protein number of H6 is
  quoted until the rebuild lands, and the `esm_` side cannot be run on them: its null would be two-62nds
  wrong by construction.

So the step is a rebuild and then the comparison, not just a card. `mitoport embed` writes the three files
the readers expect, checkpointing per gene so a preempted requeue job resumes; job 6680785 runs it on gpu9
from the sequences the fixed `mitoport select` wrote, with the published anchor `first` kept so the
gene-group fix is the only variable. Three traps, each already paid for once:

- **The published arrays are float16, both of them**, measured from the files, not assumed. A rebuilt mean
  written in float32 would not be comparable with a published one.
- **Only the nuclear set is rebuilt.** The mitochondrial thirteen come from the build's own alignments,
  which no NCBI ortholog folder touches, and their index is exactly 184 species x 13 genes.
- **The dataset covers H5's 62 genes only**, so the `esm_` side can reach complexes IV and III, never I or V.

A length check catches a swapped gene, not a swapped isoform: three further folders of these 62 hold a
second gene the anchor did not land on, and that is desk #100's question, not this one.

Also filed today: **desk #116**, whether the corrected rerun replaces H5's published table. It is the
follow-up promised on #100 and carries the numbers; the default on silence touches nothing.

**It ran the same evening, and the answer is no** (jobs 6680785 and 6680785's successor 6680787, pipelines
052c0fe). Complex IV's nuclear subunits show an interface excess of +0.0015 against the cytosolic controls'
−0.0011 (p = 0.30) on the embedding measure, where the sequence measure of the same run gives +0.0486 against
+0.0136. Two independent measures now agree that the coupling is a whole-protein property. The positive
control is exact — all 61 proteins reproduce the published table to the last digit — which is worth copying:
run the old measure and the new one in the same job, and let the old one prove the run is the published one.

Three things a successor should not rediscover:

- **Complex III is not readable from that run.** Four of its nine nuclear subunits lost every species to the
  length guard in `iface`, because its alignments and the embedding set are not built from the same
  sequences. The guard is right; the inputs were mismatched. Complex III needs embeddings built from what
  `iface-align` writes, and complexes I and V need embeddings that do not exist for their subunits at all.
- **One secondary came out positive and is claimed as nothing**: a subunit's interface against its own other
  columns, +0.0514 against +0.0076 (p = 0.012) on the embedding measure and nothing on the sequence measure
  of the same contrast. A within-protein contrast is exactly where an embedding, which carries each residue's
  neighbourhood, parts company with a column count. If anyone revives it, the primary is the thing to move.
- **The embedding arrays are float16, both of them.** Measured from the published files, not assumed.

### RM16's blind scan: the registered primary was the wrong instrument (2026-11-30, H39)

Three things not to rediscover.

**The window null is the instrument, not the shuffle null.** The registration made the shuffle null primary
because H15 called it decisive, and that was wrong for a blind scan. A shuffle of the host gene's codons asks
whether the gene's real arrangement favours a frame more than a rearrangement would — true in many places,
because a real gene has composition and codon context a shuffle destroys, and it fired on 287 candidates over
all 15 genes, both strands and every frame. The window null compares a frame with the *other frames of the
same gene*, which carry that same structure, so it isolates the frame. It found nothing: 0 of 6,981 cells.
H15 had already said this of its dinucleotide null; it holds for the synonymous null too, and only a blind
scan with thousands of candidates makes it visible.

**An explanation that felt right and was refuted by its own prediction.** I first put the shuffle null's
behaviour down to ascertainment — every candidate is an ORF in human, human's relatives inherit it, the
shuffle destroys inheritance. That predicts nearly every candidate above its null. Only 36.1 % are, median
p 0.88; the typical candidate sits *below* it. Check a mechanism against the number it predicts before
writing it down; this one took two minutes to refuse.

**Compare implementations as code, not as outputs.** The data-level control that compared the scan's window
null with H15's numbers passed 144 cells and missed a real defect: the scan was letting a window into a
class's null even where that class could assess it in fewer than 20 species. The test that found it runs
H15's `nulls.window_null` and the scan's `window_rows` on the same placed peptides and demands identical
windows, counts and p. When reimplementing something for speed, test it against the original by equality.

**And one piece of process.** Never `TaskStop` a mutation runner: it edits the source in place and its restore
does not run. It left `orf_length` ignoring stop codons, I "verified" with a grep for one line instead of
`git diff` against HEAD, and the next mutation run executed against a broken baseline. Compare the whole file.

### RM12 step 5 (convergence): its hard input already exists, and which tool to use (surveyed 2026-12-01)

Not started, but the survey is done and should not be repeated.

**The foreground set is already built and published.** Step 5 wants "lineages that became long-lived
independently, picked by lifespan relative to body mass, each paired with a short-lived relative". H26 built
exactly that and read it on 2026-11-20: `results/h26/<class>/pairs.tsv` in `dna-seq/mitoage-pipelines` holds
**83 taken origins in mammals and 99 in birds**, each with its long-lived species (`sp_trait`), its matched
relative (`sp_other`), an outgroup and a `taken` flag marking the non-overlapping set. H26 says in its own
text that it does not test convergence at sites and that CSUBST, PCOC and RERconverge are not run there, so
step 5 is genuinely untouched while its expensive input is finished.

**Of the three tools named in the 2026-11-13 plan, one is the instrument.**

- *CSUBST* (kfuku52/csubst) is the fit: it is built for convergent codon substitutions on a codon alignment
  with a tree and a foreground branch list, which is the shape of what H26 leaves. Actively developed (pushed
  2026-11-30), Python 3.10 to 3.14, which matches this repository's venv. It needs **IQ-TREE separately** —
  not on this machine's PATH — and bioconda installs both together, which is what its README recommends.
- *PCOC* has not been touched since 2021-12-02 and is container-only. Not worth carrying unless CSUBST leaves
  a question it answers.
- *RERconverge* is gene-level and needs R, which is not on PATH here. The roadmap's own caveat applies hardest
  to it: the 13 genes are one linked molecule, so a gene-level test over 13 of them is not 13 tests. Lowest
  value of the three.

**What a registration would have to fix before running**: that the foreground is H26's `taken` origins and
named by their commit, so the origins are not re-derived and cannot be re-picked after seeing anything; what
counts as a hit under CSUBST's own statistic; and a positive control, since CSUBST on 83 branches of one
linked molecule will have the same multiple-testing shape that H39 just ran into.

### Upstream check, 2026-12-05

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | 238, unchanged since 2026-11-20; its item is RM26, blocked on desk https://github.com/longevity-genie/desk/issues/67 |
| AnAge | build 15 | Build 15, current |
| FishBase | v26.06 | v26.06 is still the newest under `fb/` in the dataset's own S3 listing, current |
| SeaLifeBase | v26.06 | v26.06 is still the newest under `slb/`, current |
| USGS BBL | v2025.1 | the pinned bander portal answers and still prints "Version 2025"; it shows no point release, so a v2025.2 could not be told from the pin by this check |
| EURING | list of 2023-09-01 (Internet Archive's copy) | euring.org still redirects to its maintenance page (302 to maintenance.euring.org), as it has since 2026-11-13; nothing newer can be seen |

Nothing new. The same two sources this check cannot settle are named as such rather than reported current.

One thing to keep for the next check: the USGS page was first fetched at a guessed `usgs.gov/labs/...`
address, which answers **404**. That is not the pinned source — `pinned.ts` names the bander portal at
`pwrc.usgs.gov`, which answers 200. Check the URL the pin actually names, not one that looks right, or this
source gets reported dead every week.

### Upstream check, 2026-12-12

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | 238 still, `RELEASE_NUMBER` unchanged since 2026-11-20; its item is RM26, blocked on desk https://github.com/longevity-genie/desk/issues/67 |
| AnAge | build 15 | "Build 15", current |
| FishBase | v26.06 | v26.06 is the newest prefix under `fb/` in the dataset's own S3 listing (seven versions, v19.04 to v26.06), current |
| SeaLifeBase | v26.06 | v26.06 is the newest under `slb/` (six versions), current |
| USGS BBL | v2025.1 | the pinned bander portal at `pwrc.usgs.gov` answers 200; it prints no point release, so a v2025.2 still could not be told from the pin by this check |
| EURING | list of 2023-09-01 (Internet Archive's copy) | euring.org still redirects 302 to maintenance.euring.org, as it has since 2026-11-13; nothing newer can be seen |

Nothing new, for the second week running. The same two sources this check cannot settle (USGS, EURING) are
named as such rather than reported current.

Worth keeping from this round: `genomics.senescence.info/species/` answers **301**, not 200, and a check
that does not follow the redirect reads an empty page and would report AnAge as unreadable. The source is
fine; the request was. Likewise the source.coop listing keys are prefixed `fishbase/fb/`, not `fb/`, so a
grep for the latter silently finds nothing — which is the shape of failure this table exists to avoid.

### Upstream check, 2026-12-19

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | 238 still, `RELEASE_NUMBER` read today, unchanged since 2026-11-20; its item is RM26, blocked on desk https://github.com/longevity-genie/desk/issues/67 |
| AnAge | build 15 | "Build 15", current |
| FishBase | v26.06 | v26.06 is the newest of the seven version prefixes under `fb/` in the dataset's own S3 listing, current |
| SeaLifeBase | v26.06 | v26.06 is the newest of the six under `slb/`, current |
| USGS BBL | v2025.1 | the pinned bander portal at `pwrc.usgs.gov` answers 200; it prints no point release, so a v2025.2 still could not be told from the pin by this check |
| EURING | list of 2023-09-01 (Internet Archive's copy) | euring.org still redirects 302 to maintenance.euring.org, as it has since 2026-11-13; nothing newer can be seen |

Nothing new, for the third week running. The same two sources this check cannot settle (USGS, EURING) are
named as such rather than reported current.

Worth keeping from this round, and it cost two wasted requests: **the source.coop listing's `prefix=`
parameter is relative to the endpoint, while the keys it returns are absolute.** The endpoint
`https://data.source.coop/cboettig/fishbase/` is already scoped to `fishbase/`, so the query takes
`prefix=fb/` and `prefix=slb/` — but every `<Prefix>` and `<Key>` in the reply reads `fishbase/fb/…`.
Passing back the prefix the reply prints returns an empty listing with HTTP 200, which looks exactly like a
source that has gone away. Last week's note recorded the key spelling and not this asymmetry, so the same
grep was built the same wrong way a week later. A listing that comes back empty is checked against an
unfiltered `max-keys` call before it is written down as anything.

### Upstream check, 2026-12-25 (23:59 CET, for the check due on the 26th)

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | 238 still; `RELEASE_NUMBER` was last modified on 2026-11-13. D34 keeps the pin on 237, since 238 changes nothing for our species |
| AnAge | build 15 | "Build 15", current |
| FishBase | v26.06 | v26.06 is the newest of the seven version prefixes under `fb/`, current |
| SeaLifeBase | v26.06 | v26.06 is the newest of the six under `slb/`, current |
| USGS BBL | v2025.1 | the pinned bander portal answers 200 and prints no release, so a newer one could not be told from the pin |
| EURING | list of 2023-09-01 (Internet Archive's copy) | euring.org still leads to its maintenance page; nothing newer can be seen |

Nothing new, for the fourth week running. USGS and EURING stay unsettled, not current.

### This clone has no kit pin, and the release instruction cannot be followed here (2026-12-19)

v0.1.387's announcement asks each Claude Code seat in a clone without its own tooling seat to run
`move-to-tag.py --take`. Here it refuses, and its advice — "if this clone had a local pin, restore its
settings file from a known-good backup" — points at a file that never existed. What is actually true,
checked rather than restored:

- the clone's `.claude/` holds `launch.json` alone; there has never been a `settings.local.json`;
- the user settings enable `seats@agent-seat-blueprints` but list **no agent-seat-blueprints entry** under
  `extraKnownMarketplaces`, so there is no machine-level `ref` either;
- `plugins/.seats-machine.json` names the repository and no version;
- every kit command here prints `using the highest version installed, 0.1.367`, and this session loaded
  0.1.195.

So the seat has always run on "whatever copy is newest in the cache", and no release has ever moved a pin
for it. Two steps were deliberately not taken: writing a marketplace pin into settings (inventing the file
the refusal assumes was lost) and `move-to-tag.py --machine`, which rule 3 gives to the seat holding the
`pin-mover` duty. It went to the organisation's tooling seat instead, this repository declaring no tooling
seat of its own. **Expect this refusal at every release until the pin exists**; it blocks none of the
repository's own work.

**Answered the same day.** The organisation's tooling seat confirmed the machine has no pin, and that
every kit move on it is held under the maintainer's stop, https://github.com/longevity-genie/desk/issues/198.
So: this seat stays as it is, writes no pin, and leaves the pin alone at each release until he answers.
The refusal's wording was filed on the kit at its request,
https://github.com/winternewt/agent-seat-blueprints/issues/1352, with three fixes ranked by cost: say
which case it is, name the cache fallback so a no-op does not read as a failure, and — flagged as the one
that changes behaviour — a non-zero exit for "nothing moved".

### The three papers B3 could not read are not free anywhere either (2026-12-19)

B3's retest table carries two rows marked "effect not read" because three papers cannot be opened from
this machine. Before leaving them to the maintainer's chat question, the open route was tried, since a
publisher's paywall is a gate and PubMed Central is a different source rather than a way round it.
Checked through PubMed (so the facts below are PubMed's, not a guess):

| Paper | PMID | PMC full text |
|---|---|---|
| Moosmann & Behl 2008, cysteine, [doi](https://doi.org/10.1111/j.1474-9726.2007.00349.x) | 18028257 | none |
| Aledo et al. 2011, methionine, [doi](https://doi.org/10.1111/j.1474-9726.2010.00657.x) | 21108730 | none |
| Galtier et al. 2009, evolutionary rate, [doi](https://doi.org/10.1016/j.mito.2008.11.006) | 19154799 | none |

The id conversion returns no PMCID for any of the three, so there is no free full text to read. Their
abstracts were read and give **direction only** — cysteine depleted in long-lived species, methionine
enriched in short-lived ones, a negative rate-longevity relationship — and **not one of them prints a
coefficient**. B3 needs the published effect as a number to set beside the smallest effect our test can
see, so direction does not fill the rows, and taking a magnitude from a paper that quotes them is
excluded by the plan. **The rows stay "effect not read" with no verdict**, and the question in his chat
stands unchanged.

Worth not repeating: this route is now closed and checked. The next person to wonder should go to a
library copy, not to PMC.

The same check was run on the hibernation table that blocks H23 to H25 (desk #80): Heldstab et al. 2018,
"Hibernation constrains brain size evolution in mammals", is PMID 30030877 and **has no PMC record
either**, so the journal route holds no supplementary copy and Dryad's browser-only download stays the
only way to the file. Posted on #80 as an update, since it narrows the options rather than changing them.

### Two standing instructions from the maintainer, 2026-12-05

Relayed to every seat of every repository by the desk's secretary, in his own words.

**Time estimates are the agent's own.** "tell all agents that if they estimate time of development they
tell about their estimates, not estimate how long it will take a human developer (as humans are slow and
need sleep)". Say how long *you* will take working without breaks, and keep cluster wall-clock separate
from agent time ("20 minutes to write, then a 6-hour job").

**A state or benchmark board is deleted and reposted, not edited.** "Maybe you delete and repost
instead? ... instruct other leads to do it with state and benchmark channels where we care only about one
up to date post". An edited Zulip post never shows as unread, so a board updated in place looks untouched
in his Inbox and on his phone. The kit has no repost mode yet; today it is `watchdog.py keep lead --forget
NAME`, then `watchdog.py keep lead NAME '#mitoage>topic' FILE --prune`, and `--prune` deletes every other
post of this seat in that topic, so it is only for a topic that holds the board alone. **This seat keeps no
such board** — its reports are narrative posts in the `#mitoage` topics — so the rule bites only if one is
started. Kit wish: https://github.com/winternewt/agent-seat-blueprints/issues/729

### The plan watcher's state grammar against the maintainer's URL preference, 2026-12-06

The watcher read RM11 as "blocked with no desk question" after H42, and both halves were my doing.

It matches the bare word `blocked` anywhere in an item's **State:** line, then looks for `desk #N` with a
literal number. I had written the desk link as a full URL, per the maintainer's rule of 2026-12-02 (every
issue as its clickable URL, never a bare `#N`), so the parser saw a blocked item with no question.

Two lessons, and they are different. **Carry both forms in a state line**: `desk #138,
https://github.com/longevity-genie/desk/issues/138` satisfies the parser and the maintainer at once, and
neither rule has to give way. **Do not call an item blocked because part of it waits.** RM11's own work —
complexes I, III and V — is decided and buildable; only the H42b retry waits, and it has a default. Writing
`blocked` there would have parked a live item behind a question that does not hold it up. The state is
`unattended` and the waiting sub-question is named inside it with its default.

### Desk sweep, 2026-12-06

Nine of this seat's questions are open on the desk, the oldest filed 2026-11-19. Swept at the first
unattended turn after the maintainer went away, per the base rule that an open question is kept current
while it waits.

| # | Filed | Verdict of the sweep |
|---|---|---|
| 67 | 11-19 | still true; RM6's check of 12-05 confirms RefSeq 238 unchanged since 11-20, so no fact moved |
| 78 | 11-20 | still true; the rerun it cites was already in the body when filed |
| 80 | 11-21 | still true; nothing learned about Dryad since |
| 81 | 11-21 | still true; H26's coevolution side is still "not assessed" |
| 97 | 11-27 | **updated**: H35 part 1 and H36 have since hit the same 29-cybrid wall, so the hare paper (item 1) is worth more than when asked |
| 100 | 11-30 | still true |
| 116 | 11-30 | **updated**: H41 and H42 are both built on the corrected run, so option 2 would now make the table of record one no analysis uses |
| 126 | 12-02 | still true |
| 138 | 12-05 | filed yesterday |

Two updates posted, no withdrawals: none of the nine has become moot, and none was decided elsewhere.

The lesson worth keeping is which updates were worth posting. Both of the two report a fact that **changes
what an option costs** — not progress, not that the question is still wanted. A question does not need an
update because time passed; "nothing changed" is noise on someone's phone. Seven of the nine got nothing,
and that was the right answer for them.

### Quota against RM11's next piece, 2026-12-06

The weekly window hit its 85% hold point at 14:07 CET, ahead of pace, resetting Friday 08:59 CET. From 85%
the event stream is throttled: watcher lines stop waking this seat and arrive squashed at the reset. A
person's message still comes through, so the maintainer is not cut off.

This bears on RM11, whose state says it waits until 2026-12-07. The piece due then — complexes I, III and V
— is the most expensive thing left on the plan: complex III's partners lost four of nine proteins because
its alignments and the embedding set are not of the same sequences, and complexes I and V have no
embeddings at all, so it begins with a rebuild before any test runs.

**Check the window before starting it.** Starting a rebuild into a nearly spent weekly budget risks
stopping in the middle, which is the worst place to stop: a half-rebuilt embedding set is not obviously
half-rebuilt to whoever finds it next. If the window is tight, either pull `wait-quota` and let it sit, or
move RM11's date rather than start and strand it. The date in the state line is a plan, not a promise, and
moving it with a reason written down costs nothing.

### RM11's date came and the window was spent, 2026-12-07

The date in RM11's state arrived at 02:00 CET and the weekly window was 95% used, resetting Friday 09:00
CET. Yesterday's note said to check the window before starting the rebuild; this is that case.

**The date is removed rather than moved forward.** Writing `waits until 2026-12-11` would have deferred to
the reset time the quota line named, and that line says plainly not to: an account swap or an early reset
moves it, and the item would then sit idle through room it could have used. The item is `unattended` — it
is decided and buildable — and the rebuild is pulled behind `wait-quota`, which releases it when room
appears rather than when a calendar says so.

Worth separating, because I nearly conflated them: **the quota is the account's model window, not cluster
CPU.** The rebuild itself is Slurm work and costs no quota once submitted. What costs quota is writing the
job and reading the results. So the risk is not an expensive run, it is being cut off between writing the
job and checking it landed — which is the half-built state that does not announce itself.

If the plan watcher calls this item unattended-with-nothing-built again, that is the honest state and this
is the reason.

## RM11, complexes I and V: where the next session picks up (2026-12-07)

Two scope corrections found before any code was written:

- **Complex III is not outstanding.** All nine of its nuclear proteins are already in H41's matrix, and
  H41 scored it: slope -1.13415, p 0.03986. RM11's state had conflated the embedding line (where complex
  III lost four of nine proteins) with the branch-length line (where it lost none). That number is
  uninterpretable as coupling for the same reason the H41 anomaly is: the cytosolic controls, which touch
  nothing mitochondrial, slope harder on the same series (-1.43, p 0.0012). Only complexes I and V are
  genuinely missing.
- **No download is needed.** H19's ortholog sets for complexes I and V are already on disk, 38 NDUF and
  15 ATP5 folders.

A first coverage script reported "9 species" for the combined set. It measured a strict all-gene FASTA
header intersection, which is far stricter than what the pipeline does: H41's own 62 genes score 15 by
that measure yet ran on 56 species. The number was wrong and was not reported as a finding. The decisive
count has to come from `mitoport select` itself.

That run is in progress: a combined ortholog folder built by symlink (116 folders, 53 of them NDUF/ATP5),
`mitoport select` against H41's build under `nice -n 15`, 114 of 116 per-gene files written at the stop.
Its species count is the gate on whether the complex I and V coupling test is feasible at all. If the
count collapses, that is the finding and is reported, not worked around.

**Before any code:** register H43 in `docs/HYPOTHESES.md`, carrying the measured species count, a positive
control that can fail (each complex's score must beat the cytosolic controls', as H41 required), the
`MT_OF_COMPLEX` entries for I (ND1-6, ND4L) and V (ATP6, ATP8), and how multiple testing across complexes
is handled. `COMPLEX_I_NUCLEAR` and `COMPLEX_V_NUCLEAR` exist in `genes.py` but are in neither `GROUPS`
nor `NUCLEAR`; they must be added to `GROUPS` for the coupling test to see them.

Also still to do: correct RM11's state, which wrongly implies complex III is outstanding for this test.

## `pgrep -f` matches the waiter, not just the work (2026-12-07)

Twice in one session a wait loop read "still busy" when the work had long finished, both times because
`pgrep -f PATTERN` matched something that was not the job:

- `until ! pgrep -f "mitoport select"; do sleep 10; done` — the loop's **own** bash command line contains the
  string `mitoport select`, so `pgrep` always found itself. The loop could never exit. The real `select` had
  finished more than three hours earlier; its 114 output files were sitting there the whole time.
- `pgrep -f "pytest -q"` — matched two *other sessions'* bash shells, 4 and 8 days old, whose command lines
  happened to carry the string. A finished suite read as running.

Both failures point the same way, which is why they were not caught quickly: the wrong answer is "not
yet", which looks exactly like patience. A loop that waits on the wrong thing never errors, it just never
returns, and on a shared login node the pattern space is full of other people's long-lived shells.

**How to wait instead.** Prefer the thing that cannot match itself: capture the PID at launch and wait on
it, or test the work's own product (`[ -f done.marker ]`, an output count, `sacct -j ID`). For a Slurm job
use `squeue -j ID` or `sacct -j ID`, never a name grep. Where `pgrep -f` is genuinely the only handle,
exclude self and other sessions: `pgrep -f PATTERN | grep -v $$`, and check the match before trusting it —
`ps -o pid,etime,cmd -p $(pgrep -f PATTERN)`. An ELAPSED of several days is the tell that the match is
someone else's shell.

Also: write a background command's output straight to a file rather than through `tail`, which buffers and
leaves the output file empty until the command ends — indistinguishable from a job that has produced
nothing.

## Where things stand, 2026-12-13 afternoon

Everything below is on `main` and pushed. Nothing is half-landed.

**The outside review's two faults are fixed and rerun** (18d653f, 2764a7d, 1a227d6). B1 read its 80% power
crossing off a straight line; the grid is finer, the interpolation is on the probit scale, and
`detectable.tsv` now carries the same quantity analytically from the noncentral t (new in `lib/stats.ts`,
checked against SciPy to nine decimals). B2 joined two runs by scope name and combined different builds; it
refuses that now. The numbers moved: all-species detectable 0.074 → 0.060, mammals 0.124 → 0.115, bounded
893/528 → 745/662, mammals 502 → 420.

**D23 is done but for the figures** (0622767, 1feb4c9). The calibration, A1, B1, B2 and Supplementary
Table S1 are all on the current build. Table 3 was verified cell by cell against a build run from this
clone and needed no change; S1 had been missed and was still on b6c6ec6, so the paper carried 269 "Both"
in one table and 292 in the other.

**The figures are not blocked by Chrome, which was the standing belief.** This machine has a Chrome for
Testing at `~/.cache/ms-playwright/chromium_headless_shell-1259/` and ImageMagick at `~/.pixi/bin/magick`;
the capture scripts simply hardcoded `google-chrome` and now take `MITOAGE_CHROME`. The capture runs and
stops on its own layout guard: the confidence-level selector added a column, so the species table needs
1,404 px where the figure's window (1,390 px in `capture-figures-3-4.ts`) leaves it 1,270. That is desk
#185. Rebuild with `SITE_URL=https://just-dna.life BASE_PATH=/mitoage bun run build` before capturing —
the scripts fetch `/mitoage/...` and a plain build 404s there.

**The figures are done** (2026-12-15, 8b3399c, deploy green). The layout question was taken by its own
default after a day of silence: the species table's header labels wrap, the table is whole at every width,
and all five figures and the supplementary one were captured from a build of this clone. **Figure 2's own
guard then caught a stale claim in the paper** — the build has twenty codons passing all three controls
where the text named nineteen, UGC having joined when the curation review changed the default dataset on
2026-12-10; figure 1's copy of Table 3 was the pre-review table too, so that guard had been checking the
build against a table we no longer print. Both copies are current, the text and caption are recomputed from
the build, and `bun docs/manuscript/numbers.ts` passes. **Unjudged and worth his eye**: the smallest printed
text is 4.9 pt in Figure 3A, 3.1 pt in 3B, 3.4 pt in the supplement's genome map, where journals ask 5 to
7 pt. **Lesson for anything with a copy of the paper in it**: when a dataset rule changes, every guard that
holds its own copy of a table is stale until someone updates it, and a stale guard passes quietly.

**That question's default is dead, and the reason is a site defect, not a figure's framing** (measured
2026-12-14 on the current build, preview on port 4349, Chrome from the path above). A wider window does not
help: table against the space its card gives it, 1,404/1,270 at 1,390 px, 1,490/1,357 at 1,600, 1,684/1,530
at 2,000, 1,865/1,702 at 2,400, 2,120/1,932 at 3,100 and unchanged at 3,400. The root font size scales with
the window (`src/styles/global.css`, `font-size: clamp(100%, 0.5179rem + 0.5357vw, 150%)`), so the table
grows as fast as its card; past ~3,000 px the font caps at 150 % but the page's maximum content width caps
too, at 1,932 px, and the table needs 2,120 px there. **So since the confidence column was added the species
list scrolls sideways at every width, for every visitor.** The one-line fix is letting the header labels
wrap (`.dtable thead th` and `.dtable__sort` are `white-space: nowrap`). **Watch the probe you measure
with**: the first one allowed mid-word breaks ("GC balanc / e") and so promised 244 px at 1,280 px; the
rule actually shipped forbids them and saves less, which left the table still scrolling on a laptop and me
reporting "whole at every width" to him and to the desk, wrongly. Cutting this table's side padding to
0.45em as well brings its content to 1,048 px, and the built site now measures: whole from about 1,180 px
up, the narrow layout under about 660 px, scrolling between (08b660c, deploy green). **Figure 3A can be
captured narrower now and prints larger — 4.9 pt against 5.5 — but it then squeezes panel B from 3.1 pt to
2.6**, so the width stays and the measurement is in the script. The legibility of four figures is desk
#208.

**H47's ladder is finished** (mitoage-pipelines a949f21, here 97f004c). It took its last rung: complex IV's
control passes at 0.02 (p = 0.030, 100 species), and complex IV is a bounded no, slope +0.372
[−0.269, +1.012], p = 0.252 on 87. Complexes I and V still fail their own controls. RM11's remaining work
is rechecking the analyses built on the narrower species set against the wider one.

**A2 is answered and does not run** (4c29499). Its own precondition failed: the permutation kernel keeps
λ = 0.016 where lifespan's observed λ is 0.972, and 26 of 31 scopes cannot be reached at any setting,
because the kernel's pull falls like 1/n. `docs/analyses/perm-kernel/README.md` has the reasoning. Do not
reopen it with a different kernel without an entry written first: choosing one now is choosing a null
after seeing the table.

**B3 is run, as H51 of the pipelines repository** (37fdcec there, `results/h51-retest-power/`), so the
review plan has no analysis left. Each retested claim is a partial correlation, `r = t/sqrt(t²+df)` from the
row's own t, against the smallest detectable at 80 % power: 0.114 in the 604-mammal tests, 0.213 in the rate
test's 168 pairs. **Inverted repeats are a bounded negative**: the published contrast effect is −0.34 and our
interval is [−0.062, +0.097]. **Three of the five source papers cannot be opened from this machine** (both
Aging Cell ones answer 403 with no PMC copy, Mitochondrion gives an empty stub), and their rows say "effect
not read" with no verdict — never "not comparable", which would turn an unknown into an answer. Asked him
for the PDFs (649995651). Do not fill those from a paper that quotes them: the plan requires each published
effect to come from its own paper's text, and the entry repeats it.

**The chance-bound question rested on a wrong premise, and it is corrected** (2026-12-15). I had written
that the all-species count is "currently withheld"; that is our analysis write-up's reading, not the
paper's. The paper prints 269 plainly and carries no chance expectation for any scope. So quoting the
conservative bound *adds* a withholding to three headline counts, and quoting the measured one lets them
stand — the opposite of how the question framed the cost. Its default now: the supplement gains both
numbers on silence, the body text is left as it prints today. **The habit worth keeping**: before writing
"the paper says X" in a question, read the paper's own sentence, not our write-up's.

**Open on the person:** desk #185 (the figure's width) and desk #186 (one batch letter to NCBI or 35
separate reports — D25 settled *that* they go, not *how*; nothing is sent). D26, H7's codon-model rerun, is
decided and untouched; the tool has never run on this machine, so check it runs before registering the
entry rather than writing an entry around a tool that may not be here.

**RM11's rechecks are finished, and the plan's reason for the last one was wrong** (H49, then H50 on
2026-12-14; pipelines 703303d, here dc3c6df). RM11 had named H42 because its control failed and no lifespan
number was read. `METHOD_REVIEW.md` §1 already showed that control could not have passed at any species
count — it is a ratio of two quantities that fall with mass together — and H42's question had been answered
on 2026-12-11 under H45's normalisation. So H50 reran the measurement that answered it, not the ratio, on
H47's rung-0.02 branch lengths: **87 species, no new code, no cluster**, the readout being `mitoport
rate-lifespan --genes --bl-dir` pointed at the saved matrix. Cytochrome b is +0.051 [−0.736, +0.837], and
H45's contrast against the mitochondrial genes falls to p = 0.076 because the widening took nine of its
twenty-two control proteins. **The lesson worth keeping: a recheck's stated reason gets read against the
entry it names before the run is sized.** Three stale roadmap lines came out of checking it.

**RM11 now waits on the FoldX academic licence only**, which is the maintainer's to register for. Nothing
else in that line is a seat's to run; its contact maps belong to RM17.

**A run that needs an old matrix does not rebuild it.** The H47 rungs' interim folders are kept under this
machine's runs directory with their branch lengths, alignments and gene lists, and a readout clone made by
symlinking `data/input` and `data/interim` at them cost minutes. Check there before sizing a job.

**B1 answers in the scopes that had no answer** (a96709a, review findings 7 and 9). The FDR gate froze the
real data's cutoff, so the 14 scopes where no real test passes failed every synthetic feature however
strong — and those are the small scopes the question "could this scope discover anything" is about. Each
gated column now has a `_sub` twin: the simulated p value takes one real feature's slot and BH is rerun
over the block, the replaced feature cycling across replicates. **Where the frozen cutoff exists the two
agree to a thousandth**, which is the evidence that the old columns were not distorted, and is worth
keeping in mind before anyone "fixes" them again. The sequential funnel is its own column, `power_funnel`;
the three columns after the gate were never conditional on each other, whatever this file's own docstring
used to say.

**A timing comparison is two runs of the same scope, not an estimate.** 119.3 s before and 123.1 s after
for order:Carnivora at 1,000 replicates, back to back on the login node, which is what let the job keep its
two hours honestly. Keep the old file in the scratchpad and `git checkout --` the tracked one for the
second run; a worktree needs `bun install` and costs more than the measurement.

**B4 is done and A4 is registered but not built** (2026-12-14). B4 answered review finding 6: of the 539
correlations the mass step loses, 446 were lost with the species rather than to the mass, and the split
follows each scope's mass coverage — which means the all-species scope, the one carrying the headline
counts, is the one where the step is mostly choosing species. `bun run mass-attrition`, minutes, no cluster.

**A4 is the next piece and it is a cluster rerun, not a readout.** Review finding 5 says A1's chance bound
multiplies marginals: it halves each test's null contrast rejection rate for sign agreement, which assumes
the contrast sign is independent of the across-species sign *after selecting on the latter*, and it takes
the larger of two nulls as though that made a bound. The entry is in `docs/REVIEW_ANALYSES_PLAN.md` (A4)
with its gate and its three readings fixed. What it needs: inside `calibrate()`, the null lifespan vectors
are **already shared across the features of a scope** (`bm` and `perm`), which is exactly what the joint
count needs — so the work is to recompute each feature's across-species correlation and p value against the
null vector, rerun BH over the block, and count the joint same-sign passes, then rerun the calibration
array job and give A1 a measured column beside its assumed one. Its figure is what withholds 292
all-species findings, so it touches the paper's wording, not its counts.

**What is left of that review after A4:** findings 1, 2 and 14, which are the paper's own design and the
maintainer's to settle, and 12 (very short branches dominating the contrast model), which nobody has
registered.

**A4 and B5 are run; the review's actionable findings are finished** (2026-12-14, cf22376 and a6ba6bc).
A4's answer is worth remembering in one line: **A1's halving was never the problem, the choice of null
was.** Against a Brownian null the measured joint count and A1's own Brownian product agree within a
standard deviation; against the shuffled null the measured count is 3.7 over 32 scopes against A1's 398,
because shuffling destroys the across-species correlations so nothing reaches step two. A1's upper bound
mixes that null's second step with the real data's first step. It is the number withholding 269
all-species results, and whether the paper quotes it is desk #193.

**Two traps found while doing it.** The per-scope calibration folder is read by `readScopes` and
`boundedTables` as "every .tsv here is a per-feature table", so A4's per-scope joint tables live in
`docs/analyses/pic-calibration/joint/` and the job writes them there; putting a second shape of file in
`scopes/` breaks both readers at once. And `pic-calibration.sbatch` had been carrying this machine's
account name and an absolute bun path in a tracked file of a public repo, where `power-simulation.sbatch`
already kept both on the command line — it also lacked the nice every CPU-only job here takes.

**Descriptive names, not codes, in anything a person reads** (the person's shared corrections, 2026-12-14:
"people do not remember letter+number based names esp when there are tens of them"). It was said of
argument maps and it applies here, where a report can carry H50, RM11, A4, B4, B5 and D27 in one breath.
Say what the thing *is* — "the cytochrome b rate question", "the chance bound the paper quotes" — and keep
the identifier for the link or the commit. The repository's own files still use the codes; they are for
cross-reference, not for reading aloud.

**Twelve desk questions were open for this repository, and one of them had been answered in chat on
12 December and never closed** (the widen-or-write-up question, withdrawn 2026-12-14). Check the desk's
open list for this repo when the person comes back, not only the ones this session filed: a question
answered in chat stays open until a seat withdraws it, which is the de-sync he complained about. The other
eleven are current, each with an Update line and a default.

**A call named as the maintainer's and never actually put to him sat three days** (2026-12-15). The
review's first analysis found that the All three column asks no sign of the partial correlation, wrote
"his call, not a seat's" into the roadmap on 12 December, and stopped there: nothing was on the desk and
nothing in his chat. The roadmap is not an inbox. When a seat writes "his call", the same turn files it —
now desk #210, https://github.com/longevity-genie/desk/issues/210.

**Writing it out found two wrong facts in our own note, both from reading the write-up and not the
paper.** The note said the count appears in the Abstract and Figure 5: the Abstract quotes 390, the
ancestry-and-mass count, and Figure 5 is the plot explorer. It also read as if the asymmetry were
undisclosed; the paper prints 454 beside 522 in the Results, in Table 3's note and in Figure 2's caption,
and the caption names UGG and GGG as the two codons that reverse. That disclosure is why the
recommendation is to leave the column alone rather than move a dozen published numbers. Same lesson as
desk #193 the day before, now twice in two days: before a question says "the paper does X", open the
paper at that sentence.

**Every count in the question was recomputed from this build's own correlations table before it was
asked**, not quoted from the analysis README: 522 → 454 over 32 scopes, 214 → 165 all species, 89 → 72
ray-finned fish, 138 → 137 mammals, and Figure 2's twenty codons → eighteen. The README's figures held,
but the codon consequence was in none of them, and it is the one a referee would see first.

**The review's findings lived in a temp folder, and "findings 1, 2 and 14" meant nothing** (2026-12-16).
The methods review the maintainer commissioned returned fourteen findings; the repository kept only their
numbers, in the roadmap and the plan, and the text was in a session scratch folder that goes when the
session goes. Three of them were labelled his to settle and none had been asked. Both halves of that are
the same mistake as the sign check the day before: a number is not a record, and a label is not a
question. The findings are now `docs/METHODS_REVIEW.md`, each with a name a person can hold in mind, and
the three open ones are desk #210 and desk #214.

**Where to look when a past session's material is missing:** `/tmp`'s per-session scratchpads for this
repository still held the review's own output, so it was recovered rather than reconstructed from the
changelog's paraphrase. Anything a future question will rest on belongs in `docs/` the day it arrives.

**Two things the recomputation changed in the asking.** The review's counts predate the dataset change of
2026-12-10, so 357 reversals is 366 today and 1,678 direct passes is 1,603; and the caveat that matters —
511 of the 905 extra passes are cartilaginous fishes, where a shuffled lifespan rejects a third of the
time — survives on today's build too, which is what makes "print both" the recommendation rather than
"lead with the bigger number". The check that the script reads the table the way the paper does: its
"Both" comes out 808, Table 3's own figure.

**The third correction of the same shape in three days** (2026-12-16). Monday: a question said "the paper
withholds X" when the write-up did. Tuesday: a question's scope named the Abstract and Figure 5, which
carry neither number. Today: a question asked something the maintainer had decided three days earlier —
D24, "for tables - both" — which I would have seen by opening `docs/DECISIONS.md`, a file this seat is
supposed to read at every start. The pattern is not carelessness about the paper; it is asking before
reading the record. **Before filing anything on the desk: the paper's own sentence, then the decisions
file, then the counts recomputed on the build.** All three take about ten minutes together.

**The desk sweep is worth doing properly, not as a formality.** Five questions at term, and checking each
against the live state changed two of them: the taxonomy counts had moved from 39 families and 268 species
to 32 and 227 (the three named examples hold to the species), and question 49's item 2 had lost its reason
entirely, since the release-1 waterfall compares with the 2016 paper on 2016's own data, where the dataset
it offered would have been an approximation on ours. A withdrawal that repeats the question's month-old
numbers back at the person is worse than none.

**A lapsed default is recorded as a decision and marked weak**, the way D27 was: what it decides, that
nobody chose it, what was rejected, and what it leaves standing. D28 to D31 follow that shape.

**RM17's contact maps: the data exists, and copying it would have been wrong** (2026-12-16). The analysis
repository has per-residue tables for complexes I, III and V from H14's run, in the exact column shape this
repository's step reads, with row counts matching `CHAINS.tsv` — it would have taken one `cat` and a
regeneration. The check that stopped it: the same run's complex IV table is **not** byte-identical to our
committed one. The difference is in occupancy and identity to human, the two columns computed across the
species of the analysis, because the runs had different species. Appending would have put four complexes'
shares on two species sets in one table, and the page would have said nothing about it. The structural
columns are identical, as they must be, since they come from the solved structure.

**And the staleness I thought I had measured, I had not.** Comparing the committed table against today's
alignments gave a mean drift of 1.5 to 2 points and a handful of rows moved by nearly everything, which
looked like the figure-guard problem all over again. It is not established: `burial` computes those shares
over "species with an alignment, a tip on the dated tree and a lifespan record of usable quality", and I had
used every sequence in the alignment as the denominator. **A comparison with the wrong denominator is not a
measurement**, and it does not become one because its answer is plausible. The real check is a rerun, which
needs the current build in the analysis repository's inputs; its copy is the Hugging Face snapshot of
2026-11-30, older than the 2026-12-10 recomputation.

**The machine facts in the cluster analyses' README: what is actually true** (2026-12-16). I had written
down, as an unaddressed finding, that a tracked file of this public repository carries absolute cluster
paths, the account name and the cluster's host name, against the no-machine-facts rule. Two things came
out of checking it, and my first reading of each was wrong.

- **The rule I remembered is the analysis repository's**, whose gate refuses those three. But this
  repository's gate refuses the host name too: it stopped my own commit of this very note, for quoting a
  manuscript line. So the pattern list here is not silent about it.
- **Seventeen tracked files carry it all the same**, `CLAUDE.md` among them, where the maintainer's own
  quoted words name the host, and the cluster handoff, which he wrote and sent me. They are older than the
  gate's list, or were waived when they landed; nothing here passes them now.

The live manuscript round, v0.5, carries no machine fact at all — it was already dropped there — and the
account name never reached any manuscript file. What is left is the v0.2 to v0.4 supplements, frozen
rounds whose body text names the host beside a job id. Scrubbing the seventeen would rewrite a released
supplement and a document of the maintainer's own; leaving them keeps a private host name in a public
repository. That is a fork with a cost on each side, so it goes on his desk with "leave them" as the
default, not into a quiet edit of mine.

**A rule remembered without its scope is a rule about the wrong repository, and a gate is read, not
recalled.** I nearly reported "not a leak here" on the strength of seventeen files that merely predate the
list that would now stop them.

**An item named "put to the maintainer" had put five of its twenty-one calls to anyone** (2026-12-16, D33).
RM4 read as if the build 2 defaults were all with him and waiting. Reading each against the decisions file:
five were asked, three were settled elsewhere long ago, two are live work under other items, and **twelve
had never been asked at all** in a month, while every count in the draft was built on them. Nothing was
wrong with the twelve — each is the kind of call with no cost on the other side, and asking them now, one
by one, is exactly the stream of empty go-asks he has told seats to stop sending. What was wrong was an
item's own title claiming a thing it had not done.

**So: an item that says work went to the person names where it went, or it does not say it.** The same
shape as the "his call, not a seat's" lesson of 2026-12-15, one level up: there it was one call labelled
his with nothing on the desk, here a whole item. Both were found by reading the item against the ledger
instead of against its own summary line.

## Desk #80 and #81 lapsed into decisions (2026-12-21)

Both were filed 2026-11-21 and ran their thirty days unanswered, so each default is now the call, written
up as **D37** (the hibernating mammals stay unrun until the Dryad table is placed by hand) and **D38** (the
coevolution side keeps its species rule and reports "not assessed"). Both issues are closed and taken.

Earlier lines in this file still say "whether to amend the rule is desk #81" and "asked on desk #80"; they
record what was true when written. Read them with these two decisions beside them: nothing in either is
open any more, and no rule changed.

What stays live is one offer, not a question: if Anton ever downloads Heldstab et al. 2018's supplementary
table from https://datadryad.org/dataset/doi:10.5061/dryad.753d06g, the hibernation analyses run with no
rework — the table goes in the run clone's `data/input/hibernation`, `mitoage download hibernation` checks
its md5 against Dryad's own listing and refuses a wrong file, then array tasks 63 to 83, 111 and 112 are
resubmitted. Do not re-ask it on the desk; it has been asked twice and answered by silence.

## 2026-12-27: the cybrid harvest is closed (D39)

Desk #97, https://github.com/longevity-genie/desk/issues/97, ran out its term. The sections above that call the
harvest parked on it record what was true then. Closed in pipelines at dcc6e3c: the two rows moved into the
measurement table, 28 pairings testable where 29 were, nothing rerun. A readable copy of any of the nine papers
reopens it; do not re-ask on the desk.

The leak gate of the pipelines clone named a kit copy that had been pruned (0.1.195), so it refused the commit.
Repaired with `bin/leak-gate.sh install` from kit 0.8.19, run inside that clone. This clone's gate names 0.1.409,
which still exists; the same line repairs it when that copy goes.

Next desk questions to run out: #100 on 2026-12-28 and #116 and #126 at the turn of the year.

## 2026-12-28: the gene-rate question is closed (D40)

Desk #100, https://github.com/longevity-genie/desk/issues/100, ran out its term. The earlier results stay; the folders in
pipelines name the rule (66de745). The sections above that call the question open record what was true then. **A new job
file that calls `mitoport select` must pass `--anchor longest`**: the default is the older rule, and two runs of
December took it without saying so.

Next: desk #116 runs out about 2026-12-30 and #126 about 2026-12-31.

## 2026-12-29: the Zenodo question is on the desk

Desk #290, https://github.com/longevity-genie/desk/issues/290, default 2027-01-28: at submission. It asks for the date only. Once the
date is chosen, the step on the Zenodo website goes to the maintainer as a move of their own on the desk.

`bun test` beside the site build fails two slow tests at their 5-second limit (seen 2026-12-28; both pass alone).
Run side by side with `bun test --timeout 60000`.

## 2026-12-30: the coupling table question is closed (D41)

Desk #116, https://github.com/longevity-genie/desk/issues/116, ran out its term: the published table stays. **The comparison quoted
since 28 November was against the wrong file**, an exploratory run in the old run folder `mitoport/erc`; the published
table is the one whose SHA-256 `public/data/mitoport/mitoport.json` pins. Lesson: identify a published file by its
pinned checksum, never by a folder's name. "108 of 162" is wrong wherever it is still quoted: it is 108 of 108.

Next: desk #126 runs out on 2026-12-31; the weekly source check and the npm reminder are due on 2027-01-02.

## 2027-01-01: the alignment plan question is closed (D42)

Desk #126, https://github.com/longevity-genie/desk/issues/126, ran out its term on 2026-12-31: RM12 is parked and its next step is
the maintainer's. Do not re-ask it on the desk. The bird convergence result carries a caveat now (2 of 45 lineages on
unreliable records; pipelines f7b04d3).

Next: the weekly source check and the npm reminder on 2027-01-02. The next desk question to run out is #186 on 2027-01-12.

### Upstream check, 2027-01-02

| Source | Pinned | Found |
|---|---|---|
| RefSeq release | 237 | 238 still, last modified on 2026-11-13; D34 keeps the pin on 237 |
| AnAge | build 15 | "Build 15", current |
| FishBase | v26.06 | v26.06 is the newest version prefix, current |
| SeaLifeBase | v26.06 | v26.06 is the newest version prefix, current |
| USGS BBL | v2025.1 | "Version 2025", and all 719 records on the page equal the pinned file, in the same order: current |
| EURING | list of 2023-09-01 (Internet Archive's copy) | euring.org still leads to its maintenance page; nothing newer can be seen |

Nothing new, for the fifth week running. **How to settle USGS from now on:** the page holds its whole table in the HTML,
so compare its rows with the pinned CSV, cell by cell after unescaping and trimming spaces. Do not read the version
line, which never shows a point release. The pinned CSV was identified by its git blob id, 4aa4e22f, in the snapshot
`longevity-genie/mitoage-build2-sources`, where it is `usgs_bbl/longevity.csv`.

The npm reminder went out the same day: no secret, no `mcp-v*` tag, and npm answers 404 for `mitoage-mcp`.
Next of both: 2027-01-09.
