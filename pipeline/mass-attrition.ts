/**
 * B4 of the review plan (`docs/REVIEW_ANALYSES_PLAN.md`, "B. Power"): when a correlation dies at the
 * funnel's mass step, did the covariate kill it or did the missing masses?
 *
 *   bun run mass-attrition [<out dir>]
 *
 * The mass-adjusted contrast test does two things at once, and the paper reports it as if it did one. It
 * partials log10 adult body mass out of the contrasts, and it **drops every species with no mass**, which
 * in some scopes is most of them. So three tests are computed here per lifespan test, differing in one
 * thing each:
 *
 *   1. the contrast test as the funnel runs it, on every species with the feature and a lifespan;
 *   2. the same test, unadjusted, restricted to the species that also have an adult mass;
 *   3. the mass-adjusted test, on exactly those species.
 *
 * 1 against 2 is attrition. 2 against 3 is the adjustment. The entry fixed the gate before the code: 2 and
 * 3 are built from one species list, so their contrast counts must be equal test by test; a disagreement is
 * a bug in the construction, not a result, and nothing is read if one appears.
 *
 * A test is counted as passing a step under the funnel's own rule, significant at p < 0.05 **and** carrying
 * the sign of the correlation across species, so that these numbers can be read beside Table 3's rather
 * than beside a different definition of the same word.
 *
 * This re-labels nothing. Table 3's counts are what they were; this says what the last step's losses are
 * made of.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { contrasts, load, rP, throughOrigin } from "./pic-calibration";

export const OUT_DIR = "docs/analyses/review-analyses";

export type Step = { r: number; p: number; m: number };

export const HEAD = [
  "scope", "feature", "q_value", "pearson_r", "n_all", "n_with_mass",
  "m_all", "r_all", "p_all", "m_mass", "r_unadjusted_on_mass_species", "p_unadjusted_on_mass_species",
  "m_adjusted", "r_adjusted", "p_adjusted", "passes_all", "passes_mass_species", "passes_adjusted", "lost_to",
];

export const SCOPE_HEAD = [
  "scope", "tests", "fdr_passes", "median_species_all", "median_species_with_mass", "species_retained",
  "under_minimum", "lost_at_mass_step", "lost_to_attrition", "lost_to_adjustment", "reading",
];

/** The unadjusted contrast test of two vectors, through the origin as the funnel computes it. */
export function plainTest(cs: { cx: number; cy: number }[]): Step {
  if (cs.length < 3) return { r: NaN, p: NaN, m: cs.length };
  const a = Float64Array.from(cs.map((c) => c.cx));
  const b = Float64Array.from(cs.map((c) => c.cy));
  const r = throughOrigin(a, b);
  return { r, p: rP(r, cs.length - 1), m: cs.length };
}

/** The same contrasts with a third variable partialled out. */
export function partialTest(cs: { cx: number; cy: number; cz: number }[]): Step {
  if (cs.length < 4) return { r: NaN, p: NaN, m: cs.length };
  const ax = Float64Array.from(cs.map((c) => c.cx));
  const ay = Float64Array.from(cs.map((c) => c.cy));
  const az = Float64Array.from(cs.map((c) => c.cz));
  const rxy = throughOrigin(ax, ay), rxz = throughOrigin(ax, az), ryz = throughOrigin(ay, az);
  const r = (rxy - rxz * ryz) / Math.sqrt((1 - rxz * rxz) * (1 - ryz * ryz));
  return { r, p: rP(r, cs.length - 2), m: cs.length };
}

/** The funnel's rule: significant, and with the sign of the correlation across species. */
export const passes = (s: Step, pearsonR: number) =>
  Number.isFinite(s.r) && s.p < 0.05 && Math.sign(s.r) === Math.sign(pearsonR);

/**
 * Why a test that passed on all species fails once mass is in the model: because the mass-complete species
 * alone no longer show it ("attrition"), or because partialling mass out of those same contrasts removes it
 * ("adjustment"). A test that fails neither, or that never passed, has nothing to attribute.
 */
export function lostTo(all: boolean, onMassSpecies: boolean, adjusted: boolean): string {
  if (!all || adjusted) return "";
  return onMassSpecies ? "adjustment" : "attrition";
}

const median = (xs: number[]) => {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[s.length >> 1]! : (s[(s.length >> 1) - 1]! + s[s.length >> 1]!) / 2;
};

const fmt = (v: number, d = 4) => (Number.isFinite(v) ? v.toFixed(d) : "");

/** The production mass test's own minimum: below this many species it is not run at all. */
export const MASS_MINIMUM = 10;

