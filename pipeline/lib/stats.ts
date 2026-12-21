/** Statistics helpers: composition, correlation, p-values, BH correction, PIC. */

export interface BaseCounts {
  a: number;
  c: number;
  g: number;
  t: number;
  other: number;
}

export function countBases(seq: string): BaseCounts {
  const out: BaseCounts = { a: 0, c: 0, g: 0, t: 0, other: 0 };
  for (let i = 0; i < seq.length; i++) {
    const ch = seq.charCodeAt(i) | 0x20; // lower-case
    if (ch === 97) out.a++;
    else if (ch === 99) out.c++;
    else if (ch === 103) out.g++;
    else if (ch === 116 || ch === 117) out.t++;
    else out.other++;
  }
  return out;
}

/** GC percent over unambiguous bases (0-100). */
export function gcPercent(b: BaseCounts): number {
  const n = b.a + b.c + b.g + b.t;
  return n === 0 ? 0 : (100 * (b.g + b.c)) / n;
}

export const skew = (x: number, y: number): number | null => (x + y === 0 ? null : (x - y) / (x + y));

export function round(x: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(x * f) / f;
}

/** Round to a number of significant digits (keeps small p-values meaningful). */
export function roundSig(x: number, sig: number): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  return Number(x.toPrecision(sig));
}

// ---------- special functions ----------

function logGamma(x: number): number {
  const cof = [
    76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2,
    -0.5395239384953e-5,
  ];
  let y = x;
  const tmp0 = x + 5.5;
  const tmp = tmp0 - (x + 0.5) * Math.log(tmp0);
  let ser = 1.000000000190015;
  for (const c of cof) ser += c / ++y;
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}

function betacf(a: number, b: number, x: number): number {
  const MAXIT = 300;
  const EPS = 3e-16;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Regularised incomplete beta function I_x(a, b). */
export function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) return (bt * betacf(a, b, x)) / a;
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/** Two-tailed p-value of Student's t with `df` degrees of freedom. */
export function tTestTwoTailed(t: number, df: number): number {
  if (!Number.isFinite(t)) return 0;
  if (df <= 0) return NaN;
  return incompleteBeta(df / (df + t * t), df / 2, 0.5);
}

// ---------- the normal distribution, and the power of a t test ----------

/** The complementary error function (Numerical Recipes' `erfcc`; relative error under 1.2e-7). */
function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 2 / (2 + z);
  const ty = 4 * t - 2;
  const cof = [
    -1.3026537197817094, 6.4196979235649026e-1, 1.9476473204185836e-2, -9.561514786808631e-3,
    -9.46595344482036e-4, 3.66839497852761e-4, 4.2523324806907e-5, -2.0278578112534e-5, -1.624290004647e-6,
    1.303655835580e-6, 1.5626441722e-8, -8.5238095915e-8, 6.529054439e-9, 5.059343495e-9, -9.91364156e-10,
    -2.27365122e-10, 9.6467911e-11, 2.394038e-12, -6.886027e-12, 8.94487e-13, 3.13092e-13, -1.12708e-13,
    3.81e-16, 7.106e-15,
  ];
  let d = 0;
  let dd = 0;
  for (let j = cof.length - 1; j > 0; j--) {
    const tmp = d;
    d = ty * d - dd + cof[j]!;
    dd = tmp;
  }
  const ans = t * Math.exp(-z * z + 0.5 * (cof[0]! + ty * d) - dd);
  return x >= 0 ? ans : 2 - ans;
}

/** The standard normal distribution function. */
export function normalCdf(z: number): number {
  return 0.5 * erfc(-z / Math.SQRT2);
}

/**
 * Its inverse (Acklam's rational approximation, relative error under 1.2e-9). NaN outside (0, 1); the
 * caller decides what a probability of exactly 0 or 1 means, because here it is always a resolution limit
 * rather than certainty.
 */
export function probit(p: number): number {
  if (!(p > 0 && p < 1)) return NaN;
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const plow = 0.02425;
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0]! * q + c[1]!) * q + c[2]!) * q + c[3]!) * q + c[4]!) * q + c[5]!) /
      ((((d[0]! * q + d[1]!) * q + d[2]!) * q + d[3]!) * q + 1);
  }
  if (p > 1 - plow) return -probit(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0]! * r + a[1]!) * r + a[2]!) * r + a[3]!) * r + a[4]!) * r + a[5]!) * q) /
    (((((b[0]! * r + b[1]!) * r + b[2]!) * r + b[3]!) * r + b[4]!) * r + 1);
}

