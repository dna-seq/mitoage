# B1: how strong a relationship each step of the funnel can see

Written by `bun run power-simulation`, from array job 6856819 run on the cluster from commit a96709a on
`main`, on the current build; its tables are written by the command, not by hand. **Rerun twice.** The
first run was job 6837006 from a2a7c79 on build b6c6ec6, superseded by D23 (every number of the paper on
one build) and by a fault of its own an outside review found. The second, job 6849848 from 2764a7d on
2026-12-13, fixed that fault; this one adds the two things the same review asked for next, the second FDR
gate and the sequential funnel, and reproduces the second run's numbers where the two overlap. What it computes, and how each outcome would be read,
were fixed before it ran: `docs/REVIEW_ANALYSES_PLAN.md`, section B1.

The v0.3 skeptic's second charge is that the Discussion reads the correlations lost on contrasts as a
mixture of "absent within lineages" and "too weak to detect there", and never says which is which. B1
measures the second half: put a relationship of known strength on each scope's own species and tree, and
count how often the funnel finds it.

## What was simulated

Per scope, over rho ∈ {0, 0.05, 0.06, 0.07, 0.08, 0.10, 0.12, 0.15, 0.20, 0.25, 0.30, 0.40, 0.50} and
1,000 replicates a cell, two arms. The six points between 0.05 and 0.25 were added on 2026-12-13, when the
first grid turned out to be too coarse to read a crossing from (below):

- **model**: feature and lifespan are one bivariate Brownian motion on the scope's dated tree with
  evolutionary correlation rho. Every assumption the contrast test makes holds here.
- **data**: the observed log10 lifespan is kept as it is, and the feature is built on it with Brownian
  noise, scaled so the expected contrast correlation is rho. This keeps the heavy-tailed lifespan contrasts
  that make the fish scopes over-reject (`docs/PIC_CALIBRATION.md`), so it is the arm to read there.

Each replicate goes through the funnel's steps: the correlation across species at the scope's own
Benjamini-Hochberg cutoff (read from the real lifespan tests and checked against the q values the build
computed), then the contrast t test with the species-level sign, the sign-flip test, and the contrast test
with body mass partialled out. `pic_reject` is the contrast t test alone, on no condition.

**This paragraph used to say "each step conditional on the one before", and the code never did that** — the
outside review's finding 7, 2026-12-13. The three tests after the FDR gate are each conditional on that
gate alone, not on each other, so `power_both_signflip` is the sign-flip test *in place of* the t test and
`power_pic_mass` the partial test *in place of* it, neither one after it. The numbers below are of those
predicates, which is what they always were. The sequential funnel the sentence claimed is now its own
column, `power_funnel` (the FDR gate **and** the contrast test **and** the partial test), from the run of
2026-12-14 onwards; it is the column to read against Table 3's "All three".

**What that column turned out to say.** The sequential funnel is no harder than its second step: wherever
a scope has a number at all, `rho80_power_funnel` equals `rho80_power_both` to a thousandth (all species
0.485 and 0.485, Mammalia 0.275 and 0.275, order:Primates 0.465 and 0.464). Once a correlation survives the
across-species gate and the contrast test with the right sign, partialling body mass out of the contrasts
costs it almost nothing. The expensive step is the sign agreement, which was already the finding below.

**The FDR gate is reported through two rules**, after the same review's finding 9. The cutoff above is the
real data's, frozen while the feature is simulated, which reproduces the observed selection exactly but
gives no answer at all in a scope where no real test passes — 14 scopes here, which are the small ones the
question "could this scope discover anything?" is actually about. Beside it each gated column now has a
`_sub` twin, where the simulated p value takes one real feature's slot and Benjamini-Hochberg is rerun over
the whole block. Where the frozen cutoff exists the two agree, in this run's own
`detectable.tsv`, to a thousandth: all species 0.485 against 0.485, Mammalia 0.275 against 0.275,
order:Carnivora 0.412 against 0.411, order:Primates 0.464 against 0.462. **So the frozen cutoff was not
distorting the scopes it could answer**, which is worth knowing before anyone reads the change as a
correction to those numbers: it is not one. Where the cutoff does not exist, only the `_sub` columns speak,
and
**the fourteen scopes the frozen cutoff could not answer all have an answer now, and in every one of them
it is the same answer**: the funnel does not reach 80% power at any correlation up to 0.50, the largest
simulated. class:Amphibia is the example — its `_sub` columns rise from 0.038 at rho = 0 to 0.381 at
rho = 0.50 and stop there. Those scopes are therefore not scopes whose power is unknown; they are scopes
with no power, which is the stronger form of what this file already said about small scopes, and it is now
measured instead of missing.

**The check the plan fixed, and it passes.** Under the model arm at rho = 0 the contrast t test must reject
about 5%. Across the 32 scopes it rejects 3.3% to 6.2%, centred on 5%: the implementation behind `pic_r`
and `pic_p_value` is sound, whatever one thinks of the model.

## What it found

