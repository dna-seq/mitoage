/**
 * B1 of the review plan (docs/REVIEW_ANALYSES_PLAN.md, "B. Power"): what size of relationship each step of
 * Table 3's funnel can see, per scope, by simulation on that scope's own tree. Heavy: run on the cluster
 * through pipeline/power-simulation.sbatch, one Slurm array task per scope.
 *
 *   bun run power-simulation simulate <scope> <out.tsv>   # one scope, the whole grid, both models
 *   bun run power-simulation summarise <dir> [<out dir>]  # the smallest detectable rho per scope and step
 *
 * The question it answers is the skeptic's second charge: the Discussion says the correlations lost on
 * contrasts "mix those absent within lineages with those too weak to detect there", and nothing in the paper
 * says which is which. A1 asked how many passes chance alone gives; this asks the other side, how much
 * signal a pass needs.
 *
 * Two ways to put a known relationship of strength rho on the scope's species, both fixed by the plan before
 * this ran:
 *
 *   - **model**: feature and lifespan are one bivariate Brownian motion on the scope's dated tree, with
 *     evolutionary correlation rho (two independent unit-rate motions, the second mixed in as
 *     rho * b1 + sqrt(1 - rho^2) * b2). Everything the contrast test assumes holds, so this arm is also the
 *     check of the code: at rho = 0 the contrast t test must reject about 5% of the time.
 *   - **data**: the observed log10 lifespan is kept as it is, and the feature is beta * lifespan plus a
 *     unit-rate Brownian motion on the tree, with beta set so that the expected contrast correlation is rho
 *     (beta = rho / (s * sqrt(1 - rho^2)), s the root mean square of the standardised lifespan contrasts).
 *     This keeps the heavy-tailed lifespan contrasts that make the fish scopes over-reject (D13), so its
 *     power is the one to read for those scopes; `mean_pic_r` says what the arm actually produced.
 *
 * Each replicate is put through the funnel as Table 3 counts it, every step after the first conditional on
 * the one before:
 *
 *   - **fdr**: the correlation across species at the scope's own Benjamini-Hochberg cutoff, the largest p
 *     value the real lifespan tests of that scope accepted at q < 0.05. A scope where no real test passes
 *     the FDR has no such cutoff: its funnel columns are empty, not zero, and `fdr_p_threshold` is empty.
 *   - **both**: and the contrast t test at p < 0.05 with the sign of the correlation across species.
 *   - **both_signflip**: and the sign-flip p value at p < 0.05 with that sign, in place of the t test.
 *   - **pic_mass**: and the contrast test with log10 body mass partialled out, with that sign.
 *
 * `pic_reject` is the contrast t test alone, on no condition, which is what the rho = 0 check reads.
 *
 * **What this does not cover.** The simulated feature is known for every species of the scope that has a
 * lifespan, where a real feature is often known for fewer (`real_median_n` beside `species` says how many
 * fewer), so these are the powers of a test at the scope's full size: an upper bound for a test with gaps.
 * The cutoff of the first step is the real data's, held fixed while the feature is simulated. And a power
 * is a mean over replicates of one scope's tree, not an interval.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { correlationPValue, detectableRhoT, pearson, picFast, probit } from "./lib/stats";
import { contrasts, hashString, load, mulberry32, parents, rP, signFlipP, simulateBM, throughOrigin } from "./pic-calibration";

const REPS = Number(process.env.POWER_REPS ?? 1000);
const REPS_FLIP = Number(process.env.POWER_REPS_FLIP ?? 999);
const SEED = Number(process.env.POWER_SEED ?? 20261212);
/**
 * The grid the plan fixed, with 0 added so that the rho = 0 check has a point, and with 0.06, 0.07, 0.08,
 * 0.12, 0.25 and 0.4 added on 2026-12-13 after the outside review found the first grid too coarse to read a
 * crossing from. The contrast test's power over the large scopes runs from 62% at 0.05 to 99.6% at 0.10, and
 * reading the 80% point off a straight line between those two put it at 0.074 where it is 0.0604: the
 * reported detectable sizes were too large, so B2 called tests bounded that are not.
 */