/**
 * The distribution function of the noncentral t with `df` degrees of freedom and noncentrality `delta`,
 * by Lenth's series (Applied Statistics 38, 1989): P(T <= t).
 */
export function noncentralTCdf(t: number, df: number, delta: number): number {
  if (df <= 0) return NaN;
  if (!Number.isFinite(t)) return t > 0 ? 1 : 0;
  if (t < 0) return 1 - noncentralTCdf(-t, df, -delta);
  const x = (t * t) / (t * t + df);
  const half = (delta * delta) / 2;
  const e = Math.exp(-half);
  let p = e;
  let q = (e * delta) / (Math.SQRT2 * Math.exp(logGamma(1.5)));
  let sum = 0;
  for (let j = 0; j < 2000; j++) {
    const term = p * incompleteBeta(x, j + 0.5, df / 2) + q * incompleteBeta(x, j + 1, df / 2);
    sum += term;
    if (j > half && term < 1e-15) break;
    p *= half / (j + 1);
    q *= half / (j + 1.5);
  }
  return Math.min(1, Math.max(0, normalCdf(-delta) + 0.5 * sum));
}

/** The critical |t| of the two-tailed t test at `alpha`, by bisection on its own p value. */
export function tCritical(df: number, alpha = 0.05): number {
  let lo = 0;
  let hi = 1e3;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (tTestTwoTailed(mid, df) > alpha) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The power of the two-tailed t test with `df` and noncentrality `delta`, at `alpha`. */
export function noncentralTPower(df: number, delta: number, alpha = 0.05): number {
  const t = tCritical(df, alpha);
  return 1 - noncentralTCdf(t, df, delta) + noncentralTCdf(-t, df, delta);
}

/**
 * The smallest correlation a t test on `m` phylogenetic contrasts through the origin detects with `target`
 * power, under the model the test assumes (normal contrasts, no heavy tails). The statistic is
 * r * sqrt(df / (1 - r^2)) with df = m - 1, so the alternative is a noncentral t with that df and
 * delta = rho * sqrt(m) / sqrt(1 - rho^2).
 *
 * It answers only what the test's own assumptions give. It is the check against a simulated power curve,
 * never a substitute for one: a simulation on a real tree also carries the heavy-tailed contrasts the
 * assumptions leave out, and only the simulation sees those.
 */
export function detectableRhoT(m: number, target = 0.8, alpha = 0.05): number | null {
  if (!Number.isFinite(m) || m < 4) return null;
  const df = m - 1;
  const power = (rho: number) => noncentralTPower(df, (rho * Math.sqrt(m)) / Math.sqrt(1 - rho * rho), alpha);
  if (power(0.999) < target) return null;
  let lo = 0;
  let hi = 0.999;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (power(mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Two-tailed p-value of a correlation coefficient r from n pairs, with `k` covariates partialled out. */
export function correlationPValue(r: number, n: number, k = 0): number {
  const df = n - 2 - k;
  if (df <= 0) return NaN;
  if (Math.abs(r) >= 1) return 0;
  return tTestTwoTailed(r * Math.sqrt(df / (1 - r * r)), df);
}

// ---------- correlations ----------

/** Every element the same value. Exact, so it needs no tolerance and treats every constant alike. */
function isConstant(v: ArrayLike<number>): boolean {
  if (v.length === 0) return true;
  const first = v[0]!;
  for (let i = 1; i < v.length; i++) if (v[i] !== first) return false;
  return true;
}

export function pearson(x: ArrayLike<number>, y: ArrayLike<number>): number {
  const n = x.length;
  let mx = 0;
  let my = 0;
  for (let i = 0; i < n; i++) {
    mx += x[i]!;
    my += y[i]!;
  }
  mx /= n;
  my /= n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i]! - mx;
    const dy = y[i]! - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  // A constant vector has no correlation. Testing the summed squared deviations against exactly 0 is not
  // enough: for a constant a double cannot hold (0.053, 0.1, 1/3), the mean carries a rounding error, the
  // deviations come out at ~1e-18 instead of 0, and the quotient is a correlation near ±1 or 0 rather than
  // NaN. In the committed build 46 of 2,135 constant-feature rows passed this way, each one inflating its
  // block's multiple-testing denominator. Constancy is therefore tested on the values themselves, which is
  // exact and needs no tolerance; a vector that genuinely varies, however little, still gets a correlation.
  if (isConstant(x) || isConstant(y)) return NaN;
  if (sxx === 0 || syy === 0) return NaN;
  return sxy / Math.sqrt(sxx * syy);
}

/** Average ranks (1-based), ties get the mean rank. */
export function rank(x: ArrayLike<number>): Float64Array {
  const n = x.length;
  const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => x[a]! - x[b]!);
  const r = new Float64Array(n);
  let i = 0;
  while (i < n) {
    let j = i;
    while (j + 1 < n && x[idx[j + 1]!] === x[idx[i]!]) j++;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) r[idx[k]!] = avg;
    i = j + 1;
  }
  return r;
}

export function spearman(x: ArrayLike<number>, y: ArrayLike<number>): number {
  return pearson(rank(x), rank(y));
}

/** Partial correlation of x and y controlling for z (first order). */
export function partialCorrelation(x: ArrayLike<number>, y: ArrayLike<number>, z: ArrayLike<number>): number {
  const rxy = pearson(x, y);
  const rxz = pearson(x, z);
  const ryz = pearson(y, z);
  const den = Math.sqrt((1 - rxz * rxz) * (1 - ryz * ryz));
  return den === 0 ? NaN : (rxy - rxz * ryz) / den;
}

/** Benjamini-Hochberg adjusted q-values (NaN p-values stay NaN and are not counted). */
export function benjaminiHochberg(p: number[]): number[] {
  const valid = p.map((v, i) => [v, i] as const).filter(([v]) => Number.isFinite(v));
  const m = valid.length;
  const q = p.map(() => NaN);
  valid.sort((a, b) => a[0] - b[0]);
  let prev = 1;
  for (let k = m - 1; k >= 0; k--) {
    const [v, i] = valid[k]!;
    const adj = Math.min(prev, (v * m) / (k + 1));
    prev = adj;
    q[i] = Math.min(1, adj);
  }
  return q;
}

// ---------- phylogenetic independent contrasts ----------

export interface PhyloNode {
  /** Branch length to the parent (any unit). */
  length: number;
  children: PhyloNode[];
  /** Leaf label (species id). */
  leaf?: number;
}

/**
 * Felsenstein (1985) independent contrasts for two traits on a tree, pruned to leaves where
 * both traits are known. Returns the correlation through the origin and its p-value (df = m - 1).
 */
export function picCorrelation(
  tree: PhyloNode,
  x: Map<number, number>,
  y: Map<number, number>,
): { r: number; p: number; contrasts: number } | null {
  const cx: number[] = [];
  const cy: number[] = [];
  // Returns [x, y, extra branch length] for a subtree or null if it has no usable leaf.
  const visit = (node: PhyloNode): [number, number, number] | null => {
    if (node.leaf !== undefined) {
      const vx = x.get(node.leaf);
      const vy = y.get(node.leaf);
      if (vx === undefined || vy === undefined) return null;
      return [vx, vy, node.length];
    }
    const kids = node.children.map(visit).filter((v): v is [number, number, number] => v !== null);
    if (kids.length === 0) return null;
    // Resolve polytomies by sequential pairing (zero-length internal branches).
    let acc = kids[0]!;
    for (let i = 1; i < kids.length; i++) {
      const b = kids[i]!;
      const v1 = acc[2];
      const v2 = b[2];
      const sum = v1 + v2;
      if (sum <= 0) {
        // Identical positions: average without generating a contrast.
        acc = [(acc[0] + b[0]) / 2, (acc[1] + b[1]) / 2, 0];
        continue;
      }
      const sd = Math.sqrt(sum);
      cx.push((acc[0] - b[0]) / sd);
      cy.push((acc[1] - b[1]) / sd);
      acc = [(acc[0] * v2 + b[0] * v1) / sum, (acc[1] * v2 + b[1] * v1) / sum, (v1 * v2) / sum];
    }
    return [acc[0], acc[1], acc[2] + node.length];
  };
  visit(tree);
  const m = cx.length;
  if (m < 3) return null;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < m; i++) {
    sxy += cx[i]! * cy[i]!;
    sxx += cx[i]! * cx[i]!;
    syy += cy[i]! * cy[i]!;
  }
  if (sxx === 0 || syy === 0) return null;
  const r = sxy / Math.sqrt(sxx * syy);
  const df = m - 1;
  const p = Math.abs(r) >= 1 ? 0 : tTestTwoTailed(r * Math.sqrt(df / (1 - r * r)), df);
  return { r, p, contrasts: m };
}

