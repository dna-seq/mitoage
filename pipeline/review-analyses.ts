/**
 * The analyses that answer the v0.3 skeptic (docs/REVIEW_ANALYSES_PLAN.md). Light: runs on a laptop from
 * files already in the repository.
 *
 *   bun run review-analyses calibrated [<scopes dir>] [<out dir>]
 *
 * A1, expected chance passes. The headline counts of Table 3 come from a funnel whose second step is the
 * contrast test, and that test's null rejection rate was measured per test by the calibration run
 * (docs/analyses/pic-calibration/, columns `bm_reject` and `perm_reject`). A test passes "Both" when it
 * passes the FDR across species and its contrast test is significant with the same sign. Under a null for
 * the contrast step, a rejection falls either way with equal probability, so chance alone produces that
 * second step for a test with null rejection rate `x` with probability about `x / 2`. Summed over a scope's
 * FDR-passing tests, that is the expected number of its "Both" passes that chance alone would produce:
 *
 *   - the sum of `bm_reject / 2`, lifespan replaced by a Brownian motion on the dated tree;
 *   - the sum of `perm_reject / 2`, lifespan shuffled across the scope's species.
 *
 * The plan called the shuffle the upper bound and the Brownian the lower. In three scopes of 32 it is the
 * other way round, so both sums are printed, the larger is taken as the upper bound, and a column says
 * which null gave it rather than letting a label decide.
 *
 * The two bracket rather than estimate. The shuffle destroys the phylogenetic signal real lifespan has;
 * the Brownian null assumes normal contrasts of equal variance, which real lifespan does not have
 * (docs/PIC_CALIBRATION.md). Tests within a scope are correlated, so these are means, not an error rate
 * with a binomial interval.
 *
 * What these bounds do NOT cover, said here because the number invites the wrong reading: they are the
 * chance contribution of the contrast step alone, computed over the tests that already passed the FDR.
 * They take the FDR step's passes as given. A scope whose species-level correlations are themselves
 * inflated is not measured by this.
 *
 * "Both (sign-flip)", "All three" and "PIC + mass" are counted here as Table 3 counts them, with no chance
 * bound: the calibration run recorded a null rejection rate for the contrast t test only, and no joint null
 * for the sign-flip or the mass-partialled test. That is said in the output, not estimated.
 *
 * How each outcome is read was fixed before this ran (docs/REVIEW_ANALYSES_PLAN.md, "How each outcome is
 * read"): an upper bound under a fifth of the observed count leaves that count standing with the bound
 * beside it; an upper bound at half the observed count or more means the count is not interpreted. Between
 * the two, the plan fixed no rule, and this says so rather than inventing one.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const SCOPES_DIR = "docs/analyses/pic-calibration/scopes";
export const OUT_DIR = "docs/analyses/review-analyses";

/** A reading of one scope's "Both" count against its chance bounds. */
export type Calibrated = {
  scope: string;
  tests: number;
  fdr: number;
  bothT: number;
  bothSignflip: number;
  /** "Both", and the contrast test with body mass partialled out, with the species-level sign. Deliberately
   * NOT called "All three": Table 3's All three is Both plus the ACROSS-SPECIES partial correlation
   * (`partial_p_value` in the correlations table), a different control from the contrast one this column
   * uses (`mass_p` here, `pic_mass_*` there), so the two are not comparable and S1's 238 against this file's
   * 41 is no contradiction. S1's `fdr`, `both` and `pic_mass` agree with these files in all 32 scopes,
   * "Both" included, which is the only count the chance bounds are attached to; its `both_signflip` differs
   * by 1 to 3 in nine scopes in both directions, which is what a p estimated from 9,999 random sign flips
   * does across two runs.
   *
   * What checking that did turn up is in docs/analyses/review-analyses/README.md: `all3` in
   * docs/manuscript/numbers.ts applies no sign check to the partial correlation, where every neighbouring
   * column requires the species-level sign. */
  bothAndMass: number;
  picMass: number;
  /**
   * FDR-passing tests whose contrast test is significant with the **opposite** sign to the correlation
   * across species. Table 3 counts them nowhere: they are not "Both", and the funnel records them as a
   * failure of it. They are not nulls — a reversal is a relationship within lineages that runs against the
   * one across species — so the count is carried here beside "Both" rather than left in the tables the
   * calibration happened to keep it in (the maintainer, 2026-12-13: "why the fuck you don't report sign
   * changes if they are so massive").
   */
  oppositeSign: number;
  /** Of those, the ones whose contrast test is significant at p < 0.001: not marginal reversals. */
  oppositeStrong: number;
  /** Sum of bm_reject / 2 over the FDR-passing tests that have a recorded null: the Brownian null. */
  chanceBm: number;
  /** Sum of perm_reject / 2 over the same tests: lifespan shuffled across the scope's species. */
  chanceShuffled: number;
  /** The larger of the two, whichever null gave it, and the smaller. The plan expected the shuffle to
   * be the larger in every scope; in three it is not, so the bracket is taken as it falls. */
  chanceUpper: number;
  chanceLower: number;
  /** Which null gave the upper bound: "shuffled", "Brownian", or "equal". */
  upperFrom: string;
  /** chanceUpper / bothT, or null when the scope has no "Both" passes to read it against. */
  upperShare: number | null;
  reading: string;
  /** FDR-passing tests whose calibration row records no null; they are in `fdr` and in no sum. */
  fdrWithoutNull: number;
};