export const RHOS = [0, 0.05, 0.06, 0.07, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5];
export const MODELS = ["model", "data"] as const;
export type Model = (typeof MODELS)[number];
export const OUT_DIR = "docs/analyses/power-simulation";

export const HEAD = [
  "scope", "model", "rho", "reps", "species", "real_median_n", "contrasts", "mass_contrasts",
  "fdr_p_threshold", "mean_abs_pearson_r", "mean_pic_r", "pic_reject",
  "power_fdr", "power_both", "power_both_signflip", "power_pic_mass",
];

/**
 * The Benjamini-Hochberg cutoff a block of p values accepts at alpha: the largest p with p <= i/M * alpha,
 * or null when none passes. The real analysis runs BH per scope, trait and dataset (steps/correlations.ts),
 * so a scope's lifespan tests are exactly one block.
 */
export function bhThreshold(ps: number[], alpha = 0.05): number | null {
  const sorted = [...ps].sort((a, b) => a - b);
  let out: number | null = null;
  for (let i = 0; i < sorted.length; i++) if (sorted[i]! <= ((i + 1) / sorted.length) * alpha) out = sorted[i]!;
  return out;
}

/** beta that puts an expected contrast correlation of rho on x = beta * lifespan + unit-rate noise. */
export function betaFor(rho: number, rmsLifespanContrast: number): number {
  if (rho === 0) return 0;
  return rho / (rmsLifespanContrast * Math.sqrt(1 - rho * rho));
}

const fmt = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : "");

