# The commissioned methods review, and what became of each finding

The maintainer, 2026-12-13, in his words: "I think we have too many negative results so far, maybe we
can have flaws in what we do ... mistakes that led to too much negatives". A second model family was
asked to find mistakes that would **manufacture** negative results, with the rule that a finding it
could not point to in the code was not a finding. It read the correlation step behind Table 3, the
statistics library, the null calibration, the power simulation, the review analyses and the two
READMEs that say what their numbers mean, on a copy of the committed code, and recounted the
calibration's 15,906 lifespan tests itself rather than taking our tables on trust.

It returned fourteen findings. This file keeps them, because until now they existed only as numbers
in `docs/ROADMAP.md` and `docs/REVIEW_ANALYSES_PLAN.md` ("findings 1, 2 and 14"), which no one could
read and no one could put to the maintainer. Each has a name here; the number stays for the
cross-references already written. The counts in the "what it measured" lines are the reviewer's own,
taken from the calibration tables of that day, and where our later runs measured the same quantity
the answer is under "what became of it".

What it found, in its own summary: two substantial ways the analysis manufactures negatives, one way
it overstates how conclusive those negatives are, and a contrast algorithm that is correct.

---

## Still open: the paper's own design

### 1. The same-sign requirement discards real associations (major)

The contrast test is already two-sided; requiring the contrast correlation to carry the sign of the
across-species correlation adds a condition that the question "is this feature associated with
lifespan once ancestry is accounted for" does not need. An association between clades and one within
the tree can legitimately point opposite ways.

*What it measured:* 357 of the 1,257 contrast-significant tests are discarded by the sign rule, 202
of them at contrast p < 0.001; 41% of the all-species passes, 34% of the ray-finned fish, 35% of the
birds, 4% of the mammals. At a true evolutionary correlation of 0.10 the all-species arm detects it
99.6% of the time on contrasts alone and 47.7% through "Both".

*Recomputed on the current build* (2026-12-16, from `dist/data/correlations.parquet`, the same code path
that gives Table 3 its 808): of 1,174 correlations past the false discovery rate and significant between
lineages, 808 agree in direction and **366 reverse**, 206 of them at p < 0.001 — all species 211 of 480,
ray-finned fish 116 of 320, birds 28 of 82, mammals 6 of 170. The reviewer's 357 was measured before the
curation review's dataset change of 2026-12-10; the committed `calibrated-counts.tsv` already holds today's
figure scope by scope.

*What became of it:* half acted on. The reversals are now counted and reported beside "Both"
(2026-12-13, `calibrated-counts.tsv`), after the maintainer's "why the fuck you don't report sign
changes if they are so massive", and the power simulation measured the same cost independently:
"Both" needs an effect of about 0.49 before it reaches 80% power, against 0.060 for the contrast test
alone. **Half of the reviewer's main point is already settled**: shown that measurement on 2026-12-13, the
maintainer answered "for tables - both" (D24), so the headline stays and the measurement is reported in the
text beside it. What is **not** acted on is the rest of it — that the reversals should be reported. **They are reported
nowhere in the paper**: not in the text, not in Table 3 or Supplementary Table S1, and a reader cannot
derive them, because the contrasts column counts every test rather than those past the false discovery
rate. Put to the maintainer with findings 1 and 2 together as desk #214,
https://github.com/longevity-genie/desk/issues/214; its default on silence is that the supplement gains
both numbers and the body text and both tables stay as they are.

### 2. The across-species screen gates discovery on the wrong test (major)

A correlation must pass the across-species Pearson correction before its contrast test is looked at.
Pearson and contrasts answer different questions, so ancestry can cancel an association across
species and prevent the discovery of a real one within the tree.

*What it measured:* applying the same correction directly to the contrast p values, within the same
scopes, gives 1,678 passes against the present 900, of which 903 fail today's first gate. Its own
warning: 509 of those 903 are in the cartilaginous fish, where a shuffled lifespan rejects 32.7% of
the time, so they are candidates for investigation, not discoveries.

