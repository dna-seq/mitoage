/**
 * Calibration of the phylogenetically independent contrasts (PIC) test behind the correlation table's
 * pic_r and pic_p_value (docs/PIC_CALIBRATION.md). Heavy: run on the cluster through
 * pipeline/pic-calibration.sbatch, one Slurm array task per scope.
 *
 *   bun run pipeline/pic-calibration.ts scopes                       # list the scopes, one per line
 *   bun run pipeline/pic-calibration.ts calibrate <scope> <out.tsv>  # one scope's lifespan tests
 *   bun run pipeline/pic-calibration.ts export <dir> <scope> <feature>...   # inputs of the ape::pic check
 *   bun run pipeline/pic-calibration.ts summary <dir>                # per-scope counts of the scope TSVs in <dir>
 *
 * For each lifespan test (dataset "default", trait maxLongevityYears) `calibrate` reports, besides the
 * published r and p:
 *   - bm_reject: the share of replicates with p < 0.05 when log10 lifespan is replaced by a Brownian
 *     motion simulated on the same dated tree (the feature stays real). Conditional on the feature's
 *     contrasts, the lifespan contrasts are then independent normals of equal variance, so a correct
 *     implementation rejects 5% whatever the feature looks like: a check of the code, not of the model.
 *   - perm_reject: the same with log10 lifespan shuffled across the scope's species (no phylogenetic
 *     structure at all), the null docs/manuscript/NOTES.md Q5 asked for.
 *   - signflip_p: a p value that does not assume normal contrasts of equal variance: the signs of the
 *     lifespan contrasts are flipped at random, which keeps every contrast's size and so any node where
 *     both traits change a lot.
 *   - mass_r, mass_p: the contrast correlation with log10 adult body mass partialled out (regression
 *     through the origin on the contrasts of all three, df = m - 2), on the species with a mass.
 * The null replicates call the library's picFast, the code the site build runs.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type CompiledTree, type PhyloNode, benjaminiHochberg, correlationPValue, picFast, tTestTwoTailed } from "./lib/stats";
import { computeCorrelations, log10OrNull } from "./steps/correlations";
import { getAllSpecies, getFeatureDefs, getFeatureValueArrays, getPhylogeny } from "../src/data";
import { compileTree } from "./lib/stats";

const REPS_NULL = Number(process.env.PIC_REPS_NULL ?? 1000);
const REPS_FLIP = Number(process.env.PIC_REPS_FLIP ?? 9999);
const SEED = Number(process.env.PIC_SEED ?? 20261115);

// ---------------------------------------------------------------- deterministic random numbers

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function normal(rand: () => number): number {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}
export const hashString = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

// ---------------------------------------------------------------- contrasts with their nodes

export interface Contrast {
  /** The species ids under the node, as count:sum:min:max (unique in practice, cheap to compare). */
  key: string;
  cx: number;
  cy: number;
  cz: number;
  /** The variance the contrast was standardised by (sum of the two daughters' corrected lengths). */
  v: number;
}

/**
 * The contrasts picFast computes, kept one by one with a third trait z (NaN when a test does not use
 * one) and the node each belongs to. Same recursion as picFast; checked against it on every test.
 */
