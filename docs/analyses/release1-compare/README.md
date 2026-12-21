# C: the like-for-like comparison with release 1

Written by `bun run review-release1`, from `public/data/build1/` — the 2015 export, frozen in this
repository — read through `pipeline/steps/release1.ts`. Never edited by hand. What each step computes, and
how each outcome would be read, were fixed before it ran: `docs/REVIEW_ANALYSES_PLAN.md`, section C.

The skeptic's third charge is that the paper poses a question it does not answer: how much of the loss
between the 2016 table and Table 3 the re-derivation itself causes. C answers it as a waterfall, changing
one thing a step. This file grows a section as each step lands.

## Is the 2016 count reproducible from the release it came from? (C0)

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

## The waterfall: what separates the 2016 count from today's (C1 to C5)

Each step changes one thing, in the order the plan fixed. C1 to C3 use the 2016 test (Pearson against
log10 lifespan, p < 0.05, no correction); C4 adds the controls; C5 adds the species. From C1 on the scopes
are Table 3's — all species, and every class and order with at least 20 — which also means Table 3's rule
that the features of a single protein gene are tested in the all-species and class scopes only. The
feature set is the same throughout: the 1,256 features release 1 has a value for and build 2 also
computes, so no step gains columns. C4 and C5 call the site build's own correlation code, so their counts
are Table 3's by construction rather than a retelling of its rules.

| step | what changed | species | scopes | tests | p < .05 | FDR | Both | + mass |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| C0 | the 2016 rule and scopes, families included, floor 20 | 923 | 22 | 26,595 | 6,604 | | | |
| C1 | release 1's values and lifespans, on the species both releases still hold, in Table 3's scopes | 885 | 17 | 10,224 | 3,371 | | | |
| C2 | the values become build 2's | 885 | 17 | 10,234 | 3,406 | | | |
| C3 | the lifespans become build 2's, from AnAge only | 885 | 17 | 10,232 | 3,463 | | | |
| C4 | the controls are applied | 885 | 17 | 10,232 | 3,463 | 2,590 | 486 | 256 |
| C5 | the new species enter, AnAge lifespans only | 2,344 | 25 | 11,552 | 4,285 | 3,550 | 561 | 270 |
| C5 | and the other lifespan sources: Table 3's own set | 2,344 | 32 | 13,752 | 4,696 | 3,712 | 688 | 235 |

**The answer: the controls are the whole of the loss, and the drifting sources are none of it.**

- **C1 to C3 move nothing.** Re-deriving every value from today's records changes the count by +1.0%, and
  swapping release 1's lifespans for build 2's AnAge ones by a further +1.7%. Both are increases. On the
  same species, under the same test, the re-derivation does not lose correlations.
- **C3 to C4 is the drop.** 3,463 correlations significant at p < 0.05 become 2,590 past the false
  discovery rate and 486 that also survive the contrast test with their sign: **86% of what the 2016 rule
  would have counted is removed by the controls alone**, on the same species and the same data.
- **C4 to C5 adds.** The 1,459 species release 1 never had raise Both from 486 to 688.

That answers the Discussion's open sentence, "how much of that loss the re-derivation alone causes was not
measured". It is measured now, and the answer is about 3% in the other direction. The Introduction's
second theme — sources that move — is still true of the records (the audit found that), but it is not what
separates the 2016 count from Table 3. Shared ancestry is.

## A thing the check turned up: Table 3's build has moved

C5 run on the whole feature set has to come out as Table 3 itself. `bun run review-release1 c4c5` runs
that check and prints it on every run — it is not in the test file, because it takes four minutes. On the
committed build as it stands it gives **15,905 tests, 4,226 past the FDR, 808 Both**, where the
calibration run this repository's A1 and B1 read gives **15,906, 4,296, 900** — the numbers Table 3 and
Supplementary Table S1 carry.

The difference is not the code: both are `computeCorrelations`. It is the build. The calibration ran on
b6c6ec6, and six commits have changed `public/data/` or `src/data/generated/` since, among them the strand
rule, the confidence level, the rule by names and a gene regained for one parrot. **Table 3's published
counts are from a build this repository has superseded**, and on today's build the same code gives 10%
fewer "Both" passes.

Nothing is changed here on account of it. Which build the manuscript reports, and whether its tables are
regenerated before submission, is the maintainer's call.

## The files

- `c0-2016-rule.tsv` — C0: the curve above, one row per group floor.
- `c1-c3-waterfall.tsv` — C1 to C3 under the 2016 test, one row a step.
- `c4-c5-funnel.tsv` — C4 and C5 through the whole funnel, one row a step.
