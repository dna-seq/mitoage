# B1: how strong a relationship each step of the funnel can see

Written by `bun run power-simulation`, from array job 6837006 run on the cluster from commit a2a7c79 on
`main`, on the EURING build. Never edited by hand. What it computes, and how each outcome would be read,
were fixed before it ran: `docs/REVIEW_ANALYSES_PLAN.md`, section B1.

The v0.3 skeptic's second charge is that the Discussion reads the correlations lost on contrasts as a
mixture of "absent within lineages" and "too weak to detect there", and never says which is which. B1
measures the second half: put a relationship of known strength on each scope's own species and tree, and
count how often the funnel finds it.

## What was simulated

Per scope, over rho ∈ {0, 0.05, 0.10, 0.15, 0.20, 0.30, 0.50} and 1,000 replicates a cell, two arms:

- **model**: feature and lifespan are one bivariate Brownian motion on the scope's dated tree with
  evolutionary correlation rho. Every assumption the contrast test makes holds here.
- **data**: the observed log10 lifespan is kept as it is, and the feature is built on it with Brownian
  noise, scaled so the expected contrast correlation is rho. This keeps the heavy-tailed lifespan contrasts
  that make the fish scopes over-reject (`docs/PIC_CALIBRATION.md`), so it is the arm to read there.

Each replicate goes through the funnel as Table 3 counts it, each step conditional on the one before: the
correlation across species at the scope's own Benjamini-Hochberg cutoff (read from the real lifespan tests
and checked against the q values the build computed), then the contrast t test with the species-level sign,
then the sign-flip test, then the contrast test with body mass partialled out. `pic_reject` is the contrast
t test alone, on no condition.

**The check the plan fixed, and it passes.** Under the model arm at rho = 0 the contrast t test must reject
about 5%. Across the 32 scopes it rejects 3.3% to 6.2%, centred on 5%: the implementation behind `pic_r`
and `pic_p_value` is sound, whatever one thinks of the model.

## What it found

**The contrast test is not the weak step.** In the all-species scope it rejects 99.8% of the time at
rho = 0.10, and sees rho = 0.074 at 80% power. Nothing about the loss of 874 correlations there is a
failure of the contrast test to see a tenth-sized effect.

**The step that fails is the one before it.** At rho = 0, with no relationship at all, 88% of replicates
clear the all-species FDR cutoff, with a typical |r| across species of 0.23. Two traits drifting
independently on a tree of 2,146 species correlate that strongly by ancestry alone. That is the known
objection to across-species correlation, measured here on this build's own tree.

**And that is why the funnel's "Both" step needs so much.** "Both" asks the contrast correlation to carry
the sign of the correlation across species — but at small rho that sign is mostly ancestry, so it agrees
with the truth about half the time, and the funnel's power stalls:

| all species, data arm | rho 0 | 0.05 | 0.10 | 0.15 | 0.20 | 0.30 | 0.50 |
|---|---:|---:|---:|---:|---:|---:|---:|
| contrast test alone | 0.046 | 0.624 | 0.996 | 1.000 | 1.000 | 1.000 | 1.000 |
| FDR step | 0.798 | 0.810 | 0.823 | 0.836 | 0.828 | 0.837 | 0.877 |
| Both | 0.022 | 0.270 | 0.477 | 0.530 | 0.571 | 0.639 | 0.810 |

So "Both" reaches 80% power only near rho = 0.49 there, against 0.074 for the contrast test by itself. The
same shape holds in every large scope. A count built on "Both" is therefore not a count of relationships
strong enough to detect; it is a count of relationships whose across-species sign happened to agree, and
the agreement is what is scarce.

`detectable.tsv` gives, per scope and arm, the smallest rho each step reaches 80% power at. A few:

| Scope | species | contrast test | Both |
|---|---:|---:|---:|
| all | 2,146 | 0.074 | 0.488 |
| class:Actinopterygii | 808 | 0.099 | 0.441 |
| class:Mammalia | 602 | 0.124 | 0.280 |
| class:Aves | 397 | 0.141 | 0.460 |
| order:Primates | 109 | 0.271 | 0.478 |
| order:Cetacea | 28 | 0.493 | >0.50 |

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
- `detectable.tsv` — one row per scope and arm: the smallest rho each step sees at 80% power, by linear
  interpolation between the two grid points that bracket it, with `>0.50` where the grid never gets there
  and an empty cell where the scope has no FDR pass and so no funnel to measure.

B2, which reads `detectable.tsv` to say which lost correlations are bounded, is in
`docs/analyses/review-analyses/`.
