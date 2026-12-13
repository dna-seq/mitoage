import { describe, expect, test } from "bun:test";
import { nodeDepths } from "../lib/pgls";
import { type PhyloNode, compileTree } from "../lib/stats";
import { mulberry32 } from "../pic-calibration";
import { KS, kernel, patristic, permute, reading, subtree } from "../perm-kernel";

/** A small tree with known distances: ((a:1,b:1):2,(c:3,d:1):1); over leaves 0..3. */
const leaf = (id: number, length: number): PhyloNode => ({ children: [], length, leaf: id });
const TREE: PhyloNode = {
  length: 0,
  children: [
    { length: 2, children: [leaf(0, 1), leaf(1, 1)] },
    { length: 1, children: [leaf(2, 3), leaf(3, 1)] },
  ],
};
const compiled = () => compileTree(TREE, (l) => l);
/** Node indices of the four leaves, in leaf order. */
const tipsOf = (t: ReturnType<typeof compiled>) => {
  const out: number[] = [];
  for (let i = 0; i < t.children.length; i++) {
    const li = t.leafIndex[i]!;
    if (li >= 0 && t.children[i]!.length === 0) out[li] = i;
  }
  return out;
};

describe("patristic distances", () => {
  test("they are the sums of branch lengths, computed by hand", () => {
    const t = compiled();
    const tips = tipsOf(t);
    const d = patristic(t, tips);
    const at = (i: number, j: number) => d[i * 4 + j]!;
    expect(at(0, 1)).toBeCloseTo(2, 12); // a to b: 1 + 1
    expect(at(2, 3)).toBeCloseTo(4, 12); // c to d: 3 + 1
    expect(at(0, 2)).toBeCloseTo(7, 12); // a up 1 + 2, down 1 + 3
    expect(at(1, 3)).toBeCloseTo(5, 12);
    for (let i = 0; i < 4; i++) {
      expect(at(i, i)).toBe(0);
      for (let j = 0; j < 4; j++) expect(at(i, j)).toBeCloseTo(at(j, i), 12);
    }
  });

  test("a subset of the tips gives the same distances as the whole tree does", () => {
    const t = compiled();
    const tips = tipsOf(t);
    const whole = patristic(t, tips);
    const some = [tips[0]!, tips[2]!];
    const part = patristic(t, some);
    expect(part[1]!).toBeCloseTo(whole[0 * 4 + 2]!, 12);
  });
});

describe("the induced subtree", () => {
  test("it keeps every distance of the full tree, with single-child nodes collapsed", () => {
    const t = compiled();
    const tips = tipsOf(t);
    // Drop leaf b: the node above a and b then has one child and must vanish into a's branch.
    const some = [tips[0]!, tips[2]!, tips[3]!];
    const full = patristic(t, some);
    const { tree, order } = subtree(t, some);
    const subTips = tipsOf(tree);
    const subD = patristic(tree, subTips);
    const n = some.length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        // order[i] says which of `some` subtree leaf i is.
        expect(subD[i * n + j]!).toBeCloseTo(full[order[i]! * n + order[j]!]!, 10);
      }
    }
  });

  test("its nodes are in post-order, which nodeDepths depends on", () => {
    const t = compiled();
    const { tree } = subtree(t, tipsOf(t));
    for (let i = 0; i < tree.children.length; i++) {
      for (const k of tree.children[i]!) expect(k).toBeLessThan(i);
    }
    expect(tree.root).toBe(tree.children.length - 1);
    // And the depths that come out are the real ones: leaf a sits 3 below the root.
    const depth = nodeDepths(tree);
    const tips = tipsOf(tree);
    expect(depth[tips[0]!]!).toBeCloseTo(3, 10);
  });
});