const num = (s: string | undefined) => (s === undefined || s === "" ? NaN : Number(s));

/** The reading fixed by the plan before the run. Unknown stays unknown. */
export function reading(bothT: number, upper: number): string {
  if (bothT === 0) return "no Both passes to interpret";
  const share = upper / bothT;
  if (share < 0.2) return "count stands, bound beside it";
  if (share >= 0.5) return "count not interpreted";
  return "between the plan's two rules: no reading was fixed for this";
}

/** One scope's TSV, as the calibration run wrote it. */
export function readScope(text: string): Calibrated {
  const [head, ...body] = text.trimEnd().split("\n");
  if (head === undefined) throw new Error("empty scope file");
  const col = new Map(head.split("\t").map((c, i) => [c, i] as const));
  const need = ["scope", "pearson_r", "q_value", "pic_r", "pic_p_value", "signflip_p", "bm_reject", "perm_reject", "mass_r", "mass_p"];
  for (const c of need) if (!col.has(c)) throw new Error(`no column ${c}`);
  const rows = body.filter((l) => l !== "").map((l) => l.split("\t"));
  if (rows.length === 0) throw new Error("no tests");
  const g = (r: string[], c: string) => num(r[col.get(c)!]);
  const scope = rows[0]![col.get("scope")!]!;

  // The same predicates as pic-calibration.ts's `summarise`, so the counts here can be checked against
  // docs/analyses/pic-calibration/summary.tsv, which was written by that code from these same files.
  const fdr = (r: string[]) => g(r, "q_value") < 0.05;
  const sig = (r: string[], c: string) => g(r, c) < 0.05;
  const same = (r: string[], c: string) => Math.sign(g(r, c)) === Math.sign(g(r, "pearson_r"));
  const picPass = (r: string[]) => fdr(r) && sig(r, "pic_p_value") && same(r, "pic_r");
  const massPass = (r: string[]) => fdr(r) && sig(r, "mass_p") && same(r, "mass_r");
  const count = (pred: (r: string[]) => boolean) => rows.filter(pred).length;

  const passing = rows.filter(fdr);
  const withNull = passing.filter((r) => Number.isFinite(g(r, "bm_reject")) && Number.isFinite(g(r, "perm_reject")));
  const half = (c: string) => withNull.reduce((s, r) => s + g(r, c) / 2, 0);
  const chanceBm = half("bm_reject");
  const chanceShuffled = half("perm_reject");
  const chanceUpper = Math.max(chanceBm, chanceShuffled);
  const chanceLower = Math.min(chanceBm, chanceShuffled);
  const bothT = count(picPass);

  return {
    scope,
    tests: rows.length,
    fdr: passing.length,
    bothT,
    bothSignflip: count((r) => fdr(r) && sig(r, "signflip_p") && same(r, "pic_r")),
    bothAndMass: count((r) => picPass(r) && massPass(r)),
    picMass: count(massPass),
    oppositeSign: count((r) => fdr(r) && sig(r, "pic_p_value") && !same(r, "pic_r")),
    oppositeStrong: count((r) => fdr(r) && g(r, "pic_p_value") < 0.001 && !same(r, "pic_r")),
    chanceBm,
    chanceShuffled,
    chanceUpper,
    chanceLower,
    upperFrom: chanceShuffled > chanceBm ? "shuffled" : chanceBm > chanceShuffled ? "Brownian" : "equal",
    upperShare: bothT === 0 ? null : chanceUpper / bothT,
    reading: reading(bothT, chanceUpper),
    fdrWithoutNull: passing.length - withNull.length,
  };
}