export function contrasts(t: CompiledTree, ids: ArrayLike<number>, x: ArrayLike<number>, y: ArrayLike<number>, z?: ArrayLike<number>): Contrast[] {
  const n = t.children.length;
  const has = new Uint8Array(n);
  const vx = new Float64Array(n);
  const vy = new Float64Array(n);
  const vz = new Float64Array(n);
  const extra = new Float64Array(n);
  const cnt = new Float64Array(n);
  const sum = new Float64Array(n);
  const mn = new Float64Array(n);
  const mx = new Float64Array(n);
  const out: Contrast[] = [];
  for (let i = 0; i < n; i++) {
    const kids = t.children[i]!;
    if (kids.length === 0) {
      const li = t.leafIndex[i]!;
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
      cnt[i] = 1;
      sum[i] = mn[i] = mx[i] = ids[li]!;
      continue;
    }
    let first = true;
    let ax = 0, ay = 0, az = 0, av = 0, ac = 0, as = 0, amn = 0, amx = 0;
    for (const k of kids) {
      if (!has[k]) continue;
      if (first) {
        ax = vx[k]!; ay = vy[k]!; az = vz[k]!; av = extra[k]!;
        ac = cnt[k]!; as = sum[k]!; amn = mn[k]!; amx = mx[k]!;
        first = false;
        continue;
      }
      ac += cnt[k]!; as += sum[k]!; amn = Math.min(amn, mn[k]!); amx = Math.max(amx, mx[k]!);
      const v2 = extra[k]!;
      const s = av + v2;
      if (s <= 0) {
        ax = (ax + vx[k]!) / 2; ay = (ay + vy[k]!) / 2; az = (az + vz[k]!) / 2; av = 0;
        continue;
      }
      const sd = Math.sqrt(s);
      out.push({ key: `${ac}:${as}:${amn}:${amx}`, cx: (ax - vx[k]!) / sd, cy: (ay - vy[k]!) / sd, cz: (az - vz[k]!) / sd, v: s });
      ax = (ax * v2 + vx[k]! * av) / s;
      ay = (ay * v2 + vy[k]! * av) / s;
      az = (az * v2 + vz[k]! * av) / s;
      av = (av * v2) / s;
    }
    if (first) continue;
    has[i] = 1;
    vx[i] = ax; vy[i] = ay; vz[i] = az;
    extra[i] = av + t.length[i]!;
    cnt[i] = ac; sum[i] = as; mn[i] = amn; mx[i] = amx;
  }
  return out;
}

export const throughOrigin = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < a.length; i++) {
    sab += a[i]! * b[i]!;
    saa += a[i]! * a[i]!;
    sbb += b[i]! * b[i]!;
  }
  return sab / Math.sqrt(saa * sbb);
};
export const rP = (r: number, df: number) => (Math.abs(r) >= 1 ? 0 : tTestTwoTailed(r * Math.sqrt(df / (1 - r * r)), df));

/** Two-sided sign-flip p value of the through-origin correlation of a and b (flips b's signs). */
export function signFlipP(a: Float64Array, b: Float64Array, reps: number, rand: () => number): number {
  const m = a.length;
  const prod = new Float64Array(m);
  let obs = 0;
  for (let i = 0; i < m; i++) {
    prod[i] = a[i]! * b[i]!;
    obs += prod[i]!;
  }
  const thr = Math.abs(obs) * (1 - 1e-12);
  let hits = 0;
  for (let r = 0; r < reps; r++) {
    let s = 0;
    for (let i = 0; i < m; i++) s += rand() < 0.5 ? prod[i]! : -prod[i]!;
    if (Math.abs(s) >= thr) hits++;
  }
  return (hits + 1) / (reps + 1);
}

// ---------------------------------------------------------------- the build's data

export function load() {
  const species = getAllSpecies();
  const { values } = getFeatureValueArrays();
  const phylo = getPhylogeny();
  if (!phylo) throw new Error("the build has no dated tree (src/data/generated/phylogeny.json): contrasts cannot be computed");
  const indexOf = new Map(species.map((s, i) => [s.id, i]));
  const tree = compileTree(phylo.root, (leaf) => indexOf.get(leaf));
  const { rows, scopes } = computeCorrelations(species, getFeatureDefs(), values, tree, "default");
  const lifespan = Float64Array.from(species.map((s) => log10OrNull(s.maxLongevityYears) ?? NaN));
  const mass = Float64Array.from(species.map((s) => log10OrNull(s.traits.adultWeightG) ?? NaN));
  const ids = Float64Array.from(species.map((s) => s.id));
  const lifespanRows = rows.filter((r) => r.trait === "maxLongevityYears");
  return { species, values, phylo, tree, scopes, lifespanRows, lifespan, mass, ids };
}

export function parents(t: CompiledTree): Int32Array {
  const p = new Int32Array(t.children.length).fill(-1);
  t.children.forEach((kids, i) => kids.forEach((k) => (p[k] = i)));
  return p;
}