export function tables(): { tests: string; scopes: string; mismatches: string[] } {
  const d = load();
  const nSpecies = d.species.length;
  const testLines = [HEAD.join("\t")];
  const scopeLines = [SCOPE_HEAD.join("\t")];
  const mismatches: string[] = [];

  for (const scope of d.scopes) {
    const rows = d.lifespanRows.filter((r) => r.scope === scope.key);
    if (rows.length === 0) continue;
    let fdrPasses = 0, underMinimum = 0, lost = 0, attrition = 0, adjustment = 0;
    const nAll: number[] = [];
    const nMass: number[] = [];

    for (const row of rows) {
      const fx = d.values.get(row.featureKey)!;
      const x = new Float64Array(nSpecies).fill(NaN);
      const y = new Float64Array(nSpecies).fill(NaN);
      // The same species the funnel uses, and a second pair restricted to those with a mass. Built from
      // one list so that steps 2 and 3 cannot differ in their species.
      const xm = new Float64Array(nSpecies).fill(NaN);
      const ym = new Float64Array(nSpecies).fill(NaN);
      let countAll = 0, countMass = 0;
      for (const i of scope.members) {
        const v = fx[i];
        if (v === null || v === undefined || Number.isNaN(d.lifespan[i]!)) continue;
        x[i] = v;
        y[i] = d.lifespan[i]!;
        countAll++;
        if (Number.isNaN(d.mass[i]!)) continue;
        xm[i] = v;
        ym[i] = d.lifespan[i]!;
        countMass++;
      }
      nAll.push(countAll);
      nMass.push(countMass);
      if (countMass < MASS_MINIMUM) underMinimum++;

      const all = plainTest(contrasts(d.tree, d.ids, x, y));
      const onMass = plainTest(contrasts(d.tree, d.ids, xm, ym));
      const adjusted = partialTest(contrasts(d.tree, d.ids, x, y, d.mass));
      // The gate the entry fixed: one species list, so one contrast count.
      if (onMass.m !== adjusted.m) {
        mismatches.push(`${scope.key}/${row.featureKey}: ${onMass.m} contrasts unadjusted on the mass-complete species, ${adjusted.m} adjusted`);
      }

      const pAll = passes(all, row.pearsonR);
      const pMass = passes(onMass, row.pearsonR);
      const pAdj = passes(adjusted, row.pearsonR);
      const why = lostTo(pAll, pMass, pAdj);
      if (row.qValue < 0.05) {
        fdrPasses++;
        if (why === "attrition") { lost++; attrition++; }
        if (why === "adjustment") { lost++; adjustment++; }
      }
      testLines.push([
        scope.key, row.featureKey, fmt(row.qValue, 6), fmt(row.pearsonR), countAll, countMass,
        all.m, fmt(all.r), fmt(all.p, 6), onMass.m, fmt(onMass.r), fmt(onMass.p, 6),
        adjusted.m, fmt(adjusted.r), fmt(adjusted.p, 6),
        pAll ? "yes" : "no", pMass ? "yes" : "no", pAdj ? "yes" : "no", why,
      ].join("\t"));
    }

    const medAll = median(nAll);
    const medMass = median(nMass);
    const retained = medAll > 0 ? medMass / medAll : NaN;
    const reading = lost === 0
      ? "no FDR-passing test is lost at the mass step here"
      : attrition > adjustment
        ? `${attrition} of ${lost} lost at the mass step are lost to attrition: the step is mostly removing species`
        : attrition === adjustment
          ? `${attrition} of ${lost} lost at the mass step are lost to attrition, the rest to the adjustment: evenly split`
          : `${adjustment} of ${lost} lost at the mass step are lost to the adjustment itself`;
    scopeLines.push([
      scope.key, rows.length, fdrPasses, medAll, medMass, fmt(retained, 3),
      underMinimum, lost, attrition, adjustment, reading,
    ].join("\t"));
  }
  return { tests: `${testLines.join("\n")}\n`, scopes: `${scopeLines.join("\n")}\n`, mismatches };
}

if (import.meta.main) {
  const out = process.argv[2] ?? OUT_DIR;
  const { tests, scopes, mismatches } = tables();
  if (mismatches.length > 0) {
    // The gate: steps 2 and 3 must be on identical species. Nothing is written if they are not.
    console.error(`${mismatches.length} tests disagree on their contrast count, which is a bug and not a result:`);
    for (const m of mismatches.slice(0, 5)) console.error(`  ${m}`);
    process.exitCode = 1;
  } else {
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "mass-attrition-tests.tsv"), tests);
    writeFileSync(join(out, "mass-attrition-scopes.tsv"), scopes);
    process.stdout.write(scopes);
    console.log(`${tests.trimEnd().split("\n").length - 1} tests -> ${join(out, "mass-attrition-tests.tsv")}, ${join(out, "mass-attrition-scopes.tsv")}`);
  }
}