export function readScopes(dir: string): Calibrated[] {
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsv")).sort();
  if (files.length === 0) throw new Error(`no scope TSVs in ${dir}`);
  const out = files.map((f) => {
    try {
      return readScope(readFileSync(join(dir, f), "utf8"));
    } catch (e) {
      throw new Error(`${f}: ${(e as Error).message}`);
    }
  });
  return out.sort((a, b) => b.bothT - a.bothT || (a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : 0));
}

const HEAD = ["scope", "tests", "fdr", "both", "opposite_sign", "opposite_sign_p001", "chance_brownian", "chance_shuffled", "chance_upper", "chance_upper_from", "chance_upper_share", "reading", "both_signflip", "both_and_mass", "pic_mass", "fdr_tests_without_a_null"];

const dec = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : "");

export function toTsv(rows: Calibrated[]): string {
  const cells = (r: Calibrated) => [
    r.scope, r.tests, r.fdr, r.bothT, r.oppositeSign, r.oppositeStrong,
    dec(r.chanceBm, 1), dec(r.chanceShuffled, 1), dec(r.chanceUpper, 1), r.upperFrom,
    r.upperShare === null ? "" : dec(r.upperShare, 3), r.reading,
    r.bothSignflip, r.bothAndMass, r.picMass, r.fdrWithoutNull,
  ];
  const sum = (f: (r: Calibrated) => number) => rows.reduce((s, r) => s + f(r), 0);
  const totalBoth = sum((r) => r.bothT);
  const totalUpper = sum((r) => r.chanceUpper);
  // A sum over scopes, not an independent total: the scopes share species, and a feature is tested in
  // every scope it has enough species in, so the same correlation is counted more than once here.
  const total: (string | number)[] = [
    "(sum over the scopes)", sum((r) => r.tests), sum((r) => r.fdr), totalBoth,
    sum((r) => r.oppositeSign), sum((r) => r.oppositeStrong),
    dec(sum((r) => r.chanceBm), 1), dec(sum((r) => r.chanceShuffled), 1), dec(totalUpper, 1), "per scope",
    totalBoth === 0 ? "" : dec(totalUpper / totalBoth, 3),
    reading(totalBoth, totalUpper), sum((r) => r.bothSignflip), sum((r) => r.bothAndMass), sum((r) => r.picMass), sum((r) => r.fdrWithoutNull),
  ];
  return `${[HEAD.join("\t"), ...rows.map((r) => cells(r).join("\t")), total.join("\t")].join("\n")}\n`;
}

// ================================================================ B2: bounded or inconclusive

/**
 * B2 of the plan. A correlation that passes the FDR across species and then fails the contrast test is
 * read two ways in the Discussion, "absent within lineages" or "too weak to detect there", and the paper
 * never says which. B2 says it per test: the 95% interval of the contrast correlation against the smallest
 * correlation that scope's funnel can see at 80% power (B1's `rho80_power_both`, the same step this test
 * failed).
 *
 *   - **bounded**: the whole interval lies inside the detectable size, so an effect the test could have
 *     seen is ruled out, and the loss is a result rather than a silence.
 *   - **inconclusive**: it does not, so the test could not have seen an effect of that size either way.
 *
 * The interval inherits the t test's miscalibration, so the plan reports B2 only where the shuffled-lifespan
 * rejection rate is under 10%, and `scope_reported` says of every scope whether it is reported and why.
 */
export const DETECTABLE = "docs/analyses/power-simulation/detectable.tsv";
/** The plan's cut: above this share of rejections under shuffled lifespan, the interval is not trusted. */
export const SHUFFLE_CUT = 0.1;

/**
 * The 95% Fisher interval of a contrast correlation computed through the origin on `m` contrasts. The t
 * test behind pic_p_value uses df = m - 1, which is the df of a Pearson correlation on m + 1 observations,
 * so Fisher's standard error 1/sqrt(n - 3) is 1/sqrt(m - 2) here. Null when there are too few contrasts.
 */