/** log10 lifespan replaced by Brownian motion (rate 1, root 0) on the tree, for the given species only. */
export function simulateBM(t: CompiledTree, parent: Int32Array, nSpecies: number, members: Uint8Array, rand: () => number): Float64Array {
  const n = t.children.length;
  const val = new Float64Array(n);
  const out = new Float64Array(nSpecies).fill(NaN);
  for (let i = n - 1; i >= 0; i--) {
    const p = parent[i]!;
    val[i] = (p < 0 ? 0 : val[p]!) + Math.sqrt(Math.max(0, t.length[i]!)) * normal(rand);
    const li = t.leafIndex[i]!;
    if (t.children[i]!.length === 0 && li >= 0 && members[li]) out[li] = val[i]!;
  }
  return out;
}

// ---------------------------------------------------------------- commands

const fmt = (v: number) => (Number.isFinite(v) ? String(+v.toPrecision(8)) : "");

/**
 * The correlation across species of two vectors over the indices where both are known, with the p value
 * the real analysis uses. A4 needs this against a null lifespan, and the same call against the real
 * lifespan is the check that this path agrees with the build's own `p_value`.
 */
export function acrossSpecies(x: ArrayLike<number>, y: ArrayLike<number>, members: ArrayLike<number>):
  { r: number; p: number; n: number } {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let k = 0; k < members.length; k++) {
    const i = members[k]!;
    const a = x[i]!, b = y[i]!;
    if (Number.isNaN(a) || Number.isNaN(b)) continue;
    xs.push(a);
    ys.push(b);
  }
  if (xs.length < 3) return { r: NaN, p: NaN, n: xs.length };
  const r = pearsonPlain(xs, ys);
  return { r, p: correlationPValue(r, xs.length), n: xs.length };
}

/**
 * A4 of the review plan: the expected "Both" count under a null, measured jointly instead of as a product
 * of marginals. For each replicate the whole scope's block is rebuilt against one null lifespan vector —
 * every feature's correlation across species, the Benjamini-Hochberg correction over that block, then the
 * contrast test on the same vector — and the tests passing both steps **with the same sign** are counted.
 *
 * A1 multiplies instead: it sums the null contrast rejection rate of the tests that passed in the real
 * data and halves it for sign agreement. The halving assumes the two signs are independent after selecting
 * on one of them, which is what this measures rather than assumes (finding 5 of the outside review).
 *
 * `p` and `sig` are one row per feature and one column per replicate; `sign` is the sign agreement of the
 * two statistics on that replicate.
 */
export function jointPasses(p: Float64Array[], sig: Uint8Array[], reps: number): { mean: number; sd: number } {
  const counts: number[] = [];
  for (let k = 0; k < reps; k++) {
    const block = p.map((row) => row[k]!);
    const q = benjaminiHochberg(block);
    let hits = 0;
    for (let f = 0; f < block.length; f++) if (q[f]! < 0.05 && sig[f]![k] === 1) hits++;
    counts.push(hits);
  }
  const mean = counts.reduce((s, v) => s + v, 0) / counts.length;
  const varc = counts.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, counts.length - 1);
  return { mean, sd: Math.sqrt(varc) };
}

