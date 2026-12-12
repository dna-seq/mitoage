# A1: expected chance passes beside every count

Written by `bun run review-analyses calibrated`, from the calibration run's own per-scope tables in
`docs/analyses/pic-calibration/scopes/` (array job 6489844, run from fb54cec on the EURING build b6c6ec6).
Never edited by hand. The analysis, and how each outcome would be read, were fixed before it ran:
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
| all | 292 | 28.9 | 176.2 | 0.60 | not interpreted |
| Actinopterygii | 221 | 19.5 | 129.7 | 0.59 | not interpreted |
| Mammalia | 164 | 22.6 | 38.3 | 0.23 | between the rules |
| Aves | 55 | 15.0 | 31.6 | 0.57 | not interpreted |
| Carnivora | 35 | 1.8 | 2.1 | 0.06 | stands |

The plan expected the fish scopes to fail this reading. **The all-species scope fails it too**, and it is
the scope the abstract's headline count comes from. Four scopes of the 32 stand under the rule (Carnivora,
Psittaciformes, Siluriformes, Pleuronectiformes), four are not interpreted, 10 fall between the rules, and
14 have no Both passes at all (13 because no test in them passes the FDR at all; the cartilaginous fish have
two FDR passes and neither survives the contrast test). Summed over the scopes: 900 Both against 107 to 413 expected by chance.

**The bracket is wide, and which null is chosen decides the verdict.** For all species, the Brownian null
puts chance at 29 of 292 (10%, the count would stand) and the shuffle at 176 (60%, not interpreted). The
honest reading is the one the plan's rule gives — the count is not interpreted — with the reason stated:
not that chance explains it, but that this calibration cannot rule chance out, because the two defensible
nulls disagree by a factor of six. A2's phylogenetic permutation, which keeps lifespan's phylogenetic signal
while breaking its link to the feature, is the null that would narrow this; it is the next thing to run.

## One thing to settle in the manuscript

Supplementary Table S1 was written from this same build, and its `fdr`, `both` and `pic_mass` columns agree
with these files in all 32 scopes. Two columns do not:

- **`both_signflip`** differs by 1 to 3 in nine scopes, in both directions. That is what a p value estimated
  from 9,999 random sign flips does across two runs. Nothing to fix.
- **`all_three`** differs far beyond that: 238 against 41 for all species, 86 against 16 for the ray-finned
  fish. The manuscript defines All three as "Both, and partial correlation on body mass", which cannot
  exceed the count of tests passing the partial correlation — yet in four scopes S1's `all_three` is larger
  than its own `pic_mass`. Either the column is computed from something else (the site build's own partial
  correlation, on a different species set) and the definition in the legend does not describe it, or the
  column is wrong.

This file's column is therefore named `both_and_mass` and means exactly what it says. **The All three
column of Table 3 and Table S1 needs checking against the code that produced it before this round goes
out.** Nothing here patches it.

## The files

- `calibrated-counts.tsv` — one row per scope, sorted by Both, with a final row marked `(sum over the
  scopes)`. That row is a sum, not an independent total: the scopes share species, and a feature is tested
  in every scope that has enough species for it, so one correlation is counted more than once.