export function fisherInterval(r: number, m: number, z = 1.959963984540054): { lo: number; hi: number } | null {
  if (!Number.isFinite(r) || Math.abs(r) >= 1 || m < 4) return null;
  const se = 1 / Math.sqrt(m - 2);
  const c = Math.atanh(r);
  return { lo: Math.tanh(c - z * se), hi: Math.tanh(c + z * se) };
}

export type Bounded = {
  scope: string;
  feature: string;
  m: number;
  pearsonR: number;
  picR: number;
  picP: number;
  lo: number;
  hi: number;
  /** How large a contrast correlation the interval still allows, either way. */
  maxAbs: number;
  /**
   * The contrast test rejected, with the sign opposite to the correlation across species. Such a test is
   * not a test that failed for want of signal, and it is not bounded or inconclusive: it is a result
   * pointing the other way, and it gets its own verdict (the review's finding 13, which found ten of them
   * inside the reported "inconclusive" counts).
   */
  reversed: boolean;
  rho80Data: number | null;
  rho80Model: number | null;
  verdict: string;
  /** Whether the model arm's detectable size would give the same verdict ("same", or the other verdict). */
  modelArm: string;
};

/** One scope and arm of B1's `detectable.tsv`. Null is "B1 could not measure this", never zero. */
export type Detectable = {
  /** The smallest rho the contrast t test alone sees at 80% power: the step a lost test actually failed. */
  contrast: number | null;
  /** The smallest rho the whole funnel's "Both" step sees, kept beside it for context. */
  funnel: number | null;
  /** The species B1 simulated on: in the scope, with a lifespan, and a tip of the dated tree. */
  species: number;
  /** The median species per real test of that scope, as B1 read it off the calibration it ran beside. */
  realMedianN: number;
};

/**
 * B1's `detectable.tsv`, by scope and arm.
 *
 * **Which column B2 compares against, and why it is not the funnel's.** The plan says "the scope's 80%
 * detectable rho from B1" without naming a step, and the two differ by much more than expected. B1's
 * "Both" step needs rho around 0.30 for all species where the contrast test alone needs 0.07, because
 * "Both" also asks the contrast correlation to carry the sign of the correlation across species, and that
 * correlation is mostly shared ancestry: at rho = 0 two traits evolving independently on the tree still
 * clear the scope's FDR cutoff 88% of the time, with a sign that means nothing. For a test that really was
 * run, that sign is not a coin toss waiting to happen: it is observed, and fixed. The only step such a test
 * failed is the contrast one, so `rho80_pic_reject` is what its interval is read against, and the funnel's
 * own number goes in the table beside it rather than into the verdict.
 */
export function readDetectable(path: string): Map<string, Map<string, Detectable>> {
  const [head, ...body] = readFileSync(path, "utf8").trimEnd().split("\n");
  if (head === undefined) throw new Error(`${path}: empty`);
  const col = new Map(head.split("\t").map((c, i) => [c, i] as const));
  for (const c of ["scope", "model", "rho80_pic_reject", "rho80_power_both", "species", "real_median_n"]) {
    if (!col.has(c)) throw new Error(`${path}: no column ${c}`);
  }
  // ">0.50" is "this scope sees nothing up to the top of the grid": larger than any correlation here, so
  // every interval lies inside it. "" is "B1 could not measure it", which stays unknown.
  const value = (raw: string) => (raw === "" ? null : raw.startsWith(">") ? Infinity : Number(raw));
  const out = new Map<string, Map<string, Detectable>>();
  for (const line of body) {
    if (line === "") continue;
    const cells = line.split("\t");
    const scope = cells[col.get("scope")!]!;
    if (!out.has(scope)) out.set(scope, new Map());
    out.get(scope)!.set(cells[col.get("model")!]!, {
      contrast: value(cells[col.get("rho80_pic_reject")!] ?? ""),
      funnel: value(cells[col.get("rho80_power_both")!] ?? ""),
      species: num(cells[col.get("species")!]),
      realMedianN: num(cells[col.get("real_median_n")!]),
    });
  }
  if (out.size === 0) throw new Error(`${path}: no rows`);
  return out;
}

/**
 * The verdict of one test. "bounded" says an effect of a size this scope's contrast test could have seen is
 * ruled out, so a scope whose test sees nothing up to the top of B1's grid cannot bound anything: every
 * interval lies inside an infinite size, and calling that bounded would turn "we could never have seen it"
 * into a result. It gets its own answer instead.
 */
export const REVERSED = "significant on contrasts with the opposite sign";