function calibrate(scopeKey: string, outPath: string) {
  const d = load();
  const scope = d.scopes.find((s) => s.key === scopeKey);
  if (!scope) throw new Error(`no scope ${scopeKey}; \`scopes\` lists them`);
  const nSpecies = d.species.length;
  const parent = parents(d.tree);
  const members = new Uint8Array(nSpecies);
  for (const i of scope.members) members[i] = 1;
  const rows = d.lifespanRows.filter((r) => r.scope === scopeKey).sort((a, b) => (a.featureKey < b.featureKey ? -1 : a.featureKey > b.featureKey ? 1 : 0));

  // Null lifespans shared by every feature of the scope.
  const rand = mulberry32(SEED ^ hashString(scopeKey));
  const bm: Float64Array[] = [];
  const perm: Float64Array[] = [];
  const withLifespan = scope.members.filter((i) => !Number.isNaN(d.lifespan[i]!));
  for (let r = 0; r < REPS_NULL; r++) {
    bm.push(simulateBM(d.tree, parent, nSpecies, members, rand));
    const shuffled = withLifespan.map((i) => d.lifespan[i]!);
    for (let k = shuffled.length - 1; k > 0; k--) {
      const j = Math.floor(rand() * (k + 1));
      [shuffled[k], shuffled[j]] = [shuffled[j]!, shuffled[k]!];
    }
    const p = new Float64Array(nSpecies).fill(NaN);
    withLifespan.forEach((i, k) => (p[i] = shuffled[k]!));
    perm.push(p);
  }

  const head = ["scope", "feature", "n", "m", "pearson_r", "p_value", "q_value", "pic_r", "pic_p_value", "pic_r_recomputed", "pic_p_recomputed", "signflip_p", "bm_reject", "perm_reject", "mass_n", "mass_m", "mass_r", "mass_p", "lifespan_abs_contrast_vs_sd_r", "max_share_of_cross_product"];
  const lines = [head.join("\t")];
  let mismatches = 0;
  // A4: one row per feature, one column per replicate, for each of the two nulls. Filled in the loop
  // below and read once it has run, because the correction is over the whole block of a replicate.
  const bmP: Float64Array[] = [], bmSig: Uint8Array[] = [];
  const permP: Float64Array[] = [], permSig: Uint8Array[] = [];
  // The marginal rates A1 multiplies, per feature, so that its figure and the joint one can be printed
  // side by side from one run. These are the `bm_reject` and `perm_reject` columns themselves.
  const bmReject: number[] = [], permReject: number[] = [];
  for (const row of rows) {
    const fx = d.values.get(row.featureKey)!;
    const x = new Float64Array(nSpecies).fill(NaN);
    const y = new Float64Array(nSpecies).fill(NaN);
    for (const i of scope.members) {
      const v = fx[i];
      if (v === null || v === undefined || Number.isNaN(d.lifespan[i]!)) continue;
      x[i] = v;
      y[i] = d.lifespan[i]!;
    }
    const lib = picFast(d.tree, x, y);
    const cs = contrasts(d.tree, d.ids, x, y);
    const a = Float64Array.from(cs.map((c) => c.cx));
    const b = Float64Array.from(cs.map((c) => c.cy));
    const r = cs.length >= 3 ? throughOrigin(a, b) : NaN;
    const p = rP(r, cs.length - 1);
    if (lib && (Math.abs(lib.r - r) > 1e-9 || lib.contrasts !== cs.length)) mismatches++;
    if (row.picR !== null && Math.abs(row.picR - r) > 1e-9) mismatches++;

    // A4's check, and it can fail: the same path that measures the null correlations across species,
    // run on the real lifespan, must give the p value the build computed for this test.
    const real = acrossSpecies(x, y, scope.members);
    if (Number.isFinite(row.pValue) && Number.isFinite(real.p) && Math.abs(real.p - row.pValue) > 1e-9) mismatches++;

    const bmPf = new Float64Array(REPS_NULL).fill(NaN);
    const permPf = new Float64Array(REPS_NULL).fill(NaN);
    const bmSf = new Uint8Array(REPS_NULL);
    const permSf = new Uint8Array(REPS_NULL);
    let bmHits = 0, permHits = 0, nullRuns = 0;
    for (let k = 0; k < REPS_NULL; k++) {
      const rb = picFast(d.tree, x, bm[k]!);
      const rp = picFast(d.tree, x, perm[k]!);
      if (!rb || !rp) continue;
      nullRuns++;
      if (rb.p < 0.05) bmHits++;
      if (rp.p < 0.05) permHits++;
      // The same replicate's across-species test, which is the step A1 never simulated.
      const ab = acrossSpecies(x, bm[k]!, scope.members);
      const ap = acrossSpecies(x, perm[k]!, scope.members);
      bmPf[k] = ab.p;
      permPf[k] = ap.p;
      if (rb.p < 0.05 && Math.sign(rb.r) === Math.sign(ab.r)) bmSf[k] = 1;
      if (rp.p < 0.05 && Math.sign(rp.r) === Math.sign(ap.r)) permSf[k] = 1;
    }
    bmP.push(bmPf); bmSig.push(bmSf);
    permP.push(permPf); permSig.push(permSf);
    bmReject.push(nullRuns ? bmHits / nullRuns : NaN);
    permReject.push(nullRuns ? permHits / nullRuns : NaN);

    const flip = cs.length >= 3 ? signFlipP(a, b, REPS_FLIP, rand) : NaN;

    // Mass partialled out, on the species with all three values.
    const csm = contrasts(d.tree, d.ids, x, y, d.mass);
    let massR = NaN, massP = NaN;
    if (csm.length >= 4) {
      const ax = Float64Array.from(csm.map((c) => c.cx));
      const ay = Float64Array.from(csm.map((c) => c.cy));
      const az = Float64Array.from(csm.map((c) => c.cz));
      const rxy = throughOrigin(ax, ay), rxz = throughOrigin(ax, az), ryz = throughOrigin(ay, az);
      massR = (rxy - rxz * ryz) / Math.sqrt((1 - rxz * rxz) * (1 - ryz * ryz));
      massP = rP(massR, csm.length - 2);
    }
    let massN = 0;
    for (const i of scope.members) if (!Number.isNaN(x[i]!) && !Number.isNaN(d.mass[i]!)) massN++;

    // Garland et al. (1992): |standardised contrast| against its standard deviation, for lifespan.
    const absC = cs.map((c) => Math.abs(c.cy));
    const sds = cs.map((c) => Math.sqrt(c.v));
    const garland = cs.length >= 3 ? pearsonPlain(absC, sds) : NaN;
    // How much of the cross-product one contrast carries.
    let tot = 0, big = 0;
    for (let i = 0; i < a.length; i++) {
      const v = Math.abs(a[i]! * b[i]!);
      tot += v;
      if (v > big) big = v;
    }
    lines.push([scopeKey, row.featureKey, row.n, cs.length, fmt(row.pearsonR), fmt(row.pValue), fmt(row.qValue), fmt(row.picR ?? NaN), fmt(row.picPValue ?? NaN), fmt(r), fmt(p), fmt(flip), fmt(nullRuns ? bmHits / nullRuns : NaN), fmt(nullRuns ? permHits / nullRuns : NaN), massN, csm.length, fmt(massR), fmt(massP), fmt(garland), fmt(tot ? big / tot : NaN)].join("\t"));
  }
  writeFileSync(outPath, `${lines.join("\n")}\n`);

  // A4: the joint count, written beside the per-feature table rather than into it, because it is one
  // number for the scope and not a property of any test. A1's product is recomputed here from the same
  // run's columns so the two sit in one file and nobody has to join them by hand.
  // Beside the per-scope tables in a folder of their own, never among them: the readers of the scope
  // folder take every .tsv in it as one of these per-feature tables (review-analyses, B2), and a second
  // shape of file there is read as a broken one.
  const jointDir = join(outPath.includes("/") ? outPath.slice(0, outPath.lastIndexOf("/")) : ".", "joint");
  mkdirSync(jointDir, { recursive: true });
  const joint = join(jointDir, outPath.slice(outPath.lastIndexOf("/") + 1));
  const bmJoint = jointPasses(bmP, bmSig, REPS_NULL);
  const permJoint = jointPasses(permP, permSig, REPS_NULL);
  const fdrRows = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.qValue !== null && r.qValue < 0.05);
  // A1 exactly: the sum over the observed FDR passes of the null contrast rejection rate, halved for
  // sign agreement. The halving is the assumption A4 exists to test, so it is kept here as A1 has it.
  const product = (reject: number[]) =>
    fdrRows.reduce((sum, { i }) => sum + (Number.isFinite(reject[i]!) ? reject[i]! / 2 : 0), 0);
  const jointHead = ["scope", "null", "replicates", "fdr_passes_observed", "joint_both_mean", "joint_both_sd", "a1_product"];
  writeFileSync(joint, `${[jointHead.join("\t"),
    [scopeKey, "brownian", REPS_NULL, fdrRows.length, fmt(bmJoint.mean), fmt(bmJoint.sd), fmt(product(bmReject))].join("\t"),
    [scopeKey, "shuffled", REPS_NULL, fdrRows.length, fmt(permJoint.mean), fmt(permJoint.sd), fmt(product(permReject))].join("\t"),
  ].join("\n")}\n`);

  console.log(`${scopeKey}: ${rows.length} lifespan tests, ${REPS_NULL} null replicates, ${REPS_FLIP} sign flips; contrasts or across-species p values differing from picFast or the table: ${mismatches}`);
  console.log(`${scopeKey}: joint Both under the shuffled null ${fmt(permJoint.mean)} (sd ${fmt(permJoint.sd)}), A1's product ${fmt(product(permReject))}; observed FDR passes ${fdrRows.length}`);
  if (mismatches) process.exitCode = 1;
}

