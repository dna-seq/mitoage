# Analyses that answer the v0.3 skeptic

A plan, written 2026-11-15. A1, A3, B1, B2 and C have run (A1, B1 and B2 on 2026-12-12, `docs/analyses/review-analyses/` and `docs/analyses/power-simulation/`; A3 is the PGLS column of Table 3 and S1); the rest has not. It answers the skeptical referee of round v0.3 (run
`20261115T132217Z-c1672440`), whose verdict on the paper as a regular research article was:

> its findings are a largely negative re-analysis whose counts come from an uncalibrated test, whose central
> negative reading has no power estimate and whose posed question is not answered; the positive result is
> modest. A version with calibrated counts, a power analysis and a like-for-like comparison with release 1
> could be reconsidered.

Three of the four points are fair, and the paper concedes each of them in its own words:

- **Calibration.** The Results report that, with lifespan shuffled, the contrast test rejects 29% of tests
  in all species and 22–33% in the fish scopes, yet the headline counts (900 "Both", 550 "All three") use
  that test (D10, D13).
- **Power.** The Discussion says the correlations lost on contrasts "mix those absent within lineages with
  those too weak to detect there". Nothing in the paper says which is which.
- **The question.** The Introduction poses two causes of the loss: sources that drift and differences among
  clades. The Discussion says "how much of that loss the re-derivation alone causes was not measured".

The fourth point, a modest positive result, is what the data give. It is not an analysis to run.

Each analysis below states, before it runs, what it computes, on which data, where it runs, and how each
outcome will be read. Those reading rules are fixed here so that the result cannot choose them.

## What already exists, and what is running

- `pipeline/pic-calibration.ts` and `pipeline/pic-calibration.sbatch`, in this repository. Per scope and
  per lifespan test, they compute: the contrasts; 1,000 Brownian-motion lifespans on the dated tree; 1,000
  shuffles of lifespan; a sign-flip p value; contrasts with body mass partialled out. The per-test results
  are in `docs/analyses/pic-calibration/scopes/` (`bm_reject`, `perm_reject`, `signflip_p`, `mass_r`,
  `mass_p`). Since b6c6ec6 they describe the build with the EURING birds (array job 6489844, run from fb54cec).
- The manuscript's `mitoage-pipelines` analyses on the build before and after the EURING birds
  (`slurm/manuscript-rerun.sbatch`; `results/euring/` at e1b862b there). B3 reads its tables from there.