export const verdictFor = (maxAbs: number, rho80: number | null, reversed = false) =>
  reversed
    ? REVERSED
    : rho80 === null
      ? "no detectable size for this scope"
      : rho80 === Infinity
        ? "this scope's test sees nothing up to 0.50, so nothing is bounded"
        : maxAbs < rho80
          ? "bounded"
          : "inconclusive";

/**
 * Whether a calibration scope's tests and B1's simulation of that scope describe the same population, so
 * that one's detectable size may be read against the other's intervals. Null when they do, a sentence saying
 * how they differ when they do not.
 *
 * **Why this is checked at all.** The two files are joined by scope name, and a scope name survives a
 * rebuild: the calibration of 2026-12-12 and the power run beside it were read together although the build
 * had moved under them, and 19 of 32 scopes held different numbers of species. Nothing said so, because
 * nothing compared anything but the name. Two things are compared here, and the second is the one that
 * cannot be explained away: a test with more contrasts than the simulation has species is impossible,
 * whatever else differs.
 */
export function populationMismatch(
  scope: string,
  calib: { medianN: number; maxM: number },
  det: Detectable,
): string | null {
  if (Number.isFinite(det.species) && Number.isFinite(calib.maxM) && calib.maxM > det.species - 1) {
    return `${scope}: a test of the calibration has ${calib.maxM} contrasts, which ${det.species} species cannot give`;
  }
  if (Number.isFinite(det.realMedianN) && Number.isFinite(calib.medianN) && det.realMedianN !== calib.medianN) {
    return `${scope}: the calibration's median species per test is ${calib.medianN}, the power run's is ${det.realMedianN}`;
  }
  return null;
}

/** The share of a scope's tests rejecting under shuffled lifespan, and its tests, from one calibration TSV. */
export function readScopeTests(text: string): {
  scope: string;
  shuffle: number;
  rows: Bounded[];
  tooFewContrasts: number;
  /** Over every test of the scope, not only the ones B2 reads: B1's `real_median_n` is the same median. */
  medianN: number;
  /** The largest contrast count any of its tests has, which no simulation of fewer species can produce. */
  maxM: number;
} {
  const [head, ...body] = text.trimEnd().split("\n");
  if (head === undefined) throw new Error("empty scope file");
  const col = new Map(head.split("\t").map((c, i) => [c, i] as const));
  for (const c of ["scope", "feature", "n", "m", "pearson_r", "q_value", "pic_r", "pic_p_value", "perm_reject"]) {
    if (!col.has(c)) throw new Error(`no column ${c}`);
  }
  const rows = body.filter((l) => l !== "").map((l) => l.split("\t"));
  if (rows.length === 0) throw new Error("no tests");
  const g = (r: string[], c: string) => num(r[col.get(c)!]);
  const perm = rows.map((r) => g(r, "perm_reject")).filter(Number.isFinite);
  const out: Bounded[] = [];
  let tooFewContrasts = 0;
  for (const r of rows) {
    const q = g(r, "q_value");
    const picP = g(r, "pic_p_value");
    const picR = g(r, "pic_r");
    const pearsonR = g(r, "pearson_r");
    const reversed = picP < 0.05 && Math.sign(picR) !== Math.sign(pearsonR);
    const failed = picP >= 0.05 || reversed;
    if (!(q < 0.05) || !failed) continue;
    const m = g(r, "m");
    const ci = fisherInterval(picR, m);
    if (!ci) {
      tooFewContrasts++;
      continue;
    }
    out.push({
      scope: rows[0]![col.get("scope")!]!, feature: r[col.get("feature")!]!, m,
      pearsonR, picR, picP, lo: ci.lo, hi: ci.hi, maxAbs: Math.max(Math.abs(ci.lo), Math.abs(ci.hi)),
      reversed, rho80Data: null, rho80Model: null, verdict: "", modelArm: "",
    });
  }
  const ns = rows.map((r) => g(r, "n")).filter(Number.isFinite).sort((a, b) => a - b);
  const ms = rows.map((r) => g(r, "m")).filter(Number.isFinite);
  return {
    scope: rows[0]![col.get("scope")!]!,
    shuffle: perm.length ? perm.reduce((s, v) => s + v, 0) / perm.length : NaN,
    rows: out,
    tooFewContrasts,
    medianN: ns.length === 0 ? NaN : ns.length % 2 ? ns[ns.length >> 1]! : (ns[(ns.length >> 1) - 1]! + ns[ns.length >> 1]!) / 2,
    maxM: ms.length === 0 ? NaN : Math.max(...ms),
  };
}