export function simulate(scopeKey: string, outPath: string): void {
  const d = load();
  const scope = d.scopes.find((s) => s.key === scopeKey);
  if (!scope) throw new Error(`no scope ${scopeKey}; \`bun run pipeline/pic-calibration.ts scopes\` lists them`);
  const rows = d.lifespanRows.filter((r) => r.scope === scopeKey);
  if (rows.length === 0) throw new Error(`no lifespan tests in ${scopeKey}`);

  // The scope's own FDR cutoff, read from the real tests. Checked against the q values the build computed:
  // they come from another code path, so a disagreement is a bug in one of the two and never guessed past.
  const threshold = bhThreshold(rows.map((r) => r.pValue));
  const byQ = new Set(rows.filter((r) => r.qValue < 0.05).map((r) => r.featureKey));
  const byP = new Set(rows.filter((r) => threshold !== null && r.pValue <= threshold).map((r) => r.featureKey));
  if (byQ.size !== byP.size || [...byQ].some((k) => !byP.has(k))) {
    throw new Error(`${scopeKey}: the BH cutoff ${threshold} accepts ${byP.size} tests but ${byQ.size} have q < 0.05`);
  }
  const ns = rows.map((r) => r.n).sort((a, b) => a - b);
  const realMedianN = ns.length % 2 ? ns[ns.length >> 1]! : (ns[(ns.length >> 1) - 1]! + ns[ns.length >> 1]!) / 2;

  const nSpecies = d.species.length;
  const parent = parents(d.tree);
  const members = new Uint8Array(nSpecies);
  for (const i of scope.members) members[i] = 1;
  // The species a replicate is simulated on: in the scope, with a lifespan, and a tip of the dated tree. A
  // scope member missing from the tree gets no simulated value, and leaving it in would make every
  // across-species correlation NaN while the contrast test simply skipped it.
  const inTree = new Uint8Array(nSpecies);
  for (let node = 0; node < d.tree.leafIndex.length; node++) {
    const li = d.tree.leafIndex[node]!;
    if (li >= 0 && d.tree.children[node]!.length === 0) inTree[li] = 1;
  }
  const withLifespan = scope.members.filter((i) => !Number.isNaN(d.lifespan[i]!) && inTree[i]);
  const offTree = scope.members.filter((i) => !Number.isNaN(d.lifespan[i]!) && !inTree[i]).length;
  if (withLifespan.length < 3) throw new Error(`${scopeKey}: ${withLifespan.length} species with a lifespan and a tip on the tree`);

  // The root mean square of the scope's real standardised lifespan contrasts, for the data arm's beta. The
  // feature passed to `contrasts` is the lifespan itself, so every species with a lifespan contributes.
  const lifeOnly = new Float64Array(nSpecies).fill(NaN);
  for (const i of withLifespan) lifeOnly[i] = d.lifespan[i]!;
  const lifeContrasts = contrasts(d.tree, d.ids, lifeOnly, lifeOnly);
  const rms = Math.sqrt(lifeContrasts.reduce((s, c) => s + c.cy * c.cy, 0) / lifeContrasts.length);

  const lines = [HEAD.join("\t")];
  for (const model of MODELS) {
    for (const rho of RHOS) {
      const rand = mulberry32(SEED ^ hashString(`${scopeKey}|${model}|${rho}`));
      const beta = betaFor(rho, rms);
      let picHits = 0, fdrHits = 0, bothHits = 0, flipHits = 0, massHits = 0;
      let sumAbsR = 0, sumPicR = 0, runs = 0, mSum = 0, mMassSum = 0;
      for (let rep = 0; rep < REPS; rep++) {
        const x = new Float64Array(nSpecies).fill(NaN);
        const y = new Float64Array(nSpecies).fill(NaN);
        if (model === "model") {
          const b1 = simulateBM(d.tree, parent, nSpecies, members, rand);
          const b2 = simulateBM(d.tree, parent, nSpecies, members, rand);
          for (const i of withLifespan) {
            x[i] = b1[i]!;
            y[i] = rho * b1[i]! + Math.sqrt(1 - rho * rho) * b2[i]!;
          }
        } else {
          const noise = simulateBM(d.tree, parent, nSpecies, members, rand);
          for (const i of withLifespan) {
            x[i] = beta * d.lifespan[i]! + noise[i]!;
            y[i] = d.lifespan[i]!;
          }
        }
        const xs = withLifespan.map((i) => x[i]!);
        const ys = withLifespan.map((i) => y[i]!);
        const r = pearson(xs, ys);
        if (!Number.isFinite(r)) continue;
        const lib = picFast(d.tree, x, y);
        if (!lib) continue;
        runs++;
        // Over every replicate, not only the ones that pass the FDR: the contrast test is run on every
        // one of them, and `rho80_pic_reject_t` is worked out from this count, so a scope where nothing
        // passes the FDR must still carry it. Conditioning it on the FDR left half the scopes without a
        // number they have (2026-12-13).
        mSum += lib.contrasts;
        sumAbsR += Math.abs(r);
        sumPicR += lib.r;
        const sign = Math.sign(lib.r) === Math.sign(r);
        if (lib.p < 0.05) picHits++;
        const passFdr = threshold !== null && correlationPValue(r, xs.length) <= threshold;
        if (!passFdr) continue;
        fdrHits++;
        const cs = contrasts(d.tree, d.ids, x, y);
        if (sign && lib.p < 0.05) bothHits++;
        if (cs.length >= 3) {
          const a = Float64Array.from(cs.map((c) => c.cx));
          const b = Float64Array.from(cs.map((c) => c.cy));
          if (sign && signFlipP(a, b, REPS_FLIP, rand) < 0.05) flipHits++;
        }
        const csm = contrasts(d.tree, d.ids, x, y, d.mass);
        mMassSum += csm.length;
        if (csm.length >= 4) {
          const ax = Float64Array.from(csm.map((c) => c.cx));
          const ay = Float64Array.from(csm.map((c) => c.cy));
          const az = Float64Array.from(csm.map((c) => c.cz));
          const rxy = throughOrigin(ax, ay), rxz = throughOrigin(ax, az), ryz = throughOrigin(ay, az);
          const massR = (rxy - rxz * ryz) / Math.sqrt((1 - rxz * rxz) * (1 - ryz * ryz));
          if (Math.sign(massR) === Math.sign(r) && rP(massR, csm.length - 2) < 0.05) massHits++;
        }
      }
      const per = (hits: number) => (runs ? hits / runs : NaN);
      const funnel = (hits: number) => (threshold === null ? "" : fmt(per(hits), 3));
      lines.push([
        scopeKey, model, String(rho), runs, withLifespan.length, realMedianN,
        runs ? Math.round(mSum / runs) : "", fdrHits ? Math.round(mMassSum / fdrHits) : "",
        threshold === null ? "" : String(+threshold.toPrecision(6)),
        fmt(per(sumAbsR), 4), fmt(per(sumPicR), 4), fmt(per(picHits), 3),
        funnel(fdrHits), funnel(bothHits), funnel(flipHits), funnel(massHits),
      ].join("\t"));
    }
  }
  writeFileSync(outPath, `${lines.join("\n")}\n`);
  console.log(`${scopeKey}: ${withLifespan.length} species on the tree (${offTree} with a lifespan but no tip, left out), ${REPS} replicates per cell, ${MODELS.length * RHOS.length} cells, FDR cutoff ${threshold ?? "none"}`);
}