/** A tree flattened to post-order arrays for fast repeated contrasts. */
export interface CompiledTree {
  /** Child node indices for each node, in post-order (children before parents). */
  children: number[][];
  length: Float64Array;
  /** Index into the value arrays for leaves, -1 for internal nodes. */
  leafIndex: Int32Array;
  root: number;
}

export function compileTree(tree: PhyloNode, indexOfLeaf: (leaf: number) => number | undefined): CompiledTree {
  const children: number[][] = [];
  const length: number[] = [];
  const leafIndex: number[] = [];
  const visit = (n: PhyloNode): number => {
    const kids = n.children.map(visit);
    const i = children.length;
    children.push(kids);
    length.push(n.length);
    leafIndex.push(n.leaf !== undefined ? (indexOfLeaf(n.leaf) ?? -1) : -1);
    return i;
  };
  const root = visit(tree);
  return { children, length: Float64Array.from(length), leafIndex: Int32Array.from(leafIndex), root };
}

/**
 * The standardised contrasts of x and y on a compiled tree (NaN marks a missing value), in post-order.
 * Same recursion as picCorrelation: polytomies resolved by sequential pairing, two daughters at
 * distance zero averaged without a contrast. With `z`, a third trait is carried through the same
 * recursion on the species where all three are known, and its contrasts are returned as `cz`.
 */