- `mitoage-pipelines`, `src/mitoage_pipelines/longevity/power.py`: the smallest effect a test detects with
  80% power, read from the standard errors of the tests themselves (written for H2's column screen).
- Build 1 as published in 2015: the `build1/` folder of the Hugging Face dataset `longevity-genie/mitoage`,
  34 parquet files converted from the 2015 CSV export without changing a value. The base columns are
  complement-labelled (Supplementary Methods S5). The site pipeline's own copy is in `data/input/`, which is
  not in git (RM7).
- `pipeline/lib/stats.ts`: `picFast`, `signFlipPValue`, `partialContrastCorrelation`, and the Pearson and
  Benjamini–Hochberg code that Table 3 uses. Every analysis in this repository calls these, so that its
  numbers come from the same code as the table they qualify.

## A. Calibrated counts: how many of the 900 are expected by chance

The question is not whether the t test over-rejects; that is measured. It is how many of the headline
passes chance alone would produce, scope by scope, so that every count can be read against its own null.

**A1. Expected chance passes, from the calibration outputs. Run 2026-12-12**, `bun run review-analyses calibrated`, results and what they left open in `docs/analyses/review-analyses/README.md`. Laptop, minutes, TypeScript
(`pipeline/review-analyses.ts calibrated`). A test passes "Both" when it passes the FDR across species and
its contrast test is significant with the same sign. Under a null for the contrast test, chance alone
produces that second step with probability about half the test's null rejection rate. So, for each scope,
the expected chance passes among its FDR-passing tests are:

- **upper:** the sum of `perm_reject / 2`, under shuffled lifespan;
- **lower:** the sum of `bm_reject / 2`, under Brownian lifespan on the tree.

Both bounds are reported beside the observed count. The same goes for "All three" and "PIC + mass", using
the joint null where the calibration run recorded one, and nothing where it did not; this is said, not
estimated.

The two nulls bracket the truth rather than estimate it. The shuffle destroys lifespan's phylogenetic
signal, which real lifespan has. Brownian motion assumes normal contrasts of equal variance, which real
lifespan does not have (`docs/PIC_CALIBRATION.md`). Tests within a scope are correlated, so these
expectations are means, not an error rate with a binomial interval.

**A2. A calibrated per-test p value: phylogenetic permutation.** The cluster, an array job per scope,
TypeScript. Permute log10 lifespan among the tips with probabilities that favour close relatives (Lapointe
& Garland 2001), keeping the scope's phylogenetic signal in lifespan while breaking its link to the
feature. Then read each observed contrast r against those permutations: 9,999 per scope, shared by all its
features, as in `pic-calibration.ts`.

The permutation kernel's one parameter is chosen before any test is read: the value at which permuted
lifespan has the same Pagel's λ as the observed one, per scope. Check before use: the method was read from
memory of the literature, not from the paper. Read the paper, and if the kernel cannot be matched to λ,
say so and stop at A1.

Outcome: a `pic_perm_p` beside `pic_p_value` and `pic_signflip_p`, and its Both count.

**Run and stopped, 2026-12-13, by this section's own rule** (`docs/analyses/perm-kernel/`,
`bun run perm-kernel check`). The paper was asked for and not obtained — it is behind a login from this
machine — so the kernel was taken from a published implementation that cites it (evolqg's `PhyloMantel.R`)
and checked against Harmon & Glor's description of the same method, and is reported as second-hand. The
precondition then failed on the data: at the kernel's most phylogenetic setting the permuted lifespan keeps
a Pagel's λ of 0.016 where the observed is 0.972 for all species, and 0.023 against 0.985 for mammals.
**Of 31 scopes, 26 cannot reach their observed λ at any k; the only one that brackets it has an observed λ
of zero.** The weight `k − d/d_max` gives a close relative a constant advantage over an average one while
the mass is spread over n slots, so the phylogenetic pull falls like 1/n and the permutation is
asymptotically a plain shuffle — which A1 already has as `perm_reject`. **A2 therefore does not run, and the
gap it was to close stays open:** A1's two nulls disagree by a factor of six for all species and nothing
here narrows that. A kernel that falls off fast enough to survive 1/n would be a different method chosen
after seeing this table, so it is not chosen here; if one is wanted it gets its own entry, written first.

**A3. A second ancestry control over the whole table: PGLS with Pagel's λ.** Run (D18). The cluster, this
repository, TypeScript: `pipeline/lib/pgls.ts`, `pipeline/pgls-table.ts`, `pipeline/pgls-table.sbatch`, one
array task per scope. For every lifespan test of Table 3, on the test's species that have a place in the tree:

- the feature is fitted on log10 lifespan;
- it is fitted once more with log10 body mass added, on the species with a mass (at least 10, as for the
  partial correlation);
- λ is estimated by maximum likelihood each time.

The feature is the response, as in H1 and H11, so the model is not symmetric in the two traits as the
correlations are.

The plan first put A3 in `mitoage-pipelines` (Python, `pgls.py`, dense covariance, an estimated several
CPU-days). It moved here for two reasons:

- it then fits the very tests Table 3 counts, from the same feature code;
- PGLS with λ is contrasts on a tree whose internal branches are scaled by λ, so each likelihood is linear in
  the number of species. One scope takes about a minute, mostly spent recomputing the table.

The tree is pruned to the species fitted and rooted at their most recent common ancestor, as R's `phylolm` does
on a pruned tree, so λ does not scale a stem every species shares. `pipeline/tests/pgls.test.ts` checks it on
real data:
- against a dense GLS written independently in the test, at five values of λ;
- against the table's contrast tests at λ = 1, where the two models are the same;
- for the maximum of the likelihood, on a grid twenty times finer than the search.

Each check was confirmed by breaking the code it guards. Every run repeats the λ = 1 comparison on every test,
and a task that finds a difference fails.

**How each outcome is read:**

| If | Then |
| --- | --- |
| The upper chance bound is a small part of the observed count (under a fifth) in a scope | That scope's count stands as printed, with the bound beside it |
| The upper bound reaches half the observed count or more | That scope's count is not interpreted; the text says so (the fish scopes are expected here) |
| A2 or A3 agrees with the sign-flip count within 10% overall | The sign-flip column is confirmed by an independent null, and the text says so |
| A2 or A3 differs from both the t test and the sign-flip count | All three are reported; none is promoted without the maintainer |

Which count leads the abstract and Table 3 is settled (D16, question 1 below): the t test, as D10 and D13
have it, with A1's chance bounds beside every count.

**A4. Is A1's chance bound a bound?** Added 2026-12-14 from finding 5 of the outside review, and written
before any of its code. The cluster, an array task per scope, an extension of `pic-calibration.ts`.

A1 multiplies marginals: it takes the tests that passed the across-species correction **in the real data**,
sums each one's null contrast rejection rate, and halves the sum for sign agreement. Two assumptions sit in
that arithmetic and neither is tested. **The halving assumes the contrast sign is independent of the
across-species sign**, which selection on a large across-species correlation, computed from the same
species and the same values, need not leave true. **And taking the larger of two differently specified
nulls does not make an upper bound** of either. This matters because A1's figure is what makes the write-up
withhold interpretation of 292 all-species findings, 221 ray-finned-fish and 55 bird ones; if it is
pessimistic, those are withheld for nothing, and if it is optimistic, the counts are worse than reported.

What A4 does instead, for each of the null lifespan vectors the calibration already draws (one per
replicate, **shared across every feature of a scope**, so that the dependence between features is kept):
recompute every feature's across-species correlation and p value against that null lifespan, rerun
Benjamini-Hochberg over the scope's whole block, compute the contrast test on the same null vector, and
**count the tests that pass both steps with the same sign**. The mean over replicates is the expected
"Both" count under that null, measured jointly rather than as a product of two marginals. Reversals are
counted in the same pass, since the sign question is the one at issue.

**The check that decides whether anything is read**, fixed here: the same simulation must reproduce A1's
own marginal inputs on the same replicates — each feature's null contrast rejection rate, to within
simulation error. If it does not, the two are not measuring the same null and the joint count says nothing
about A1's; the run reports that and stops.

**How each outcome is read:**

| If the joint count is | Then |
| --- | --- |
| close to A1's figure (within its own replicate error) | A1's arithmetic survives the objection, and the scopes it withholds stay withheld on the same ground, now measured rather than assumed |
| above A1's figure | A1 was optimistic: the withheld scopes stay withheld, and any scope whose bound was under a fifth of its count is checked again against the measured number |
| below A1's figure | A1 was pessimistic, and the withholding is reported as what it is — the counts it withholds are given, with both the assumed and the measured bound, and which scopes change side is named |

Nothing in Table 3 is re-labelled by A4 either; it decides what is said beside the counts, not what they
are.

## B. Power: separating "absent within lineages" from "too weak to see"

**B1. Detectable correlation per scope, by simulation.** Run 2026-12-12 (array job 6837006). Laptop or the cluster, TypeScript, an extension of
`pic-calibration.ts`. The species, tree and masses are each scope's own. Two models:

- **Model-based:** feature and lifespan evolve as bivariate Brownian motion on the scope's tree with
  evolutionary correlation ρ.
- **Data-based:** the observed log10 lifespan is kept, and the feature is simulated as β × lifespan plus
  Brownian noise on the tree, with β set so that the expected contrast correlation is ρ. This keeps the
  heavy-tailed lifespan contrasts (the *Dipturus*/*Zearaja* pair) that make the fish scopes over-reject.

The grid is ρ ∈ {0.05, 0.10, 0.15, 0.20, 0.30, 0.50}, with 1,000 replicates each. The output is the power
of each step of the funnel (FDR across species at the scope's own threshold, the contrast t test, sign-flip,
PIC + mass), and the smallest ρ each step detects with 80% power.

**B2. Bounded or inconclusive, test by test.** Run 2026-12-12; the interval is read against the contrast test's own detectable size, not the funnel's, for the reason in `docs/analyses/review-analyses/README.md`. Laptop, from the correlation table. For every correlation
that passes the FDR and fails on contrasts, take the 95% interval of its contrast r (Fisher z on m − 1
contrasts). Then:

- **bounded:** the interval excludes |r| ≥ the scope's 80% detectable ρ from B1, so an effect of a size the
  test can see is ruled out;
- **inconclusive:** the interval does not exclude it.

The interval inherits the t test's miscalibration, so B2 is reported only in scopes whose shuffle rejection
rate is under 10% (Mammalia, Reptilia, and most orders), and the text says which.

**B3. Could the retests have seen the published effects? Run 2026-12-14** as H51 of `mitoage-pipelines`
(`mitoage longevity retest-power`, results and what they leave open in `results/h51-retest-power/README.md`,
entry and verdicts in its `docs/HYPOTHESES.md`). Two departures from the text below, both written into the
entry before the code: the tables read are `results/nd6-patch/`, the run the manuscript actually reports,
with `results/euring/` read beside it and every claim agreeing on both; and a claim whose published effect
**we could not read** is reported as "effect not read" with no verdict, which is not the "not comparable"
this plan reserves for a paper that gives no usable effect. Three of the five papers are closed to the
machine the analysis runs on. Laptop, `mitoage-pipelines`, an extension of
`power.py` from H2 to H1 (amino acids), H7 (rates), H8 (repeats and motifs) and H12 (contacts,
hydropathy). It reads each test's standard error from its own table, gives the smallest effect detectable
with 80% power, and sets that beside the effect each source paper reports, in the same units:

| Claim | Source |
| --- | --- |
| Cysteine | ref. 30 |
| Methionine | ref. 31 |
| Threonine | ref. 33 |
| Protein evolution rate | ref. 16 |
| Inverted repeats | ref. 18 |

Each published effect is taken from the paper's own text or table, with the quoted passage recorded. Where
a paper gives no effect in usable units, the row says "not comparable", and no effect is converted by
assumption.

**How each outcome is read:**

| If | Then the retested relationship is |
| --- | --- |
| The published effect lies above the smallest detectable effect, and our interval excludes it | Not detected, with power: a negative result |
| The published effect lies below the smallest detectable effect | Inconclusive: the test could not have seen it |
| The test may be biased towards the null (H7's saturated dS) | Inconclusive whatever the power, unless D below is run |
| The answer depends on the model of ancestry (H1: PGLS against random intercepts) | Inconclusive, with both answers given |

These verdicts fill the "verdict" column of the main-text table of retested relationships, which replaces
the subsection-long walk through each retest. The analyses run and not reported (S12.5: RELAX that did not
reproduce, Coevol that did not converge) get a third verdict: not assessed. They stay in the supplement.

**B4. What the body-mass adjustment costs: attrition, or adjustment?** Added 2026-12-14, from finding 6 of
the outside review the maintainer commissioned, and written before any of its code. Laptop, this
repository, an extension of `pic-calibration.ts`. The mass-adjusted contrast test is the funnel's last
step, and it does not only add a covariate: it **changes the species it is computed on**, because a species
with no adult mass drops out. The review's medians show how unevenly — all species 2,211 species falling to
1,386, ray-finned fish 827 to 235, Cypriniformes 127 to 21, Bivalvia 35 to none — so a correlation that
survives the contrast test and dies at the mass step may have died of the covariate or merely of the
smaller sample, and nothing we publish currently says which.

Three contrast tests per lifespan test of the calibration, side by side:

1. the contrast test as it is now, on every species with the feature and a lifespan;
2. the same test, unadjusted, **restricted to the species that also have an adult mass**;
3. the mass-adjusted test, on exactly those species.

1 against 2 is attrition. 2 against 3 is the adjustment itself. Nothing else differs between them.

**The check that decides whether anything is read**, fixed here: 2 and 3 must be computed on identical
species, which means an identical contrast count per test. They are built from one species list, so a
disagreement is a bug in the construction and not a result; the run reports it and reads nothing.

**How each outcome is read**, of the FDR-passing tests that pass the unadjusted contrast test and fail the
mass-adjusted one:

| If the share that already fails at step 2 is | Then |
| --- | --- |
| most of them | the mass step is mostly removing species, not signal, and the paper says so wherever it reports the adjusted test; the funnel's last step is reported with the retained-species count beside it |
| few of them | the adjustment is doing the work it is supposed to do, and the current wording stands |
| different between scopes | that is the finding, and the per-scope table is the result, with the fish and amphibian scopes named |

Reported per scope: species retained at step 2, the tests falling under the production minimum of the mass
test, and the three verdicts above. **No test is re-labelled by this analysis**: it explains the funnel's
last step, it does not replace it, and Table 3's counts are untouched whatever it finds.

**B5. How often does one contrast carry the test?** Added 2026-12-14 from finding 12 of the outside
review, before its readout. The review's point is that the contrast model assumes evolutionary variances
scaled as the branch lengths say, and a very short branch gives a tiny variance and so a large
standardised contrast, which can carry a test on its own. **The calibration already measures this** and
nobody has read it out: `max_share_of_cross_product` is the share of the sum of |cx·cy| that the single
largest contrast carries, written for every test since the first calibration run.

So B5 is a readout, not a run: per scope and over the table, the distribution of that share, the count of
tests where one contrast carries more than half, and the same count among the tests that pass the false
discovery rate. Each such FDR pass is listed with its scope, feature, share and contrast count, because a
list of a few dozen is something a reader can check and a percentage is not.

**How each outcome is read:**

| If, among the FDR passes | Then |
| --- | --- |
| under 5% have one contrast over half | single-contrast dominance is not an explanation of the published counts, and the readout says so with the list of the few that do |
| 5% to 20% | the affected tests are named in the supplement and their verdicts carry the share beside them |
| over 20% | the headline counts are recomputed with those tests set aside, and both counts are reported |

The threshold of a half is this entry's, fixed here: with m contrasts, an even test gives each about 1/m,
so one contrast holding more than all the others together is the plain statement of "this test rests on
one node". **This re-labels nothing by itself**; what it does is decide whether the paper owes the reader
a sentence about it.

## C. Like-for-like with release 1: where the correlations went

Run 2026-12-13 (`docs/analyses/release1-compare/`). The 903 species the table below expects are 885: 19 of release 1's accessions are not in build 2 at all, besides the 19 build 2 retired.

The decomposition is done on the species that are in both releases and still live: 903 of the 922 (19 are
retired), renamed species joined by their release-1 id. Each step changes one thing. The order is fixed
here and reported in both directions:

| Step | Values | Lifespans | Species | Scopes | Test |
| --- | --- | --- | --- | --- | --- |
| C0 | release 1 | release 1 | 922 | the 2016 scopes, families included | the 2016 rule (p < 0.05, no correction, as far as the 2016 paper says) |
| C1 | release 1 | release 1 | 903 | Table 3's (≥ 20 species, class and order) | the same |
| C2 | build 2 | release 1 | 903 | Table 3's | the same |
| C3 | build 2 | build 2 (AnAge only) | 903 | Table 3's | the same |
| C4 | build 2 | build 2 (AnAge only) | 903 | Table 3's | + FDR, + contrasts, + mass: the funnel |
| C5 | build 2 | build 2 | all of `anage_only`, then `default` | Table 3's | the funnel (Table 3 itself) |

- **C0** asks whether the 2016 count of "more than 3,780" can be reproduced from the release it came from
  (NOTES.md, Q2). If it cannot, the comparison starts at C1, and the text says the 2016 count was not
  reproduced and by how much it differs.
- **C1 to C2** is drift in the mtDNA values alone. **C2 to C3** is drift in lifespan.
- **C3 to C4** is what the controls remove from the same species and the same data. The funnel is also run
  on release 1's own values (C1 + controls on the pruned tree), so that "release 1 would have lost the
  same share to contrasts" can be said or refuted directly.
- **C4 to C5** is what the new species add.

Strand: release 1's base columns are complement-labelled (S5). They are relabelled to build 2's
convention before any comparison, using the rule `mitoage-pipelines` documents in `BUILD2_REPRODUCTION.md`.
GC content and the GC/AT balance's magnitude are unaffected, the balance's sign flips, and codon usage
needs checking before use. Features that release 1 does not have (the extended features) are left out of
every step, so the feature set is the same throughout.

Where: laptop, TypeScript (`pipeline/review-analyses.ts release1`), reading release 1 from the Hugging Face
`build1/` folder, so that it does not depend on `data/input/` (RM7). It calls the correlation and PIC code
of `pipeline/lib/stats.ts`, the code behind Table 3. Light: about 1,400 features over about 30 scopes per
step, which is what one site build computes. Sign-flip p values are computed for C4 only.

**How each outcome is read:** the answer is a waterfall from C0 to C5, in counts and shares, and the text
reports the largest step as the main cause. No outcome is preferred. If the controls on release 1's own
values remove the same share as on build 2's, then drift did not cause the loss, and the paper says so
plainly, though it weakens the story about drifting sources.

## D. Not asked by the skeptic, needed for one verdict

**D1. The rate of protein evolution with a model that lets rates vary across sites.** H7's relative-rate
test uses Nei–Gojobori distances, whose dS exceeds 1 in 24% of the pairs. Galtier et al. (ref. 16) explain
earlier opposite results by exactly such methods. Without a codon model (HyPhy or PAML, rate variation
across sites, on the same 339 sister pairs or on branch lengths fitted on the dated tree), H7's verdict
stays "inconclusive". Whether to run it is question 3 below. The cluster, `mitoage-pipelines`.

## Order, places and outputs

1. Start from the EURING build's calibration (b6c6ec6) and the pipelines' rerun (e1b862b there), so that every
   number below is on the EURING build. The cluster pulls `main`; no code goes there that is not on `main`.
2. **A1, B2, C** on the laptop, from this repository. All three read only the committed build and the
   calibration outputs.
3. **B1 and A2** on the cluster, one array job per scope from a commit on `main`. Results come back as their own
   commit, naming the commit they ran from.
4. **B3** on the laptop, `mitoage-pipelines`, from the tables of `euring-rerun`. Ran 2026-12-14 as H51
   there, on the nd6-patch tables with the euring ones beside them; two of its five rows wait on papers
   this machine cannot open.
5. **A3** on the cluster (D18): ran on 2026-11-15 (array job 6490080, `docs/analyses/pgls/`) and is a column of Table 3
   and S1 (D19). **D1** only if the maintainer says yes.
5a. The arms added on 2026-12-14 from the outside review, each registered before its code: **A4** on the
   cluster, as an extension of the calibration's own array job, because it needs that job's null
   replicates; **B4** and **B5** on the laptop, B4 from the committed build and B5 a readout of a column
   the calibration has always written. All three ran the day they were registered.
6. Results go to `docs/analyses/review/`, with a README naming the commit, the job ids and the cluster
   paths, and into `docs/ANALYSIS_FINDINGS.md`. The manuscript changes in the next round (v0.4): the
   chance bounds in Table 3 and S1, a "Where the correlations went" subsection from C, the table of
   retested relationships with its verdicts, and a Discussion that reports bounded results as bounded.

Each new function gets a test that runs it on real data and is checked by breaking the code it guards
(`CLAUDE.md` §2). For B1, a simulated ρ = 0 must give 5% rejection under the model-based arm, as
`pic-calibration.ts` already shows for Brownian lifespan.

## Questions for the maintainer

1. **Which count leads.** Answered 2026-11-15 (D16): "t test + chance bounds". The t test stays the
   headline, as D10 and D13 have it, and A1's chance bounds go beside every count. Rejected: a calibrated
   count as the headline, and all counts side by side with no headline.
2. **A3: PGLS over the whole table.** Answered 2026-11-15 (D18): "Yes, run PGLS". Rejected: leaving the
   answer to "uncalibrated" to A1 and A2 alone.
3. **D1: the rate test with a codon model.**
   - (a) Run it. A day or two on the cluster, plus a tool to set up.
   - (b) Label H7 "inconclusive" and say why. **Recommended for the next round,** since it costs nothing and
     is accurate. Then (a) when there is time.
