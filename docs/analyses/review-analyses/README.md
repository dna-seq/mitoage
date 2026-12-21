# A1: expected chance passes beside every count

Written by `bun run review-analyses calibrated`, from the calibration run's own per-scope tables in
`docs/analyses/pic-calibration/scopes/` (array job 6848358, run from c259f49 on the current build).
Never edited by hand. **Regenerated on 2026-12-13** under D23: the first run was job 6489844 from fb54cec on
build b6c6ec6, which six commits have since superseded, and on today's build the same code gives 808 "Both"
where that one gave 900. Every count below is the current build's. The analysis, and how each outcome would be read, were fixed before it ran:
`docs/REVIEW_ANALYSES_PLAN.md`, section A1.

## What the numbers are

A test passes **Both** when it passes the false discovery rate across species *and* its contrast test is
significant with the same sign. The calibration measured, per test, how often that contrast test rejects
under two nulls: lifespan replaced by a Brownian motion on the dated tree (`bm_reject`), and lifespan
shuffled across the scope's species (`perm_reject`). Under a null, a rejection falls either way with equal
probability, so about half of them carry the species-level sign. Summed over a scope's FDR-passing tests,
half the rejection rate is the number of **Both** passes chance alone would produce.

The plan expected the shuffle to be the upper bound and the Brownian null the lower one. In three scopes of
32 (parrots, catfish, flatfish) it is the other way round, so `calibrated-counts.tsv` prints both sums,
takes the larger as the upper bound, and says in `chance_upper_from` which null gave it.

**What these bounds do not cover.** They are the chance contribution of the contrast step alone, over the
tests that already passed the FDR. They take the FDR step's passes as given. A scope whose species-level
correlations are themselves inflated is not measured by this. Tests within a scope are correlated, so each
bound is a mean, not an error rate with an interval. And the two nulls bracket rather than estimate: the
shuffle destroys the phylogenetic signal real lifespan has, while the Brownian null assumes normal contrasts
of equal variance, which real lifespan does not have (`docs/PIC_CALIBRATION.md`).

Only **Both** gets a bound. `both_signflip`, `both_and_mass` and `pic_mass` are counted here as the
calibration tables give them, with no bound: the calibration recorded a null rejection rate for the contrast
t test only, and no joint null for the sign-flip or the mass-partialled test. That is said, not estimated.

## What it found

The reading was fixed in advance: an upper bound under a fifth of the observed count leaves that count
standing with the bound beside it; an upper bound at half the count or more means the count is not
interpreted. Between the two the plan fixed nothing, and the table says so rather than inventing a rule.

| Scope | Both | chance, Brownian | chance, shuffled | upper / Both | reading |
|---|---:|---:|---:|---:|---|
| all | 269 | 29.0 | 175.6 | 0.65 | not interpreted |
| Actinopterygii | 204 | 19.3 | 128.7 | 0.63 | not interpreted |
| Mammalia | 164 | 22.5 | 38.4 | 0.23 | between the rules |
| Aves | 54 | 15.0 | 30.7 | 0.57 | not interpreted |
| Carnivora | 35 | 1.8 | 2.1 | 0.06 | stands |

The plan expected the fish scopes to fail this reading. **The all-species scope fails it too**, and it is
the scope the abstract's headline count comes from. Five scopes of the 32 stand under the rule, six are not
interpreted, six fall between the rules, and 15 have no Both passes at all (14 because no test in them
passes the FDR at all; the cartilaginous fish have two FDR passes and neither survives the contrast test).
Summed over the scopes: 808 Both against 105 to 399 expected by chance.

**The bracket is wide, and which null is chosen decides the verdict.** For all species, the Brownian null
puts chance at 29 of 269 (11%, the count would stand) and the shuffle at 176 (65%, not interpreted). The
honest reading is the one the plan's rule gives — the count is not interpreted — with the reason stated:
not that chance explains it, but that this calibration cannot rule chance out, because the two defensible
nulls disagree by a factor of six. A2's phylogenetic permutation, which keeps lifespan's phylogenetic signal
while breaking its link to the feature, is the null that would narrow this; it is the next thing to run.

## One thing to settle in the manuscript

The comparison below was made against the calibration as it stood on build b6c6ec6, which is the build
Supplementary Table S1 itself was written from; it is kept as it was made, because comparing S1 with a
calibration of another build would compare two things at once. On that build S1's `fdr`, `both` and
`pic_mass` columns agreed with these files in all 32 scopes. Two columns did not:

- **`both_signflip`** differs by 1 to 3 in nine scopes, in both directions. That is what a p value estimated
  from 9,999 random sign flips does across two runs. Nothing to fix.
- **`all_three`** differs far beyond that: 238 against 41 for all species, 86 against 16 for the ray-finned
  fish. The manuscript defines All three as "Both, and partial correlation on body mass", which cannot
  exceed the count of tests passing the partial correlation — yet in four scopes S1's `all_three` is larger
  than its own `pic_mass`. **That one is not an error**, and the first version of this file said it might be,
  before `docs/manuscript/numbers.ts` was read. The two columns are different controls: **All three** is Both
  plus the *across-species* partial correlation on body mass (`partial_p_value`), **PIC + mass** is the
  *contrast* test with mass partialled out (`pic_mass_*`). They are not nested, so All three exceeding
  PIC + mass is expected. This file's `both_and_mass` uses the contrast control and is simply a different
  quantity from Table 3's All three, which is why it keeps a separate name.

**Reading that code did find something else.** The predicates in `numbers.ts` are

```
both = fdr && pic_p < 0.05 && sign(pic_r) == sign(pearson_r)
flip = fdr && signflip_p < 0.05 && sign(pic_r) == sign(pearson_r)
mass = fdr && pic_mass_p < 0.05 && sign(pic_mass_r) == sign(pearson_r)
all3 = both && partial_p < 0.05                              <- no sign check
```

Every column asks its third control to agree in sign with the species-level correlation — except All three,
which asks only that the partial correlation be significant. **68 of the 522 All three passes have a partial
correlation that is significant with the opposite sign**, 49 of them in the all-species scope. With the sign
check its neighbours use, All three is 454 across the scopes and 165 for all species, against the published
522 and 214.

It matters because of how the column is described: the Results say features "survive all three controls" and
"keeps its sign under all three controls", and for those 68 the third control reverses the sign. The two
sentences that make that claim about named features were checked against the build, and both survive — all 8
U-ending and all 8 C-ending total protein-coding codons that pass All three keep their sign, and of
Mammalia's 138 passes exactly one is opposite-signed (`codon:ND3:GGA`), which that sentence does not name. So
this is a counting problem, not a wrong claim about a named feature; the counts appear in Table 3, Table S1,
the Abstract and Figure 5.

One smaller thing beside it: this reading finds **8** total protein-coding codons ending in C passing All
three for all species, where the Results say 7 ("these 15 codons" implies 8 + 7). Whether the sentence counts
something narrower than the column is not settled here.

Nothing here patches any of it. Adding the sign check is one line with consequences for published counts, so
it is the maintainer's call.

## Which lost correlations are bounded, and which are simply inconclusive (B2)

`bun run review-analyses bounded`, from the same calibration tables and B1's `detectable.tsv`
(`docs/analyses/power-simulation/`, array job 6849848 from 2764a7d, on the same build as the calibration —
`bounded` now refuses the join unless both runs describe one population). For every correlation that passes the
false discovery rate across species and then fails the contrast step, the 95% Fisher interval of its
contrast correlation, on the df that test itself uses, against the smallest correlation that scope's
contrast test sees at 80% power.

**Which of B1's numbers the interval is read against.** The plan said "the scope's 80% detectable rho"
without naming a step, and B1 showed the two candidates are far apart: for all species the contrast test
sees 0.060 while the funnel's "Both" step needs 0.49, because "Both" also asks the contrast sign to agree
with the sign of the correlation across species, and that correlation is mostly ancestry. For a test that
really ran, that sign is not a coin waiting to be tossed: it is observed. The only step such a test failed
is the contrast one, so its interval is read against the contrast test's own size, and the funnel's number
sits beside it in the table.

The verdicts, over the 24 scopes the plan allows to be reported:

| | tests |
|---|---:|
| **bounded** — the interval excludes every effect the test could have seen | 745 |
| **inconclusive** — it does not | 651 |
| **significant on contrasts with the opposite sign** | 11 |
| the scope's test sees nothing up to 0.50, so nothing is bounded | 5 |