*Recomputed on the current build* (2026-12-16, with the repository's own correction function): applying
the correction directly to the between-lineage p values, within the same scope blocks, gives **1,603**
passes against the 808 the paper counts, of which **905** fail today's first gate. The reviewer's caution
holds on today's build too: **511 of those 905 are in the cartilaginous fishes**, where a shuffled
lifespan rejects 32.7% of the time, so they are candidates for investigation, not discoveries.

*What became of it:* nothing to the paper, and it is the same decision as finding 1 — what the paper's
funnel is for. Neither is a defect to repair. Both are desk #214,
https://github.com/longevity-genie/desk/issues/214, which was narrowed the day it was filed: D24 had
already rejected leading with the direct test, so what is left is only **where** these two numbers are
printed, the supplement alone or the tables as well.

### 14. The All three column has the opposite bias, and inflates counts

The one finding that runs the other way: the across-species partial correlation on body mass is
required to be significant but not to agree in sign, where every neighbouring column requires
agreement.

*What it measured:* with the sign check, All three falls from 522 to 454, and from 214 to 165 for
all species.

*What became of it:* confirmed on the current build and put to the maintainer as a question, with its
real scope — desk #210, https://github.com/longevity-genie/desk/issues/210. Its default on silence is
that the column keeps its present rule, which the paper already discloses in three places.

---

## Acted on and finished

### 3. The power run and the calibration were two different populations (major)

The bounded-negative analysis joined power estimates to calibration rows by scope name alone, and the
two had different species: all species 2,146 simulated against a calibration median of 2,211, and the
sample sizes differed in 19 of 32 scopes. A smaller simulated population raises the detectable effect
and so makes it easier to call an interval bounded.

*What became of it:* fixed and rerun on one build, and the join now refuses tables that are not of the
same population (2026-12-13).

### 4. Linear interpolation exaggerated the detectable effect (major)

The power grid was too coarse where the power curve is steepest, and the code interpolated linearly
across it. The reviewer recomputed the same quantity from the non-central t distribution with 300,000
draws per sample size: all species 0.0604 against our 0.074, mammals 0.1136 against our 0.124.

*What became of it:* fixed in the same rerun, and our own simulated value now agrees with the
analytic one to a thousandth: all species 0.060, mammals 0.115. The bounded count fell from 893 to
745 and mammals from 502 to 420 — the reviewer predicted "approximately 420" before we reran.

### 5. The chance bound was not a bound (major, interpretative)

The upper bound on chance passes took the tests that passed the across-species correction **in the
real data**, summed their null contrast rejection rates and halved them for sign agreement: a real
selection at step one, a null at step two, and an independence assumption between two signs after
selecting on one of them.

*What became of it:* measured jointly (A4, 2026-12-14): every feature's correlation against a null
lifespan, the correction rerun over the whole block, the contrast test on the same vector, the null
vectors shared across a scope so the dependence between features is kept. The halving was never the
problem; the choice of null was. Under a Brownian null the measured count and the assumed one agree
within a standard deviation; under the shuffled null the measured joint count is 3.7 summed over 32
scopes against the assumed 398. Which bound the paper quotes is desk #193,
https://github.com/longevity-genie/desk/issues/193.

### 6. Missing body masses lose species, not only significance (major in some taxa)

The last step of the funnel partials body mass out and drops every species without a mass, which the
paper reported as one operation when it is two. Retention: all species 63%, ray-finned fish 28%,
amphibians 16%, bivalves 0%.

*What became of it:* separated into three tests per result (B4, 2026-12-14). Of the 539 tests that
pass unadjusted and fail adjusted, 446 never survived the restriction — so where masses are nearly
complete the adjustment does what it is meant to, and where they are not, the step is mostly choosing
which species are in the test. The scope carrying the headline counts is in the second group.

### 7. The simulated funnel was not sequential (the README said it was)

Three of the steps were conditioned on the first alone, not each on the one before, and the
simulation never computed the across-species partial correlation that Table 3's All three uses.

*What became of it:* fixed; the sequential funnel is now its own column and both READMEs say what
each column is. It turns out partialling body mass out of the contrasts costs almost nothing once the
sign agrees.

### 9. The frozen cutoff silenced fourteen scopes

The simulation froze the real data's correction cutoff, so a scope where nothing passed had no cutoff
and every synthetic feature failed however strong it was — exactly the small scopes the question
"could this scope have found anything?" is about.

*What became of it:* fixed by letting a simulated p value take a real feature's slot and rerunning
the correction over the block. All fourteen now answer, and all fourteen answer the same way: no 80%
power at any correlation up to 0.50. They are not scopes of unknown power but scopes with no power.

### 12. A very short branch can carry a contrast test

Dividing by the square root of the summed variances is correct under Brownian motion, but a tiny
branch with measurement error in it can make one contrast dominate. The calibration's own numbers:
the median largest contribution is 43% in the cartilaginous fish and 62% in the skates and rays.

*What became of it:* read out of the calibration, which had measured it since its first run (B5,
2026-12-14). 7.0% of all tests have one contrast holding more than half the cross-product, and among
the tests past the false discovery rate 1.3%, which by the threshold fixed in advance is the "does
not explain the published counts" outcome. The 55 are listed individually. The cartilaginous fish are
the exception and are reported with their two passes set aside, which leaves them none.

### 13. A significant reversal was being counted as a negative result

The bounded-negative population treated a contrast test significant with the opposite sign as a
failure for want of signal, so the 357 reversals sat inside the 3,396 "lost" tests.

*What became of it:* fixed; eleven of the reported tests were of that kind, inconclusive fell from
662 to 651, and bounded is unchanged at 745 — so the claim the analysis rests on never rested on
them.

---

## Checked and found sound

### 8. The multiple-testing block is defensible, and its choice is not what loses the results

Sorting, ranking, the reverse cumulative minimum and the restoration of order are all correct.
Correcting across all 15,906 lifespan tests instead gives 928 passes against 900, and separate
families by feature kind give 908. The reviewer's own caution: across-species p values that treat
species as independent are badly calibrated under shared ancestry, and no correction repairs invalid
input p values — which is findings 1 and 2 again.

### 10. The contrast algorithm is correct, including the branch-length adjustment

Checked against Felsenstein's recurrence line by line: the contrast, the ancestral estimate and the
variance propagation are all present, a node with one surviving descendant accumulates its branch
length, and the through-origin correlation uses the right degrees of freedom. The fast path calls the
same code, so there is no second implementation to diverge. This agrees with our own comparison
against R's `ape`.

*Its fixtures are written* (2026-12-16, `pipeline/tests/stats.test.ts`). Each is a relationship between
two trees that must behave alike, computed at run time rather than stored: a tip with no value leaves its
sister hanging from the grandparent with the branch lengths added; a node with one child is transparent,
its length added to the child's; two sisters at distance zero make no contrast and stand in as one tip at
their mean, and the contrast they do not make is a real one, since the same tree with the shortest
positive branches yields one more. A fourth checks that the plain and the compiled implementations read
all three shapes alike. Each was confirmed by breaking the code it guards and watching it fail: dropping
the branch accumulation, letting the zero-length pair through as a contrast, and taking a missing value
as zero.

### 11. No shrinkage in the correlations; the partial correlation has a numerical weak spot

Pearson's normalisation is standard and the simulation's scaling is not an inadvertent second
standardisation. The denominator of the partial correlation can cancel when a feature is nearly
perfectly correlated with body mass; exact degeneracies already return nothing. The reviewer found no
systematic attenuation and said the calibration does not store enough to count unstable cases.

*The cross-check is written, and it found the weak spot is real* (2026-12-16,
`pipeline/tests/stats.test.ts`). The contrast version already had one — it is tested against the
correlation through the origin of the residuals on the mass contrasts — so what was missing was the
across-species partial correlation, which is the third control of the All three column. Computing it a
second way, by fitting the covariate out of each trait and correlating what is left, agrees with the
formula **to twelve digits** on ordinary data. With a covariate that explains all but a part in 10^13 of
a trait, the two part company in the fourth significant figure (0.07209 against 0.07221 on the fixture),
which is the cancellation the reviewer pointed at, made visible instead of argued about. An exact
degeneracy returns nothing rather than a large number, both ways stay finite and of one sign near it,
and the sign is what the funnel's verdict rests on.

*The count is now made, and it is zero* (2026-12-20). The component correlations were recomputed across
species on the committed build, over the same species, scopes, filters and minimum the build itself uses
(`pipeline/steps/correlations.ts`), for all **11,940 rows that carry a partial correlation, in 32 scopes**.
The denominator that can cancel is √((1 − r²(feature, mass)) · (1 − r²(lifespan, mass))):

| | value |
|---|---|
| smallest denominator anywhere in the table | **0.2493** (Acipenseriformes, D-loop size, 13 species) |
| largest \|r(feature, mass)\| anywhere | 0.894 |
| largest \|r(lifespan, mass)\| anywhere | 0.831 |
| rows with a denominator at or below 0.1 | **0** |

So the weak spot is real in the arithmetic and empty in this table: nothing sits within an order of
magnitude of where the two ways of computing it part company, and the fourth-significant-figure
disagreement measured on the fixture needs a covariate explaining all but a part in 10^13. The
reviewer's "unstable cases uncounted" is answered: there are none to count. The run also reports the
fifteen smallest denominators, all in the two smallest scopes, where few species and a strong
mass-lifespan relation naturally crowd the divisor; none is near cancelling.

*What the count turned up instead, and it is a defect:* **a feature that is constant within a scope is
not reliably dropped.** `pearson` returns NaN only when the sum of squared deviations is exactly zero,
and for a constant whose value is not exactly representable in binary (0.053, say) the rounding leaves
a positive sum, so the function returns a correlation of about 1e-16 instead. Whether a constant feature
is excluded therefore depends on how its value happens to round. On this build **46 rows of 2,135
constant-feature rows slip through**, across 20 (scope, trait) blocks. Each is meaningless (p ≈ 1), but
each enlarges its block's multiple-testing denominator. Dropping them, measured rather than argued:
15,533 surviving rows shift their q-value, the largest shift is 0.006, and **two rows cross the 0.05
line** — `codon:ND5:CUU` against adult weight in Chondrichthyes (0.05006 → 0.04984) and
`atSkew:D_Loop` against female maturity in Anseriformes (0.05023 → 0.04997); neither is a lifespan row.
The guard is not changed here, because the correlation table is computed at build time (D3) and a push
would move those numbers under a manuscript round that rests on them; it is asked as its own question,
https://github.com/longevity-genie/desk/issues/229, whose default is to make the fix, with the test that
fails on the present code, at the next rebuild of the data.

---

## What the reviewer would change first, in its order

1. Make the phylogenetic association the primary discovery question: test every eligible feature
   directly, correct across the phylogenetic tests, and report agreeing and reversed signs
   separately.
2. Rebuild the power and bounded-negative tables on the same population, with finer power estimation.
3. Separate the loss of species from the loss of association at the body-mass step, and calibrate the
   whole selection procedure jointly.

Numbers 2 and 3 are done (findings 3, 4 and 6). Number 1 is findings 1 and 2, and it is the
maintainer's decision, not a repair.