// ---------------------------------------------------------------- the smallest detectable rho

export const STEPS = ["pic_reject", "power_fdr", "power_both", "power_both_signflip", "power_pic_mass"] as const;

/**
 * The smallest rho at which `power` reaches `target`, interpolated between the two grid points that bracket
 * it. The curve is read as it came out: a point below an earlier one is not smoothed away. Returns null when
 * no cell has a power (the step does not apply), and Infinity when the largest rho of the grid is still under
 * the target.
 *
 * **The interpolation is on the probit scale, not on power itself** (changed 2026-12-13; the outside review
 * found the straight line in power). A power curve is an S: over the all-species scope the contrast test runs
 * 62% at rho = 0.05 and 99.6% at 0.10, and a straight line through those two puts 80% at 0.074 where it is
 * 0.0604 — a 22% overstatement, and every one of them in the direction that makes B2 call more tests bounded.
 * On the probit scale the same two points give 0.0614. The grid above was made finer in the same change, so
 * the bracket is usually tight and the scale rarely matters; it is fixed anyway, because the next scope's
 * curve will have its own gap.
 *
 * A power of exactly 0 or 1 has no probit. It is not certainty, it is the resolution of `reps` replicates, so
 * it is read as half a replicate away from the end: a run of 1,000 replicates can say no more than 1/2000
 * either way, and saying more would be inventing precision the simulation does not have.
 */
export function detectable(points: { rho: number; power: number }[], target = 0.8, reps = REPS): number | null {
  const pts = points.filter((p) => Number.isFinite(p.power)).sort((a, b) => a.rho - b.rho);
  if (pts.length === 0) return null;
  const edge = 1 / (2 * Math.max(reps, 2));
  const z = (p: number) => probit(Math.min(1 - edge, Math.max(edge, p)));
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i]!;
    if (cur.power < target) continue;
    const prev = pts[i - 1];
    if (!prev || prev.power >= target) return cur.rho;
    const span = z(cur.power) - z(prev.power);
    if (!(span > 0)) return cur.rho;
    return prev.rho + ((z(target) - z(prev.power)) / span) * (cur.rho - prev.rho);
  }
  return Infinity;
}

export type Cell = Record<string, string>;