export const BOUNDED_HEAD = ["scope", "feature", "contrasts", "pearson_r", "pic_r", "pic_p_value", "ci_lo", "ci_hi", "largest_the_interval_allows", "rho80_contrast_data", "rho80_contrast_model", "rho80_funnel_data", "verdict", "model_arm"];
export const BOUNDED_SCOPE_HEAD = ["scope", "fdr_lost_on_contrasts", "reversed", "bounded", "inconclusive", "shuffle_reject", "rho80_contrast_data", "rho80_funnel_data", "reported", "why"];

export function boundedTables(dir: string, detectablePath: string): { tests: string; scopes: string } {
  const det = readDetectable(detectablePath);
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsv")).sort();
  if (files.length === 0) throw new Error(`no scope TSVs in ${dir}`);
  const testLines = [BOUNDED_HEAD.join("\t")];
  const scopeLines = [BOUNDED_SCOPE_HEAD.join("\t")];
  const show = (v: number | null) => (v === null ? "" : v === Infinity ? ">0.50" : v.toFixed(3));
  for (const f of files) {
    let read: ReturnType<typeof readScopeTests>;
    try {
      read = readScopeTests(readFileSync(join(dir, f), "utf8"));
    } catch (e) {
      throw new Error(`${f}: ${(e as Error).message}`);
    }
    const arms = det.get(read.scope);
    if (!arms) throw new Error(`${f}: scope ${read.scope} is not in ${detectablePath}`);
    // The join is by scope name, and a name outlives a rebuild. Refuse rather than compare an interval from
    // one build with a detectable size from another: the mismatch is invisible in the output otherwise.
    for (const [arm, d] of arms) {
      const bad = populationMismatch(read.scope, read, d);
      if (bad !== null) {
        throw new Error(`${f}: ${bad} (${arm} arm of ${detectablePath}); the two runs are of different builds, so rerun one on the other's`);
      }
    }
    const data = arms.get("data")?.contrast ?? null;
    const model = arms.get("model")?.contrast ?? null;
    const funnel = arms.get("data")?.funnel ?? null;
    const reported = Number.isFinite(read.shuffle) && read.shuffle < SHUFFLE_CUT;
    const why = !Number.isFinite(read.shuffle)
      ? "no null was recorded for this scope's tests"
      : reported
        ? `${(100 * read.shuffle).toFixed(1)}% of its tests reject under shuffled lifespan, under the plan's 10%`
        : `${(100 * read.shuffle).toFixed(1)}% of its tests reject under shuffled lifespan, so the interval is not trusted here`;
    let bounded = 0, inconclusive = 0, reversed = 0;
    for (const r of read.rows) {
      r.rho80Data = data;
      r.rho80Model = model;
      r.verdict = verdictFor(r.maxAbs, data, r.reversed);
      const other = verdictFor(r.maxAbs, model, r.reversed);
      r.modelArm = model === null ? "no model arm for this scope" : other === r.verdict ? "same" : other;
      if (r.verdict === REVERSED) reversed++;
      else if (r.verdict === "bounded") bounded++;
      else if (r.verdict === "inconclusive") inconclusive++;
      if (!reported) continue;
      testLines.push([
        r.scope, r.feature, r.m, dec(r.pearsonR, 4), dec(r.picR, 4), dec(r.picP, 4),
        dec(r.lo, 4), dec(r.hi, 4), dec(r.maxAbs, 4), show(data), show(model), show(funnel), r.verdict, r.modelArm,
      ].join("\t"));
    }
    scopeLines.push([
      read.scope, read.rows.length, reported ? reversed : "", reported ? bounded : "", reported ? inconclusive : "",
      Number.isFinite(read.shuffle) ? dec(read.shuffle, 3) : "", show(data), show(funnel), reported ? "yes" : "no", why,
    ].join("\t"));
  }
  return { tests: `${testLines.join("\n")}\n`, scopes: `${scopeLines.join("\n")}\n` };
}



export const DOMINANCE_HEAD = ["scope", "tests", "median_share", "over_half", "fdr_passes", "fdr_over_half", "reading"];
export const DOMINANT_HEAD = ["scope", "feature", "contrasts", "share_of_largest_contrast", "pic_r", "pic_p_value", "q_value"];