**The contrast test is not the weak step.** In the all-species scope it rejects 99.6% of the time at
rho = 0.10, and sees rho = 0.060 at 80% power. Nothing about the loss of 874 correlations there is a
failure of the contrast test to see a tenth-sized effect.

**The step that fails is the one before it.** At rho = 0, with no relationship at all, 88% of replicates
clear the all-species FDR cutoff, with a typical |r| across species of 0.23. Two traits drifting
independently on a tree of 2,146 species correlate that strongly by ancestry alone. That is the known
objection to across-species correlation, measured here on this build's own tree.

**And that is why the funnel's "Both" step needs so much.** "Both" asks the contrast correlation to carry
the sign of the correlation across species — but at small rho that sign is mostly ancestry, so it agrees
with the truth about half the time, and the funnel's power stalls:

| all species, data arm | rho 0 | 0.05 | 0.06 | 0.08 | 0.10 | 0.15 | 0.20 | 0.30 | 0.50 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| contrast test alone | 0.046 | 0.624 | 0.799 | 0.955 | 0.996 | 1.000 | 1.000 | 1.000 | 1.000 |
| FDR step | 0.798 | 0.810 | 0.821 | 0.801 | 0.823 | 0.836 | 0.828 | 0.837 | 0.877 |
| Both | 0.022 | 0.270 | 0.347 | 0.427 | 0.477 | 0.530 | 0.571 | 0.639 | 0.810 |

So "Both" reaches 80% power only near rho = 0.49 there, against 0.060 for the contrast test by itself. The
same shape holds in every large scope. A count built on "Both" is therefore not a count of relationships
strong enough to detect; it is a count of relationships whose across-species sign happened to agree, and
the agreement is what is scarce.

`detectable.tsv` gives, per scope and arm, the smallest rho each step reaches 80% power at. A few:

| Scope | species | contrast test | the same, analytically | Both |
|---|---:|---:|---:|---:|
| all | 2,146 | 0.060 | 0.060 | 0.485 |
| class:Actinopterygii | 808 | 0.098 | 0.098 | 0.433 |
| class:Mammalia | 602 | 0.115 | 0.114 | 0.275 |
| class:Aves | 397 | 0.138 | 0.140 | 0.440 |
| order:Primates | 109 | 0.260 | 0.262 | 0.464 |
| order:Cetacea | 28 | 0.489 | 0.489 | >0.50 |

## The fault in the first run, and what replaced it

The maintainer asked a second model family to look for mistakes that might be producing too many negative
results, and it found one here. The first run's grid jumped from 0.05 to 0.10, where the contrast test's
power over the large scopes runs 62% to 99.6%, and the 80% crossing was read off a straight line between
them. A power curve is an S, not a line, so every scope's crossing came out too large: 0.074 against 0.060
for all species, 0.124 against 0.115 for mammals. The error has a direction — a detectable size that is too
large makes B2 call more lost correlations "bounded" — so it inflated exactly the kind of claim this review
exists to check.

Three things changed. The grid gained six points, so the bracket is tight (at 0.06 the all-species power is
0.799, four thousandths from the target). The interpolation is on the probit scale, where a power curve is
nearly straight. And `detectable.tsv` carries a new column, **`rho80_pic_reject_t`**: the same quantity
worked out from the test's own distribution — a noncentral t with df = m - 1 and delta = rho·sqrt(m)/sqrt(1 - rho^2),
from the contrast count alone — which shares no code with the simulation and is checked against SciPy's own
values in `pipeline/tests/stats.test.ts`. The two agree to a thousandth in the large scopes, which is the
check the first run had nothing to fail against.

The analytic column is a check and not a replacement. It assumes what the t test assumes; the data arm keeps
the real lifespan contrasts, whose tails it does not, and only the simulation sees those. Where the two part
company, the simulation is the measurement.

## What this does not cover

The simulated feature is known for every species of the scope that has a lifespan and a tip on the tree,
where a real feature is often known for fewer; `real_median_n` beside `species` says how much fewer, and
these are therefore the powers of a test at the scope's full size, an upper bound for a test with gaps.
The cutoff of the first step is the real data's, held fixed while the feature is simulated. A power here is
a mean over replicates of one scope's tree, not an interval. And both arms assume Brownian noise, which is
the assumption `docs/PIC_CALIBRATION.md` already shows real lifespan does not satisfy — the data arm keeps
the real lifespan but not a real feature.

## The files

- `scopes/<scope>.tsv` — one row per arm and rho, as the cluster tasks wrote them.
- `power.tsv` — the same rows gathered.
- `detectable.tsv` — one row per scope and arm: the smallest rho each step sees at 80% power, interpolated
  on the probit scale between the two grid points that bracket it, with `>0.50` where the grid never gets
  there and an empty cell where the scope has no FDR pass and so no funnel to measure. `rho80_pic_reject_t`
  beside it is the contrast test's own crossing from the noncentral t, filled for every scope, since the
  contrast test is measured whether or not anything in the scope passes the FDR.

B2, which reads `detectable.tsv` to say which lost correlations are bounded, is in
`docs/analyses/review-analyses/`.