export function picContrasts(t: CompiledTree, x: ArrayLike<number>, y: ArrayLike<number>): { cx: Float64Array; cy: Float64Array };
export function picContrasts(
  t: CompiledTree,
  x: ArrayLike<number>,
  y: ArrayLike<number>,
  z: ArrayLike<number>,
): { cx: Float64Array; cy: Float64Array; cz: Float64Array };
export function picContrasts(
  t: CompiledTree,
  x: ArrayLike<number>,
  y: ArrayLike<number>,
  z?: ArrayLike<number>,
): { cx: Float64Array; cy: Float64Array; cz?: Float64Array } {
  const n = t.children.length;
  const has = new Uint8Array(n);
  const vx = new Float64Array(n);
  const vy = new Float64Array(n);
  const vz = new Float64Array(n);
  const extra = new Float64Array(n);
  const cx: number[] = [];
  const cy: number[] = [];
  const cz: number[] = [];
  for (let i = 0; i < n; i++) {
    const li = t.leafIndex[i]!;
    const kids = t.children[i]!;
    if (kids.length === 0) {
      if (li < 0) continue;
      const a = x[li]!;
      const b = y[li]!;
      const c = z ? z[li]! : 0;
      if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c)) continue;
      has[i] = 1;
      vx[i] = a;
      vy[i] = b;
      vz[i] = c;
      extra[i] = t.length[i]!;
      continue;
    }
    let first = true;
    let ax = 0;
    let ay = 0;
    let az = 0;
    let av = 0;
    for (const k of kids) {
      if (!has[k]) continue;
      if (first) {
        ax = vx[k]!;
        ay = vy[k]!;
        az = vz[k]!;
        av = extra[k]!;
        first = false;
        continue;
      }
      const v2 = extra[k]!;
      const sum = av + v2;
      if (sum <= 0) {
        ax = (ax + vx[k]!) / 2;
        ay = (ay + vy[k]!) / 2;
        az = (az + vz[k]!) / 2;
        av = 0;
        continue;
      }
      const sd = Math.sqrt(sum);
      cx.push((ax - vx[k]!) / sd);
      cy.push((ay - vy[k]!) / sd);
      if (z) cz.push((az - vz[k]!) / sd);
      ax = (ax * v2 + vx[k]! * av) / sum;
      ay = (ay * v2 + vy[k]! * av) / sum;
      az = (az * v2 + vz[k]! * av) / sum;
      av = (av * v2) / sum;
    }
    if (first) continue;
    has[i] = 1;
    vx[i] = ax;
    vy[i] = ay;
    vz[i] = az;
    extra[i] = av + t.length[i]!;
  }
  const out: { cx: Float64Array; cy: Float64Array; cz?: Float64Array } = { cx: Float64Array.from(cx), cy: Float64Array.from(cy) };
  if (z) out.cz = Float64Array.from(cz);
  return out;
}

/**
 * Partial correlation through the origin of contrasts cx and cy with cz partialled out: the contrast
 * correlation of a feature with lifespan given body mass, so that ancestry and mass are controlled together
 * (docs/PIC_CALIBRATION.md, "Body mass"). Two-tailed t test with df = m - 2. Null when there are fewer than
 * four contrasts, a trait does not vary, or cz explains cx or cy entirely.
 */