/** This entry's threshold, fixed in the plan: one contrast holding more than all the others together. */
export const DOMINANT = 0.5;

/**
 * B5: how often one contrast carries a test. `max_share_of_cross_product` is the share of the sum of
 * |cx * cy| that the single largest contrast holds, which the calibration has written for every test
 * since its first run; a very short branch gives a tiny variance and so a large standardised contrast,
 * and the review's finding 12 is that such a contrast can carry a test on its own. Nothing is recomputed
 * here: the column is read out, per scope and for the tests that pass the false discovery rate.
 */
export function dominanceTables(dir: string): { scopes: string; tests: string } {
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsv")).sort();
  if (files.length === 0) throw new Error(`no scope TSVs in ${dir}`);
  const scopeLines = [DOMINANCE_HEAD.join("\t")];
  const testLines = [DOMINANT_HEAD.join("\t")];
  for (const f of files) {
    const [head, ...body] = readFileSync(join(dir, f), "utf8").trimEnd().split("\n");
    const col = new Map(head!.split("\t").map((c, i) => [c, i] as const));
    for (const c of ["scope", "feature", "m", "q_value", "pic_r", "pic_p_value", "max_share_of_cross_product"]) {
      if (!col.has(c)) throw new Error(`${f}: no column ${c}`);
    }
    const rows = body.filter((l) => l !== "").map((l) => l.split("\t"));
    const g = (r: string[], c: string) => num(r[col.get(c)!]);
    const shares: number[] = [];
    let overHalf = 0, fdr = 0, fdrOverHalf = 0;
    for (const r of rows) {
      const share = g(r, "max_share_of_cross_product");
      if (!Number.isFinite(share)) continue;
      shares.push(share);
      const dominant = share > DOMINANT;
      if (dominant) overHalf++;
      if (!(g(r, "q_value") < 0.05)) continue;
      fdr++;
      if (!dominant) continue;
      fdrOverHalf++;
      testLines.push([r[col.get("scope")!]!, r[col.get("feature")!]!, g(r, "m"), dec(share, 4),
        dec(g(r, "pic_r"), 4), dec(g(r, "pic_p_value"), 6), dec(g(r, "q_value"), 6)].join("\t"));
    }
    if (shares.length === 0) continue;
    const sorted = [...shares].sort((a, b) => a - b);
    const median = sorted.length % 2 ? sorted[sorted.length >> 1]!
      : (sorted[(sorted.length >> 1) - 1]! + sorted[sorted.length >> 1]!) / 2;
    const sharePassing = fdr === 0 ? NaN : fdrOverHalf / fdr;
    const readingOf = !Number.isFinite(sharePassing)
      ? "no test of this scope passes the false discovery rate"
      : sharePassing < 0.05
        ? "single-contrast dominance does not explain this scope's passes"
        : sharePassing <= 0.2
          ? "the affected passes are named, and their verdicts carry the share"
          : "over a fifth of this scope's passes rest on one contrast: the counts are reported with them set aside";
    scopeLines.push([rows[0]![col.get("scope")!]!, shares.length, dec(median, 4), overHalf, fdr, fdrOverHalf, readingOf].join("\t"));
  }
  return { scopes: `${scopeLines.join("\n")}\n`, tests: `${testLines.join("\n")}\n` };
}

export const JOINT_DIR = "docs/analyses/pic-calibration/joint";

export const JOINT_HEAD = ["scope", "both_observed", "a1_brownian", "a1_shuffled", "a1_upper",
  "joint_brownian", "joint_brownian_sd", "joint_shuffled", "joint_shuffled_sd",
  "a1_reading", "joint_reading", "changes_side"];

/**
 * A4 beside A1, scope by scope. A1 sums the null contrast rejection rate over the tests that passed the
 * across-species correction **in the real data** and halves it; A4 counts, on the same replicates, how
 * many tests pass both steps with the same sign when the correction is rerun over a block built against
 * the null lifespan. The two answer different questions, which is the point: the plan's rule for
 * withholding a scope's count is applied to each in turn, and `changes_side` says where they disagree.
 *
 * The Brownian null is the one to compare on. A shuffled lifespan destroys the across-species
 * correlations, so almost nothing reaches the second step at all, and its joint count says what a world
 * with no phylogenetic structure would give rather than what chance can do here.
 */