describe("the permutation kernel", () => {
  test("a species' own slot always carries the largest weight", () => {
    const t = compiled();
    const d = patristic(t, tipsOf(t));
    for (const k of KS) {
      const s = kernel(d, k);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) if (j !== i) expect(s[i * 4 + i]!).toBeGreaterThan(s[i * 4 + j]!);
      }
    }
  });

  test("large k flattens the kernel", () => {
    const t = compiled();
    const d = patristic(t, tipsOf(t));
    const spread = (k: number) => {
      const s = kernel(d, k);
      const row = [0, 1, 2, 3].map((j) => s[0 * 4 + j]!);
      const total = row.reduce((a, b) => a + b, 0);
      const p = row.map((v) => v / total);
      return Math.max(...p) - Math.min(...p);
    };
    expect(spread(1)).toBeGreaterThan(spread(2));
    expect(spread(2)).toBeGreaterThan(spread(10));
    expect(spread(100)).toBeLessThan(0.01);
  });

  test("at k = 1 the farthest pair has weight exactly zero, and above 1 nothing does", () => {
    // s = k - d/max(d), so the largest distance gives k - 1. This is a property of the formula, not a
    // bug, and it is the reason the sampler has to say when it was left with no weighted slot.
    const t = compiled();
    const tips = tipsOf(t);
    const d = patristic(t, tips);
    let max = 0;
    for (const v of d) if (v > max) max = v;
    const one = kernel(d, 1);
    let zeros = 0;
    for (let i = 0; i < d.length; i++) {
      expect(one[i]!).toBeGreaterThanOrEqual(0);
      if (one[i] === 0) {
        zeros++;
        expect(d[i]!).toBeCloseTo(max, 12);
      }
    }
    expect(zeros).toBeGreaterThan(0);
    for (const k of KS.filter((v) => v > 1)) for (const v of kernel(d, k)) expect(v).toBeGreaterThan(0);
  });

  test("a tree with no branch lengths is refused rather than divided by zero", () => {
    expect(() => kernel(new Float64Array(4), 1)).toThrow("not a tree with branch lengths");
  });
});

describe("drawing a permutation", () => {
  const t = compiled();
  const d = patristic(t, tipsOf(t));

  test("what comes out is always a permutation, every slot used once", () => {
    const rand = mulberry32(7);
    for (const k of KS) {
      const s = kernel(d, k);
      for (let r = 0; r < 50; r++) {
        const to = permute(s, 4, rand);
        expect([...to].sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
      }
    }
  });

  test("k = 1 keeps a species on its own slot more often than near-uniform k does", () => {
    const stay = (k: number) => {
      const rand = mulberry32(20261213);
      const s = kernel(d, k);
      let same = 0;
      for (let r = 0; r < 4000; r++) {
        const to = permute(s, 4, rand);
        for (let i = 0; i < 4; i++) if (to[i] === i) same++;
      }
      return same / (4000 * 4);
    };
    const tight = stay(1);
    const loose = stay(100);
    expect(tight).toBeGreaterThan(loose);
    // Near-uniform is a uniform permutation, whose expected fixed points are 1 of n whatever n is.
    expect(loose).toBeCloseTo(0.25, 1);
    // And the tight end is well above it, which is the self-assignment the literature objects to.
    expect(tight).toBeGreaterThan(0.35);
  });

  test("a slot with no weight left is taken and counted, never passed off as a draw", () => {
    // At k = 1 the farthest pair cannot exchange, so the sampler can be left with only that slot. It must
    // still produce a permutation, and must say how often it had to choose with no weight to go on.
    const s = kernel(d, 1);
    const rand = mulberry32(11);
    const stats = { forced: 0 };
    for (let r = 0; r < 2000; r++) {
      const to = permute(s, 4, rand, stats);
      expect(new Set([...to]).size).toBe(4);
    }
    expect(stats.forced).toBeGreaterThan(0);
    // Above k = 1 no weight is zero, so nothing can ever be forced.
    const loose = { forced: 0 };
    const s2 = kernel(d, 2);
    for (let r = 0; r < 2000; r++) permute(s2, 4, rand, loose);
    expect(loose.forced).toBe(0);
  });

  test("on a larger tree it is still a permutation, and the sampler does not run out of slots", () => {
    // A caterpillar of 40 tips, which is the shape that breaks a sampler that forgets the last species.
    let node: PhyloNode = leaf(0, 1);
    for (let i = 1; i < 40; i++) node = { length: 1, children: [node, leaf(i, 1)] };
    const big = compileTree(node, (l) => l);
    const tips = tipsOf(big);
    const s = kernel(patristic(big, tips), 1);
    const rand = mulberry32(3);
    for (let r = 0; r < 20; r++) {
      const to = permute(s, 40, rand);
      expect(new Set([...to]).size).toBe(40);
    }
  });
});

describe("how the check reads a scope", () => {
  test("a kernel that cannot reach the observed lambda is said to fail, not rounded to a pass", () => {
    expect(reading(0.9, [0.4, 0.3, 0.2, 0.05])).toContain("cannot reach");
    expect(reading(0.5, [0.8, 0.6, 0.4, 0.05])).toContain("brackets");
    expect(reading(0.01, [0.8, 0.6, 0.4, 0.2])).toContain("does not bracket");
    expect(reading(NaN, [0.8])).toContain("could not be fitted");
    expect(reading(0.5, [NaN])).toContain("could not be fitted");
  });
});
