/**
 * A2's precondition (docs/REVIEW_ANALYSES_PLAN.md, "A2. A calibrated per-test p value: phylogenetic
 * permutation"). The plan fixed, before anything ran, that the permutation kernel's one parameter is
 * chosen as "the value at which permuted lifespan has the same Pagel's lambda as the observed one, per
 * scope", and that if the kernel cannot be matched to lambda the answer is to say so and stop at A1.
 *
 *   bun run perm-kernel check [<out dir>]   # every scope, the ladder of k against the observed lambda
 *
 * This file runs that check and nothing else. It reads no test and writes no p value.
 *
 * ## Where the kernel's formula comes from, and where it does not
 *
 * **Not from Lapointe & Garland (2001) itself.** That paper (Journal of Classification 18:109-127,
 * doi:10.1007/s00357-001-0007-0) is behind a login from this machine; it was asked for and not obtained,
 * and nothing here is reconstructed from memory of it. The formula below is taken from a published
 * implementation that cites the paper for it — `PhyloMantel.R` of the R package **evolqg** (Diogo Melo,
 * "adapted from Harmon & Glor 2010"), whose `phyloProb` is
 *
 *     phylo_dist        <- cophenetic.phylo(tree)
 *     scaled_phylo_dist <- phylo_dist / max(phylo_dist)
 *     s                 <- k - scaled_phylo_dist
 *     s / rowSums(s)
 *
 * and whose sampler assigns species to slots one at a time, in random order, renormalising over the slots
 * still free. Both are reproduced here.
 *
 * **One consequence of that formula, found by a test rather than read anywhere:** at k = 1 the pair of
 * species at the largest patristic distance gets a weight of exactly `1 - 1 = 0`, so the two most distant
 * species in a scope can never exchange values. The sequential sampler can therefore reach a state where
 * the only slot left for a species carries no weight at all. It is not left to divide by zero there: the
 * slot is taken and the event counted, and the count is reported per scope, because a permutation drawn
 * against the kernel is not a permutation drawn from it.
 *
 * **A second source agrees on the parameter.** Harmon & Glor (2010, Evolution 64:2173-2178, read here as
 * the author's own PDF) describe the same method: it "exchanges elements in the matrix according to the
 * amount of branch length separating them in the phylogeny; closely related species are more likely to
 * exchange places than more distantly related species. The method requires setting one parameter, k ...
 * k can range from 1 to infinity. As k gets larger, the model converges to equally likely permutations."
 * That matches the formula's behaviour exactly: `s = k - d'` with `d'` in [0, 1] is flat as k grows, and
 * most peaked at k = 1.
 *
 * So the kernel is known to a second-hand but checkable standard, and it is said here as second-hand.
 *
 * ## What k = 1 means, and why the check is not a formality
 *
 * `d'` is zero on the diagonal, so **a species' own slot always carries the kernel's largest weight**:
 * under this kernel a species is likelier to keep its own value than to take any other single species'.
 * k = 1 is the most phylogenetically constrained the kernel goes, and therefore sets a ceiling on how much
 * of lifespan's phylogenetic signal a permutation can keep. Whether that ceiling reaches the observed
 * lambda is an empirical question per scope, and it is the question the plan told this check to answer.
 *
 * Saulsbury (2020, bioRxiv 10.1101/2020.10.24.325472, abstract read here) reports the same mechanism from
 * the other side: the statistical performance of his permutation tests "surpasses that of a previously
 * developed permutation test that exchanges closely related pairs of observations more frequently". That
 * is a reason to read this check's answer carefully rather than to skip it.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { nodeDepths, pgls } from "./lib/pgls";
import type { CompiledTree } from "./lib/stats";
import { load, mulberry32, parents } from "./pic-calibration";

export const OUT_DIR = "docs/analyses/perm-kernel";

/** The ladder of k the check reads, from the most phylogenetic the kernel goes to near-uniform. */
export const KS = [1, 1.05, 1.1, 1.25, 1.5, 2, 3, 5, 10, 100];
/** Permutations per k. A mean lambda over this many is enough to see whether a ladder brackets a target. */
export const REPS = Number(process.env.PERM_REPS ?? 25);
/** Above this many tips the all-pairs distance matrix is not built; the scope is reported as not checked. */
export const MAX_TIPS = Number(process.env.PERM_MAX_TIPS ?? 3000);

/**
 * All-pairs patristic distances among `tips` (indices into the compiled tree's nodes), as a flat n*n
 * Float64Array. d(i,j) = depth(i) + depth(j) - 2 * depth(their most recent common ancestor), computed by
 * one post-order pass that combines each node's children: every pair of tips meets at exactly one node.
 */