function pearsonPlain(x: number[], y: number[]) {
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i]! - mx) * (y[i]! - my);
    sxx += (x[i]! - mx) ** 2;
    syy += (y[i]! - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

function newick(node: PhyloNode): string {
  const len = `:${node.length}`;
  if (node.leaf !== undefined) return `s${node.leaf}${len}`;
  return `(${node.children.map(newick).join(",")})${len}`;
}

function exportInputs(dir: string, scopeKey: string, features: string[]) {
  const d = load();
  const scope = d.scopes.find((s) => s.key === scopeKey);
  if (!scope) throw new Error(`no scope ${scopeKey}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "tree.nwk"), `${newick(d.phylo.root)};\n`);
  const nSpecies = d.species.length;
  const tips = [["feature", "species_id", "x", "y"].join("\t")];
  const ours = [["feature", "key", "cx", "cy", "v"].join("\t")];
  const tests = [["feature", "n", "m", "pic_r", "pic_p_value"].join("\t")];
  for (const f of features) {
    const fx = d.values.get(f);
    if (!fx) throw new Error(`no feature ${f}`);
    const x = new Float64Array(nSpecies).fill(NaN);
    const y = new Float64Array(nSpecies).fill(NaN);
    for (const i of scope.members) {
      const v = fx[i];
      if (v === null || v === undefined || Number.isNaN(d.lifespan[i]!)) continue;
      x[i] = v;
      y[i] = d.lifespan[i]!;
      tips.push([f, d.ids[i]!, v, d.lifespan[i]!].join("\t"));
    }
    for (const c of contrasts(d.tree, d.ids, x, y)) ours.push([f, c.key, c.cx, c.cy, c.v].join("\t"));
    const row = d.lifespanRows.find((r) => r.scope === scopeKey && r.featureKey === f);
    tests.push([f, row?.n ?? "", picFast(d.tree, x, y)?.contrasts ?? "", row?.picR ?? "", row?.picPValue ?? ""].join("\t"));
  }
  writeFileSync(join(dir, "tips.tsv"), `${tips.join("\n")}\n`);
  writeFileSync(join(dir, "contrasts_ours.tsv"), `${ours.join("\n")}\n`);
  writeFileSync(join(dir, "tests_ours.tsv"), `${tests.join("\n")}\n`);
  console.log(`wrote ${dir}: tree, ${features.length} features of ${scopeKey}`);
}

// ---------------------------------------------------------------- per-scope counts

/**
 * The per-scope counts of docs/PIC_CALIBRATION.md ("Per scope") from the TSVs `calibrate` wrote, one per scope, in
 * `dir`. "both" is q < 0.05 and the contrast test at p < 0.05 with the sign of the correlation across species,
 * "opposite" the same with the other sign; garland_r is the scope's last test's (the species sets of a scope's tests
 * differ little); mass_tests counts the tests with at least four contrasts on the species with a mass (two degrees of freedom), and the null
 * shares are averaged over the tests that have one. Rows sorted by the count at p < 0.05 across species, largest first, then by scope.
 */
export function summarise(dir: string): string {
  const header = ["scope", "tests", "p<.05", "fdr", "pic_t", "both_t", "opposite_t", "bm_null_pct", "perm_null_pct", "pic_signflip", "both_signflip", "opposite_signflip", "pic_mass", "both_pic_mass", "mass_tests", "garland_r", "median_top_share"];
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsv")).sort();
  if (files.length === 0) throw new Error(`no scope TSVs in ${dir}`);
  const num = (s: string | undefined) => (s === undefined || s === "" ? NaN : Number(s));
  const out: { scope: string; atP: number; cells: (string | number)[] }[] = [];
  for (const f of files) {
    const [head, ...body] = readFileSync(join(dir, f), "utf8").trimEnd().split("\n");
    const col = new Map(head!.split("\t").map((c, i) => [c, i] as const));
    const need = ["scope", "pearson_r", "mass_m", "p_value", "q_value", "pic_r", "pic_p_value", "signflip_p", "bm_reject", "perm_reject", "mass_r", "mass_p", "lifespan_abs_contrast_vs_sd_r", "max_share_of_cross_product"];
    for (const c of need) if (!col.has(c)) throw new Error(`${f}: no column ${c}`);
    const rows = body.map((l) => l.split("\t"));
    if (rows.length === 0) throw new Error(`${f}: no tests`);
    const g = (r: string[], c: string) => num(r[col.get(c)!]);
    const scope = rows[0]![col.get("scope")!]!;
    const fdr = (r: string[]) => g(r, "q_value") < 0.05;
    const same = (r: string[], rc: string) => Math.sign(g(r, rc)) === Math.sign(g(r, "pearson_r"));
    const count = (pred: (r: string[]) => boolean) => rows.filter(pred).length;
    const sig = (pc: string) => (r: string[]) => g(r, pc) < 0.05;
    const mean = (c: string) => {
      const v = rows.map((r) => g(r, c)).filter(Number.isFinite);
      return v.length ? v.reduce((s, x) => s + x, 0) / v.length : NaN;
    };
    const shares = rows.map((r) => g(r, "max_share_of_cross_product")).filter(Number.isFinite).sort((a, b) => a - b);
    const mid = shares.length >> 1;
    const median = shares.length === 0 ? NaN : shares.length % 2 ? shares[mid]! : (shares[mid - 1]! + shares[mid]!) / 2;
    const fixed = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : "");
    const atP = count((r) => g(r, "p_value") < 0.05);
    out.push({
      scope,
      atP,
      cells: [
        scope, rows.length, atP, count(fdr),
        count(sig("pic_p_value")), count((r) => fdr(r) && sig("pic_p_value")(r) && same(r, "pic_r")), count((r) => fdr(r) && sig("pic_p_value")(r) && !same(r, "pic_r")),
        fixed(100 * mean("bm_reject"), 2), fixed(100 * mean("perm_reject"), 1),
        count(sig("signflip_p")), count((r) => fdr(r) && sig("signflip_p")(r) && same(r, "pic_r")), count((r) => fdr(r) && sig("signflip_p")(r) && !same(r, "pic_r")),
        count(sig("mass_p")), count((r) => fdr(r) && sig("mass_p")(r) && same(r, "mass_r")), count((r) => g(r, "mass_m") >= 4),
        fixed(g(rows[rows.length - 1]!, "lifespan_abs_contrast_vs_sd_r"), 2), fixed(median, 2),
      ],
    });
  }
  out.sort((a, b) => b.atP - a.atP || (a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : 0));
  return `${[header.join("\t"), ...out.map((o) => o.cells.join("\t"))].join("\n")}\n`;
}

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === "scopes") {
    const d = load();
    const counts = new Map<string, number>();
    for (const r of d.lifespanRows) counts.set(r.scope, (counts.get(r.scope) ?? 0) + 1);
    for (const s of d.scopes) if (counts.get(s.key)) console.log(s.key);
  } else if (cmd === "calibrate" && args.length === 2) calibrate(args[0]!, args[1]!);
  else if (cmd === "export" && args.length >= 3) exportInputs(args[0]!, args[1]!, args.slice(2));
  else if (cmd === "summary" && args.length === 1) process.stdout.write(summarise(args[0]!));
  else {
    console.error("usage: bun run pipeline/pic-calibration.ts scopes | calibrate <scope> <out.tsv> | export <dir> <scope> <feature>... | summary <dir of scope TSVs>");
    process.exitCode = 2;
  }
}