export function jointTable(scopes: Calibrated[], jointDir: string): string {
  const files = readdirSync(jointDir).filter((f) => f.endsWith(".tsv")).sort();
  if (files.length === 0) throw new Error(`no joint TSVs in ${jointDir}`);
  const byScope = new Map<string, Record<string, string>>();
  for (const f of files) {
    const [head, ...body] = readFileSync(join(jointDir, f), "utf8").trimEnd().split("\n");
    const cols = head!.split("\t");
    for (const line of body) {
      if (line === "") continue;
      const cells = line.split("\t");
      const row = Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? ""]));
      byScope.set(`${row.scope}|${row.null}`, row);
    }
  }
  const lines = [JOINT_HEAD.join("\t")];
  for (const s of scopes) {
    const bm = byScope.get(`${s.scope}|brownian`);
    const sh = byScope.get(`${s.scope}|shuffled`);
    if (!bm || !sh) throw new Error(`${s.scope}: no joint counts in ${jointDir}; rerun the calibration`);
    const jb = Number(bm.joint_both_mean);
    const a1 = reading(s.bothT, s.chanceUpper);
    const jr = reading(s.bothT, jb);
    lines.push([s.scope, s.bothT, dec(s.chanceLower, 2), dec(s.chanceUpper === s.chanceLower ? NaN : s.chanceUpper, 2),
      dec(s.chanceUpper, 2), dec(jb, 2), dec(Number(bm.joint_both_sd), 2),
      dec(Number(sh.joint_both_mean), 2), dec(Number(sh.joint_both_sd), 2),
      a1, jr, a1 === jr ? "no" : "yes"].join("\t"));
  }
  return `${lines.join("\n")}\n`;
}

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === "calibrated") {
    const dir = args[0] ?? SCOPES_DIR;
    const out = args[1] ?? OUT_DIR;
    const rows = readScopes(dir);
    mkdirSync(out, { recursive: true });
    const path = join(out, "calibrated-counts.tsv");
    writeFileSync(path, toTsv(rows));
    const noNull = rows.reduce((s, r) => s + r.fdrWithoutNull, 0);
    console.log(`${rows.length} scopes from ${dir} -> ${path}`);
    console.log(`FDR-passing tests with no recorded null, left out of every sum: ${noNull}`);
    for (const r of rows) console.log(`${r.scope}\tBoth ${r.bothT}\tchance ${dec(r.chanceLower, 1)}-${dec(r.chanceUpper, 1)}\t${r.reading}`);
  } else if (cmd === "bounded") {
    const dir = args[0] ?? SCOPES_DIR;
    const detectablePath = args[1] ?? DETECTABLE;
    const out = args[2] ?? OUT_DIR;
    const { tests, scopes } = boundedTables(dir, detectablePath);
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "bounded-tests.tsv"), tests);
    writeFileSync(join(out, "bounded-scopes.tsv"), scopes);
    process.stdout.write(scopes);
    console.log(`${tests.trimEnd().split("\n").length - 1} tests in the reported scopes -> ${join(out, "bounded-tests.tsv")}, ${join(out, "bounded-scopes.tsv")}`);
  } else if (cmd === "dominance") {
    const dir = args[0] ?? SCOPES_DIR;
    const out = args[1] ?? OUT_DIR;
    const { scopes, tests } = dominanceTables(dir);
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "contrast-dominance-scopes.tsv"), scopes);
    writeFileSync(join(out, "contrast-dominance-tests.tsv"), tests);
    process.stdout.write(scopes);
    console.log(`${tests.trimEnd().split("\n").length - 1} FDR passes resting on one contrast -> ${join(out, "contrast-dominance-tests.tsv")}`);
  } else if (cmd === "joint") {
    const dir = args[0] ?? SCOPES_DIR;
    const jointDir = args[1] ?? JOINT_DIR;
    const out = args[2] ?? OUT_DIR;
    const table = jointTable(readScopes(dir), jointDir);
    mkdirSync(out, { recursive: true });
    const path = join(out, "joint-chance.tsv");
    writeFileSync(path, table);
    process.stdout.write(table);
    console.log(`-> ${path}`);
  } else {
    console.error("usage: bun run review-analyses calibrated [<scopes dir>] [<out dir>] | bounded [<scopes dir>] [<detectable.tsv>] [<out dir>] | joint [<scopes dir>] [<joint dir>] [<out dir>] | dominance [<scopes dir>] [<out dir>]");
    process.exit(2);
  }
}