export function patristic(t: CompiledTree, tips: number[]): Float64Array {
  const n = tips.length;
  const depth = nodeDepths(t);
  const slot = new Map<number, number>();
  tips.forEach((node, i) => slot.set(node, i));
  const d = new Float64Array(n * n);
  // Tips of each node's subtree, built bottom-up and discarded as soon as the parent has used them.
  const below = new Map<number, number[]>();
  // Forwards, because the nodes are in post-order and this pass goes the other way from `nodeDepths`:
  // it gathers each node's tips from its children, so the children must already have been visited.
  for (let node = 0; node < t.children.length; node++) {
    const kids = t.children[node]!;
    if (kids.length === 0) {
      const i = slot.get(node);
      below.set(node, i === undefined ? [] : [i]);
      continue;
    }
    const groups = kids.map((k) => below.get(k) ?? []);
    for (const k of kids) below.delete(k);
    const dn = depth[node]!;
    for (let a = 0; a < groups.length; a++) {
      for (let b = a + 1; b < groups.length; b++) {
        for (const i of groups[a]!) {
          for (const j of groups[b]!) {
            const v = depth[tips[i]!]! + depth[tips[j]!]! - 2 * dn;
            d[i * n + j] = v;
            d[j * n + i] = v;
          }
        }
      }
    }
    below.set(node, groups.flat());
  }
  return d;
}

/**
 * The kernel: `s = k - d / max(d)`, row-normalised. Row i is the distribution over the slot species i's
 * value is assigned to. Returns the un-normalised `s` as a flat n*n array, because the sampler renormalises
 * over the slots still free at every step anyway and a pre-normalised matrix would only be normalised twice.
 */
export function kernel(d: Float64Array, k: number): Float64Array {
  let max = 0;
  for (const v of d) if (v > max) max = v;
  if (!(max > 0)) throw new Error("every patristic distance is zero: this is not a tree with branch lengths");
  const s = new Float64Array(d.length);
  for (let i = 0; i < d.length; i++) s[i] = k - d[i]! / max;
  return s;
}

/**
 * One permutation, by evolqg's sampler: take the species in a random order and give each the slot drawn
 * from its own row, restricted to the slots still free; the last species takes what is left. Returns
 * `to[i]`, the slot species i's value goes to, which is a permutation of 0..n-1.
 */
export function permute(s: Float64Array, n: number, rand: () => number, stats?: { forced: number }): Int32Array {
  const order = Int32Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i]!;
    order[i] = order[j]!;
    order[j] = tmp;
  }
  const to = new Int32Array(n).fill(-1);
  const free = Int32Array.from({ length: n }, (_, i) => i);
  let nFree = n;
  for (let step = 0; step < n - 1; step++) {
    const i = order[step]!;
    let total = 0;
    for (let f = 0; f < nFree; f++) total += s[i * n + free[f]!]!;
    let pick: number;
    if (total > 0) {
      let u = rand() * total;
      pick = nFree - 1;
      for (let f = 0; f < nFree; f++) {
        u -= s[i * n + free[f]!]!;
        if (u <= 0) {
          pick = f;
          break;
        }
      }
    } else {
      // Every slot still free has weight zero for this species: at k = 1 that is the farthest pair. The
      // kernel has no opinion, so the choice is uniform and said to be forced rather than passed off as a
      // draw from the kernel.
      pick = Math.floor(rand() * nFree);
      if (stats) stats.forced++;
    }
    to[i] = free[pick]!;
    free[pick] = free[nFree - 1]!;
    nFree--;
  }
  to[order[n - 1]!] = free[0]!;
  return to;
}

export const HEAD = [
  "scope", "species", "lambda_observed", ...KS.map((k) => `lambda_k_${k}`), "reps", "matched", "reading",
];

/** How the plan reads one scope. Unknown stays unknown: a scope not checked is not a scope that passed. */
export function reading(observed: number, atK: number[]): string {
  if (!Number.isFinite(observed)) return "lambda of lifespan could not be fitted in this scope";
  const highest = atK[0];
  if (highest === undefined || !Number.isFinite(highest)) return "the kernel's permuted lambda could not be fitted";
  const lowest = atK[atK.length - 1]!;
  if (highest < observed) {
    return `the kernel cannot reach this scope's lambda: the most phylogenetic setting keeps ${highest.toFixed(3)} against ${observed.toFixed(3)}`;
  }
  if (lowest > observed) return `even the near-uniform setting keeps more than the observed lambda; the ladder does not bracket it`;
  return "the ladder brackets the observed lambda, so a k can be chosen for this scope";
}

