# C: the like-for-like comparison with release 1

Written by `bun run review-release1`, from `public/data/build1/` — the 2015 export, frozen in this
repository — read through `pipeline/steps/release1.ts`. Never edited by hand. What each step computes, and
how each outcome would be read, were fixed before it ran: `docs/REVIEW_ANALYSES_PLAN.md`, section C.

The skeptic's third charge is that the paper poses a question it does not answer: how much of the loss
between the 2016 table and Table 3 the re-derivation itself causes. C answers it as a waterfall, changing
one thing a step. This file grows a section as each step lands.

## C0: is the 2016 count reproducible from the release it came from?

The 2016 paper reported "more than 3,780 statistically significant correlations between mtDNA features and
longevity across taxonomic groups", over scopes that included families and, as far as the paper says, with
no multiple-testing correction. C0 runs that rule on release 1's own values, lifespans, species and
taxonomy. Nothing of build 2 enters it.

**What the 2016 paper does not state, and C0 does not invent.** It never says how many species a group
needed before it was tabulated, and that one number moves the count by thousands. So the count is reported
as a curve over it:

| smallest group | scopes | tests | significant (Pearson) | significant (Spearman) | share |
|---:|---:|---:|---:|---:|---:|
| 3 | 146 | 56,223 | 9,294 | 8,517 | 16.5% |
| 5 | 92 | 56,223 | 9,294 | 8,517 | 16.5% |
| 10 | 49 | 56,223 | 9,294 | 8,517 | 16.5% |
| 20 | 22 | 26,595 | 6,604 | 6,312 | 24.8% |
| 30 | 15 | 18,295 | 5,328 | 5,183 | 29.1% |
| 50 | 11 | 13,446 | 4,685 | 4,501 | 34.8% |

The first three rows are identical because a test needs ten species whatever the group's own floor is, so
a floor under ten changes nothing.

**The answer: yes, and at every setting.** The smallest count anywhere on the curve, with only the eleven
groups of fifty species or more, is 4,685 — still above 3,780. The 2016 figure is therefore consistent
with release 1 under the rules the paper states, and reproducing it needs no charitable reading. What it
cannot do is identify the 2016 scoping: the count clears 3,780 whatever floor is chosen, so the figure
does not pin the rule down, and C0 names no floor as "the 2016 one".

**What the share means, and what it does not.** 16.5% of tests significant at p < 0.05 with no correction
is more than three times the 5% a global null would give. That is not three times as much signal. B1
(`docs/analyses/power-simulation/`) measured what the across-species step does under phylogeny on this
build's tree: with no relationship at all, 88% of simulated features clear the all-species FDR cutoff, and
the typical |r| across species is 0.23. An uncorrected p < 0.05 count over species is not measured against
5% once ancestry is in the data, and the 2016 count is a count of that kind.

## The files

- `c0-2016-rule.tsv` — the curve above, one row per group floor.

C1 to C5 are not run yet.
