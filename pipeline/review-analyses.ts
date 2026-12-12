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

const HEAD = ["scope", "tests", "fdr", "both", "chance_brownian", "chance_shuffled", "chance_upper", "chance_upper_from", "chance_upper_share", "reading", "both_signflip", "both_and_mass", "pic_mass", "fdr_tests_without_a_null"];

const dec = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : "");

export function toTsv(rows: Calibrated[]): string {
  const cells = (r: Calibrated) => [
    r.scope, r.tests, r.fdr, r.bothT,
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
    dec(sum((r) => r.chanceBm), 1), dec(sum((r) => r.chanceShuffled), 1), dec(totalUpper, 1), "per scope",
    totalBoth === 0 ? "" : dec(totalUpper / totalBoth, 3),
    reading(totalBoth, totalUpper), sum((r) => r.bothSignflip), sum((r) => r.bothAndMass), sum((r) => r.picMass), sum((r) => r.fdrWithoutNull),
  ];
  return `${[HEAD.join("\t"), ...rows.map((r) => cells(r).join("\t")), total.join("\t")].join("\n")}\n`;
}

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd !== "calibrated") {
    console.error("usage: bun run review-analyses calibrated [<scopes dir>] [<out dir>]");
    process.exit(2);
  }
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
}
