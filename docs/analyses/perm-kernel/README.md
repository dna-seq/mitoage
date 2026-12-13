# A2's precondition: the permutation kernel cannot be matched to lifespan's phylogenetic signal

Written by `bun run perm-kernel check`, from the committed build and its dated tree. Never edited by hand.
What it computes and how its outcome would be read were fixed before it ran, in
`docs/REVIEW_ANALYSES_PLAN.md`, section A2:

> The permutation kernel's one parameter is chosen before any test is read: the value at which permuted
> lifespan has the same Pagel's λ as the observed one, per scope. Check before use: the method was read from
> memory of the literature, not from the paper. Read the paper, and if the kernel cannot be matched to λ,
> say so and stop at A1.

**It cannot be matched. A2 does not run, and A1 is where this line stops.** No p value was computed, and
nothing in the manuscript changes on account of this file.

## What was checked, and against which source

A2's null was to be the phylogenetic permutation of Lapointe & Garland (2001), which permutes a trait among
the tips so that close relatives swap more often than distant ones, keeping lifespan's phylogenetic signal
while breaking its link to the feature.

**The paper itself was not obtained.** *Journal of Classification* 18:109–127,
[doi:10.1007/s00357-001-0007-0](https://doi.org/10.1007/s00357-001-0007-0), is behind a login from this
machine; it was asked for and refused, and nothing here is reconstructed from memory of it. The kernel below
is taken from a published implementation that cites the paper for it, `PhyloMantel.R` of the R package
[evolqg](https://github.com/lem-usp/evolqg) (Diogo Melo, "adapted from Harmon & Glor 2010"):

```
phylo_dist        <- cophenetic.phylo(tree)      # patristic distances
scaled_phylo_dist <- phylo_dist / max(phylo_dist)
s                 <- k - scaled_phylo_dist
s / rowSums(s)                                   # row i: where species i's value may go
```

A second source agrees on the parameter. [Harmon & Glor
(2010)](https://doi.org/10.1111/j.1558-5646.2010.00973.x), read here as the author's own PDF, describe the
method as exchanging elements "according to the amount of branch length separating them in the phylogeny",
with "one parameter, k … k can range from 1 to ∞. As k gets larger, the model converges to equally likely
permutations." That is exactly how `s = k − d′` behaves. So the kernel is known here to a second-hand but
checkable standard, and it is reported as second-hand.

`k = 1` is the floor: below it the weights of distant pairs go negative. It is therefore the most
phylogenetic the kernel can be, and it sets a ceiling on how much signal a permutation can keep.

## The answer

Per scope: Pagel's λ of log10 maximum lifespan as observed, and the mean λ of 25 permuted lifespans at each
rung of a ladder of k. Both λ are fitted by the same maximum-likelihood code the PGLS column uses
(`pipeline/lib/pgls.ts`), on the scope's own induced subtree.

| Scope | species | λ observed | λ at k = 1 | λ at k = 2 | λ at k = 100 |
|---|---:|---:|---:|---:|---:|
| all | 2,146 | 0.972 | 0.016 | 0.001 | 0.000 |
| class:Actinopterygii | 808 | 0.919 | 0.009 | 0.002 | 0.000 |
| class:Mammalia | 602 | 0.985 | 0.023 | 0.000 | 0.002 |
| class:Aves | 397 | 0.680 | 0.022 | 0.004 | 0.000 |
| order:Primates | 109 | 0.965 | 0.058 | 0.017 | 0.000 |
| order:Rodentia | 86 | 0.849 | 0.531 | 0.024 | 0.023 |
| order:Cetacea | 28 | 1.000 | 0.579 | 0.023 | 0.044 |
| order:Centrarchiformes | 21 | 0.972 | 0.596 | 0.095 | 0.039 |

Over the 31 scopes of 20 species or more: **26 cannot reach the observed λ at any k**, 4 have an observed λ
of exactly 0 and the ladder does not bracket it from below, and **1 brackets it — Chondrichthyes, whose
observed λ is also 0**. There is no scope in which lifespan has phylogenetic signal *and* the kernel can
reproduce it.

## Why, and why it is not a bug in the check

The weight `s = k − d/d_max` lies between `k − 1` and `k`, so the odds a species lands on a close relative
rather than an average one are at most `k / (k − 1)` at k > 1, and at k = 1 the weight of a close relative is
at most 1 against an average weight of `1 − d̄/d_max` — **a constant ratio, whatever the tree's size**. The
probability mass is then spread over n slots, so a species' chance of landing on one of its handful of close
relatives falls like 1/n. The permutation is asymptotically a plain shuffle.

The table shows it. At 21 to 30 species the kernel still holds λ near 0.6; by 100 species it is 0.06, by 400
it is 0.02, and at all 2,146 it is 0.016 — against an observed 0.972. The trend is not a clean function of n,
because it also depends on how the tree is shaped: the rodents hold 0.53 at 86 species where the primates
hold 0.06 at 109. But no scope of more than about 150 species holds anything, and even at its best, on the
smallest scopes, 0.6 falls short of the 0.97 to 1.00 those scopes observe.

A test in `pipeline/tests/perm-kernel.test.ts` measures the same mechanism from the other end, on a tree of
four tips: at k = 1 a species keeps its own value about a third of the time against a quarter under a uniform
shuffle, so the phylogenetic pull is real — it is simply far too weak to survive division by n. That is the
same effect [Saulsbury (2020)](https://doi.org/10.1101/2020.10.24.325472) reports from the other side, whose
abstract says his tests' performance "surpasses that of a previously developed permutation test that
exchanges closely related pairs of observations more frequently".

One property of the formula turned up here rather than in any source: **at k = 1 the single farthest pair of
species has a weight of exactly zero** and can never exchange. The sampler can therefore be left with only a
zero-weight slot; it takes it, counts the event, and does not pass it off as a draw from the kernel.

## What this means for the review plan

- **A2 is answered as the plan said it would be: it does not run.** The null it was to provide — one that
  keeps lifespan's phylogenetic signal while breaking its link to the feature — is not what this kernel
  produces. What it produces is a shuffle, and the calibration already has a shuffle: `perm_reject`, the
  upper of A1's two chance bounds.
- **The gap A2 was to close stays open.** A1's two nulls disagree by a factor of six for all species (29
  against 176 expected chance passes of 292), and A2 was to narrow that. It does not. The honest statement in
  the paper is still A1's: the count is not interpreted, because two defensible nulls disagree, and this
  particular third null is not a third opinion.
- **A different kernel is a different decision.** A weighting that falls off with distance fast enough to
  survive 1/n — an exponential or a nearest-neighbour-block scheme — could in principle hold the signal, but
  it is not the method the plan registered and choosing one after seeing this table is choosing a null after
  seeing the data. If one is wanted it gets its own entry, written before it runs.

## The files

- `kernel-lambda.tsv` — one row per scope: species, observed λ, the mean permuted λ at each k of the ladder,
  the replicate count, whether a k could be chosen, and the reading in words.