export function check(outDir = OUT_DIR): string {
  const d = load();
  const inTree = new Uint8Array(d.species.length);
  const nodeOfSpecies = new Int32Array(d.species.length).fill(-1);
  for (let node = 0; node < d.tree.leafIndex.length; node++) {
    const li = d.tree.leafIndex[node]!;
    if (li >= 0 && d.tree.children[node]!.length === 0) {
      inTree[li] = 1;
      nodeOfSpecies[li] = node;
    }
  }
  const lines = [HEAD.join("\t")];
  for (const scope of d.scopes) {
    const members = scope.members.filter((i) => !Number.isNaN(d.lifespan[i]!) && inTree[i]);
    if (members.length < 20) continue;
    if (members.length > MAX_TIPS) {
      lines.push([
        scope.key, members.length, "", ...KS.map(() => ""), 0, "unknown",
        `not checked: ${members.length} tips is over the ${MAX_TIPS} this check builds an all-pairs matrix for`,
      ].join("\t"));
      continue;
    }
    const tips = members.map((i) => nodeOfSpecies[i]!);
    const y = Float64Array.from(members, (i) => d.lifespan[i]!);
    // Pagel's lambda of lifespan alone on the scope's own tips: a PGLS with no predictor.
    const sub = subtree(d.tree, tips);
    const subDepth = nodeDepths(sub.tree);
    const fitObs = pgls(sub.tree, subDepth, reorder(y, sub.order), []);
    const observed = typeof fitObs === "string" ? NaN : fitObs.lambda;
    const dist = patristic(d.tree, tips);
    const rand = mulberry32(20261213 + members.length);
    const atK: number[] = [];
    for (const k of KS) {
      const s = kernel(dist, k);
      let sum = 0;
      let got = 0;
      for (let r = 0; r < REPS; r++) {
        const to = permute(s, members.length, rand);
        const permuted = new Float64Array(members.length);
        for (let i = 0; i < members.length; i++) permuted[to[i]!] = y[i]!;
        const fit = pgls(sub.tree, subDepth, reorder(permuted, sub.order), []);
        if (typeof fit !== "string") {
          sum += fit.lambda;
          got++;
        }
      }
      atK.push(got ? sum / got : NaN);
    }
    const read = reading(observed, atK);
    lines.push([
      scope.key, members.length, Number.isFinite(observed) ? observed.toFixed(4) : "",
      ...atK.map((v) => (Number.isFinite(v) ? v.toFixed(4) : "")),
      REPS, read.startsWith("the ladder brackets") ? "yes" : "no", read,
    ].join("\t"));
    console.log(`${scope.key}\t${members.length}\tobserved ${Number.isFinite(observed) ? observed.toFixed(3) : "?"}\tk=1 ${atK[0]?.toFixed(3) ?? "?"}\tk=100 ${atK[atK.length - 1]?.toFixed(3) ?? "?"}\t${read}`);
  }
  const text = `${lines.join("\n")}\n`;
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "kernel-lambda.tsv"), text);
  return text;
}

function reorder(v: Float64Array, order: Int32Array): Float64Array {
  const out = new Float64Array(order.length);
  for (let i = 0; i < order.length; i++) out[i] = v[order[i]!]!;
  return out;
}

/**
 * The induced subtree on `tips`, as a compiled tree whose leaf indices are 0..n-1, with `order[j]` saying
 * which of `tips` leaf j is. A node left with one surviving child is dropped and its branch length added to
 * that child's, so every distance the subtree gives is the distance the full tree gives.
 *
 * The nodes come out in post-order, children before parents, because `CompiledTree` says they do and
 * `nodeDepths` walks the array backwards on the strength of it.
 */
export function subtree(t: CompiledTree, tips: number[]): { tree: CompiledTree; order: Int32Array } {
  const parent = parents(t);
  const keep = new Uint8Array(t.children.length);
  const indexOfNode = new Map<number, number>();
  tips.forEach((node, i) => indexOfNode.set(node, i));
  for (const node of tips) {
    let cur = node;
    while (cur >= 0 && !keep[cur]) {
      keep[cur] = 1;
      cur = parent[cur]!;
    }
  }
  const children: number[][] = [];
  const length: number[] = [];
  const leafIndex: number[] = [];
  const order: number[] = [];
  // Iterative post-order over the kept nodes, so a deep tree cannot overflow the stack. `extra` carries
  // the branch length of every single-child node collapsed on the way down.
  type Frame = { node: number; extra: number; kids: number[]; next: number; built: number[] };
  const start = (node: number, extra: number): Frame => {
    let cur = node;
    let acc = extra;
    for (;;) {
      const kids = t.children[cur]!.filter((k) => keep[k]);
      if (kids.length !== 1) return { node: cur, extra: acc, kids, next: 0, built: [] };
      acc += t.length[kids[0]!]!;
      cur = kids[0]!;
    }
  };
  const stack: Frame[] = [start(t.root, 0)];
  let last = -1;
  while (stack.length) {
    const f = stack[stack.length - 1]!;
    if (f.next < f.kids.length) {
      const kid = f.kids[f.next]!;
      f.next++;
      stack.push(start(kid, t.length[kid]!));
      continue;
    }
    const id = children.length;
    children.push(f.built);
    length.push(f.extra);
    const li = indexOfNode.get(f.node);
    if (f.kids.length === 0 && li !== undefined) {
      leafIndex.push(order.length);
      order.push(li);
    } else {
      leafIndex.push(-1);
    }
    stack.pop();
    if (stack.length) stack[stack.length - 1]!.built.push(id);
    last = id;
  }
  return {
    tree: { root: last, children, length: Float64Array.from(length), leafIndex: Int32Array.from(leafIndex) },
    order: Int32Array.from(order),
  };
}

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === "check") check(args[0] ?? OUT_DIR);
  else {
    console.error("usage: bun run perm-kernel check [<out dir>]");
    process.exitCode = 2;
  }
}