**The third row used to be inside the second** (the outside review's finding 13, fixed 2026-12-14). A test
the contrast stage rejected, with the sign opposite to the correlation across species, was given an
interval and counted with the rest of the lost population. It is not a test that failed for want of signal;
it is a result pointing the other way, and calling it inconclusive counted a finding as a negative. Eleven
of the reported tests are of that kind. **The bounded count does not move**: 745 before and after, so the
claim this file is built on never rested on them.

**These are smaller than this file first reported, and the reason is a fault of ours.** It said 893 bounded
against 528 inconclusive. Two things moved it: the build, regenerated under D23, and a mistake B1 made that
an outside review found. B1 read its 80% crossing off a straight line drawn through two grid points, where a
power curve is an S, and every scope's detectable size came out too large — for all species 0.074 where it
is 0.060, for mammals 0.124 where it is 0.115. A detectable size that is too large makes more intervals fit
inside it, so **the error ran entirely in the direction of ruling more out**. On the mammalian table alone,
as it stood, the corrected size moved 82 tests from bounded to inconclusive. `detectable.tsv` now carries
`rho80_pic_reject_t` beside the simulated value: the same quantity from the test's own distribution, which
shares no code with the simulation, and on the current run the two agree to a thousandth in the large scopes
(all species 0.060 and 0.060, mammals 0.115 and 0.114, birds 0.138 and 0.140, ray-finned fish 0.098 and
0.098).

**The plan's own rule removes the scopes that matter most.** B2 is reported only where under 10% of a
scope's tests reject with lifespan shuffled. That leaves out 8 scopes and 2,006 lost correlations — more
than the 1,412 reported — and among them all species (29% reject), the ray-finned fish (30%) and the birds
(11%). The largest reported scope is Mammalia: of its 747 lost correlations, 420 are bounded, 321 are
inconclusive and 6 are significant on contrasts with the opposite sign.

**How firm the bound is.** Mammalia's detectable size is 0.115 and the typical lost correlation's interval
reaches 0.111, so the bound holds by a margin of about four thousandths — a quarter of the margin this file
reported before the crossing was corrected, and the plainest statement of how much that correction cost.
The verdicts are a reading of where the intervals sit, not a sharp line; the per-test table carries each
interval so a reader can set the line elsewhere. Using B1's Brownian arm instead of its data arm changes 19
verdicts of 1,412.

**What "bounded" claims.** That an effect large enough for this scope's contrast test to detect is ruled
out — not that there is no effect. In a scope whose detectable size is itself large, "bounded" rules out
only a large effect and says nothing about a small one.

## The reversals the funnel discards

Added 2026-12-13 on the maintainer's word ("why the fuck you don't report sign changes if they are so
massive"). They were in the calibration's own summary all along, as `opposite_t` and `opposite_signflip`,
and nothing carried them forward: not Table 3, not Supplementary Table S1, not the first version of this
file. `calibrated-counts.tsv` now carries them beside "Both", where a reader of "Both" will see them.

Of the 1,174 tests that pass the false discovery rate across species **and** are significant on contrasts,
**808 carry the species-level sign and 366 reverse it**. 206 of the 366 are significant at p < 0.001.

| scope | Both | reversed | of those, p < 0.001 |
|---|---:|---:|---:|
| all species | 269 | 211 | 119 |
| ray-finned fish | 204 | 116 | 86 |
| birds | 54 | 28 | 1 |
| mammals | 164 | 6 | 0 |
| primates, rodents | 17 | 0 | 0 |

**The pattern is the point.** Where the correlation across species is largely shared ancestry — the big
mixed scopes — the contrast sign disagrees with it a third to a half of the time. Where the scope is
taxonomically tight, it almost never does. B1 measured the mechanism in simulation; this is the same thing
in the data.

**A reversal is not a null.** It is a relationship within lineages that runs against the one across
species. The funnel records it as a failure of "Both" and the paper counts it nowhere, which turns a
finding into an absence. Nothing here changes a published number.

*Settled 2026-12-21 (D36, desk #214).* The sentence above used to end "what to report of the 357 is the
maintainer's call", carrying a count from before the dataset change of 2026-12-10; on this build it is
**366**, as the table above says, and 357 belongs only to the pre-change build (finding 13 of
`docs/METHODS_REVIEW.md` still quotes it of that build, where it is correct). What to report is no longer
open: the maintainer answered "Option 2", so the reversal count joins Table 3 and Supplementary Table S1
themselves, and the direct correction (1,603 against 808, 905 failing the first gate, 511 of them
cartilaginous fishes) is written out in Supplementary Methods S10.9.

## The chance bound holds from below but not from above (A4, measuring A1's bound jointly)

Run 2026-12-14 from array job 6859147 at commit d115ec3, registered as A4 in `docs/REVIEW_ANALYSES_PLAN.md`
before its code, from the outside review's finding 5. `joint-chance.tsv`, and the per-scope counts in
`docs/analyses/pic-calibration/joint/`.

A1 estimates the chance "Both" passes by multiplying marginals: it sums, over the tests that passed the
across-species correction **in the real data**, each one's null contrast rejection rate, and halves the sum
for sign agreement. A4 measures the same thing jointly instead. For each of the null lifespan vectors the
calibration already draws — one per replicate, shared across every feature of a scope, so the dependence
between features is kept — it rebuilds the whole block: every feature's correlation across species, the
correction over that block, the contrast test on the same vector, and a count of the tests passing both
steps with the same sign.

**Two checks passed before anything was read.** The across-species path, run on the real lifespan,
reproduces the build's own p value on every one of the 15,905 tests. And the run reproduces all 32
committed calibration tables **byte for byte**, so nothing in the existing columns moved.

| scope | Both | A1's upper bound | measured, Brownian null | A1's reading | measured reading |
|---|---:|---:|---:|---|---|
| all species | 269 | 175.6 | **32.8 ± 13.8** | not interpreted | count stands |
| Actinopterygii | 204 | 128.8 | **26.2 ± 12.8** | not interpreted | count stands |
| Mammalia | 164 | 38.4 | 25.3 ± 11.3 | between the two rules | count stands |
| Aves | 54 | 30.8 | 25.8 ± 11.7 | not interpreted | between the two rules |

**The halving was not the problem; the choice of null was.** Under a Brownian null lifespan — one that
keeps phylogenetic structure — the measured joint count and A1's own Brownian product agree in the large
scopes within a standard deviation (all species 32.8 against 29.0, Mammalia 25.3 against 22.5). A1's lower
bound survives the objection, now measured rather than assumed.

**Under the shuffled null the joint count is essentially zero** — 3.7 summed over all 32 scopes, against
A1's 398.1 — because a shuffled lifespan destroys the correlations across species, so almost nothing
reaches the second step at all. A1's upper bound takes that null's *contrast* rejection rate while keeping
the real data's step-one passes: it describes a world that cannot occur, and it is five times the measured
count for all species. **It is also the number that was withholding the interpretation of the all-species,
ray-finned-fish and bird counts.**

**Three of the four largest scopes change side** under the plan's own rule (withhold when the bound reaches
half the observed count). `changes_side` in `joint-chance.tsv` names every one of them.

**What this does not do.** It does not re-label a test or change Table 3, and it does not by itself lift
the withholding: which bound the paper quotes beside its counts is the maintainer's call, and both are in
the table. Summed over all 32 scopes the measured Brownian count is 242.4 against A1's 105.3, because A1 is
conditioned on each scope's observed passes and is therefore zero in the many scopes that have none — a
second way in which it is not a bound of the same quantity.

## The body-mass step is mostly removing species, except where it is not (B4)

Run 2026-12-14 by `bun run mass-attrition`, registered in `docs/REVIEW_ANALYSES_PLAN.md` (B4) before its
code existed, from the outside review's finding 6. The funnel's last step partials log10 adult body mass
out of the contrasts — and silently drops every species with no mass, which in some scopes is most of them.
A correlation that dies there may have died of the covariate or of the smaller sample, and nothing we
published said which. Three tests per lifespan test answer it, differing in one thing each: the contrast
test on all species, the same test restricted to the species with a mass, and the adjusted test on exactly
those. The first pair is attrition, the second is adjustment.

**The gate the entry fixed passed:** the restricted and adjusted tests are built from one species list and
their contrast counts agree test by test, so the comparison is like-for-like. The run also reproduces the
calibration's own `m`, `mass_m` and `mass_r` on all 15,905 tests by a different code path, and its 4,226
tests past the false discovery rate are the build's published 4,226.

**Of the 539 FDR-passing tests that pass the contrast test and fail it adjusted, 446 — 83% — never
survived the restriction to mass-complete species.** They are lost to attrition, not to the adjustment.

| scope | species kept | lost at the mass step | to attrition | to the adjustment |
|---|---:|---:|---:|---:|
| all species | 63% | 228 | **205** | 23 |
| Actinopterygii | 28% | 189 | **186** | 3 |
| Mammalia | 99% | 39 | 2 | **37** |
| Aves | 93% | 26 | 21 | 5 |
| Siluriformes | 32% | 14 | 12 | 2 |
| Psittaciformes | 100% | 8 | 0 | **8** |
| Primates | 100% | 4 | 0 | **4** |

**The split follows the mass coverage, which is the finding.** Where masses are nearly complete — Mammalia,
Primates, Psittaciformes, Carnivora — the adjustment does the work it is supposed to do, and the result
stands as the paper reads it. Where they are not — the ray-finned fish at 28%, Siluriformes at 32%, all
species at 63% — the step is mostly deciding which species are in the test, and reading its losses as
"explained by body mass" is reading a sample change as a result. **The all-species scope, which carries the
headline counts, is in the second group.**

Beside that: **3,925 of the 15,905 tests have fewer than ten mass-complete species**, the production mass
test's own minimum, so for a quarter of the table the adjusted test is not run at all.

**This re-labels nothing.** Table 3's counts are untouched; B4 says what the last step's losses are made
of, and where the adjusted test should be reported with its retained-species count beside it.

## One contrast carries 1.3% of the passes, and the list is short enough to read (B5)

Run 2026-12-14 by `bun run review-analyses dominance`, registered as B5 in `docs/REVIEW_ANALYSES_PLAN.md`
before the readout. The review's finding 12: the contrast model assumes variances scaled as the branch
lengths say, and a very short branch gives a tiny variance and so a large standardised contrast, which can
carry a test by itself. **The calibration has measured this since its first run** — `max_share_of_cross_product`,
the share of the sum of |cx·cy| held by the single largest contrast — and nobody had read the column out.
So nothing is recomputed here.

Over the 15,904 tests that have the column, the median test holds **5% to 10%** of its cross-product in its
largest contrast, and **1,115 (7.0%) have one contrast over half**. Among the 4,226 tests that pass the
false discovery rate, it is **55 (1.3%)**, which by the threshold this entry fixed in advance is the "does
not explain the published counts" outcome. The 55 are listed in `contrast-dominance-tests.tsv` with their
scope, feature, contrast count and share, because a list that short is something a reader can check.

**One scope is the exception and the rule sends it the other way.** Chondrichthyes has two FDR passes and
**both of them rest on one contrast** (its median test holds 0.44), so by the entry's own third rule its
counts are reported with those set aside — which leaves it with none. Everywhere else the share is under
5%: all species 11 of 1,170, the ray-finned fish 37 of 769, Mammalia 1 of 911.

## The files

- `calibrated-counts.tsv` — A1: one row per scope, sorted by Both, with a final row marked `(sum over the
  scopes)`. That row is a sum, not an independent total: the scopes share species, and a feature is tested
  in every scope that has enough species for it, so one correlation is counted more than once.
- `bounded-scopes.tsv` — B2: one row per scope, with its shuffled-lifespan rejection rate, its detectable
  sizes, and whether it is reported and why. Every scope has a row, reported or not.
- `bounded-tests.tsv` — B2: one row per lost correlation in the reported scopes, with its interval, the two
  arms' detectable sizes, its verdict, and whether the other arm would read it differently.
- `mass-attrition-tests.tsv` — B4: one row per lifespan test, with its species counts before and after the
  mass requirement, the three tests side by side, which of them it passes, and what its loss is attributed
  to. Every test has a row, FDR-passing or not.
- `contrast-dominance-scopes.tsv` — B5: one row per scope, the median share of the largest contrast, the
  tests where it exceeds a half, and the same among the scope's FDR passes, with the entry's reading.
- `contrast-dominance-tests.tsv` — B5: the FDR passes resting on one contrast, one row each.
- `joint-chance.tsv` — A4: one row per scope, A1's two products beside the measured joint counts under
  both nulls, each bound's reading under the plan's rule, and whether the two disagree.
- `mass-attrition-scopes.tsv` — B4: one row per scope, with the median species kept, the tests under the
  mass test's minimum, and the losses split between attrition and adjustment.