export function readCells(dir: string): Cell[] {
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsv")).sort();
  if (files.length === 0) throw new Error(`no scope TSVs in ${dir}`);
  const out: Cell[] = [];
  for (const f of files) {
    const [head, ...body] = readFileSync(join(dir, f), "utf8").trimEnd().split("\n");
    if (head === undefined) throw new Error(`${f}: empty`);
    const cols = head.split("\t");
    for (const c of HEAD) if (!cols.includes(c)) throw new Error(`${f}: no column ${c}`);
    for (const line of body) {
      if (line === "") continue;
      const cells = line.split("\t");
      out.push(Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? ""])));
    }
  }
  if (out.length === 0) throw new Error(`no cells in ${dir}`);
  return out;
}

const say = (v: number | null) => (v === null ? "" : v === Infinity ? ">0.50" : v.toFixed(3));

/** One row per scope and model: the smallest rho each step detects with 80% power. */
export function summarise(cells: Cell[]): string {
  const head = [
    "scope", "model", "species", "real_median_n", "contrasts", "fdr_p_threshold", "rho0_pic_reject",
    ...STEPS.map((s) => `rho80_${s}`), "rho80_pic_reject_t", "reading",
  ];
  const keys: string[] = [];
  const groups = new Map<string, Cell[]>();
  for (const c of cells) {
    const k = `${c.scope}|${c.model}`;
    if (!groups.has(k)) {
      groups.set(k, []);
      keys.push(k);
    }
    groups.get(k)!.push(c);
  }
  const lines = [head.join("\t")];
  for (const k of keys) {
    const g = groups.get(k)!;
    const first = g[0]!;
    const zero = g.find((c) => Number(c.rho) === 0);
    const got = STEPS.map((s) => detectable(g.map((c) => ({ rho: Number(c.rho), power: c[s] === "" || c[s] === undefined ? NaN : Number(c[s]) }))));
    const both = got[STEPS.indexOf("power_both")]!;
    // The same step, worked out from the test's own assumptions instead of simulated, so that a simulated
    // value and an analytic one can be read against each other. The model arm is the one they should agree
    // in: there the contrasts really are what the t test assumes. The data arm keeps the real lifespan
    // contrasts, whose tails the assumptions leave out, so a gap there is the thing being measured.
    const analytic = detectableRhoT(Number(first.contrasts));
    lines.push([
      first.scope!, first.model!, first.species!, first.real_median_n!, first.contrasts ?? "",
      first.fdr_p_threshold ?? "", zero?.pic_reject ?? "", ...got.map(say),
      analytic === null ? "" : analytic.toFixed(3), reading(both, first.model as Model),
    ].join("\t"));
  }
  return `${lines.join("\n")}\n`;
}

/** How the plan reads one scope's "Both" power. Unknown stays unknown. */
export function reading(rho80Both: number | null, model: Model): string {
  if (rho80Both === null) return "no FDR pass in this scope, so no funnel to measure";
  if (rho80Both === Infinity) return `this scope sees no evolutionary correlation up to 0.50 (${model})`;
  if (rho80Both <= 0.2) return `a lost correlation under ${rho80Both.toFixed(2)} is bounded, above it is seen`;
  return `only a correlation of ${rho80Both.toFixed(2)} or more is seen: most losses here are underpowered`;
}

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === "simulate" && args.length === 2) simulate(args[0]!, args[1]!);
  else if (cmd === "summarise" && args.length >= 1) {
    const out = args[1] ?? OUT_DIR;
    mkdirSync(out, { recursive: true });
    const cells = readCells(args[0]!);
    writeFileSync(join(out, "power.tsv"), `${[HEAD.join("\t"), ...cells.map((c) => HEAD.map((h) => c[h] ?? "").join("\t"))].join("\n")}\n`);
    const summary = summarise(cells);
    writeFileSync(join(out, "detectable.tsv"), summary);
    process.stdout.write(summary);
    console.log(`${cells.length} cells from ${args[0]} -> ${join(out, "power.tsv")}, ${join(out, "detectable.tsv")}`);
  } else {
    console.error("usage: bun run power-simulation simulate <scope> <out.tsv> | summarise <dir of scope TSVs> [<out dir>]");
    process.exitCode = 2;
  }
}