export function partialContrastCorrelation(
  cx: ArrayLike<number>,
  cy: ArrayLike<number>,
  cz: ArrayLike<number>,
): { r: number; p: number; contrasts: number } | null {
  const m = cx.length;
  if (m < 4) return null;
  let sxy = 0, sxz = 0, syz = 0, sxx = 0, syy = 0, szz = 0;
  for (let i = 0; i < m; i++) {
    const a = cx[i]!, b = cy[i]!, c = cz[i]!;
    sxy += a * b; sxz += a * c; syz += b * c;
    sxx += a * a; syy += b * b; szz += c * c;
  }
  if (sxx === 0 || syy === 0 || szz === 0) return null;
  const rxy = sxy / Math.sqrt(sxx * syy);
  const rxz = sxz / Math.sqrt(sxx * szz);
  const ryz = syz / Math.sqrt(syy * szz);
  const den = (1 - rxz * rxz) * (1 - ryz * ryz);
  if (!(den > 0)) return null;
  const r = (rxy - rxz * ryz) / Math.sqrt(den);
  const df = m - 2;
  const p = Math.abs(r) >= 1 ? 0 : tTestTwoTailed(r * Math.sqrt(df / (1 - r * r)), df);
  return { r, p, contrasts: m };
}

/** Correlation through the origin of two contrast vectors, with its t-test p value (df = m - 1). */
export function contrastCorrelation(cx: ArrayLike<number>, cy: ArrayLike<number>): { r: number; p: number; contrasts: number } | null {
  const m = cx.length;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < m; i++) {
    sxy += cx[i]! * cy[i]!;
    sxx += cx[i]! * cx[i]!;
    syy += cy[i]! * cy[i]!;
  }
  if (m < 3 || sxx === 0 || syy === 0) return null;
  const r = sxy / Math.sqrt(sxx * syy);
  const df = m - 1;
  const p = Math.abs(r) >= 1 ? 0 : tTestTwoTailed(r * Math.sqrt(df / (1 - r * r)), df);
  return { r, p, contrasts: m };
}

/** Same result as picCorrelation, on a compiled tree with NaN marking missing values. */
export function picFast(t: CompiledTree, x: ArrayLike<number>, y: ArrayLike<number>): { r: number; p: number; contrasts: number } | null {
  const { cx, cy } = picContrasts(t, x, y);
  return contrastCorrelation(cx, cy);
}

/** A 32-bit generator (mulberry32): deterministic from its seed. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
}

/** FNV-1a hash of a string, to seed a generator from what a test is (not from the order tests run in). */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Two-sided sign-flip p value of the correlation through the origin of two contrast vectors: the signs
 * of the products cx*cy are flipped at random `reps` times, and p = (1 + flips at least as extreme) /
 * (reps + 1). Unlike the t test it does not assume the contrasts are normal with equal variance: it keeps
 * every contrast's size, so one node where both traits change a lot cannot pass for many independent
 * ones. Null when there are fewer than three contrasts or a trait does not vary.
 *
 * With `stopAfterHits` it stops sequentially (Besag & Clifford 1991): once that many flips are at least
 * as extreme, p = hits / flips done. A large p is then settled in a few hundred flips and only small ones
 * use all `reps`; the p value stays valid (never below its level under the null more often than allowed).
 */
export function signFlipPValue(cx: ArrayLike<number>, cy: ArrayLike<number>, reps: number, seed: number, stopAfterHits = Infinity): number | null {
  const m = cx.length;
  if (m < 3) return null;
  const prod = new Float64Array(m);
  let obs = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < m; i++) {
    prod[i] = cx[i]! * cy[i]!;
    obs += prod[i]!;
    sxx += cx[i]! * cx[i]!;
    syy += cy[i]! * cy[i]!;
  }
  if (sxx === 0 || syy === 0) return null;
  const thr = Math.abs(obs) * (1 - 1e-12);
  const next = mulberry32(seed);
  let hits = 0;
  for (let r = 0; r < reps; r++) {
    let s = 0;
    let bits = 0;
    for (let i = 0; i < m; i++) {
      if ((i & 31) === 0) bits = next();
      s += bits & 1 ? prod[i]! : -prod[i]!;
      bits >>>= 1;
    }
    if (Math.abs(s) >= thr && ++hits >= stopAfterHits) return hits / (r + 1);
  }
  return (hits + 1) / (reps + 1);
}
