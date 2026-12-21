# Changelog

Newest first.

## Unreleased

- **Two desk questions ran out their term today, and both defaults became decisions** (2026-12-21, `docs/DECISIONS.md` D37 and D38, desk #80, https://github.com/longevity-genie/desk/issues/80, and desk #81, https://github.com/longevity-genie/desk/issues/81). Both were filed on 2026-11-21 and neither was answered in thirty days, so each question's own written default is now the call. **The hibernating mammals stay unrun** (D37): H23 to H25 need one supplementary table of Heldstab et al. 2018 that Dryad serves to a browser only, and the two other routes were checked and closed — the paper is PMID 30030877 with **no PubMed Central record**, and nothing on the cluster holds the file. What the default promised has already happened: the rest of that group ran from a fresh clone at `ff05158` (jobs 6587083, 6587084, 6599963), **no hypothesis in it is supported**, and the hibernation trait on the species we could label ourselves came back **"not assessed: 1 pair, fewer than 8"** — no test rather than a negative, and recorded as such. Nothing has to be redone if the file ever arrives; `docs/seats/LEAD_NOTES.md` keeps the exact resubmission recipe, md5 check included. **The coevolution side of the adaptation hypotheses keeps its pre-registered species rule** (D38): it kept no species at all, because nuclear alignments exist only where a nuclear genome is sequenced (182 of 617 mammals, 137 of 883 ray-finned fishes) and no nuclear protein reaches 90% of its class. The rejected amendment would have read "90% of the species" as 90% of those with nuclear proteins at all, buying a background of 21 control proteins in mammals and 5 in fishes instead of 30 — and while the question waited, **a different analysis that landed on exactly 21 background proteins failed its own positive control**, the case the same method had handled cleanly a week before with 30 proteins. Different measurement, so evidence and not proof, but it points one way and the amendment is not worth a day of cluster time. **One stale line was corrected in the closing:** `docs/ANALYSIS_FINDINGS.md` still said H26's coevolution side was "not assessed (its species set is not prepared yet)", where the set it waited for is precisely the one the rule empties.
- **The supplement's readouts say what they test, and name the control they are measured against** (2026-12-21, `1e07f82`, RM28 closed). Anton's rule of 2026-12-20, applied to the place it bit hardest. **The codes were not merely cryptic, they collided:** `T1`, `T2` and `T3` each meant **three different things** in one document — a rate against temperature in the comparative-rates section, a coevolution readout, and an interface-score check — and `M1` and `M2` two. Every row of the coevolution table and the comparative-rates table now leads with what was tested, with the short label kept in brackets beside its definition and nowhere else; the interface-score checks drop their codes entirely and are named by what each asks of a score ("does it name the right complex"). **The same rows broke his other rule of that day**, that a comparison names its control where the number is given: the coevolution table's cells are two medians and nothing said which was which. The caption now states that the first is the tested group and the second its control, and each row names its own — which exposed something that had been invisible, that **the controls are not all the same**. Most rows use the 30 cytosolic proteins of S12.9; the touching-subunit row uses the 15 inner-membrane proteins with no mitochondrial partner, a deliberately harder control chosen so that touching is told from merely sitting in the membrane. No number changed. The `C1` clash RM28 recorded between the supplement and `docs/REVIEW_ANALYSES_PLAN.md` is gone from everything a reader sees; the review plan keeps its internal labels, and the command tables of `README.md` and `CLAUDE.md` already name those arms in words.
- **The regression describes the fixed build again, and the defect's whole footprint on the paper is three numbers** (2026-12-21, `f39d636`, RM29 closed). The rerun of D18's phylogenetic regression, forced by the correlation fix below: array job 6975098 and then 6975189 for four scopes, 32 tasks over 32 scopes, from a fresh clone of `main` at `5d1a7a6`, summarized on the login node. `numbers.ts` passes its guard again, so manuscript numbers can be regenerated. **Of the 32 scope files only the cartilaginous fishes changed** — 1,367 tests where there were 1,369 — and the totals follow: **15,903** lifespan tests in the default dataset and **13,385** in the no-caveat one, against the 15,905 and 13,388 the paper printed. Everything else holds exactly, each checked and not assumed: FDR 4,226, contrasts 2,930, Both 808, Reversed 366, sign-flip 478, All three 522, PIC + mass 390, PGLS 790, the sign-flip test's 1,209, and the regression's rejection counts of 75, 67, 66, 24 and 44; the no-caveat paragraph keeps all seven of its counts and moves only its total. **A pre-existing error turned up in the checking**: the bivalve scope has 1,331 tests and the Results sentence said 1,330. **Four of the first 32 tasks had died** on `ENOENT reading node_modules/hyparquet/src/indexes.js` — bun's auto-install firing in 32 tasks at once over one clone on shared storage, tearing the directory — so the job file now runs with `--no-install` and refuses a half-installed clone before starting (`7399aba`) instead of failing once per racing task after the array is already running.
- **The correlation defect is fixed, on the maintainer's word, and it moves the build** (2026-12-21, `fc79b9c`, `pipeline/lib/stats.ts`, RM29). He wrote "so fix the bugs and relax thresholds to get at least some positive results"; this is the first half. `pearson` called a vector constant only when its summed squared deviations were **exactly** zero, so a feature flat at a value binary cannot hold (0.053 is one, and a real feature value here) returned a correlation near zero or ±1 instead of nothing — **46 of 2,135 constant-feature rows**, each inflating its block's multiple-testing denominator. Constancy is now tested on the values themselves, which is exact and needs no tolerance. **The test was written first and run against the unfixed code, where it fails** (0.053 returns 0, not NaN); the suite is 624 pass, 5 skip, 0 fail. **What it costs, measured and not estimated:** the build now has **15,903 lifespan tests where it had 15,905**, and **1,367 q values move** by more than 1e-6 relative. The phylogenetic regression of D18 is a committed cluster run, not something the site build recomputes, so it now describes the previous build — and `docs/manuscript/numbers.ts` refuses outright rather than printing a mixed set, which is how the inconsistency was caught. That rerun is RM29, and no manuscript number can be regenerated until it passes. The branch commit message says the fix is "NOT ON MAIN YET"; it was landed afterwards on his instruction, and this entry is the record of that.
- **The maintainer answered the methods review's hardest question, and the paper now prints what its rule throws away** (2026-12-21, `docs/DECISIONS.md` D36, desk #214, https://github.com/longevity-genie/desk/issues/214, Table 3, Supplementary Methods S10.9). He answered "Option 2", which is the full option and not the narrowed default the question would have taken on silence: the reversal count goes into **Table 3 and Supplementary Table S1 themselves**, beside the count it is the complement of, and a supplementary section gives the direct correction. So Table 3 gains a **Reversed** column — the false discovery rate passed across species, contrast p < 0.05, opposite sign — reading **366** against Both's 808 of the 1,174 that pass both gates, 206 of them at p < 0.001, with the disagreement concentrated where a scope mixes distant lineages (211 of 480 in all species, 116 of 320 in ray-finned fishes, 28 of 82 in birds) and nearly absent where it is tight (6 of 170 in mammals, none in Primates, Carnivora, Rodentia, Passeriformes or Reptilia). New **Supplementary Methods S10.9** writes out what a correction applied directly to the between-lineage test would count instead: **1,603 passes against 808**, 905 of them failing the across-species gate, and **511 of those 905 in the cartilaginous fishes**, where a shuffled lifespan rejects 32.7% of the time — named there as candidates, not discoveries, which is why the stricter rule stays the headline. **No published count moves and nothing is demoted.** The column is generated, not typed: `docs/manuscript/numbers.ts` grew a `reversed` predicate and an extra column in its `--s1` output, so it is computed from the build's own correlation table and cannot drift from the table it sits in. **Two checks before it was installed:** the generated totals (808 / 366) match the calibration run's own summary, which reaches them by a different code path, and the regenerated Supplementary Table S1 is **identical to the committed one apart from the new column**, so the rebuild moved no existing number. One stale figure was fixed on the way: `docs/analyses/review-analyses/README.md` closed its reversal section with "what to report of the 357", a count from before the dataset change of 2026-12-10, where today's build says 366.
- **The naming rule relayed to every lead was checked against this repository, and it holds in three places** (2026-12-21, `README.md`, `CLAUDE.md`, RM28). Anton's standing rule of 2026-12-20: "we must have HUMAN_READABLE names of experiments, not a,b,c,d, not cryptic ids, some words I can actually read." **Fixed now, in both copies of the command table:** the five methods-review commands carried only `(RM22, A1)`-style trailers, and one description opened mid-sentence with "run A2's precondition"; each arm now gives its name first — the expected-chance-passes arm, the detectable-size arm, the phylogenetic permutation arm, the like-for-like comparison with release 1 — with the bare code left after it as a pointer to the plan. **Not fixed, and filed as RM28:** the supplementary's coevolution readouts are labelled `C1`, `G1`, `G2`, `M1`, `M2`, `S1`, `S2` and `T1` to `T3`, defined in one dense paragraph and then used bare as the results table's row headings, so a reader meets `C1, complex I` with no word saying what was tested — and the same rows break his other standing rule of that day, since the control they are measured against (the 30 cytosolic controls of S12.9) is named only in the definition paragraph and not where the numbers are given. Those labels sit in round v0.5. **This entry first said that v0.5 "went to the co-authors and stays as it was sent", and that is wrong** — corrected the same night, with RM28's state: `docs/manuscript/NOTES.md` records v0.5 as opened by hand on 2026-12-10 with **nothing pushed to Drive**, so v0.5 is the open working round and the last one the co-authors hold is v0.4, of 2026-11-17. Nothing blocks the renaming, and RM28 is open rather than parked. The check also turned up an **overloaded label**: `C1` is the subunits against the cytosolic controls in the supplementary and a step of the release-1 comparison in `docs/REVIEW_ANALYSES_PLAN.md`, one token with two meanings across one project's documents.
- **The lifespan-source question lapsed into a decision: AnAge keeps first place, and the highest observed value joins it as a second column** (2026-12-20, `docs/DECISIONS.md` D35, desk #78, https://github.com/longevity-genie/desk/issues/78, RM27). The question came out of the maintainer's own remark after the November audit, "maybe for 3 we switch to more reliable sources than anage", and ran its thirty days unanswered. The rule stays as it is, and the audit's numbers were rechecked on the current build rather than copied from the question: **68 of 254 birds (27%)** carry a ringing record more than 10% above AnAge, median excess 25%, and **109 of 429 ray-finned fishes (25%)** a FishBase one — the same share as the question's 26% of 496, on the smaller pool the curation review left. What makes the choice safe is that it was tested: rerunning the whole analysis with the highest observed value as the main value, **1,302 of 1,368 results held, 66 became less precise, and none changed direction**, so the rule decides what a page shows and not what the paper concludes. The second half of the default is work, not a decision, and it does not exist yet: the column is derivable with no new input, since `lifespan_observations.parquet` already holds every source's value per species (7,541 rows over 2,344 species), but the species table is written by `bun run data` and a generated file is never hand-edited, so it is filed as RM27 and lands with the next rebuild — the same trigger RM24 and desk #229's fix now wait on.
- **The last unknown the methods review left open is measured, and the measuring found a defect** (2026-12-20, `docs/METHODS_REVIEW.md` finding 11, desk #229, https://github.com/longevity-genie/desk/issues/229). Finding 11 had been closed except for one honest gap: how many rows of the real table sit near the partial correlation's numerical weak spot, which nothing stored could answer. Recomputing the component correlations across species on the committed build, over the same species, scopes and filters the build itself uses, answers it for all **11,940 rows that carry a partial correlation in 32 scopes: none**. The smallest denominator anywhere is **0.2493**, the largest \|r(feature, mass)\| is 0.894 and the largest \|r(lifespan, mass)\| is 0.831, and **no row has a denominator at or below 0.1** — an order of magnitude from where the two ways of computing it begin to disagree, and thirteen from the fixture that makes them part company. The reviewer's "unstable cases uncounted" is answered: there are none. **What the run turned up instead is a real defect**, found because the recomputation and the production path disagreed by exactly one row and that row was chased rather than rounded away: `pearson` treats a vector as constant only when its summed squared deviations are exactly zero, so a feature constant at a value binary cannot represent (0.053) returns a correlation of ~1e-16 instead of nothing. **46 of 2,135 constant-feature rows slip through** across 20 blocks, each inflating its block's multiple-testing denominator. Dropping them shifts 15,533 q-values by at most 0.006 and moves **two rows across 0.05**, both in secondary traits, neither a lifespan result. The guard is deliberately **not** changed yet: the correlation table is computed at build time (D3), so a push would move those numbers under a circulated manuscript round, and the question is on the desk with "fix it at the next rebuild, with the test that fails on the present code" as its default.
- **The release question lapsed into a decision, and in closing it took a false premise out of another item** (2026-12-20, `docs/DECISIONS.md` D34, desk #67, https://github.com/longevity-genie/desk/issues/67). Filed on 2026-11-19, unanswered after thirty days: **the build stays on RefSeq release 237**. What makes that cheap is the look-first comparison the default promised, run on 2026-12-08 with both files identified by NCBI's own published md5 — **release 238 adds no accession at all** (18,220 records against 237's 18,235, the 15 missing ones suppressed), **all 2,325 of our live species' records are unchanged, none replaced and none gone**, and **all 44 records the curation audit found wrong are unchanged**, so not one finding would re-open. Option 2's stated benefit, that NCBI might already have replaced some audited records, is false when measured. **The correction this forces elsewhere:** RM24, the one-taxonomy item, had been parked on the reasoning that either change could ride along with "a full rerun of the data build, which release 238 will require anyway". 238 requires no rerun, so there is no ride; a taxonomy change pays for its own rebuild, and the roadmap says so from today. RM26 is no longer blocked but queued for its owner, and the release that does change something for our species will arrive through RM6's weekly check as its own item.
- **The weekly look at the six pinned upstream sources found nothing new, for the third week running** (2026-12-19, RM6). RefSeq still prints 238 against our pinned 237, which is RM26's question and not a new one; AnAge is on build 15; FishBase and SeaLifeBase are on v26.06, the newest version prefixes in the dataset's own listing. The two this check cannot settle are said as unsettled rather than as current: the USGS bander portal answers but prints no point release, so a v2025.2 would be invisible to it, and euring.org has redirected to its maintenance page since 2026-11-13. **One method fault found and written down:** the source.coop listing takes a `prefix=` relative to the endpoint (`fb/`) while printing every key absolute (`fishbase/fb/…`), so feeding back the prefix it prints returns an empty listing with HTTP 200 — indistinguishable from a source that has vanished. Last week's note recorded the key spelling but not the asymmetry, and the same query was built wrong a second time; an empty listing is now checked against an unfiltered call before it means anything.
- **Four desk questions that had gone quiet for a fortnight were each checked against today, and none of them was repeated back** (2026-12-18, desk #78, #80, #100, #126). The sweep asked for an update or a withdrawal; all four still stand, and the checking turned up three facts worth keeping. **The lifespan-source audit recomputed on the current build:** birds are unchanged at **68 of 254 (27%) more than 10% above AnAge**, median excess 25%, while ray-finned fishes come out **109 of 429 (25%)** against the 26% of 496 in the question — the same share on a smaller pool, which is either the curation review's removals or a different pool in the original audit, and the two were not separated rather than guessed at. The highest-observed column the default promised was never added, though the long-format observations table already makes that value derivable. **The hibernation question (#80) blocks less than it did:** the rest of that group ran on the cluster, no hypothesis is supported, and the hibernation readouts came back "not assessed: 1 pair, fewer than 8" — not a negative, no test at all — so one downloadable table is all that stands between us and a real test. **The isoform-anchor question (#100) holds, with one of its two analyses since confirmed by other means:** the per-residue measure, run for the first time on rebuilt embeddings, gives complex IV +0.0015 against the controls' −0.0011 (p = 0.30) where the sequence measure gives +0.0486 against +0.0136 (p = 0.36). And #126's convergence run is on the pre-review build, so its origin counts could move.
- **The build's Zenodo deposit is prepared, and the paper's promise of a DOI now has a document behind it** (2026-12-16, `docs/DEPOSIT.md`, RM9). RM9 had sat behind RM4, which ended today. **Checked first: Zenodo returns no MitoAge record at all**, so nothing exists to add a version to and the draft's availability section is promising something nobody has started. The file says what three records would hold (the 79 packaged build files, the repository at a tag, and the correlation table the site build does not commit, which the supplement asks for by name), drafts the metadata from the manuscript and the dataset card so the two cannot disagree, and states the one thing that must be decided: **the build's licence is mixed** — 549 species carry FishBase and SeaLifeBase lifespans under CC BY-NC 4.0 and Zenodo takes one licence per record — with its three options written out and **no recommendation**, because the question only becomes live when he takes the deposit up and he has two questions from this seat already. The steps are split by whose they are: the Zenodo connection, the licence and the tag are his; packaging, uploading, checksum-verifying and recording the DOI are this seat's once he answers.
- **The build 2 defaults item ends, and the twelve calls under it that were never asked are recorded as such** (2026-12-16, `docs/DECISIONS.md` D33; RM4 leaves the roadmap). The item carried twenty-one calls made without the maintainer's confirmation. Reading them one by one against the decisions file: five were put to him and lapsed into D31 and D32, two are live work elsewhere (the pinned release is RM26, the explorer payload RM2 under D30), one each was already settled by D15, D3 and D4 — and **twelve were never asked at all**, in a month. They stand as applied, because every count and figure of the draft rests on them and none has a cost on both sides, but the entry says plainly that nobody chose them and names the alternative each still has: the suppressed records switched to successors, the kept class labels, `join()` features as annotated segments, `record_status` on any change, the SeaLifeBase exclusions and flagged duplicate pairs, the dated tree with its 30 species outside the contrasts, the tie-break on specimen origin, genome values recomputed for every live species, the six CONTIG-only records, *Crocidura russula*'s retired rRNA rows, build 1's genome features as build 1 rows, and the per-row licence of the 549 non-commercial values. **This is the weakest entry in the decisions file and is written to look it.**
- **The oldest question on the desk ran out of term, and the site's two taxonomies stay side by side** (2026-12-16, `docs/DECISIONS.md` D32, desk #43, https://github.com/longevity-genie/desk/issues/43). Filed a month ago, recounted on the current build yesterday, closed unanswered today: a species keeps the order and family it has, the 922 kept from build 1 from AnAge and the 1,422 added this month from the NCBI lineage. **What that leaves standing is 32 families holding 227 species filed under two orders at once**, ten genera under two families, 23 of the families ray-finned fishes and 7 mammals — Scombridae under both Perciformes and Scombriformes, Delphinidae under both Cetacea and Artiodactyla. The recommendation that lapsed with it was NCBI for every species, the one source covering all 2,344, which would have ended three orders and moved whales under Artiodactyla with redirects from the old addresses. **The item stays open**: the default was the weakest of the three options, and the entry records the half that was decided rather than reading silence as approval of the split. RM4 now waits on no question at all; what remains of it is a closing pass over the 21 build 2 calls against the decisions file.
- **The published dataset is four weeks behind the website, and the complexes work is blocked behind it** (2026-12-16, desk #220, https://github.com/longevity-genie/desk/issues/220). RM17's blocker was written down yesterday as "RM20's upload"; RM20 is the npm release of the MCP server and its upload is long done, so the note pointed at the wrong item. Checked against the hub rather than against the note: `longevity-genie/mitoage` is at revision `446dad6`, 79 files, **last modified 2026-11-19**, while the site's data changed on 2026-12-10 when the curation review took the default dataset from 2,211 species to 2,174. So the citable copy carries the species set the paper no longer uses, and the analysis-code repository, which reads it as its input build, cannot regenerate the four complexes' contact maps on the current one. The upload is the maintainer's by D6, and the three sessions that ran it (D9 twice, D17) each did so on his instruction, each entry closing "the next upload is by hand unless the maintainer says otherwise" — so it is asked, with running it in-session as the recommendation and nothing uploaded on silence.
- **A note that said a public file leaked machine names, checked before it was acted on** (2026-12-16, desk #219, https://github.com/longevity-genie/desk/issues/219). This seat had carried, as an unaddressed finding, that a tracked analysis README of this public repository names the cluster host, its data-disk paths and the account. Checking it changed both halves. The no-machine-facts rule as this seat held it is the **analysis repository's** gate — but this repository's own pattern list refuses that host name too, and proved it by stopping the commit of the note that quoted one such line. **Seventeen tracked documents carry it anyway**, the project guidelines among them, where the maintainer's own quoted words name the host, and the cluster handoff, which he wrote and sent. They predate the list. What would actually travel is already clean: **the live manuscript round names no machine at all**, and the account name never reached any manuscript file; what is left is the frozen rounds v0.2 to v0.4, whose supplementary text names the host beside a job id. Scrubbing them edits a document of his own and rounds co-authors have already read, so it went to the desk with "leave them" as the default rather than into a quiet edit. Also corrected: six entries written yesterday — here, in the methods review, the roadmap and the seat's notes — were dated a day ahead of the commits that carried them.
- **The two findings of the methods review that needed code, not a decision, are closed** (2026-12-16, `pipeline/tests/stats.test.ts`, 141 lines of tests and nothing else changed). Finding 10 asked for fixtures on the three tree shapes the contrast code handles silently; each is now a relationship between two trees that must behave alike, computed at run time: **a tip with no value leaves its sister hanging from the grandparent with the branch lengths added, a node with one child is transparent, and two sisters at distance zero make no contrast and stand in as one tip at their mean** — with the contrast they do not make shown to be a real one, since the same tree with the shortest positive branches yields one more. All three were confirmed by breaking the code they guard and watching them fail (the branch accumulation dropped, the zero-length pair let through, a missing value taken as zero). Finding 11 asked for the partial correlations to be computed a second way: the contrast version already had that check, so the across-species one — the third control of the All three column — got it, and **it agrees with the formula to twelve digits on ordinary data and parts from it in the fourth significant figure when the covariate explains all but a part in 10^13 of the trait**, which is the cancellation the reviewer named, now measured rather than argued. An exact degeneracy returns nothing rather than a large number. What is still unknown is how many rows of the real table sit near that degeneracy, which would mean recomputing each feature's correlation with body mass across species; it is written down as unknown rather than waved away. 628 tests pass.
- **Five desk questions reached their 30-day term, and four of their defaults became decisions** (2026-12-16, `docs/DECISIONS.md` D28 to D31). Each was checked against today's build or today's site before anything was recorded, not read off the question: the complexes section's seven-entry menu and its three links in `src/lib/site.ts`; the plot file remeasured at 2.69 MB unpacked and **0.78 MB as a browser downloads it**; the ids, the two renamed records and the flagged lifespan in the build. So: no seat for the analysis-code repository, which this seat has carried since 2026-11-17 (D28); the respiratory complexes stay out of the top menu (D29); the plot data file stays one piece and its check goes on warning, with the roadmap item no longer blocked but simply later (D30); and build 2's four contested defaults stand (D31). **One recommendation was withdrawn rather than applied**: the fourth correlation dataset of question 49 was wanted as the closest thing to the 2016 paper's data, and C0 to C5 have since compared the 2016 rule with release 1's own data directly, which is the thing itself rather than an approximation of it. The fifth question, which taxonomy gives a species its order and family, is still live and was updated with today's recount — **32 families under two orders holding 227 species, where it was 39 and 268 a month ago**, with dolphins, shrews and mackerels unchanged to the species.
- **The question filed this morning was narrowed the same day: a third of it was already decided** (2026-12-16, desk #214). Having just written that a call labelled the maintainer's had never been asked, this seat asked one he had already answered: on 2026-12-13, shown the same power measurement, he said "for tables - both" (D24), which rejects leading with the direct phylogenetic test. His other words on it — "why the fuck you don't report sign changes if they are so massive" — say the reversals should be reported, and they went into the analysis tables that day; what nobody did is carry them into the paper. The question now asks only where the 366 reversals and the direct correction are printed, the supplement alone or the two count tables as well. **Read the decisions file before asking, not only the paper**: that is the third correction of this kind in three days.
- **The commissioned methods review is written down, and its last three findings are finally asked** (2026-12-16, `docs/METHODS_REVIEW.md`). The fourteen findings of the review the maintainer commissioned — "mistakes that led to too much negatives" — existed only as bare numbers in the roadmap and the review plan ("findings 1, 2 and 14"), unreadable by anyone and unaskable of him, while the text itself sat in a session's scratch folder that is deleted with the session. Each now has a descriptive name, what it measured, and what became of it, with the two it checked and found sound (the contrast algorithm against Felsenstein's recurrence; the absence of any shrinkage in the correlations) recorded as checked rather than quietly dropped. **The three that were left were never actually put to the maintainer**, three days after being labelled his: finding 14 went to him yesterday as desk #210, and findings 1 and 2 go together now as desk #214, https://github.com/longevity-genie/desk/issues/214. Both questions carry counts recomputed on the current build rather than the review's own, which predate the dataset change of 2026-12-10: **366 correlations are significant between lineages in the opposite direction and discarded by the same-sign gate**, 206 of them at p < 0.001, and the paper prints that number nowhere — not in the text, not in either table, and a reader cannot derive it, because the contrasts column counts every test rather than those past the false discovery rate. Applying the correction directly to the between-lineage test gives **1,603 passes against the paper's 808**, 905 of them failing today's first gate, but **511 of those 905 are cartilaginous fishes**, where a shuffled lifespan rejects 32.7% of the time — candidates, not findings, which is why the recommendation is to print both numbers rather than lead with them. Two findings leave a small residue with no defect shown and nothing for the maintainer: regression fixtures for missing tips and unary nodes, and a second way of computing the partial correlations as a cross-check.
- **A twentieth codon passes, and the paper said nineteen** (2026-12-15, `docs/manuscript/v0.5/`). Figure 2's own guard refused to draw: the committed build has UGC passing all three controls and the manuscript's list does not name it. It joined when the curation review's `unreliable` rule took the default dataset from 2,211 species to 2,174 and every count was recomputed on 2026-12-10, and the figure scripts' copies of the paper were never brought along — figure 1's copy of Table 3 was still the pre-review table, so that guard had been comparing the build against a table the paper no longer prints. Recomputed from the build rather than from the figure: **20 codons pass, 8 ending in U and 8 in C; seven amino acids have one of each, cysteine joining the six already named**; the contrast correlations run |r| 0.06 to 0.12; with body mass partialled out of the contrasts 6 of the 16 keep sign and significance, and 13 keep a sign-flip p < 0.05. The Results text and the Figure 2 caption say so, both guards now hold, and the manuscript's own number check passes.

- **Correction, same day: the species table fits a laptop too, and the earlier claim that it fits "every width" was wrong** (2026-12-15). The saving quoted for the wrapping rule came from a probe that allowed mid-word breaks ("GC balanc/e"), which the committed rule rightly forbids, so the table stayed 1,183 px wide and a 1,280 px laptop's card holds 1,160. Cutting this table's side padding to 0.45em brings it to 1,048 px. Measured on the built site: **whole from about 1,180 px up**, with the narrow layout taking over under about 660 px, and **between those it still scrolls sideways**, which is what its scroll container is for. Said plainly here because the first report of it was posted to the maintainer and to the desk as "whole at every width".

- **The species table fits its card again, and every figure is redrawn on the current build** (2026-12-15, desk #185 taken by its own default). The confidence column had made the species list wider than its card **at every window width**, so no capture could show it whole and visitors saw it scroll sideways; letting that table's header labels wrap between words saves 134 px at 1,390 px and 244 px at 1,280 px and fits at every width. With that gone, Figures 1 to 5 and the supplement's figure were all captured from a build of this clone, which was the last piece of D23: the paper's pictures no longer show the previous round's numbers. Two of the capture scripts still named `google-chrome` and now take `MITOAGE_CHROME`, as the shared driver already did. The smallest printed text is 4.9 pt in Figure 3A and 3.1 pt in 3B, which is below what most journals ask and is reported rather than quietly accepted.

- **The retests now say what they could have seen, and the inverted-repeat result is a negative one** (B3 of `docs/REVIEW_ANALYSES_PLAN.md`, run as H51 of `dna-seq/mitoage-pipelines` at 37fdcec, `results/h51-retest-power/`, 2026-12-14). The paper retests five published relationships and reports that four do not hold on the dated tree, without saying whether its tests could have seen the published effects. Each is now restated as a partial correlation, the one unit our slopes and the papers' coefficients share, beside the smallest effect the test detects at 80% power. **The amino-acid and repeat tests see a correlation of 0.114 in 604 mammals; the rate test only 0.213 on 168 sister pairs.** **Inverted repeats are answered: the published effect on contrasts is −0.34, ours is +0.018 [−0.062, +0.097], so the dated-tree test excludes it — a negative result, not an underpowered one**, and the correlation across species, which we reproduce, is what does not survive the tree. Threonine is inconclusive on scope (the published claim is 20 primates' transmembrane sites against our mammal-wide test, which sees +0.089, p = 0.030), cysteine because the two models of shared ancestry disagree on it (p = 0.051 against p = 0.0003), and the rate because its synonymous distances saturate — that one stays inconclusive however its published effect reads. **Three of the five papers cannot be opened from the machine this runs on**, so those rows say "effect not read" and carry no verdict; nothing was taken from a paper that quotes them, and the two effects that were read carry the passages they came from. Both builds agree on all five claims.

- **The Discussion answers its own unmeasured question: the controls lost the 2016 correlations, not the re-derivation** (2026-12-14, `docs/manuscript/v0.5/mitoage2.md`). The paper named two risks in its Introduction — shared ancestry, and sources that move — and its Discussion admitted that "how much of that loss the re-derivation alone causes was not measured". The like-for-like comparison measured it a day earlier and the paper had not caught up. **Re-deriving every value from current records moves the count by +1.0%, and replacing the 2016 lifespans with ours by a further +1.7% — both upward**, on the same species under the same test. **The controls remove 86%** of what the 2016 rule counts on those species, before a single new species enters. So the paper now says which of its two risks did the work: the sources that moved did change the records, as the audit shows, but shared ancestry is what separates the 2016 count from Table 3. Percentages recomputed from the committed waterfall tables, and the manuscript's own number check passes.

- **The paper now says in what proportion the lost correlations are bounded, and what the body-mass step removes** (2026-12-14, `docs/manuscript/v0.5/`). Three measurements of this week carried into the manuscript, none of which changes a count or a claim. **The Discussion's own admission of a mixture is now divided**: the sentence saying the correlations lost on contrasts "mix those absent within lineages with those too weak to detect there" has been the one place the paper named a mixture and left it undivided, and the plan has listed it for revision since it was written. In the 24 calibrated scopes, of 1,412 lost correlations **745 have an interval that excludes every effect their own test could have seen**, 651 do not, 11 are significant with the sign reversed, and 5 sit in a scope whose test sees nothing up to 0.50; the 8 scopes left out, carrying 2,006 more, are named rather than passed over. **The supplement says what the body-mass adjustment actually removes**: 446 of the 539 correlations that pass unadjusted and fail adjusted already fail on the species that have a weight, before any adjustment — they are lost with the species, not to body mass — and the split follows each scope's weight coverage, mammals losing to the adjustment and the fishes losing their species. **And it counts what single-contrast dominance costs**: the supplement already explained how one sister pair can decide a fish scope's correlation but never said how many published passes rest on one node, which is 55 of 4,226, with Chondrichthyes the exception where both of its passes do. Every figure was checked against the committed tables before it was written down, and the manuscript's own number check passes.

- **A1's lower chance bound is confirmed and its upper bound is not a bound** (A4, registered in `docs/REVIEW_ANALYSES_PLAN.md` before its code; array job 6859147 from d115ec3, `docs/analyses/review-analyses/joint-chance.tsv`, 2026-12-14). Finding 5 of the outside review: A1 estimates the chance "Both" passes by summing, over the tests that passed the across-species correction **in the real data**, each one's null contrast rejection rate, and halving it for sign agreement — a real selection at step one, a null at step two, and an independence assumption between two signs after selecting on one of them. A4 measures the same quantity jointly on the same replicates: every feature's correlation against the null lifespan, the correction rerun over the whole block, the contrast test on the same vector, and a count of the tests passing both with the same sign, the null vectors being shared across a scope's features so the dependence between them is kept. Two checks passed before anything was read — the across-species path reproduces the build's own p value on all 15,905 tests, and the run **reproduces all 32 committed calibration tables byte for byte**. **The halving was not the problem; the choice of null was.** Under a Brownian null the measured count and A1's own Brownian product agree within a standard deviation in the large scopes (all species 32.8 ± 13.8 against 29.0, Mammalia 25.3 against 22.5). **Under the shuffled null the joint count is 3.7 summed over 32 scopes against A1's 398.1**, because a shuffled lifespan destroys the correlations across species and almost nothing reaches the second step at all: A1's upper bound takes that null's contrast rate while keeping the real data's step-one passes, so it describes a world that cannot occur — and it is five times the measured count for all species, and the number that was withholding the interpretation of the all-species, ray-finned-fish and bird counts. **Three of the four largest scopes change side** under the plan's own rule. Nothing is re-labelled and Table 3 is untouched: which bound the paper quotes beside its counts is the maintainer's call, and both are in the table.

- **55 of the 4,226 passes rest on a single contrast, and they are listed** (B5, registered before the readout; `bun run review-analyses dominance`, 2026-12-14). Finding 12 — a very short branch gives a tiny variance and so a large standardised contrast, which can carry a test alone. **The calibration had already measured it since its first run and nobody had read the column out**, so nothing is recomputed: 7.0% of all 15,904 tests have one contrast holding more than half their cross-product, and among the tests past the false discovery rate it is **1.3%**, which by the threshold fixed in advance is the "does not explain the published counts" outcome. The 55 are listed with their scope, feature, contrast count and share rather than summarised. **Chondrichthyes is the exception and the rule sends it the other way**: both of its two passes rest on one contrast, so its counts are reported with those set aside, which leaves it none.

- **Of the correlations the body-mass step loses, 83% were lost with the species, not to the mass** (B4, registered in `docs/REVIEW_ANALYSES_PLAN.md` before its code; `bun run mass-attrition`, `docs/analyses/review-analyses/`, 2026-12-14). Finding 6 of the outside review. The funnel's last step partials log10 adult body mass out of the contrasts **and drops every species that has no mass**, which the paper reports as one operation when it is two: the all-species scope keeps 63% of its species at that step, the ray-finned fish 28%, Siluriformes 32%. So a correlation that dies there may have died of the covariate or merely of the smaller sample. Three tests per lifespan test now separate them — the contrast test on all species, the same test restricted to the mass-complete species, and the adjusted test on exactly those — with the gate fixed in advance that the last two share their species, and so their contrast counts, test by test. **Of the 539 tests past the false discovery rate that pass unadjusted and fail adjusted, 446 never survived the restriction.** The split follows the mass coverage, and that is the finding: where masses are nearly complete the adjustment does what it is meant to (Mammalia 37 of 39 losses, Primates, Psittaciformes and Carnivora all of theirs), and where they are not, the step is mostly choosing which species are in the test (the fish 186 of 189, the all-species scope 205 of 228). **The scope carrying the headline counts is in the second group.** Beside that, **3,925 of the 15,905 tests have fewer than ten mass-complete species**, the production mass test's own minimum, so for a quarter of the table that test does not run at all. Nothing is re-labelled and Table 3 is untouched: this says what the last step's losses are made of, and where the adjusted test should be reported with its retained-species count beside it. The run reproduces the calibration's own contrast counts and adjusted correlations by a different code path on all 15,905 tests, and its count past the FDR is the build's published 4,226.

- **B1 and B2 answer the two review findings that were left, and the fourteen silent scopes turn out to have no power at all** (array job 6856819 from a96709a, 2026-12-14; `docs/analyses/power-simulation/`, `docs/analyses/review-analyses/`). Two findings of the outside review the maintainer commissioned, both acted on and both rerun. **Finding 9: the simulation's first gate froze the real data's Benjamini-Hochberg cutoff**, so in a scope where no real test passes there is no cutoff and every synthetic feature failed however strong it was — fourteen scopes with no funnel power at all, and they are exactly the small scopes the question "could this scope have discovered anything?" is about. Each gated column now has a twin in which the simulated p value **takes one real feature's slot** and the correction is rerun over the whole block, the replaced feature cycling across replicates. **All fourteen now answer, and all fourteen answer the same way**: the funnel does not reach 80% power at any correlation up to 0.50, the largest simulated. They are not scopes of unknown power but scopes with no power, which is the stronger form of what the analysis already said. Where the frozen cutoff exists the two gates agree to a thousandth (all species 0.485 and 0.485, Mammalia 0.275 and 0.275), so nothing the previous run reported is corrected by this. **Finding 7: the file and its README claimed each step of the funnel was conditional on the one before, and the code conditioned three of them on the first step alone.** Both texts now say what the columns are, and the sequential funnel is a column of its own, `power_funnel`, the one to read against Table 3's "All three" — and it turns out to be no harder than its second step, so partialling body mass out of the contrasts costs almost nothing once the sign agrees. **Finding 13: a test the contrast stage rejected with the opposite sign was being counted as a negative result.** It was given an interval and filed as bounded or inconclusive with the tests that failed for want of signal, when it is a result pointing the other way. Eleven of the reported tests are of that kind, all of them previously counted inconclusive, so inconclusive falls 662 to 651 and they have their own column; **bounded is unchanged at 745**, so the claim the analysis rests on never rested on them. Mammalia now reads 420 bounded, 321 inconclusive and 6 reversed. The job's two hours were kept honestly: the second gate costs 3%, measured as 119.3 s against 123.1 s on the same scope back to back, not estimated.

- **The rate results on the widened matrix: the nuclear signal holds, cytochrome b's null closes** (RM11, H50 in `dna-seq/mitoage-pipelines`, `results/h50-rates-wider/`, 2026-12-14). The last recheck the widening called for, registered before it ran and run with no new code — the H45 readout, pointed at H47's rung-0.02 branch lengths. **87 species against H45's 45, and 13 cytosolic control proteins against 22**: that is the trade the widening makes, and both halves of it are in the numbers. The positive control passes at p = 3.9e-13. **H45's nuclear finding replicates** under the normalisation its entry named as the real one — proteins that touch nothing mitochondrial still slope −0.487 with lifespan, p = 0.016 — while **its sharpest statement does not**: cytosolic below mitochondrial is p = 0.076 here against 0.0050 before, which is what nine fewer control proteins cost. **And H42's question closes.** No mitochondrial gene's rate tracks lifespan (smallest q = 0.51 over thirteen) and **cytochrome b is +0.051, 95% interval [−0.736, +0.837]**, where H45 read +0.691 at p = 0.37 on half the species: a bounded no, where H42 itself could read nothing. The reason RM11 gave for naming H42 was wrong and is corrected in the plan — its control was a ratio of two quantities that fall together and could not have passed at any species count, which this run confirms a second time (+0.115 at 87 species against +0.035 at 49, while 13 of 13 mitochondrial genes do slope negative with body mass).

- **The mito-nuclear line's one positive finding does not survive the widened gene set** (RM11, H49 in `dna-seq/mitoage-pipelines`, `results/h49-branch-wider/`, 2026-12-13). Everything this line produced about lifespan is null or not assessable; one result was positive and was not about lifespan — complex I's nuclear subunits following their own mitochondrial genes over the tree's branches, +0.12 against the cytosolic controls at p = 0.0032 over 80 branches. The entry fixed p < 0.05 and both readings before the numbers were seen. On H47's widened matrix it gives the same sign and **p = 0.063 over 177 branches**, so by that rule the finding is sensitive to which genes are in the matrix. **It is not a loss of power** — more than twice the branches — but complex I keeps 29 subunits after the widening gave eight away. **And the picture inverts**: complex IV, whose coupling is independently established and which is the control this whole line uses, passes at the branch level here (p = 0.026) where it had not before (p = 0.19), while complex I does not. The matrix that loses complex I is the one that recovers the positive control, so the honest reading is that this line has no robust positive result rather than one.

- **H7's negative survives a codon model, and two of its four single genes survive with it** (D26, 2026-12-13; job 6853218 in `dna-seq/mitoage-pipelines`, `results/h48-codon-rates/`). H7 named its own estimator as its limit — Nei-Gojobori counting, with dS above 1 in 24% of its cherry pairs — and the maintainer's "fine" paid for rerunning it with HyPhy's SLAC, a codon model fitted by maximum likelihood. Only the estimator changed: the cherries, the outgroup rule, the genetic-code rule, the saturation flag and the whole test stage are H7's own objects, called rather than restated. **The control passed at r = 0.904 against the 0.9 fixed before the run**, and is reported as the four-thousandth margin it is. **H7's headline is confirmed**: on the 13 genes concatenated nothing comes near q < 0.05 in any class under any normalisation, the smallest being q = 0.37. Of H7's four single-gene passes, **avian CYTB per million years and mammalian ND2 on dN reproduce** with the same signs and nearly the same slopes, ND6 just misses at q = 0.060, and **mammalian ND5 — the one of the four that pointed the other way — is not there at all** (q = 0.98 against H7's 0.010), so the sign discordance H7 reported among its four was in the estimator. Slopes shrink by about half throughout, as the Jukes-Cantor correction's nonlinearity predicted. And the entry's fourth reading applies: **with the saturated pairs excluded nothing reaches q < 0.05 anywhere**, so every pass rests on cherries H7 flagged as beyond its own estimator's range — which this run reports without choosing between the two ways to read it.

- **D27: D-loops annotated as a point stay in the database, by a default nobody answered** (2026-12-13, `docs/DECISIONS.md`; the roadmap item it closed is gone from the plan). Desk question https://github.com/longevity-genie/desk/issues/35 asked whether a D-loop annotated as 1 base should count as a region; its term ran out unanswered, and its standing default was to change nothing, so that is the decision. **It is recorded as weak on purpose**: the recommendation was the other way, nobody chose this, and reversing it costs one data build. What it leaves standing is worth a reader knowing — the site's D-loop GC content spans 0 to 100% because 41 species of 1,976 have an annotation under 100 bases, and those 41 are in every published D-loop statistic and every D-loop-lifespan correlation.

- **A2 is answered by its own precondition: the permutation null cannot be built, and the review stops at A1** (RM22 item A2, 2026-12-13; `bun run perm-kernel check`, `docs/analyses/perm-kernel/`). The plan wrote the gate before anything ran — read the paper, match the kernel's one parameter to lifespan's own Pagel's λ per scope, and if it cannot be matched, say so and stop. Both halves came back negative. **The paper was asked for and not obtained** (behind a login from this machine), so the kernel was taken from a published implementation that cites it, evolqg's `PhyloMantel.R`, checked against Harmon & Glor's independent description of the same method, and is reported as second-hand rather than reconstructed from memory. **The parameter then failed on the data**: at the kernel's most phylogenetic setting the permuted lifespan keeps λ = 0.016 where the observed is 0.972 for all species, 0.023 against 0.985 for mammals; of 31 scopes **26 cannot reach their observed λ at any setting**, and the only one that brackets it has an observed λ of zero. The reason is in the formula — a weight of `k − d/d_max` gives a close relative a constant advantage over an average one while the probability mass is spread over n slots, so the phylogenetic pull falls like 1/n and the permutation is asymptotically a plain shuffle, which A1 already has as `perm_reject`. The gap A2 was to close therefore stays open and is stated as open: A1's two nulls disagree by a factor of six for all species, and this third null is not a third opinion. Two things the check turned up on its own: at the kernel's floor the single farthest pair of species has weight exactly zero and can never exchange, so the sampler counts the draws it was forced to make rather than passing them off; and the same weakness is what Saulsbury (2020) reports from the other side.

- **The widening answers complex IV and refuses complexes I and V** (RM11, 2026-12-13; jobs 6848268, 6848392 and 6849697 in `dna-seq/mitoage-pipelines`, `results/h47-widened/`, `docs/ANALYSIS_FINDINGS.md`). The second half of the maintainer's answer on desk #182 (https://github.com/longevity-genie/desk/issues/182): write up what we have, then widen. The ladder registered before the run — step down the gene-drop threshold, stop at the first rung whose safety check passes, report every rung either way — ran all three rungs. **0.08 fails (p = 0.153), 0.05 fails and points the wrong way (p = 0.152, medians −0.0237 against +0.0008), 0.02 passes (p = 0.030) on 100 species**, every rung's gene and species count reproducing the earlier measurement exactly. On that matrix **complex IV shows no dependence of its mito-nuclear coupling on lifespan: slope +0.372, 95% interval [−0.269, +1.012], p = 0.252 on 87 species** — a bounded no on nearly twice the species H41 had, reported beside H41's number rather than as a replication of it. **Complexes I and V are still not assessed**, their own controls failing at p = 0.093 and p = 0.920. Three things are recorded beside the numbers because the entry required them before any were read: a negative control that rejects where the primary does not (cytochrome c, p = 0.015, opposite sign), the eight complex I subunits the widening gave up against complex IV's three — so "complex I's coupling is not there" cannot be separated from "it was measured on too little of complex I" — and a Holm family of two where the entry said four, which changes no verdict since the largest p of the four is 0.252.

- **B1 and B2 rerun on the current build with the crossing fixed: 745 lost correlations are bounded, not 893** (2026-12-13, array job 6849848 from 2764a7d, `docs/analyses/power-simulation/` and `docs/analyses/review-analyses/`). The two faults above, carried through to the numbers they moved. The contrast test's detectable size falls everywhere — all species 0.074 to **0.060**, mammals 0.124 to **0.115**, birds 0.141 to 0.138, ray-finned fish 0.099 to 0.098 — and the simulated value now agrees with the analytic one to a thousandth in every large scope, which is a check the first run had nothing to fail against. B2's verdicts over the 24 reportable scopes go from 893 bounded and 528 inconclusive to **745 bounded, 662 inconclusive and 5 in a scope that can bound nothing**. Mammalia alone, the largest reported scope, moves 502 to **420** of its 747 lost correlations, exactly the figure predicted from the corrected threshold before the rerun. The margin by which the mammalian bound holds — its detectable size 0.115 against a typical interval reaching 0.111 — is now four thousandths where this file reported about a hundredth, and that is the plainest statement of what the error cost. The run also passes the population check that B2 now enforces, which is the evidence that the calibration and the power run are of one build.

- **D23, the half of it that had been missed: Supplementary Table S1 was still on the old build** (2026-12-13, `bun docs/manuscript/numbers.ts --s1`). Table 3 had been regenerated and checked cell by cell — every one of its 70 cells reproduces from `bun run build` on the current build — but the supplement's scope table had not, so the paper carried the all-species "Both" as 269 in one table and 292 in the other, and 4,296 past the false discovery rate against 4,226. It is regenerated now, and the calibration and A1 beside it (job 6848358 from c259f49, where the first run was job 6489844 from fb54cec on b6c6ec6): **15,905 tests, 4,226 past the FDR, 808 "Both", 522 "All three", 790 PGLS**, against 15,906, 4,296, 900, 550 and 893. Three paths agree on the current build — the site build's own correlation code, the calibration, and C5's check on the whole feature set — which is why the number is believed. The sign reversals move 357 to 366.

- **Two faults in B1 and B2, found by the outside review and fixed, both of them in the direction that ruled too much out** (2026-12-13, `pipeline/lib/stats.ts`, `pipeline/power-simulation.ts`, `pipeline/review-analyses.ts`). The maintainer asked a second model family to look for mistakes that could have produced too many negative results, and it found two. Each was reproduced here before it was believed, and each is guarded by a test that was watched failing against the code it guards.

  **B1 read the 80% crossing off a straight line in power.** The contrast test on all species rejects 62% of the time at ρ = 0.05 and 99.6% at 0.10, and a straight line between those two puts 80% at 0.074 where the test's own distribution puts it at 0.0604 — 22% too large, and every scope erred the same way. The grid now has points at 0.06, 0.07, 0.08, 0.12, 0.25 and 0.4, so the bracket is tight; the interpolation is on the probit scale, where a power curve is nearly straight; a power of exactly 0 or 1 is read as the resolution of the replicates rather than as certainty; and `detectable.tsv` carries a new column, `rho80_pic_reject_t`, the same quantity worked out from the contrast count alone through the noncentral t, so that a simulated value and an analytic one sit side by side. The noncentral t, the normal distribution function and its inverse are new in `lib/stats.ts` and are tested against SciPy's own values to nine decimals.

  **B2 joined the calibration to the power run by scope name, and a scope name outlives a rebuild.** The two runs it combined were of different builds: 19 of 32 scopes held different numbers of species, and the all-species calibration recorded tests of 2,182 contrasts where the simulation had 2,146 species to give them. It now refuses the join unless the two describe one population, by the median species per test and by the plain impossibility of more contrasts than species, naming both numbers when they differ.

  What this costs the published reading is a count, not a direction: on the mammalian scope alone, applying the corrected detectable size to the table as it stands moves 82 tests from bounded to inconclusive, 502 to 420. The regenerated tables follow in their own commit.

- **The sign reversals the funnel discards are reported now, 357 of them** (2026-12-13, `bun run review-analyses calibrated`, `docs/analyses/review-analyses/`). The maintainer, on being told the mechanism: "why the fuck you don't report sign changes if they are so massive". They were in the calibration's own summary all along as `opposite_t`, and nothing carried them forward — not Table 3, not Supplementary Table S1, not A1's own table. Of the 1,257 tests that pass the false discovery rate across species and are significant on contrasts, **900 carry the species-level sign and 357 reverse it, 202 of those at p < 0.001**. The reversals concentrate exactly where B1 said they would: 203 of 495 in the all-species scope, 114 in the ray-finned fish, 30 in the birds, but **6 of 170 in mammals** and none in primates or rodents — where the correlation across species is largely shared ancestry, the contrast sign disagrees with it a third to a half of the time. A reversal is not a null: it is a relationship within lineages that runs against the one across species, and the funnel records it as a failure of "Both" and counts it nowhere. The count now sits beside "Both" in `calibrated-counts.tsv`, with a test that it matches the calibration's own column scope by scope.

- **Four decisions from the maintainer, recorded** (2026-12-13, `docs/DECISIONS.md` D23 to D26). **D23**: the manuscript's tables and figures are regenerated on the current build rather than pinned to the build they were computed on, because the published counts no longer reproduce — 808 "Both" against 900 — and A1's bounds and B1's calibration come onto that same build with them. **D24**: the headline count in the tables stays "Both", as D16 settled; what B1 measured about that step goes beside it in the text, not in place of it. **D25**: all 35 drafted reports on wrong RefSeq records go to NCBI, the 14 that rest on identity numbers alone included, and how many are accepted is a number the paper may report. **D26**: H7's relative-rate test is rerun with a model that lets rates vary across sites, and its verdict waits for that run rather than being labelled inconclusive. Each carries the alternative it rejected. The two that were desk questions had the answer relayed onto the desk before any work on them.

- **The widening is measured: three genes of 114 are worth fourteen species** (RM11, 2026-12-13; job 6841022, `results/rm11-widen/` in `dna-seq/mitoage-pipelines`). The second half of the maintainer's answer on desk #182 (https://github.com/longevity-genie/desk/issues/182) begins with a measurement, not a run that reads anything. The two thresholds that decide how many species the mito-nuclear matrix keeps are parameters now, with the published values as defaults. The grid's first point gives 46 species, exactly the matrix that failed its safety check, which is the check that the inputs are that run's. **Moving the gene-drop share from 0.12 to 0.08 drops three more nuclear genes and raises the matrix from 46 species to 60** — above the 56 the run whose safety check passed had — and 0.05 costs nine more genes for 77. Below that the gene set collapses: at 0.0 only 21 nuclear genes survive, and with a loose core only three, so the species count is not the thing to maximise. Loosening the core alone buys nine species, and below 0.8 nothing. Whether a wider matrix passes the safety check is the next run, and it gets its entry registered before it.

- **The mitochondria-and-nucleus line is written up, complex by complex** (RM11, 2026-12-13, `docs/ANALYSIS_FINDINGS.md`). On the maintainer's word, given on desk #182 (https://github.com/longevity-genie/desk/issues/182): write up what we have, then widen the species set. This is the first half. Of the four complexes, **complex IV is a bounded no** (its control passed at p = 0.0021; the lifespan slope is −0.017, p = 0.97, on 49 mammals, an interval that excludes only a large effect); **complex III is uninterpretable** because the cytosolic control proteins slope harder with lifespan than it does, which H45 traced to nuclear substitution in long-lived species rather than to coupling; and **complexes I and V cannot be assessed** at the species counts this design reaches — the combined matrix fails its own safety check at 46 species, complex I's own matrix restores that check at 51 but fails complex I's control, and complex V's matrix gives 40, below the count that already failed. The one positive finding, complex I's nuclear subunits following their mitochondrial genes over all 80 branches (p = 0.0032), does not survive the cut to the terminal branches that carry a lifespan, and the obvious explanation for that — short branches attenuating a correlation of rates — was tested and refuted. Four learned-model probes are recorded as carrying no information either way, which is a statement about the instrument and not about the biology. What is left is widening the step that assembles the gene set, which is what the maintainer asked for next.

- **C1 to C5: the controls are the whole of the loss, and the drifting sources are none of it** (RM22 items C1 to C5, 2026-12-13; `bun run review-release1 c1c3` and `c4c5`, `docs/analyses/release1-compare/`). The waterfall the plan fixed, one change a step, on the 885 species both releases hold and build 2 still keeps. **Re-deriving every value from today's records changes the count by +1.0%, and swapping release 1's lifespans for build 2's by a further +1.7% — both increases.** The drop is entirely at the next step: of 3,463 correlations significant under the 2016 test, 2,590 survive the false discovery rate and 486 also survive the contrast test with their sign, so **86% of what the 2016 rule would have counted is removed by the controls alone**, on the same species and the same data. The 1,459 species release 1 never had then raise "Both" from 486 to 688. That answers the Discussion's "how much of that loss the re-derivation alone causes was not measured": about 3%, in the other direction. Sources that move remain true of the records, but they are not what separates the 2016 count from Table 3; shared ancestry is. C4 and C5 call the site build's own correlation code rather than repeating its rules, so their counts are Table 3's by construction.
- **Table 3's published counts are from a build this repository has superseded** (found by the check above, 2026-12-13). Running C5 on the whole feature set must reproduce Table 3, and on the committed build it gives 15,905 tests, 4,226 past the FDR and 808 "Both", against the 15,906, 4,296 and 900 that Table 3, Supplementary Table S1 and this repository's calibration carry. The code is the same on both sides; the build is not. The calibration ran on b6c6ec6, and six commits have changed the build since, among them the strand rule, the confidence level, the rule by names and a gene regained for one parrot. Nothing is regenerated on account of it: which build the manuscript reports is the maintainer's call.

- **C0 of the review plan: the 2016 count of "more than 3,780" is reproducible from release 1, at every setting** (RM22 item C0, 2026-12-12; `bun run review-release1 c0`, `docs/analyses/release1-compare/`). It answers `docs/manuscript/NOTES.md` Q2. Release 1's own values, lifespans, species and taxonomy, under the rules the 2016 paper states — families included, no multiple-testing correction — give 9,294 significant Pearson correlations with a group floor of ten species or less, 6,604 at twenty, 5,328 at thirty and 4,685 at fifty. The paper never says what that floor was, and the count clears 3,780 whatever it is, so the figure is consistent with the release but does not identify the 2016 scoping; the curve is reported rather than one row picked for landing near 3,780. The share of tests significant at p < 0.05 is 16.5%, more than three times the 5% of a global null — which is not three times the signal: B1 measured that under phylogeny on this build's tree, 88% of simulated features with no relationship at all clear the across-species step.

- **Release 1 is readable as feature values, and the two questions C had to settle first are settled** (RM22 item C, `pipeline/steps/release1.ts`). The comparison with release 1 needs the 2015 export on build 2's own feature keys, and the plan left two things to check before it could be trusted. **The base columns are complement-labelled**, as Supplementary Methods S5 says: over the 901 species the two releases share, the GC balance and the AT balance of all protein-coding genes disagree in sign with build 2 for 901 of 901 as labelled, and agree for 901 of 901 once complemented. **Codon usage needs no relabelling**: taken as given it differs from build 2 by 0.0014 percentage points per codon on average over those species, where reverse-complementing each codon moves it by 1.57. Both checks run as tests against both releases' real values. Amino acids come from release 1's own protein strings rather than from translating its codons, because the 2015 export records no translation table and assuming one would invent a value. What release 1 cannot give is left empty and named: the non-coding length, which it never recorded. The reading is 923 species, every one with a lifespan, 1,257 features; three second rows for a 16S accession are dropped and counted rather than merged.

- **B1 and B2 have run: the contrast test is not what loses the correlations, the step before it is** (RM22 items B1 and B2, 2026-12-12; array job 6837006 from a2a7c79, outputs and reasoning in `docs/analyses/power-simulation/` and `docs/analyses/review-analyses/`). The check the plan fixed passes first: with no relationship at all, the contrast t test rejects 3.3% to 6.2% across the 32 scopes, so the implementation behind `pic_r` is sound. Then the finding. **The contrast test sees a correlation of 0.074 in the all-species scope at 80% power and rejects 99.8% of the time at 0.10** — it is not the weak step. **The step before it passes 88% of replicates when there is nothing to find**: two traits drifting independently on this build's own tree of 2,146 species clear the scope's FDR cutoff 88% of the time, with a typical |r| across species of 0.23. And because Table 3's "Both" asks the contrast correlation to carry the sign of that across-species correlation, which at small effect sizes is mostly ancestry, **"Both" needs an effect of about 0.49 before it reaches 80% power, against 0.074 for the contrast test alone**. A count built on "Both" is not a count of relationships strong enough to detect; it is a count of relationships whose across-species sign happened to agree. B2 then reads every correlation lost on contrasts against what its scope's contrast test could see: **893 bounded, 528 inconclusive**, and 4 in a scope that can see nothing up to 0.50, which gets its own answer rather than a vacuous "bounded". The plan's own rule — report only where under 10% of a scope's tests reject with lifespan shuffled — leaves out 8 scopes and 1,971 lost correlations, more than the 1,425 reported, including all species, the ray-finned fish and the birds; that is said in the table rather than passed over. Mammalia, the largest reported scope, has 502 bounded and 252 inconclusive, and the bound holds by about a hundredth: a 10% move in the detectable size moves it to 393 or 621.

- **B2 of the review plan: which correlations lost on contrasts are bounded, and which the test could never have seen** (RM22 item B2; `bun run review-analyses bounded`). The Discussion reads the lost correlations two ways, "absent within lineages" or "too weak to detect there", and never says which is which. B2 says it per test: the 95% Fisher interval of the contrast correlation, on the df the contrast t test itself uses, against the smallest correlation that scope's funnel sees at 80% power (B1's). An interval wholly inside that size is **bounded**, a result rather than a silence; one that is not is **inconclusive**. As the plan fixed, the verdicts are reported only where under 10% of the scope's tests reject with lifespan shuffled, and the per-scope table says of every scope whether it is reported and why, with its rejection rate. The decision uses the arm that keeps the real lifespan contrasts, and a column says whether the Brownian arm would read it differently. A cross-check over all 32 scopes: the tests B2 reads are exactly each scope's FDR passes that are not "Both".

- **B1 of the review plan: the simulation that says how strong a relationship each step of the funnel can see** (RM22 item B1; `bun run power-simulation`, `pipeline/power-simulation.sbatch`). The skeptic's second charge is that the Discussion's "absent within lineages or too weak to detect there" is never resolved. B1 puts a relationship of known strength on each scope's own species and tree and counts how often the funnel finds it, over the grid the plan fixed (rho 0 to 0.50) and both of the plan's models: one bivariate Brownian motion, where every assumption of the contrast test holds and rho = 0 is the check that it rejects 5%; and the observed lifespan kept with the feature built on it, which keeps the heavy-tailed lifespan contrasts that make the fish scopes over-reject. The funnel is measured as Table 3 counts it, each step conditional on the one before, the first at the scope's own Benjamini-Hochberg cutoff read from the real tests and checked against the q values the build computed. A scope with no FDR pass has no cutoff: its funnel columns are empty, not zero. The run itself is next; this is the code, its tests and its job file.

- **A1 of the review plan: the headline "Both" count cannot be read against its own null, and the All three column does not match its definition** (RM22 item A1, 2026-12-12; `bun run review-analyses calibrated`, output and reasoning in `docs/analyses/review-analyses/`). The v0.3 skeptic's first charge was that the counts come from an uncalibrated test. A1 answers it from the calibration run's own per-scope tables (array job 6489844 from fb54cec, the EURING build b6c6ec6): for each scope, the expected number of "Both" passes chance alone would produce, summed over the FDR-passing tests as half each test's measured null rejection rate. **The reading was fixed in the plan before the run** — an upper bound under a fifth of the count leaves it standing, half or more means the count is not interpreted — and the plan expected the fish scopes to fail it. **The all-species scope fails it too**: 292 "Both" against an upper bound of 176 (60%), and it is the scope the abstract's headline comes from. Four of 32 scopes stand (Carnivora, Psittaciformes, Siluriformes, Pleuronectiformes), four are not interpreted (all species, Actinopterygii, Aves, Charadriiformes), 10 fall between the two rules, which the plan left without a reading and the table says so rather than inventing one, and 14 have no "Both" passes. **The bracket is wide and the choice of null decides the verdict**: for all species the Brownian null puts chance at 29 (10%, the count would stand) against the shuffle's 176, a factor of six, so the honest statement is that this calibration cannot rule chance out, not that chance explains the count. A2's phylogenetic permutation is the null that would narrow it. Two details corrected in passing rather than taken on trust: the plan called the shuffle the upper bound in every scope, and in three of 32 the Brownian null is larger, so both sums are printed and a column names which gave the bound; and bounds are attached to "Both" alone, since the run recorded a null for the contrast t test only and none for the sign-flip or mass-partialled tests, which is said and not estimated. **Found while checking the counts against Supplementary Table S1**, which was written from this same build: its `fdr`, `both` and `pic_mass` agree in all 32 scopes, its `both_signflip` differs by 1 to 3 in nine scopes in both directions (what a p value from 9,999 random sign flips does across two runs, nothing to fix), but its **`all_three` is 238 against 41 for all species**. That difference is not an error, and chasing it is what found one: All three is Both plus the *across-species* partial correlation on body mass, where this file's column uses the *contrast* test with mass partialled out, so the two are different controls and are not nested — hence the separate name `both_and_mass`. **The defect is in `all3` itself** (`docs/manuscript/numbers.ts`): every neighbouring column requires its third control to agree in sign with the species-level correlation, and All three does not, asking only that the partial correlation be significant. **68 of the 522 All three passes have a partial correlation significant with the opposite sign, 49 of them in the all-species scope**; with the sign check its neighbours use, All three is 454 and 165 rather than the published 522 and 214. The Results describe that column as features that "survive all three controls" and "keep their sign under all three controls". The two sentences that say so about named features were checked and both survive — all 8 U-ending and all 8 C-ending total protein-coding codons passing All three keep their sign, and of Mammalia's 138 passes exactly one is opposite-signed (`codon:ND3:GGA`), which that sentence does not name — so this is a counting problem in Table 3, Table S1, the Abstract and Figure 5, not a wrong claim about a feature. Noted beside it, unsettled: this reading finds 8 C-ending codons for all species where the Results say 7. **Adding the sign check is one line that moves published counts, so it is the maintainer's call and nothing here patches it.** 17 tests, each confirmed by breaking the code it guards.
- **Two records the paper said were missing a gene have it** (2026-12-12; fix and tests `1198bd0` in `dna-seq/mitoage-pipelines`, supplement corrected here). The record audit compared a record's genes with its family's by **subtracting two multisets of gene names**, so a record that annotates a gene once, compared against a family record that annotates it twice, was reported as missing that gene. Presence is a question about the set of genes, and the duplicate is the anomaly in the *other* record. Two of the 13 "gene content" flags are this artefact, and both had been in Supplementary Table S4's "Gene unannotated" row since v0.3: ***Phalacrocorax auritus* NC_052822.1** carries a full ND6 feature row (104 fourfold sites, strand −1) and a sequence in the ND6 alignment, while *P. brasilianus* and *P. carbo* each annotate ND6 **twice**; ***Ostrea edulis* NC_016180.1** carries a live 12S rRNA feature, its duplicated gene being 16S. Each was read two independent ways before the row was changed, and the same check was first shown to separate a true gap from a false one — *Pluvialis fulva* has no CYTB in either the feature table or the alignment, and *Crocidura russula*'s rRNAs survive only as retired build-1 rows because its current record annotates no rRNA or tRNA at all. Those two stay; the other 11 flags are genuine and unchanged. A new row reports the duplicated annotations, which are worth stating in their own right. The three tests went in a file of their own: `test_audit.py` is skipped whole without a downloaded build, which is right for the tests that read records and is why nothing cheap ever exercised this one; two of the three fail against the code as it was, and the third guards the fix from silencing a real absence. **This retires RM23's annotation-gap work**: nothing is to be patched. *Pluvialis fulva*'s CYTB is a frameshifted pseudogene the record marks as such, already in `GENE_GAPS`, and *Crocidura russula*'s rRNAs cannot use the parrot ND6 precedent, which was safe only because a complete reading frame ending in a stop and translating to a relative's protein can be checked — a non-coding gene offers no such check. v0.3 and v0.4 are frozen released rounds and are not edited.
- **Complex I's missing terminal coupling is not a short-branch artefact** (H46, 2026-12-11; entry with its outcome table registered at `cda5b48` in `dna-seq/mitoage-pipelines` before the code, result `5c0d3dc`, tables in `results/h46/`). H43 found complex I's nuclear subunits following their own mitochondrial genes over 80 branches (+0.12, p = 0.0032) and H44 found the same test failing over the 46 terminal branches of a matrix built for complex I — on a matrix proven sound, since complex IV recovers on it at p = 0.0004. The natural explanation is attenuation: terminal branches are short, a coupling score is a correlation of two rates, and a correlation of noisy rates is pulled towards zero. **Both halves of that explanation fail.** The coupling score does not track substitution load — each species' mean raw terminal branch length over the 101 proteins — at all: nothing in the table of fourteen scores reaches p < 0.05 and complex I's own is rho **+0.016, p = 0.92**, the flattest row there is. And splitting the 46 species at the median load, complex I fails on the long half (p = 0.839) and on the short (p = 0.612), with its subunits tracking their mitochondrial genes *less* than the cytosolic controls do on the long half, +0.0667 against +0.0879. **The positive control is what lifts this above a null**: the entry had warned in advance that 23 species see only a 0.54 sd shift against the full set's 0.38, but complex IV's coupling is recovered at n = 23 **twice**, long half p = 0.0062 and short half p = 0.0098 — so short terminal branches are not too noisy to carry a coupling signal, and the attenuation account is refuted on its own ground rather than merely unsupported. It does not put a zero on complex I's terminal coupling, only below what this test sees at 23 species, which complex IV clears comfortably. `docs/THEORIES.md` theory 4 named exactly this pair of outcomes as its kill condition and is marked dead. **Nothing new was computed**: 101 existing gene trees from jobs 6810143 and 6810674, 53 seconds on the login node, no cluster time, and the decomposition check passed over all 46 species before any subset was taken (176 correlations, largest difference 0.0005). One correction is recorded in the entry rather than applied silently: the registration first called H44's control a Mann-Whitney over genes, whose n would not change across the splits, where it is a paired Wilcoxon over species, which halves from 46 to 23 — the bar was rewritten before the run, not after.
- **The learned-model tests stop counting as nulls in RM11** (2026-12-11, from `docs/METHOD_REVIEW.md` §2 in `dna-seq/mitoage-pipelines`, commit e1dd261 there). H28 (StaB-ddG), H31 (KronGenome), H34 part B (the membrane model) and H36 step 3 (SaProt) each ended "does not count" because a learned model failed to beat a count of differences or a conservation score. That is a fact about the instrument: none of them tested whether mito-nuclear mismatch causes dysfunction, only whether a particular model can see it, and H29 — the same models far below conservation on variants already known to be pathogenic or benign — is the calibration that shows it. The roadmap now carries the four as one item saying they carry **no information about incompatibility either way**, where it had listed them among work "ran earlier"; a future model-based probe passes a calibration set with known answers before it is applied, registered in its entry in advance. **The detectable effect at n is registered too**, with the numbers: at alpha 0.05 and 80 % power the smallest correlation visible is 0.50 on the 29 cybrids, 0.40 on the 46 terminal branches of H43 and H44, 0.35 on H45's 62 — and each assumes independent observations, so for a phylogenetic regression the real figure is larger. The cybrid set can see only an effect explaining a quarter of the variance, which no learned model would have been needed to find.
- **RM11 option 2 measured before it is run: it helps complex I and hurts complex V** (2026-12-11; Slurm job 6810143 from a fresh clone of `dna-seq/mitoage-pipelines` at 57a5036, `mitoport align` only — no `erc`, no branch lengths, no readout, nothing read). Desk #144 was answered "Try", and option 2 adds one complex's nuclear genes at a time so that fewer species are lost to the matrix's intersection. How many it keeps could not be predicted, and two quicker-looking measurements answer the wrong question: the H43 run's alignments are already pruned to its 46 species, so every gene set intersects to 46 there, and the strict intersection of the selected sequences gives 3 against H41's real 56. Measured: **complex I alone keeps 51 species, complex V alone keeps 40**, against H41's 56 and H43's 46. The two differ because `align` drops a gene missing more than 12% of its core: complex I's two worst subunits (NDUFA11, NDUFB5) are dropped and cost nothing, while all 15 of complex V's clear the threshold and each narrows the intersection. **So option 2 will not be run for complex V** — 40 species is below the 46 at which H43's safety check already failed, so it would buy a weaker matrix than the run that failed — and will be run for complex I. How many of the 51 carry a lifespan, a mass and a tip in the dated tree is not known yet; that comes with the branch lengths, and the registered entry is written once it does. The first submission (6810098) failed at `longevity dated-tree` on a missing `phylogeny.json` and computed nothing.
- **Manuscript round v0.5: the curation review folded into the paper, and the correlation counts recomputed because of it** (2026-12-10, on the maintainer's word, asked in `#mitoage > general chat` and answered "yes"). The paper had not been touched since 2026-11-17, a day before the cleanup began, so it carried none of it. **The finding that made this more than a prose round:** `inDataset` drops every species whose record the review grades `unreliable`, so the default dataset holds **2,174** species where the paper said 2,211 and the AnAge-only dataset **1,681** where it said 1,710 — checked rather than inferred, since the same filter reimplemented without that one rule reproduces 2,211 and 1,710 exactly from `public/data/species.csv`. Every count of Table 3 was therefore recomputed from a fresh `bun run build` rather than re-worded: all 32 scopes give 15,905 tests, 5,377 at p < 0.05, 4,226 passing the false discovery rate, 2,930 on contrasts, **808 "Both" against the published 900**, 478 by the sign-flip test, **522 "All three" against 550** and 390 PIC + mass; Supplementary Table S1's glossary, the partial-correlation sample, the mammalian GC example, the AnAge-only funnel, the codon share and the Abstract all follow. Two implementations agree on the totals: `figure-1-controls.ts`, whose guard refuses to draw when a count differs and printed all 46 differences, and a separate reader written for the round — whose first version was wrong, because `null < 0.05` is true in JavaScript and rows with no contrast or partial p value counted as passing (2,931 and 536); the guard caught it. **New:** Supplementary Methods S17 on the cleanup and the four confidence levels, with the shipped counts over the 2,325 live species (high 1,896, caveat 278, low 111, unreliable 40 — not round 1's *proposed* 1,718 / 467 / 159); the same funnel read on the `high_confidence` dataset of 1,896 species (4,036 / 2,634 / 717 / 465), whose shares match the default one; S10.1 rewritten from two datasets to three; three Table S3 rows; and a short paragraph in Database content replacing the sentence "this build keeps the records and flags nothing; its analyses include them", which the review made false. **The PGLS column was rerun the same day** (Slurm array job 6807739, 32 tasks from a fresh clone of `main` at ae979c3): `numbers.ts` had refused outright because the published column was computed on the pre-review dataset (11,161 of 15,906 rows differed), and now exits 0, which is that guard confirming the tables describe this build. The column is back: 790 of the 4,226 pass the regression with the same sign (was 893), 418 with body mass (was 430), 481 pass both ancestry controls (was 576), and the rejection rates where nothing passes the false discovery rate are unchanged to one decimal, so S10.8's calibration argument stands. **The rerun independently reproduces the funnel** — its own totals are 15,905 tests, 4,226 passing the false discovery rate and 808 "Both", from the cluster's `pgls-table.ts` rather than from the reader written for the round. Also still open: Figures 1, 2 and 5B disagree with their recomputed legends and cannot be redrawn here (no `google-chrome` on PATH), the S10.6 calibration figures predate the review and are marked as such, and no prose edit, claim guard or panel ran — this checkout has no `.manuscript-skills.yaml`, so the round was copied by hand and **nothing was pushed to Drive**.
- **The supplement on the cleanup and its review is drafted** (RM25 item 7; 2026-12-08). `docs/CLEANUP_SUPPLEMENT.md`, asked for by the maintainer on 2026-11-19 ("all the cleanup and reviewing should be included in a separate supplement"): why the cleanup happened, the two rounds and the screen with what each one cannot see, the records found wrong with their evidence, the four levels and the two choices in them that could have gone the other way, what was **not** checked, how the results move on cleaned data, and the state of the reports to the databases. **No new result and no new number**: every figure is read from a committed table, section 8 names the file each comes from, and the text says that where it and a table disagree the table is right. It records that no row of the 519 disagreeing screen rows has been read by a person, so none is a finding, and that the drafts are unsent. The assumptions it was written under are stated at the top for the maintainer to overturn; a different structure costs the prose, not the facts.
- **RefSeq release 238 would change nothing for MitoAge** (RM25 item 5, desk #67 option 3; 2026-12-08). `bun run release-compare` reads a newer release's GBFF beside the pinned one and reports what would change for our species, rebuilding nothing. Against release 238: **all 2,325 live species keep the same accession.version, and all 44 audited records keep theirs**, so a move of the pin would retire no curation finding and regrade no species. The only difference in the whole division is 15 records that 238 drops, every one suppressed at NCBI and none of them ours. **Release 238 adds no accession that 237 lacks** — surprising enough that it was checked instead of reported: both files were identified by NCBI's own per-release md5 manifests (237 in `release-catalog/archive/`, 238 in `release-catalog/`), each release holds a single genomic GBFF for this division so nothing was read past, and four of the dropped accessions were confirmed `suppressed` through esummary. The pinned 237 is read through `loadRefSeqRelease`, which checks its md5, so the comparison cannot run against a changed pin; the newer file is read from the path given and is never written into the pinned cache path.
- **Every draft report now names the record to correct and who submitted it** (RM25 item 8; 2026-12-08). A report on a RefSeq record goes to NCBI, but the sequence is corrected on the request of whoever submitted the GenBank record it was derived from, so the drafts were not actionable without both. `bun run record-reports` reads each RefSeq record's COMMENT for the accession it was made from ("derived from" or "identical to") and that record's `Direct Submission` reference for the submitter, date and institution, and writes them into every draft's **Send to** line and five new columns of `REPORTS.tsv`. **All 44 audited records resolved, 42 distinct submitters.** Each step can fail on its own and is reported as itself — `no_source_line`, `source_not_fetched`, `no_submitter`, `refseq_not_fetched` — so a record whose submitter is unknown never reads as a record with nobody to write to. It needs the network once (72 records, two batches); with them cached under `data/cache/genbank` the rerun is offline. `fetchGenBank` now resolves an unversioned accession to the highest version it holds, which is how a RefSeq COMMENT names its source and which would otherwise have made every lookup come back empty.
- **Submitters' personal contact details are not republished** (2026-12-08, with the above). Some submitters write an e-mail, telephone or fax into the address of their submission, and these drafts are committed to a public repository. `withoutContactDetails` removes them, in brackets or written loose, keeping the institution and postal address, which is what a report needs; they remain in the GenBank record itself for whoever actually sends it. Republishing a named third party's contact details in bulk is not this repository's to do.
- **Complexes I and V: not assessed, because the design's own control fails on the matrix that holds them** (2026-12-07; H43 in `dna-seq/mitoage-pipelines`, entry 9016f3c committed before the code, implementation 3b4863b, result 57a5036, `results/h43/`, branch lengths from job 6757014). RM11's last untested complexes. Both positive controls failed — complex I p = 0.29 in the right direction, complex V p = 0.58 and *below* its own controls — so by the registered rule no lifespan number was read for either; both primaries were null anyway (Holm 0.980 each) and the tables say so, so the rule is not mistaken for suppression. **The failure is the matrix, not the complexes:** the same run read complex IV again on the same species and the same control set and it fails too, p = 0.18, where H41 passed it at p = 0.0021. `mitoport align` keeps only species present in *every* retained gene, so adding complex I's 37 and complex V's 15 nuclear subunits cut the matrix from 56 species to 46, the terminal branches carrying a lifespan from 50 to 41, and the cytosolic controls from 30 to 21. The entry's pre-run estimate of 56 species was wrong and the entry records that in place, dated, rather than being edited quietly. **One real thing came out of it and is explicitly not a lifespan result:** at the branch level, over 80 branches rather than the 41 terminal ones, complex I's nuclear subunits do follow their own mitochondrial genes — median +0.12 against the cytosolic controls, p = 0.0032 — and it does not survive the cut to terminal branches, which is H41's third stated weakness now measured rather than predicted. Whether to try a per-complex matrix instead is on the desk as https://github.com/longevity-genie/desk/issues/144, default stop.
- **A control-group defect in `mitoport erc`, found by a check that refused to write a score** (2026-12-07, with the above; `dna-seq/mitoage-pipelines` 7f4d5a6). `erc` builds its cytosolic control as *every nuclear gene in no group*, and `genes.GROUPS` names neither complex I nor complex V, so job 6757014 wrote `erc.tsv` with all 52 proteins under test sitting inside the background every gene is divided by, while the readout correctly excluded them. The decomposition check caught the disagreement — largest difference 0.1708 against a tolerance of 0.005 — and refused. **The guard worked; its application was incomplete:** `erc` and `coupling-lifespan` now take the group set too (`--complexes-i-and-v`), and the defaults are untouched, with H41 reproducing byte for byte against `results/h41/coupling_lifespan.tsv`. Worth recording because of what the bug did to a control: under it complex IV's control read p = 0.0457 and **passed**, the 52 extra proteins having dragged the control group's median down; cleaned up, the same comparison gives p = 0.1839 and fails.
- **The cytochrome b anomaly was chased and the test came back unreadable** (2026-12-05, at the maintainer's push; H42 in `dna-seq/mitoage-pipelines`, entry 7c7db42 committed before the code, implementation e9af342, result 850beab, `results/h42/`). H41 recorded without claiming that four unrelated protein groups slope negative with lifespan against the cytochrome b series, cytosolic controls included. Complex III's only mitochondrial subunit is cytochrome b, so all four scores share one factor — CYTB's rate over the mitochondrial mean — and H42 regressed that factor on lifespan by itself, reusing job 6732850's branch lengths on the login node at no cluster cost. **Its positive control failed and no lifespan number was read**: the overall mitochondrial rate slopes +0.035 per log10 adult mass (p = 0.60) where the established rate–life-history effect in mammalian mtDNA required negative. The control was stated against mass rather than lifespan on purpose, so the relationship under test could not be used to check itself. Reported in full so the rule is not mistaken for suppression: not one of the thirteen mitochondrial genes reaches p < 0.05 on lifespan, CYTB included (+0.48, p = 0.42), every BH q ≥ 0.77. Two checks did pass — the decomposition against `erc.tsv` (largest difference 0.0005, proving this is the matrix H5 and H41 read) and the panel's compositional constraint (the thirteen ratios average to 1 per branch to 4.4e-16, so the thirteen cannot all slope the same way). The likely cause, written as a guess and not a finding: the effect lives at synonymous sites while these are amino-acid branch lengths on short terminal branches. Whether to retry on a codon model's dS is on the desk as https://github.com/longevity-genie/desk/issues/138, default stop. **H41's anomaly therefore stands exactly where it was: chased once, unexplained, not claimed.**
- **RM11's open item answered: complex IV's mito-nuclear coupling does not change with lifespan** (2026-12-04; H41 in `dna-seq/mitoage-pipelines`, entry fa3998b committed before the code, result d903614). The score is each species' own term in the Spearman correlation H5 reported, and the code verifies that the per-branch terms average back to `erc.tsv` (108 correlations, largest difference 0.0005) rather than asserting it. The positive control passed — complex IV's per-species score beats the cytosolic controls' across 50 species, Wilcoxon p = 0.0021 — so the lifespan number was read as the entry required: slope **−0.017** per log10 lifespan with body mass in the model, p = 0.97 on 49 mammals. **The interval excludes only a large effect at this sample size** (to about 1.5 standard deviations of the score per tenfold lifespan), which is stated rather than letting a null slope read as a settled negative. Recorded and explicitly not claimed: against the cytochrome b series four unrelated protein groups slope negative with lifespan, the cytosolic controls most strongly, and those touch nothing mitochondrial — so that rate series carries something lifespan-related which is not coupling. Complexes I, III and V are untouched.
- **RM16 closes: nothing inside mtDNA is kept better than the frames around it** (2026-12-04, on the maintainer's word). The blind scan (H39 in `dna-seq/mitoage-pipelines`, job 6680844) read every reading frame of 20 codons or more in the human row of the 15 nucleotide alignments — both strands, all three frames, three readings, 2,414 candidates — across all 2,325 species, and compared each with the other frames of its own gene: not one is kept more widely, in any class, 0 of 6,981 cells at q < 0.05. The nine published peptides long enough to qualify do not pass either, which answers RM16's first three questions without needing the published catalogue. **The registered instrument was the wrong one**, and the run is what shows it: the pre-registered primary, a shuffle of the host gene's codons, calls 287 candidates across every gene, strand and frame, because it asks whether the gene's real codon arrangement favours a frame more than a rearrangement would — a fact about the gene, not about the frame. The window null, which asks the question actually posed, contradicts it. Preferring the window null is post-hoc and the write-up says so. Left undone and not claimed: the D-loop, where MASL sits, is not scanned because the build aligns no control region, and the scan never asks lifespan of its candidates.
- **The per-gene evidence read at a relaxed threshold, and a wrong claim withdrawn** (2026-12-04; `dna-seq/mitoage-pipelines`, 0a0660c). The maintainer asked for something more specific than dN/dS; the lead answered that nothing breaks it down to the 13 proteins separately, which is wrong — H7 is per-gene (655 tests) and H3's RELAX is too. Read as he asked, without the q < 0.05 filter: 32 of 655 tests pass nominal p < 0.05, which is 4.9% where chance gives 5%, so there is no excess to uncover. ND6 is named most and always in one direction, but its seven hits are nested subsets of one statement and dropping the saturated pairs takes p from 0.00061 to 0.027; ND5 points the other way on the clean pairs; COX1, where H2's one candidate site sits, is never named at gene level.

- **Drafts of the reports on records the audit found wrong** (RM25 item 8; 2026-11-22). `bun run record-reports` writes `docs/analyses/record-reports/`: of the 44 audited records, 35 have a draft (the finding, its evidence word for word, what is asked, and the screen's comparisons of COX1 and CYTB with independent sequences) and 9 have none, each with the reason (a name not settled, a finding read from the record itself, evidence that is the record itself or other RefSeq records only). Nothing was sent; sending is the maintainer's. Which GenBank record each RefSeq record was made from is not looked up yet.
- Findings and roadmap: H27's last piece, sample size as a covariate (`dna-seq/mitoage-pipelines`, 5b78bd3). With AnAge's sample size in the model, 187 of the 206 passing results of H1 and H11 hold and 19 hold less precisely; none moves, and the slopes do not shrink.
- Findings: H18's control. Ten tasks run from a second build of the structure give an energy 60 kJ/mol away at the median (4 of 10 change sign), as large as the energies themselves: single energies are not distinguished from the build's noise (`dna-seq/mitoage-pipelines`, ff05158). The verdict stands.
- Findings: H18. The interface energy of the cybrids' chimeric complexes adds nothing to divergence (`dna-seq/mitoage-pipelines`, c869d8e): one of the rule's three conditions holds for each score. Its first check had stopped at a failed test, traced to rounding and not to the energies; a control from a second build of ten tasks is still running.
- **The screen of every record against independent sequences ran** (RM25; 2026-11-21; array job 6565328 from 40e3a27): `docs/analyses/independent-screen/` holds a row per live species and a README. Of 2,325 records 1,771 agree with GenBank sequences of their own species in COX1 and CYTB, 519 do not (243 mixed, 153 differ, 69 with genes that disagree, 43 closer to another species of the genus, 11 on one sequence) and 35 could not be assessed. It finds the audit's own records: all 17 that the audit found by independent sequences, and 25 of the 27 it lists as another species'. 14 records not on the audit list fit another species of their genus better in both genes. No row was read by a person, and nothing in the build is flagged from it.
- **The selector of confidence levels keeps its choice in the page address** (RM25; 2026-11-21), on the species lists and the plot: `levels=high,unreliable` lists those two levels, `levels=none` none, and the default (all but unreliable) adds nothing to the address. A link now opens the list or the plot as it was sent; a value that names no level falls back to the default. The helpers are in `src/lib/confidence.ts`.
- The screen's search leaves out the master records of genome projects (`NOT wgs_master[prop]`). Such a record names the species, passes the length bound (its length field counts contigs) and holds no sequence, so NCBI returned fewer sequences than the search listed and the fetch refused the set: four searches of 4,650 (*Coturnix japonica* COX1, *Dissostichus eleginoides* CYTB, *Gulo gulo* both genes).
- **A screen of every record against independent sequences** (RM25; 2026-11-21). `bun run screen` compares each live record's COX1 and CYTB with up to 15 GenBank sequences of its named species (300 to 3,000 bases, not RefSeq, so whole genomes stay out) and of each other species of its genus in the build, by an overlap alignment (`pipeline/lib/overlap.ts`). A gene agrees at a median identity of 97% or more; another species of the genus is the closer one at 98% or more and one point above the record's own. No sequence is "not assessed", never an agreement; a sequence of another gene or one sharing fewer than 300 bases is left out. The thresholds are in `pipeline/lib/screen.ts`, written before the run. It reports into `docs/analyses/independent-screen/` and flags nothing in the build. The run is not done yet.
- Findings and roadmap: H27's extension. The species sets now reach H2's column screen and H20's sister-pair fits (`dna-seq/mitoage-pipelines`, 3ff40c3); none of their results moves without the unreliable records or on high-confidence records. The lifespan-source rule is asked on the desk (#78).
- Findings: H26 read. Where mammals are long-lived for their body mass, selection on the mitochondrial protein genes is relaxed (RELAX K = 0.74, above all 20 control draws), opposite to the published prediction; birds the same direction at the edge of the controls; no positive selection at the origins. `docs/ANALYSIS_FINDINGS.md` has the section and the roadmap's RM12 its state.
- **Findings: what stands, and H27** (2026-11-20). `docs/ANALYSIS_FINDINGS.md` opens with a short reading across
  the entries and has H27's result: the results of H1, H7 and H11 hold without the unreliable records, on
  high-confidence records and with the highest observed lifespan across sources (none moves), and do not stand
  on mammals with wild lifespan records (53 species).
- **The build with the confidence level is on Hugging Face** (2026-11-19, RM25; the maintainer: "yes, you must
  upload"). `bun run hf` packaged the committed build (e214d8e) and it was uploaded to `longevity-genie/mitoage` as
  revision `446dad61883937075ec0c7e1f3f8135f2962a1cf`. Checked after the upload: the species table downloaded at
  that revision is the committed one, row for row. Earlier revisions stay reachable by their commit; the MCP
  server's pinned revision is not changed here.
- **The gene pages' correlation tables have the high-confidence column too** (2026-11-19, RM25): the rank
  correlation of each measure of a gene with lifespan, per group, on high-confidence records only. On both kinds of
  table the note now says what makes the value bold: q below 0.05 on those species, computed as in the q column,
  which is on the Pearson correlation.
- **The lifespan correlation tables show the high-confidence value beside the default one** (2026-11-19, RM25).
  "What tracks lifespan in ..." on the taxon pages has a new column, the rank correlation on the species whose
  record has high confidence only, bold when its own q is below 0.05, with the number of such species in the
  note. In mammals the ten strongest correlations are the same to within 0.02 on 537 of the 610 species. The gene
  pages' correlation tables do not have the column yet.
- **The build's output with the strand rule and the third dataset** (2026-11-19, RM25). `bun run data` on the
  cluster (Slurm job 6534613, from the code of 3bc1072): the region statistics of the three reverse-complemented
  records are on the conventional strand, and those three species are caveat instead of unreliable (high 1,896,
  caveat 278, low 111, unreliable 59). The correlation datasets: `default` 2,174 species, `anage_only` 1,681,
  `high_confidence` 1,896. The test on the committed build passes again.
- **Records deposited as the reverse complement are read on the conventional strand** (2026-11-19, RM25, and
  the strand point of RM23). Three vertebrate records (*Pseudocaranx dentex*, *Dasycercus cristicauda*,
  *Pseudoscaphirhynchus hermanni*) are deposited on the other strand, so their GC and AT balance had the opposite
  sign to every other vertebrate's. `bun run data` now gives the base counts of such a record, in every region, on
  the conventional strand (A and T change places, C and G); lengths, GC content, codon tables, coordinates and
  gene strands are the record's as before. The rule is the one that finds them: a chordate record with all 13
  protein genes, each on the strand opposite to the usual one. Their confidence reason, `reverse_complement`,
  is a caveat now and no longer makes the record unreliable. Tested on the human record with every gene's strand
  turned; each of 4 deliberate breaks caught. This commit is the code; until the build's output follows, one
  test on the committed build fails, as it should.
- **The site shows the confidence level, and a third correlation dataset** (2026-11-19, RM25). The species lists
  have a Confidence column, a coloured mark per level, and a selector of levels above the table; species of the
  lowest level, unreliable, are not listed until it is ticked (the maintainer: "we show everything but the lowest
  grade and we can select the grades"). The plot explorer has the same selector, which decides the points drawn
  and the statistics computed from them. A species page says its level, the reasons in words and what the audit
  saw in its record; a high record says what no check covers. A new correlation dataset, `high_confidence`, is
  the species of `default` whose record has no known caveat, so every correlation can be read a second time on
  those; it is in `/data/correlations.parquet` beside the other two. Not yet on the pages: the correlation
  tables and the taxon pages still show `default` only, and the selector's choice is not kept in the address.
  `src/lib/confidence.ts`; 4 tests on the committed build, 15 on the rules, each of 39 deliberate breaks caught.
- **The build's output with the confidence level** (2026-11-19, RM25). `bun run data` on the cluster (Slurm job
  6520036, from the code of 4620b4d) writes the two new columns of the species table: high 1,896, caveat 275, low
  111, unreliable 62. The `default` correlation dataset is 2,171 species (was 2,211) and `anage_only` 1,678 (was
  1,710), since an unreliable record is in no dataset. No other table changed. RM8 (possible duplicate species)
  leaves the roadmap: its two rules are in, and what the build does with near-identical pairs is now the confidence
  level's (a record that independent sequences assign to another species is unreliable; two real close species
  stay), so the desk question on it was withdrawn.
- **The curation audit's second round, and the list of audited records after it** (2026-11-19, RM25). The auditor
  compared each record of a near-identical pair with independent sequences of each named species, matched the
  records against published lists of problematic mitogenomes, translated every protein gene, and checked names
  against the class authorities and lifespans against their source records
  (`docs/analyses/curation-audit-2026-11-18/`, "Second round"). `pipeline/curation/sequence-audit.ts` now names 44
  records: three of the first round are lifted (*Vipera berus*, *Carcharhinus acronotus*, *Agapornis lilianae*: their
  partners carry the wrong name), and 30 are added, 26 of them unreliable and 4 with a new caveat, `sequence_errors`
  (sequencing errors or nuclear copies reported, or genes that do not translate as annotated).
- **A confidence level for every record, in the data pipeline** (2026-11-19, RM25). `bun run data` now gives each
  species one of four levels, with the reasons, in two new columns of the species table, `data_confidence` and
  `data_confidence_reasons`: high; caveat (usable, the caveat named: a subspecies' record, a ringing recovery, another
  source's lifespan at least 1.5 times higher, a tiny sample, 50 or more ambiguous bases, a possible duplicate, a
  missing gene); low (the lifespan is estimated, or rated low or questionable); unreliable (retired; the sequence is
  another species', a chimera, one genome under several names or truncated; the record is deposited as the reverse
  complement; no rRNA gene). No row is removed for its level. The records the audit found wrong by their sequence are
  a list a person read, `pipeline/curation/sequence-audit.ts` (17 records, each with its evidence, each holding for
  one accession.version); the other reasons are computed. **A record of the level unreliable is in no correlation
  dataset any more**, so the default dataset loses the species the audit named and the correlations move with it.
  The downloads' README lists the reasons and what no rule checks. `pipeline/steps/confidence.ts`; 15 tests, each
  of 32 deliberate breaks of the rules caught. This commit is the code; the build's output follows as its own
  commit. The site does not show the level yet.
- **A curation audit of build 2** (2026-11-18, RM25). After the 2015 database's first author reported mistakes in
  the curation, an independent agent checked every species against the pinned sources and changed nothing;
  `docs/analyses/curation-audit-2026-11-18/` has its verdict and a table with one row per species, one column per
  check and a proposed grade. Names against NCBI and the lifespans attached through synonyms are sound. The
  sequence records are not: 13 species carry another species' mitogenome or a chimera, 3 records are
  reverse-complemented (their skews have the wrong sign) and 3 are truncated; 18 of the 19 are in the default
  dataset. Five of these were recounted with separate code. Nothing in the data changed with this entry; the
  rules, the confidence level and the site's mark for it are RM25.
- **The build's output with the rule by names: one pair** (2026-11-18, RM8). `bun run data`, run on the cluster
  (Slurm job 6501325) from the code of b917e03, changes one file: `public/data/review_list.csv` gains one row,
  `possible_synonym_species`, for *Gadus macrocephalus* and *Gadus ogac*, which FishBase keeps under one species
  record (98 review items, were 97). It is one of the three pairs of the hand audit; the other two (*Panopea
  generosa* and *P. abrupta*, *Euthynnus affinis* and *E. alletteratus*) are joined by no names in the pinned
  NCBI, FishBase or SeaLifeBase tables and stay flagged by hand only. No species, flag or other table changed.
  `docs/BUILD2_REPORT.md` has the new count and file size; its other generated tables are unchanged.
- **Possible duplicate species by names, in the data pipeline** (2026-11-17, RM8). `bun run data` now lists, in the
  review list as `possible_synonym_species`, each pair of species of the build whose names one taxonomy treats as one
  species: NCBI lists the name of one as a synonym of the other, or one species record of FishBase or SeaLifeBase
  carries both names as its accepted name or a synonym (a "misapplied name" and an "ambiguous synonym" are not
  counted). It reports and merges nothing, and puts no flag on a species. `pipeline/steps/synonym-pairs.ts`, with
  `NcbiTaxonomy.synonymsOf`; 8 tests, each of 8 deliberate breaks of the rule caught. This commit is the code; the
  build's output with the pairs it finds follows as its own commit.

- **Round v0.4 updated with H19 and the cybrids** (2026-11-17, the maintainer: "Yes, as v0.4 update"). H19 of
  mitoage-pipelines had run on haumea on 2026-11-16 and was never read; its tables are now committed from haumea
  (bd23aca) and read by the rules fixed in advance (1708f8e). In mammals the nuclear subunits follow the change of the
  mitochondrial proteins, not the genome's neutral rate, and only complex I's follow their own complex specifically;
  the coupling holds in birds' complex III and in ray-finned fishes' complexes I and IV; the fall of coupling with
  distance from the mtDNA-encoded core is not replicated. The paper gains a paragraph on it and a Discussion
  sentence; the supplement gains S12.11 (H19) and S12.12, the published cybrids (H16, H17), which are negative and so
  sit in the supplement only, with a pointer from the paper; Table S3 two rows. `docs/manuscript/NOTES.md`, "Round
  v0.4", has the sources of the numbers. The PDF export of the updated Doc showed that seven lists of the
  Supplementary Methods (S10.8 twice, S12.8 to S12.11, S16) ran into the paragraph above them, in the first v0.4 Docs as well (earlier rounds not checked):
  pandoc needs a blank line before a list. They now have one (0727f74). The v0.4 Docs were checked for comments and
  for edits before each replacement (none) and keep their links.
- **A handoff for an agent on the cluster** (2026-11-17, the maintainer: "a markdown on the summary with results of
  all mitochondria sessions ... which jobs are on the server and which results are located where").
  `docs/CLUSTER_HANDOFF.md`: the cluster's rules, the mitoage jobs in haumea's queue (H18's energy array, the four
  Coevol chains), the runs held for CPU (H19, H21 to H26), what each hypothesis found, and where each result lives
  under `/data/uq2347/runs/mitoage/`. A snapshot; the two repositories stay the ground truth.

- **Round v0.4 is on the co-authors' Drive folder** (2026-11-17, the maintainer: "so far we have v0.4 but I do not see
  it on google drive"). Opened on 2026-11-16, it had never been pushed. The paper and the Supplementary Methods as
  Google Docs, the six figures and Supplementary Table S1, built from 286c74e, whose v0.4 masters are those of 5693464
  (`rounds.py push 0.4`). The v0.3 Docs had no comments and no edits to carry over. Every table and figure was
  checked in a PDF export of the Docs: 39 and 43 pages, Table 3's eleven columns without a broken word.
- **The data pipeline's inputs on any clone, and a data build that leaves the other commands' files alone**
  (2026-11-17, RM7, which this closes). `bun run inputs` writes the 34 CSVs of the 2015 export back from the committed
  parquet copies, each with the SHA-256 its README records, and fetches the pinned build 2 sources from the public
  snapshot `longevity-genie/mitoage-build2-sources` (revision `a762151`), each checked against its md5. Run on the
  cluster, `bun run data` then wrote every file of the committed build again byte for byte (Slurm job 6498687, about
  five minutes), and the whole test suite runs there (390 pass, none skipped for missing inputs). That run showed a
  defect: `bun run data` emptied `public/data/` and `src/data/generated/` whole, deleting the alignments, the
  coevolution tables and `complexes.json` that other commands write. It now keeps them and says so when it ends.
- **A rule that lists possible duplicate species by sequence** (2026-11-17, RM8). `bun run duplicates` compares the
  13 mitochondrial protein genes of every two species of one genus on the committed build and lists the pairs that
  agree at 99.9% or more: 12 of 2,876 pairs, in `docs/analyses/possible-duplicates/`. One pair is identical at all
  11,346 shared bases (*Agapornis lilianae* and *A. pullarius*); two differ at one base. It reports and merges
  nothing: a listed pair may be one species under two names, a record under the wrong species, or two species
  that share a mitochondrial lineage. The three pairs flagged by hand in build 2 are synonyms with different
  sequences and are not found this way; the rule for those needs the pipeline's raw inputs.
- **The outlined button on the green band, and the old addresses** (2026-11-16, RM15, which this closes). The
  outlined button of a taxon page ("Compare mtDNA") blurs the band's decorative stars behind it, as the chips do.
  The addresses kept for links from the 2015 site were read on the built site: all 2,729 pages under `/browse/`,
  `/view/`, `/stats-for/` and `/export-section/` redirect to a page that exists (922 to species, 621 to taxa,
  1,184 to the comparison pages, one each to the genes and the tree). Families filed under two orders are RM24.
- **Links and chips on the green band read clearly** (2026-11-16, RM15). A link inside a hero's opening paragraph
  took the body's dark green and vanished on the band (seen on the new link to the complexes section from the genes
  page): it now takes the band's text colour, underlined. The band's decorative stars crossed the text of the
  translucent chips and of the gene list's counts: both now blur what is behind them (`backdrop-filter`).
- **The plot's sentence says which statistic it follows** (2026-11-16, RM15). The sentence above the live
  statistics on `/compare/plot/` followed Spearman's rho without saying so, and read "No clear relationship" beside
  a Pearson r of -0.20 with p = 8e-23. It now opens "By rank (Spearman)", and where rho shows nothing while
  Pearson's r does, the title is "No clear relationship by rank" and the text gives r and says a straight line finds
  a trend the species' order does not. The wording is `relationshipHeadline()` in `src/lib/explore/stats.ts`, with
  tests; each of three deliberate breaks fails one.
- **Both workflows check out with `actions/checkout@v7`** (2026-11-16, RM21, done), from v4. Read in its release
  notes: v5 moves to Node 24 (GitHub's hosted runners have it), v6 keeps the credentials in a separate file, v7
  refuses fork pull requests under `pull_request_target` and `workflow_run`; neither workflow uses those triggers.
  `deploy.yml` is tested by the push that carries this; `mcp-release.yml` runs only on a `mcp-v*` tag and has not
  run with it.
- **The sequencing technology of every record, counted** (2026-11-16, RM18, done). `dna-seq/mitoage-pipelines` at
  a4ab414 (`mitoage download technology`, `mitoage longevity technology`; `results/h8/technology.tsv`) reads it
  from each record's INSDC source at NCBI: 893 of 2,344 state one, 25 long-read, 642 short-read, 226 Sanger. No
  class has the 25 long-read species H8's control needs, so the control still cannot run; `docs/ANALYSIS_FINDINGS.md`
  says so with the counts. Ensembl was not used: the field is the submitter's, in the INSDC record, and Ensembl's
  mitochondrial sequences are copies of those records.
- **A Complexes section** (RM17, D21): `/complexes/` lists the four respiratory complexes with their mitochondrial subunits, and the page of complex IV shows which residues of COX1, COX2 and COX3 touch which of its eleven nuclear subunits in the solved human structure (298 of 1,000), a bar per residue along each subunit (where it sits, and how widely the human residue is kept across species), and the residues of every pair. Complexes I, III and V list their subunits and say that no contact map has been read. The data is `bun run complexes`, from the per-residue table made in `dna-seq/mitoage-pipelines`. No 3D viewer and no nuclear sequences on the site yet.
  The section is reached from the genes page, the coevolution page and the footer, not from the top menu: an eighth
  menu item squeezes the search box to three letters at 1,280 px. Checked at 375, 768, 1,024, 1,152, 1,280 and 1,440 px
  with no horizontal scroll.
- **Manuscript round v0.4 opened, with the H14 coevolution text and H20 on temperature** (2026-11-16). Round v0.3 had
  gone to the co-authors from 5b2ac14 before the H14 text was pushed (58b2d97), so the maintainer chose "Open v0.4
  with it": v0.4 is a copy of the repository's v0.3 with H14, and v0.3's two masters are back as released. v0.4 adds
  mitoage-pipelines H20 (`results/h20-thermal/`, 76c2c1f): in ray-finned fishes the mitochondrial substitution rate does not
  rise with water temperature, against metabolic theory (E -0.22 eV [-0.49, +0.04], 74 pairs, which excludes the
  predicted 0.65 eV and Gillooly et al.'s mean estimate of 0.40 eV); the mammalian tests
  cannot be read because their size control did not pass; Lehmann et al.'s GC-and-metabolic-rate model of mammalian
  lifespan keeps its GC term on the tree (p = 0.007) at R^2 0.49 rather than 0.77, its metabolic rate adding nothing
  beyond body mass. New subsection, S12.10, a Table S3 row and references 64-65. `docs/manuscript/NOTES.md`, "Round
  v0.4", has the sources of the numbers.
- **The coevolution page no longer labels its analyses H5, H6, H9 and H12** (2026-11-16, D20 amended). The maintainer,
  asked whether the hypothesis labels linking to mitoage-pipelines' record should go the way of the build note: "Yes,
  remove them". The lifespan and protein sections name each analysis by what it measures, the lifespan table's rows
  say "Contact mismatch" and "Pair discordance", and the downloads on `/coevolution/` and `/data/` drop the label
  before each file's description. `mitoport.json` keeps each file's hypothesis. The licence line under the
  downloads says "CC BY 4.0", linked, without the dataset card's quote, which stays in `mitoport.json`.
- **The cybrids scored by co-evolved pairs and by ESM-2** (2026-11-16, RM11, H17): `docs/ANALYSIS_FINDINGS.md` gains
  H17, the same text as `dna-seq/mitoage-pipelines` at ffdb2d6 (`mitoport cybrid-coev`, `cybrid-esm`,
  `cybrid-readout`; `results/h17/`). Neither score beats divergence; RM11 says so and keeps the interface energy open.

- **The coevolution page and the species sections no longer name builds or revisions** (2026-11-16, D20 amended).
  The maintainer, on the note "Computed on an earlier build": "visitors should not know such technicalities". The
  note at the top of `/coevolution/`, the line under each species section's title, and the revisions in the
  downloads' wording are gone; `public/data/mitoport/README.md` and `mitoport.json` still say which build the tables
  come from. A species with a discordance value that has no page, or a retired one, is now a warning of the site
  build instead of a sentence on the page.
- **Mito-nuclear coevolution on the site** (2026-11-16, D20). A new page, `/coevolution/` (in the menu), shows the
  coevolution tables of mitoage-pipelines (Hugging Face `longevity-genie/mitoage-pipelines` at 126d237, computed on
  build c525adb): 61 nuclear proteins against the mitochondrial subunits of the respiratory complexes (rate over
  branches, ESM-2 embeddings, residue coupling at complex IV's contacts), per protein and as group medians; each
  class's discordance at complex IV's mito-nuclear contact pairs; and the lifespan tests, stated as nulls (H9, H12).
  The 316 species with a discordance value show it in a section of their page, with their class's mean and the
  build it was computed on. The downloads page gains a group for the tables.
  - **The data:** `bun run mitoport` (`pipeline/mitoport.ts`) fetches the 11 files at the pinned revision, refuses
    any whose SHA-256 is not pinned (the pins were taken from files whose git blob ids matched Hugging Face's tree
    listing), and writes them as parquet to `public/data/mitoport/` without changing a value: empty cells are null,
    one header with spaces gets underscores, and every file is read back cell for cell. `mitoport.json` and a README
    say where each came from. `bun run hf` leaves the folder out.
  - **The claim checked:** the page, the species sections and the README say "none of these follows lifespan" only
    after `lifespanNull()` finds every H12 fit at q ≥ 0.05 and every H9 interval through zero; otherwise the build
    stops. All 316 species are in this build and none is retired.
  - **Tests** (`pipeline/tests/mitoport.test.ts`, `src/lib/mitoport.test.ts`): the parquet against the pinned
    sources cell for cell, the pins, the converter's refusals, the lifespan check's failures, the join by gene, and
    the group medians and class means against the numbers H5 and H12 publish (complex IV's subunits +0.58 against
    +0.03 for the controls; mammals 0.135 and 0.135). Each of 16 deliberate breaks of the code makes a test fail.
  - **The header:** with a seventh menu item the one-row header overflowed the window by 38 px from 1,152 to 1,280 px
    wide; the menu row may now shrink below its content's width and the search box gives way first
    (`src/components/ui/Header.astro`). Checked at 1,152, 1,280 and 1,440 px, and the new pages at 375 px, with no
    horizontal scroll.
- **Round v0.3 reports what the build shows beyond longevity: mtDNA and nuclear subunits co-evolve as whole proteins
  in all four complexes** (2026-11-16). A Results subsection and Supplementary Methods S12.9 read mitoage-pipelines
  H14 (haumea job 6490344, build 0f4e970, tables at 8eeaf6f): in complexes I, III, IV and V the nuclear subunits
  co-vary with the mtDNA-encoded ones as whole proteins (p = 7e-7 to 9e-4 against cytosolic controls), and neither
  side's contact residues nor the pairs across the interface add anything after Holm (smallest adjusted p 0.11,
  complex I's pairs). A Discussion paragraph, "Beyond lifespan", gathers H13, H14 and H15 and the released data.
  References 61-63 (Osada & Akashi 2012; Weaver et al. 2022; Piccinini et al. 2021) checked by title and against
  Crossref; S12.5 no longer lists the residue-level co-evolution as unreported; Table S3 gains the H14 tables.
  Documents only.
- **Round v0.3 is on the co-authors' Drive folder** (2026-11-16, the maintainer: "we have to release it"): the paper and
  the Supplementary Methods as Google Docs, the six figures and Supplementary Table S1, built from 5b2ac14
  (`rounds.py push 0.3`). Tables in the Docs are set at 9 pt by `docs/manuscript/build-docx.ts`, so Table 3's eleven
  columns fit the page without breaking a number or a word; every table was checked in a PDF export of the Docs.

- **Round v0.3 says which RefSeq records are probably wrong** (2026-11-15). Database content gains a paragraph
  on the record audit (mitoage-pipelines H13, rerun on build 0f4e970 as haumea job 6490297, tables at b6af4ed):
  nine near-identical pairs across genera (*Echis coloratus* and *Vipera berus* identical over 11,265 bases; the
  shelduck record a mallard's), a butterfish record nearest a characin, three reverse-complemented vertebrate
  deposits whose GC/AT balance is of the other strand, genes left unannotated; every stated genetic code matches
  its taxon. New Supplementary Methods S16 and Table S4 give the method and every candidate, the Discussion's
  strand paragraph says the vertebrate deposits were checked record by record, reference 60 (Hebert et al. 2003,
  checked against PubMed) supports the 1% threshold, and RM23 holds the follow-ups (flags in the build, the three
  reversed deposits, the annotation gaps, whether to report to NCBI). Documents only.

- **Round v0.3's peptides section reports H15 on the cited build** (2026-11-15). The Results subsection and
  Supplementary Methods S12.8 now cover nine published peptides (humanin, SHLP1-6, MOTS-c, MTALTND4, MTALTCO1,
  MENTSH; references 58 and 59 checked against PubMed by title) on build 0f4e970 (mitoage-pipelines H15, haumea job
  6490249, tables at 72b3eb2): SHLP6, humanin and MOTS-c are kept widely, but no frame is kept beyond open windows
  of its gene, only MENTSH in birds beyond its host's synonymous codons, and the decisive null could not run (under
  20 reading-frame windows per gene). Supplementary Table S3 follows: build 0f4e970, the refreshed Hugging Face
  datasets (mitoage-pipelines 126d237 with the complex IV contact map, mitoage-nuclear-partners 7deb2e0), and rows
  for the record audit (H13) and the peptide tables. Documents only.
- **The reproduction matches the build the manuscript cites** (2026-11-15). mitoage-pipelines aee05c7 applies
  D17's hand-checked gene annotations (the lists copied as data, the patch and gap rules written in Python) and,
  from a fresh data folder, matches Hugging Face revision 0f4e970 in all 5,328,887 values, the 28 alignments and the
  dated tree. Round v0.3 drops its caveat that the reproduction stopped short of the patch.

- **Table 3 and Supplementary Table S1 carry a PGLS column** (2026-11-15, D19): FDR, and p < 0.05 with the same sign for
  the lifespan slope of the phylogenetic regression of D18. Totals: 893 of 4,296; all species 232, mammals 260,
  ray-finned fishes 148, birds 69.
  - **The text:** round v0.3 (working and proposed copies) gains a Results paragraph (the total, 430 with body mass,
    576 with both controls, rejection rates near 5% where nothing passes the FDR except in skates and herrings), one
    sentence in Statistics, two in the Discussion, and Supplementary Methods S10.8.
  - **The numbers:** `docs/manuscript/numbers.ts` counts the column from `docs/analyses/pgls/` and refuses if those
    tables do not match the build. It regenerated S1, whose other twelve columns are unchanged.
  - **Corrections:** "Of those 4,295" now reads 4,296. The PGLS README and S10.8 no longer give an unexamined cause for
    the 30 singular fits with mass, and name the one refused fit without mass.

- **The PIC calibration covers the patched build** (2026-11-15): all species, Aves and Psittaciformes calibrated again
  on revision 0f4e970 (array job 6490100 from f360eea, committed from haumea as 0335977); the other 29 scopes are
  unchanged by the patch. Brownian-motion rates stay in 4.77–5.24% and the shuffled rate in all species at 29.0%, so
  round v0.3's S10.6 keeps its numbers; `docs/PIC_CALIBRATION.md` gives the three rows and the run.

- **The reproduction, the audit and the sources snapshot cover the EURING birds** (2026-11-15). mitoage-pipelines
  (bb5d70d) reads the EURING PDF with its own parser and, from a fresh data folder, matches the build with the
  EURING birds (Hugging Face f75bdc9) in all 5,328,755 values, the 28 alignments and the dated tree; it does not
  apply D17's gene patch yet, which round v0.3 now says. The Python audit reads the list through `pdftotext` and
  its cross-check agrees on all 1,422 new species (`docs/BUILD2_CROSSCHECK.md` regenerated); its scripts stay
  unpublished. The sources snapshot `longevity-genie/mitoage-build2-sources` is at revision a762151 with the 2,250
  tree answers (the 20 for the new birds byte-identical to the pipeline's cache); it does not copy the EURING PDF,
  which the Internet Archive keeps and which states no licence.

- **Round v0.3 cites the patched build** (2026-11-15, the maintainer: "Move v0.3 now"): Hugging Face revision 0f4e970,
  `dna-seq/mitoage` 03c0949, in the opening note, Data availability and reference 40. Materials and methods say how a
  missing protein gene is handled (flagged with its reason; the parrot's ND6 added). The numbers that move: the funnel
  5,441 / 4,296 / 3,025 (900, 550, 393, 535 unchanged), Table 3's all-species PIC 566 and Aves p < 0.05 687, the
  AnAge-only and sign-flip counts, S3's orientation and major-arc counts, the changelog's 14,429 rows, Figure 5B's 495;
  Supplementary Table S1 rewritten (`numbers.ts --s1`), Figures 1 and 2 redrawn and Figure 5 recaptured. The
  mitoage-pipelines analyses ran again on the patched build (haumea job 6490079, code of 2ee27a1; `results/nd6-patch/`
  at fbb3798 there): birds 382, 340 cherries from 1,372 species, the bird contact result −0.016 (q = 0.17); the same tests
  pass and H11 is byte-identical. `docs/manuscript/NOTES.md` lists every change.

- **PGLS over every lifespan test, from haumea** (2026-11-15, D18, RM22): array job 6490080 from f360eea, tables in
  `docs/analyses/pgls/`. At λ = 1 it reproduces the table's contrast p value on all 15,906 tests.
  - **Totals:** 893 of the 4,296 FDR-passing correlations pass PGLS with the same sign (the contrast t test's
    "Both": 900); 430 pass with body mass in the model (PIC + mass: 393).
  - **Different tests behind the totals:** mammals 260 against 164, all species 232 against 292, ray-finned
    fishes 148 against 221.
  - **Null scopes:** where nothing passes the FDR across species, PGLS rejects about 5% (Chondrichthyes 75 of
    1,368, against 585 for the contrast t test), except Rajiformes (12.6%) and Clupeiformes (22%).

  How it enters Table 3 is the maintainer's to decide; the manuscript is unchanged.

- **The published cybrids against our contact scores** (2026-11-15, RM11, H16): `docs/ANALYSIS_FINDINGS.md` gains
  H16. Its code, measurement table and result tables are in `dna-seq/mitoage-pipelines` at 0b1c5e8 (`mitoport
  cybrid`, `results/h16/`). The ROADMAP's RM11 no longer lists the calibration as open and names the interface
  energy as the next step.

- **PGLS with Pagel's lambda for every lifespan test** (2026-11-15, D18, RM22). Three new files:
  - `pipeline/lib/pgls.ts` fits it as contrasts on the λ-scaled tree, pruned to the species fitted.
  - `pipeline/pgls-table.ts` fits each test of the table as feature ~ log10 lifespan, and once more with log10
    body mass added.
  - `pipeline/pgls-table.sbatch` runs it on haumea, one array task per scope.

  `pipeline/tests/pgls.test.ts` checks it against a dense GLS written in the test, against the table's contrast
  tests at λ = 1, and for the likelihood maximum. Each check was confirmed by breaking the code it guards. On
  Primates the run reproduces the table's contrast p value at λ = 1 on all 204 tests.

- **mitoage-pipelines' hypotheses record matches round v0.3** (2026-11-15): its `docs/HYPOTHESES.md` gives the numbers
  of the build with the EURING birds (H11 at 500e1d2, H1, H2, H7 and H12 at 35ae7ae), and `docs/manuscript/NOTES.md`
  no longer lists it among what describes the build before.

- **The MCP server is pinned to the patched build** (2026-11-15): `mcp/src/dataset.ts` names Hugging Face revision
  0f4e970 and the SHA-256 of its `mitoage.sqlite`; the server's own download code fetched the file at that revision
  and accepted its hash, and the parrot's ND6 is in it. npm still serves 0.1.0 until an `mcp-v*` tag releases this.

- **The provenance of Hugging Face revision f75bdc9 is recorded** (2026-11-15, under D9): the build with the EURING
  birds, packaged on haumea from fb54cec (Slurm job 6489879) and uploaded from a session on the maintainer's
  instruction, 78 files checked against the hub. Round v0.3 cites it; the MCP server is still pinned to c525adb.

- **The Hugging Face mirror carries the patched build** (2026-11-15, D17): revision 0f4e970 of
  `longevity-genie/mitoage`, uploaded from the session on the maintainer's instruction, every file checked against
  the local copy. Round v0.3 still cites f75bdc9 and the MCP server c525adb.

- **Round v0.3's cluster numbers come from the build with the EURING birds too** (2026-11-15). The PIC calibration
  ran again for all 32 scopes (array job 6489844 from fb54cec, committed from haumea as b6c6ec6): the 28 scopes the
  birds do not enter keep every observed value, the shuffled-lifespan rate in all species is 29.0% (was 29.1%), the
  Brownian-motion rates 4.77–5.24%. The mitoage-pipelines analyses ran in one job on the build before and after the
  birds (`slurm/manuscript-rerun.sbatch`; `results/euring/` at e1b862b there); the run before reproduces the published
  tables. Birds go from 379 to 381, bird maturity follows seven or eight features (was six or seven), the column screen
  has 5,262 mammal tests (the realignment moved its columns; the same two pass), and the reptile contact divergence of
  H12 passes at q = 0.046 (was 0.052) with no reptile added, which the text reports and does not claim. Two corrections:
  292 live birds have a maturity age (296 counted retired records), and S10.6's "3,958" rows were 2,132 the cluster
  fills alone plus 1,826 neither side computes. Both runs read `public/data/` of fb54cec, byte-identical to
  Hugging Face revision f75bdc9, which the round pins. `docs/manuscript/NOTES.md` lists what still describes the build
  before EURING: the reproduction, the audit, the Hugging Face sources mirror and mitoage-pipelines' `docs/HYPOTHESES.md`.

- **Every protein gene a species lacks now says why, and the African grey parrot gains its ND6** (2026-11-15, the
  maintainer: "Yes, fix the gaps"). 26 live species lacked one of the 13 protein genes, silently. The records were
  read one by one:
  - *Psittacus erithacus* (NC_027847.1) has an intact ND6 its record does not annotate, complement(17376..17891)
    between tRNA-Pro and tRNA-Glu, where birds carry it, reading like the Amazon parrot's ND6. The build adds it from
    `pipeline/sources/gene-annotation.ts`, logs it in the changelog (`diff_class` annotation_patch) and flags the
    species `gene_annotated_by_mitoage:ND6`. A patch is refused if the record ever annotates the gene itself, or if
    its location is not one open reading frame ending in a stop (`pipeline/lib/gene-patch.ts`). The genome tables,
    the extended features and the alignments all read it.
  - The other five are not annotation gaps and stay out, each with a flag giving the reason: the tuatara's ND5
    and the icefish *Chionodraco myersi*'s ND6 are not in their records' sequences (both records say so); the
    *Homarus gammarus* record is incomplete and has no ND2; the Pacific golden plover's CYTB and the great crested
    grebe's ND1 are marked by their records as frameshifted (`gene_absent_from_record`,
    `gene_frameshifted_in_record`).
  - ATP8 in 18 bivalves (`gene_not_annotated`, not searched) and in both nematodes (`gene_lost_in_lineage`,
    Okimoto et al. 1992).
  - A missing gene with no recorded reason is flagged `gene_unexplained_absence` and listed for review, and
    `validate.ts` fails when a live species lacks a gene that no flag names. The site shows each flag as a sentence.
  - Tested on the real records from the pinned RefSeq release, and each test checked by breaking the code it
    guards.
  - The rebuilt data differ from the committed build only in the parrot's rows (one ND6 feature, its region stats,
    codon tables and protein features, one changelog row) and in the 26 flags. `bun run align` with MAFFT v7.526
    changes the ND6 alignment alone (2,324 sequences); the other 26 files are byte-identical. A few correlation
    counts move by one to five (`docs/manuscript/NOTES.md` lists them; round v0.3 pins Hugging Face revision f75bdc9, which predates the patch). The
    Hugging Face mirror is not re-uploaded (D6: by hand).

- **Round v0.3 pins the build with the EURING birds** (2026-11-15): Data availability and reference 40 name Hugging Face
  revision f75bdc9 (its data files match `public/data/` at 725da08 byte for byte) and the build commit 725da08, in
  place of c525adb and 84ba6f7, which describe the build before EURING.

- **Round v0.3 reports the peptides encoded inside mtDNA and lists every download** (2026-11-15). A Results
  subsection, "Peptides encoded inside mtDNA", gives H4's pilot (humanin, SHLP6, MOTS-c, MTALTND4: frames open in
  21% to 89% of mammals, none kept more widely than random open windows of its gene), with references 54 to 57
  checked against PubMed by title; Supplementary Methods S12.8 gives the test and the mammalian table, and S12.5
  no longer lists the peptides as unreported. New S15 and Supplementary Table S3 list each download (site `/data/`,
  the seven Hugging Face datasets and two tables still only in the repositories) with its revision, and Data
  availability names the data reusable beyond lifespan (embeddings, structures, the complex IV contact map, the
  peptide frames). The pilot's numbers are from `longevity-genie/mitoage-pipelines` b9be61a; H4's "start codon in
  every vertebrate" for SHLP6 is 2,189 of 2,191. Documents only.
- **The PIC calibration's per-scope table is made by code** (2026-11-15). `bun run pipeline/pic-calibration.ts summary
  <dir>` writes `docs/analyses/pic-calibration/summary.tsv` from the scope TSVs of a cluster run; on the first run it
  reproduces the committed table except one rounding (Bivalvia's Brownian-motion share, 5.21 against 5.20, from a test
  without replicates that the first summary counted as 0). Tested on rows of the real run
  (`pipeline/tests/pic-summary.test.ts`), each test checked to fail when the code it guards is broken.

- **A plan for the analyses the v0.3 skeptic asked for** (2026-11-15, `docs/REVIEW_ANALYSES_PLAN.md`, RM22).
  The analyses are calibrated counts (chance bounds from the PIC calibration, a phylogenetic permutation, PGLS
  over the table), power (simulation on the tree per scope, bounded against inconclusive losses, the retests'
  detectable effects against the published ones) and a waterfall from release 1 to Table 3 on the 903 shared
  species. Each comes with the place it runs and how its outcomes will be read; nothing has run yet.

- **Round v0.3's numbers come from the build with the EURING birds** (2026-11-15). `docs/manuscript/numbers.ts`
  recomputes every number the manuscript takes from a build (counts, Table 1, the funnel, Table 3, the S10.7 counts,
  the tree, the strand and feature coverage) and writes Supplementary Table S1 (`--s1`); on the build before EURING
  it reproduces what the text printed, and the diff against the new build gave every change: 2,344 species, the
  funnel 15,906 / 5,436 / 4,295 / 3,023 / 900 / 550, and 19 codons instead of 20 passing all three controls in all
  species (UGC drops out, so six synonymous pairs, not seven). EURING is cited as reference 53. Figures 1 and 2 are
  redrawn, Figures 3 to 5 recaptured (the species list needs a 1,390 px viewport since the GC/AT-balance headers).
  The cluster analyses, the PIC calibration of the four bird-affected scopes, the reproduction and the audit still
  describe the build before EURING; the text says so for the last two, and `docs/manuscript/NOTES.md` lists all four.

- **The EURING bird longevity list is read, from the Internet Archive's copy** (2026-11-15, D15). euring.org
  shows a maintenance page, so the pinned input is the archive's capture of `EURING_longevity_list_20230901.pdf`
  (same digest from 2023-12-16 to 2026-10-11, md5 pinned). `pipeline/lib/pdf-text.ts` reads the spreadsheet-exported
  PDF with `node:zlib` and refuses what it cannot decode; `pipeline/sources/euring.ts` parses 776 records of 399
  species, tested on the real file and checked by breaking the code each test guards. 9 European birds join build 2
  (2,344 species, `default` 2,211), all placed in the dated tree; the alignments are rerun with MAFFT v7.526 for
  2,325 live species. The 26 USGS birds keep their values and lose the `lifespan_provisional_euring_not_retrieved`
  flag, which no longer exists. RM5 is closed. The manuscript's v0.3 numbers still describe the build without
  EURING (`docs/manuscript/NOTES.md`).

- **The v0.3 manuscript says what the new website adds over the 2016 one** (2026-11-15, the maintainer: "in the
  manuscript you should somewhere also praise our UI features"). A paragraph closing "The website and interface"
  compares the two sites, from both visited the same day: the 2016 site's fixed tables, no charts, tree or alignments
  and a 1,024-pixel layout, against tables that sort, filter and download what they show, charts that follow their
  table, the plot explorer, the tree, the alignments, linkable views and a layout that fits a phone. One sentence in the
  Discussion's first paragraph says the same; `mitoage2.proposed.md` carries both, and NOTES.md where each claim comes from.

- **The site says GC/AT balance, not skew** (2026-11-15, D14): labels, table columns, chart axes, feature names
  ("GC balance of ND6"), page text, the README and the MCP server's tool descriptions call (G−C)/(G+C) and
  (A−T)/(A+T) the GC balance and the AT balance; the About page notes the usual name, skew. The data files, the CSV
  exports and the plot URLs keep `gc_skew`, `at_skew` and `gcSkew:` as identifiers, and the plot explorer's search
  still finds "skew". The supplement names the columns instead of saying the site calls it skew.

- **The manuscript says GC/AT balance, not skews** (2026-11-15, the maintainer): round v0.3 and its supplement
  call (G−C)/(G+C) and (A−T)/(A+T) the GC balance and the AT balance, defined once as "often called the GC and AT
  skews"; the supplement notes that the data files, the site and release 1 keep the name skew. The site and the
  data files are unchanged.

- **The v0.3 manuscript no longer talks about EURING** (2026-11-15). Its Materials and methods said birds take
  EURING then USGS values and that EURING could not be retrieved, and an author note repeated it; no EURING value
  is used, so the text now says the 26 birds take USGS ringing records, and the note is gone from `mitoage2.md`
  and `mitoage2.proposed.md`. The supplement (S1, S4) still records the source as not retrieved; RM5 stays open.

- **A new abstract for round v0.3** (2026-11-15, the maintainer): it opens with the question, names what the
  rebuild found (half of the original species changed, one in five correlations survives contrasts, published
  relationships not detected, the mammalian GC signal of the slow life history) and no longer mentions strand
  skews or the sign-flip count, which stay in the Results, Table 3 and the Discussion. 199 words.

- **The manuscript names www.mitoage.info as the site, with where it is now** (2026-11-15, the v0.3 run's decision
  D14): the Results and Data availability give [www.mitoage.info](https://www.mitoage.info) and, until that address
  moves from the 2016 site, https://just-dna.life/mitoage/, so co-authors reading round v0.3 can open the site.

- **The title page names the corresponding author's email and HEALES's city** (2026-11-15, the v0.3 run's decision
  JA-8): round v0.3 now reads "\* Corresponding author: robi.tacutu@gmail.com.", as the maintainer gave it, and
  affiliation 4 reads "HEALES (Healthy Life Extension Society), Brussels, Belgium", from heales.org's contact page
  ("Heales vzw – asbl, 18 rue Jules Delhaizestraat, 1080 Brussels"; the page names no country).

- **Table 3 shows the sign-flip count beside the t test** (2026-11-15, D13): a "Both (sign-flip)" column in Table 3
  and Supplementary Table S1 of round v0.3 (533 of 4,299 over 32 scopes), from the published correlation table;
  the t-test counts stay the headline, as D10 decided.

- **TimeTree's redistribution terms: left as they are, by the maintainer's choice** (2026-11-15, D12). The
  conflict the v0.3 run found (PF-1) is recorded with the alternatives set aside; nothing changed in the manuscript
  or the published files.

- **Round v0.3 of the manuscript, revised by a full improve run** (2026-11-15, run `20261115T132217Z-c1672440`,
  not in git). `docs/manuscript/v0.3/` is opened from v0.2 (which is with the co-authors) and carries 186 recorded
  edits: the review stages' corrections, prose edit, deslop, story and adaptation to NAR. Two errors of the earlier
  text are corrected on the code (the rate test does correct for multiple hits; its genetic code is the one the
  three species share), the all-species survivors are stated exactly (5 and 1 of 27 skews, 6 of 16 codons), three
  supplement citations get their right authors, and H11 and H12 get Supplementary Methods S12.6 and S12.7.
  `mitoage2.proposed.md` is the run's corrected version; the authors' decisions are in its dashboard
  (`docs/manuscript/NOTES.md`, "Round v0.3").

- **The MitoAge 2 manuscript is kept in rounds** (2026-11-15): the manuscript, its figures with their scripts and
  the Supplementary Methods move into `docs/manuscript/v0.2/`, the folder the manuscript-skills plugin releases to
  the co-authors' Google Drive folder (`rounds.py`); the next round is a copy of it. `docs/manuscript/NOTES.md`
  stays above the rounds. The figure scripts find the build one level deeper and redraw Figures 1 and 2 byte for
  byte; the README's manuscript section describes the current round.

- **The manuscript is set for a regular Nucleic Acids Research article, and reports what survives the stricter
  tests** (2026-11-15). Materials and methods moves back before the Results and the abstract is one paragraph of 200
  words without the URL, as NAR asks. The all-species skews and codon usage, which pass the three controls one at a
  time, do not survive ancestry and body mass together or the sign-flip test; mammalian base composition does, and a
  new Results subsection and Table 4 show it following the slow life history as a whole (H11), not in birds. The
  structural tests of H12 (complex IV contacts, hydropathy) join the retested relationships; Kulaga et al. 2021 and
  Revell 2009 are cited. `docs/manuscript/NOTES.md` gives the source of each new number.

- **The manuscript states two limits the review raised (D14)** (2026-11-15): the relative-rate test's
  uncorrected Nei–Gojobori counts may bias it towards the null (Discussion), and estimated AnAge ages of wild
  animals stay in the default dataset while FishBase growth-study ages leave (Materials and methods). No
  analysis was rerun. `mitoage2.proposed.md` again equals `mitoage2.md`.

- **The manuscript's supplementary material has its own folder** (2026-11-15): `docs/manuscript/supplementary/`
  holds the Supplementary Methods (`mitoage2.supplementary.md`), Supplementary Table S1
  (`supplementary_table_S1_scopes.csv`) and the supplementary figures (`supplementary/figures/`, now Figure
  3—figure supplement 1), so `docs/manuscript/figures/` holds only the paper's own figures and the scripts that
  draw all of them. `capture-figures-3-4.ts` writes the figure supplement there; the image link in
  `mitoage2.md` and the paths in NOTES.md follow.

- **Lifespan with and without body mass, side by side** (D11, 2026-11-15): `correlations.parquet` carries
  `pic_mass_r` and `pic_mass_p_value` on every lifespan row of both datasets, the contrast correlation with
  log10 adult weight partialled out (`partialContrastCorrelation`; `picContrasts` now carries an optional third
  trait through the same recursion). It reproduces the cluster run's `mass_r` to 5 × 10⁻⁹ in all 11,946 rows both
  compute. Table 3 and Supplementary Table S1 gain a "PIC + mass" column (393 of the 4,299 FDR-passing
  correlations in `default`, 374 of 4,068 in `anage_only`); the Results, Methods and Discussion say so, and
  Methods now also names the sign-flip p value. The funnel (896, 547) is unchanged. Four new tests, each checked
  by breaking the code it guards (mass not carried through the weighted mean, a missing mass ignored, the
  partial formula, df m − 1). Supplementary Methods S10.6, S10.7 and S14 follow.

- **Supplementary Methods S10.6 reports the contrast test's checks** (2026-11-15): the match with `ape::pic`,
  the calibration (exact under Brownian motion in all 32 scopes, 22–33% rejections with lifespan shuffled in
  the fish scopes), the single sister pairs that dominate those scopes, the Garland diagnostic, the
  `pic_signflip_p` column beside the t test (1,253 and 533 "Both" against 3,008 and 896; D10 keeps the t test
  for every count), and the contrast result with body mass partialled out from the cluster run. S10.7 lists
  the sign-flip counts, S11 and S14 follow. The manuscript's counts are unchanged.

- **`correlations.parquet` carries a sign-flip p value for the contrast test** (2026-11-15). New column
  `pic_signflip_p`, beside `pic_p_value`, on every lifespan row of both datasets (null for other traits, as
  `partial_r` is): the p value of the same contrast correlation from up to 9,999 random sign flips of the
  contrast products, with a sequential stop (Besag & Clifford 1991). It does not assume normal contrasts of
  equal variance, which the fish scopes violate (`docs/PIC_CALIBRATION.md`). `default`: 1,253 of 15,904
  lifespan tests below 0.05 against 3,008 for the t test, and 533 "Both" against 896; the t test remains the
  published test (D10). The site build takes about 40 s longer. Existing
  columns are unchanged; the SQLite copy picks the column up at the next `bun run sqlite`. Code:
  `picContrasts`, `contrastCorrelation` and `signFlipPValue` in `pipeline/lib/stats.ts` (`picFast` now
  calls the first two), tested against exact enumeration of every sign pattern.
- **The manuscript has a Discussion and reads as a line of reasoning** (2026-11-15). For the reprioritized
  venues (eLife, Life Science Alliance and MBE share Introduction, Results, Discussion, Materials and methods),
  the Conclusion became a Discussion that carries the caveats taken out of the Results, the published claims
  retested and what comes next; Materials and methods moved after it, unchanged; the Introduction and each
  Results subsection run from the question to the test, the finding and what it means. The skews, contrasts,
  scopes and the four survivor counts are explained where first met. No number or citation was dropped
  (`docs/manuscript/mitoage2.md`, `mitoage2.proposed.md`; `docs/manuscript/NOTES.md`, "Restructure").

- **The contrast t test stays the published PIC test** (2026-11-15, D10): the maintainer keeps
  `pic_p_value` and the counts 3,008 / 896 / 547 rather than the sign-flip test's 1,255 / 531 / 336, with
  the fish scopes' known excess recorded as the accepted cost.

- **The contrast (PIC) test is checked: the code is right, its p values are not calibrated on these data**
  (2026-11-15, `docs/PIC_CALIBRATION.md`). `pipeline/pic-calibration.ts`, run on haumea from commit 0d67d1e
  (Slurm jobs 6486136 and 6486181), reproduces R `ape::pic` (same contrasts, same r and p) and every
  `pic_r` of the table, and rejects 4.75–5.30% in all 32 scopes when lifespan is Brownian motion on the
  dated tree. The excess in the fish scopes comes from one sister pair per scope carrying most of the
  lifespan contrasts' variance (*Dipturus trachyderma* / *Zearaja nasuta*, *Alosa sapidissima* /
  *A. alabamae*); shuffled lifespans are rejected 22–33% there. A sign-flip test gives 1,255 PIC-significant
  tests instead of 3,008, and 531 of 4,299 "Both" instead of 896. No pipeline change: the choice of test is
  the maintainer's. Per-test results in `docs/analyses/pic-calibration/`.
- **Supplementary Methods for the manuscript** (2026-11-15): `docs/manuscript/mitoage2.supplementary.md`,
  sections S1 to S14, the build and the worked analyses as a flow of decisions with their reasons, rejected
  alternatives, assumptions and unknowns, each rule sourced to its file in a hidden comment. It defines every
  feature family precisely enough to recompute, gives the contrast computation step by step, says what each
  count of the Results requires (15,904 / 4,299 / 896 / 547 against 496 and 291), and sets out what the build's
  three checks cover: the independent reproduction covers neither the extended-feature tables nor the
  correlations. The manuscript points to its sections from Methods, the worked analyses and the MCP paragraph,
  and Table 4 moves there as Supplementary Table S2 (decision D7). Prose-edited and deslopped; S14 lists what
  the authors must still supply. `docs/manuscript/NOTES.md` has a section on it.

- **The manuscript's Data availability names the Hugging Face collection** (2026-11-15), after the two GitHub
  repositories, as reference 44 (`docs/manuscript/mitoage2.md`).

- **A MitoAge collection on Hugging Face** (2026-11-15): [longevity-genie/mitoage](https://huggingface.co/collections/longevity-genie/mitoage-6af952ac7256661d479577a5)
  gathers the build and the six datasets of the analyses, each with a one-line note; the README links it.

- **The per-residue embeddings and the predicted structures are on Hugging Face** (2026-11-15), so the ESM
  side of H5's interface test and H10's structural check rerun from public data: the per-residue ESM-2 650M
  embeddings of both partners (7.7 GB) in `longevity-genie/mitoage-embeddings` at fc70053, the 806 ESMFold2
  structures (150 MB) in the new `longevity-genie/mitoage-structures` at 8e5cfdc, both the files the published
  runs read (the residues' SHA-256 on the hub equal the cluster's; the structures download byte-identical).
  `dna-seq/mitoage-pipelines` (aa2e3ed) fetches them with `download prepared --topic residues` and `--topic
  structures`. `docs/ANALYSIS_FINDINGS.md` says so in H5 and H10.

- **A second journal selection and a second, independent panel on the revised manuscript** (2026-11-15,
  runs `20261115T001950Z-ea39ab48` and `20261115T054110Z-dac824e9`, not in git). The selection drops NAR's
  annual Database issue as the first choice (next open issue January 2028, results cut) for a bioRxiv preprint
  and eLife Tools and Resources, then MBE Resources or Database (Oxford). The panel, three referees and three
  readers each on Claude and Codex, judged the paper for eLife: three major and three minor revisions against
  five and one before the revision; the stale figures, the quality-label rule and the out-of-scope objection
  are gone, and the contrast test's calibration, strand orientation and the reach of the reproduction remain.
  Its 29 text fixes are proposals only; `docs/manuscript/NOTES.md` lists what waits on the authors.

- **The cluster analyses are reproducible from `dna-seq/mitoage-pipelines`** (2026-11-15, its commit
  f2006a9). The one-off cluster scripts behind H3's Coevol run, H5's residue-level test, H9 and H10 are now
  commands there (`download pdb`, `mitoport contacts|burial|iface-align|iface`, `structure within|fold|msa`,
  `longevity coevol|coevol-read`), with tests, and its `docs/HYPOTHESES.md` carries the same entries as
  `docs/ANALYSIS_FINDINGS.md` again. Rerun on the cluster against the first run's files: byte-identical
  contact map, sites, selections, dated tree and Coevol inputs, and the same coupling, lifespan,
  within-species and structural-alignment tables; on freshly made nuclear alignments MAFFT's two-thread runs
  differ in 2 of 62 and move one protein's coupling (UQCRQ, +0.565 to +0.572), which changes no group median.
  Not rerun: the folding and the Coevol chains. Two numbers of the hand-off corrected while checking: the build
  has 2,290 species with all 13 proteins, not 2,309, and folding them all is about 120 GPU-hours, not 150.
  The ESS figures of the Coevol entry are now read from the run's own `tracecomp.contdiff`.

- **The cluster analyses of mitoport's interface and of structural alignments, brought in; RM13 closes**
  (2026-11-15). Another agent (Claude Science) ran them on `haumea` on 2026-11-14 and 15 and nothing had
  reached this repository. Their result tables are now in `docs/analyses/cluster-2026-11-15/` (seven TSVs,
  byte-identical to the cluster's, with a README giving each one's cluster path, the scripts and logs, and
  the SHA-256s). They were not rerun here; their numbers were recomputed from the tables, and five of the
  hand-off's statements were corrected against the files: column occupancy at the contacts has median 1.000
  but is not full everywhere (290 of 298 at 0.99 or above); the coupling covers 87 to 182 mammals per
  protein, not 166 to 183; the exposure contrast is contact against the non-contact non-control residues;
  the ESM distance does give a small nuclear-side interface excess (+0.051, p = 0.0096, uncorrected) where
  the sequence distance does not; the lifespan mismatch is against the consensus residue, not human.
  `docs/ANALYSIS_FINDINGS.md`: H5 gains the residue-level test on complex IV (the group contrast
  reproduces, the interface prediction fails: a whole-protein coupling, not compensation at contacts); H9,
  lifespan on the contact mismatch, a bounded null (1,373 species, 95% interval [−0.050, +0.002] log10
  years per SD); H10, the structural-alignment check, agreement with MAFFT at median 0.9997 in 62 mammals
  and about 120 GPU-hours to fold every species; H3 gains Coevol's numbers, marked provisional because its
  chains had not converged. Roadmap: RM13 is done, with the limit that it covered mammals only; RM11
  records the interface result and that its stop rule is reached for the contact-residue branch; RM17
  names `SITES.tsv` as its per-residue table, for complex IV only; RM12 records Coevol as unconverged.

- **The plot explorer offers the 157 extended mtDNA features** (RM19, 2026-11-15). Each has a label, a
  short axis name, a unit and a family in the hand-built catalogue (`src/lib/explore/variables.ts`):
  fourfold sites (gene sense and heavy strand, % of fourfold sites), protein hydropathy (GRAVY, no unit),
  and repeats and structure (pairs, counts or bp); none defaults to a log scale, as no composition feature
  does, since the counts include zeros. `major12` is labelled "All but ND6" and sits after "All
  protein-coding" in the fourfold regions; `major_arc` sits after "Whole genome" in the repeat regions. The
  picker gains two tabs, "Fourfold sites" and "Repeats", and GRAVY joins the amino-acid grid it is computed
  from; the Strongest correlations panel gains the same two filters. Its intro and its "How to read" note
  now take the feature count and the number of tests from the data (1,414 for maximum lifespan in all
  species) instead of the literal 1,257, and no row shows a raw key. `explorer.json` is unchanged at
  2,675,901 bytes (RM2): the extended features load from 17 per-region chunks,
  `/compare/plot/values/{region}-ext.json` (130–150 kB each, 2.4 MB in all), fetched only when plotted.
  The build now fails if the catalogue and the pipeline's feature list differ at all (the RM19 exclusion
  is gone), or if `explorer.json` and the chunks disagree on where a feature's values are. The live
  statistics' sentence no longer lowers a label's first letter when it is a base or a symbol ("U at
  fourfold-degenerate sites", "G-quadruplex motifs"). Manuscript
  Figure 5 recaptured with `capture-figure-5.ts`; its legend's numbers checked against it.

- **The manuscript, reviewed and corrected in a full manuscript-improve run** (2026-11-15, run
  `20261115T001950Z-ea39ab48` under `data/cache/manuscript-reviews/`, not in git). Seven review stages,
  six simulated referees and six readers (each once on Claude and once on Codex) and an independent
  re-check; every correction that needed no decision of the authors is applied to
  `docs/manuscript/mitoage2.md`, recorded edit by edit, and the decisions that remain are in
  `docs/manuscript/mitoage2.dashboard.html`. The author list and affiliations are in. Figures 1 and 5
  showed the build before the extended features (1,257 features, not 1,414) and are redrawn from the current
  build by scripts now kept beside them (`docs/manuscript/figures/figure-1-controls.ts`, which refuses to draw
  when a count differs from Table 3, and `capture-figure-5.ts`). Panel 5B still shows the explorer's stale
  feature count and two raw feature keys until RM19 lands. Every number in Tables 1–3 and S1 recomputed from
  the build; the text fixes include the inverted-repeat result against its source (18), the methionine result
  narrowed to mammals (31), the unpublished npm package, the AnAge licence (CC BY 3.0), the extended
  features described in Methods, and an Abstract of 198 words with the references in NAR style and their DOIs.

- **Build 2 uploaded to Hugging Face with `mitoage.sqlite`, and the MCP server pinned to it** (D9):
  dataset revision `c525adbff8c12b19981fdada7f1615c2559b7140`,
  the file 113,618,944 bytes, SHA-256 `b4f7dd75f5b11321ef8131c669d179ba928023ae4a71fd880dabd842ad11363f`,
  checked against the hub's own LFS digest. `mcp/src/dataset.ts` names all three, so `npx mitoage-mcp`
  now downloads and runs with nothing set; verified from an empty cache, which fetched the file,
  matched the digest and answered. `cacheDir` follows `XDG_CACHE_HOME` only when it is absolute: a
  relative value would put 114 MB under whatever directory the client started the server in, and
  whether a copy was cached would depend on the working directory rather than on the pin.

- **An experimental MCP server, `mcp/`, published as `mitoage-mcp`** (D8): the build as tools for a
  language-model agent, over stdio. `bun run sqlite` writes `out/hf/mitoage.sqlite` (114 MB, one table
  per download plus the correlations, each table checked against the parquet it came from by row count
  and by per-column sums); the server opens one such file, downloaded once from a pinned revision of
  the Hugging Face dataset and cached, or named by `MITOAGE_DB`. Seven tools: `build_info`,
  `search_species`, `species_profile`, `correlation`, `rank_features`, `region_summary` and a read-only
  `query`. No tool returns a correlation coefficient on its own: each carries its q-value, the partial
  correlation on body mass, the correlation on independent contrasts, the filters of its dataset and a
  verdict that uses the manuscript's Table 3 definitions, and that says "not assessed" for a control
  that was never computed. The package is released by a `mcp-v*` tag
  (`.github/workflows/mcp-release.yml`), never by a push to `main`, and the workflow refuses to publish
  while the dataset revision is unset. The manuscript describes it, as experimental, in "Data access
  and versioning".

- **Species with no name at a rank form no scope** (IC-8). `buildScopes` grouped species on a blank rank
  key, so the 41 species whose order is unknown were tested together as if they were an order: a scope of
  204 lifespan tests that is not a taxon. They now join no scope at that rank, which leaves 32 scopes and
  15,904 lifespan tests in the default dataset. `docs/BUILD2_REPORT.md` is regenerated on the new table.
- **The manuscript's numbers are rebuilt on the committed feature catalogue.** Its funnel was computed
  before the repeat, motif, fourfold and hydropathy features joined the catalogue at `e3d99b2` and so
  shared the Benjamini-Hochberg pool, and no longer matched the build it cites. Table 3, the Abstract, the
  Results text and the legends of Figures 1, 2 and 5 now read 15,904 / 5,439 / 4,299 / 3,008 / 896 / 547,
  with 481 of the 547 keeping the sign of the correlation across species. Every per-feature result is
  unchanged.
- **The Table 3 note no longer blames near-zero branch lengths** for the clades that over-reject on
  contrasts. Measured on the dated tree: 54 polytomies costing 75 degrees of freedom in all, and only 12 of
  2,229 contrasts standardised by a daughter-variance sum below 1 Myr. The rejecting contrasts are not
  sign-biased; they are heavy-tailed (|contrast r| averaging 0.43 in Chondrichthyes against 0.09 across
  species). The fix to run is a permutation null and PGLS with Pagel's lambda, not a change of tree
  (IC-9, PR-3). `docs/manuscript/NOTES.md` Q5 is rewritten with the measurements.
- **A result for the invertebrates** (ST-3): the bivalves are the only non-chordate scope large enough to
  test, none of their 1,331 correlations passes the false discovery rate (smallest q = 0.13), and no
  non-chordate has a recorded adult weight. **Supplementary Table S1** lists all 32 scopes (PR-12).
  AnAge build 15 cites de Magalhaes 2024 beside the 2018 paper (RF-5), and the data and software sources
  have citations 38-42, their DOIs to be minted at revision (RF-4).

- **Extended mtDNA features, in the site's feature catalogue** (D7): fourfold-degenerate site composition in
  gene sense and heavy-strand notation, Kyte-Doolittle hydropathy, the major arc between the replication
  origins, annotated control regions, perfect direct, inverted and mirror repeats, non-B DNA motifs
  (G-quadruplexes, homopurine and homopyrimidine tracts, homopolymers, di/tri/tetranucleotide tandem repeats)
  and the repeat pairs bridging the ATP8-COX3 and ND5-CYTB spans that flank most human mitochondrial deletions.
  `pipeline/lib/motifs.ts`, `pipeline/lib/repeats.ts` and `pipeline/steps/extended.ts` compute them from the
  cached RefSeq records; the build commits `mtdna_structure.parquet` (2,335 rows) and
  `protein_gene_features.parquet` (34,860 rows), and the site derives 157 features from those tables, taking
  the catalogue from 1,257 to 1,414. They are correlated like any other feature, so the false discovery rate
  now runs over the combined set. The plot explorer does not offer them yet (RM19): `isExtendedFeature` excludes
  them from its payload and from the build-time catalogue check, in one place both read, so `explorer.json` is
  unchanged at 2,675,901 bytes. Every previously committed output - species, region stats, codon usage, genome
  features, lifespan observations, changelog and `src/data/generated/` - is byte-identical.
  Checked against an independent Python implementation on the 884 species whose RefSeq record is byte-identical
  in both runs: the quadruplex, tract and homopolymer counts agree exactly, and the tandem-repeat counts differ
  only as the shorter-period rule predicts.

- **H7 and H8 in `docs/ANALYSIS_FINDINGS.md`**, following `docs/HYPOTHESES.md` of mitoage-pipelines at
  6149fa1. H7: substitution rates against lifespan by the relative-rate test on 339 sister pairs of the
  dated tree, with dN and dS as Nei-Gojobori counts in each species' own mitochondrial code; nothing
  survives on the concatenated genes under any of four normalisations, and the four single-gene tests that
  pass q < 0.05 of 655 disagree in sign. H8: the mtDNA motif, repeat and contact-zone features the pipeline
  now writes, against lifespan in H1's model; one test of 131 passes (reptile G-quadruplexes, q = 0.027),
  and the mammalian G-quadruplex result an exploratory run had reported does not reproduce on the
  database's own features and the default dataset (q = 0.66). H8's control could not be run at all, which
  opens RM18: no record in the build states its sequencing technology, so the long-read-only replication
  the mitoVGP and MitoHiFi reports call for is "not assessed" rather than negative. Documents only.- The manuscript draft's worked example reports the H1 rerun on the dated tree (mitoage-pipelines da0c112): in 604 mammals of the default dataset no amino acid passes a 5% false discovery rate once base composition is in the model (threonine q = 0.12, cysteine q = 0.15), against seven with order and family as random intercepts; references 33 (Kitazoe et al. 2008) and 34 (Aledo, Valverde & de Magalhães 2012) added; NOTES.md gives the tables. Documents only.
- **Manuscript draft reviewed and corrected against the build and the code.** Body-mass control is claimed only for lifespan, where the pipeline computes it; "All three" is said to admit a reversed sign (418 of the 472 keep it); the GC result is stated within classes; the survivors are said to include, not to lie mostly in, the skews and codons; there are 106 invertebrates, not 104; the record choice, the alignment command, the codon-usage measure, the quality scale, zero-length contrasts, the tree's location and the cross-check counts are described as the code does them; and the reproduction sentence reports what `docs/BUILD2_REPRODUCTION.md` (mitoage-pipelines 3550281) found. `NOTES.md` gains a source for each new number. Ten decisions stay with the authors (strand rerun, the definition of "All three", contrast diagnostics and chance correction, length and supplement, the worked example, licence, maintenance and AI-use statements, timing, invertebrates in the Abstract). Documents only.
- `docs/ANALYSIS_FINDINGS.md` follows `docs/HYPOTHESES.md` of mitoage-pipelines at da0c112: H1 (amino-acid content against lifespan) rerun as a phylogenetic regression on the dated tree with the manuscript's default dataset and all 20 amino acids with q; with base composition in the model no amino acid passes q < 0.05 in mammals (threonine q = 0.12, cysteine q = 0.15), and the earlier family/order mixed model's hits are set against the published record both ways (Kitazoe et al. 2008; Aledo et al. 2012). H2's two columns hold on three other aligners; its detectable effect sizes are stated. Documents only.
- **`docs/ANALYSIS_FINDINGS.md`: what the analyses on build 2 found**, in the repository itself: amino-acid content against lifespan (threonine and cysteine hold in mammals), the single-residue screen (nothing robust; one result withdrawn after it was rerun on the dated tree), selection strength (nothing that repeats), the peptides encoded inside mtDNA (only SHLP6 looks kept, none beyond the null), and nuclear partners following the mitochondrial genome in rates and in embeddings. The code is in `dna-seq/mitoage-pipelines`, the tables on Hugging Face. Documents only.
- README and the build 2 report point to `dna-seq/mitoage-pipelines`, where build 2 is rebuilt from build 1 independently, with a downloader for every source (`docs/BUILD2_REPRODUCTION.md` there), and to the Hugging Face dataset. Documents only.
- The manuscript draft's figures are numbered in order of first citation: the controls chart is now
  Figure 1, the codons Figure 2, the interface Figure 3, the alignment Figure 4 and the plot explorer
  Figure 5 (the entries below use the old numbers). The image files are renamed to match, and `NOTES.md`
  and the README follow.
- The manuscript draft's figures sit at the end of the section that first cites them, as its tables do,
  instead of in a Figures section at the end: Figures 3 and 4 after Table 3, Figures 1, 2 and 5 at the end
  of "Website and interface". An author note says they move after the references for submission, as NAR
  asks.
- **Figures 3 and 4 of the manuscript draft.** Figure 3 shows, scope by scope, what the false discovery
  rate, the contrasts and the body-mass control leave of the lifespan correlations; Figure 4 places the 64
  codons of the total protein-coding sequence by their r across species and on contrasts, one panel per
  third base. Both are drawn from the correlation table the site build writes, cited in the Results and
  described in `NOTES.md`; the README no longer says they are missing. Recomputing Table 3 for Figure 3
  reproduced every count; its total row now says 33 scopes, not 34.
- **Figures for the manuscript draft, and screenshots in the README.** `docs/manuscript/figures/` holds
  Figure 1 (species list, tree, a Compare chart, a genome map), Figure 2 (the plot explorer and its
  ranking of every feature) and a new Figure 5 (the COX1 alignment of the mammals), all screenshots of the
  build 2 site; the draft shows them with legends whose numbers were read off the screenshots. Figures 3
  and 4 (charts of the correlation table) are still to be drawn. `docs/screenshots/` holds six screenshots
  the README now shows, and the README points to the draft. `NOTES.md` says how the screenshots were
  taken. Found on the way: headless Chrome 157 returns a stale computed colour when an element's inline
  style changes, so the tree and the alignment viewer, which resolve their colours through one probe
  element, drew in one colour there; the capture worked around it. A headed Chrome 157 draws both
  correctly on the live site, so the site is unchanged.
- `docs/manuscript/`: draft 0.1 of the MitoAge 2 paper (NAR Database issue update), modelled on the 2016 paper, with every number traced to build 2 in `NOTES.md` and the questions for the authors (strand convention, contrasts in poorly resolved clades, licence, taxonomy counts).
- **A FASTA download names the retired records it holds.** Build 2 retired 19 species (18 because
  RefSeq removed their record, one without a curated lifespan), and the site still lists them. NCBI
  still serves the removed records, so the species list, a taxon page and the side-by-side view
  handed them out under a plain "Downloaded": on the Squamata page, 4 of the 65 genomes. The record
  stays in the file, since it is one of the rows asked for; the note now names it, says it is left
  out of the build's correlations and alignments, and turns amber. The list is the new
  `/species/retired.json` (record status "retired", by accession, 1.6 KB), fetched once per page when
  a download starts; when it cannot be read the note says the check could not be made, never that
  there is none. `src/lib/retired.ts`, tested on the build's species and on two removed records as
  NCBI serves them (`src/lib/testdata/retired.fasta`), and checked by breaking the code 14 ways.
- **FASTA of a hand-picked set of species and of a taxon's species**, the two places the species
  list's download did not reach (see its entry below):
  - `/compare/species/?species=a,b`: "FASTA of these species" downloads the genomes of exactly the
    chosen species, in the order of their cards. A chosen entry that did not load is named as left
    out.
  - `/taxa/{rank}/{slug}/`: the species table has the same button, for the rows the table shows
    after its filter and in its order. On a clade of more than 30 species the button appears once
    the rest of the rows has loaded, not while the table holds its first page only.

  Both show what the species list shows for a complete, an incomplete and a failed download: the
  flow moved out of `DataTable` into `src/lib/fastaDownload.ts`, and `src/lib/fasta.ts` is
  unchanged. `/tree/tree.json` gains `leaf.refseq`, the versioned accession of every species. On
  the build 2 data (2,335 species) the file grows from 306,425 to 339,126 bytes (+32,701, 10.7%),
  with `gzip -9` from 96,650 to 104,765 (+8,115, 8.4%). Two integers per species instead of the
  string would have made it 324,697 bytes (103,415 gzipped), 1.35 KB less on the wire, and tied the
  format to `NC_` plus six digits; the string was kept. `/compare/species-index.json` is unchanged,
  since the side-by-side view already loads each species' record with its accession. Each inline
  row of a taxon page's table carries the accession too.

  Found on the way and left as it is: the 50 species of build 2 without an order or a family have
  an empty group in a taxon page's inline rows and "Unknown order" or "Unknown family" in the rows
  loaded from the tree (`src/lib/tree/speciesRows.test.ts` states the difference).
- Roadmap: RM16, the peptides encoded inside mtDNA (humanin, MOTS-c, the alternative frames of ND4 and COX1 and the rest), asked by the maintainer; the aligner check, RM12's first step, is done and reported in `#mitoalignments`. Documents only.
- **Gene pages no longer scroll sideways on a phone.** The button under the class chart ("Compare ND6 across
  taxa: every parameter, every species") was wider than a phone's screen and widened the whole page by 135
  pixels; its label is now "Compare ND6 across taxa". Found by reading the live build 2 site (RM3): 20 pages
  at a desktop's and a phone's width, none with a script error, this one with a page wider than its screen.
  What else was seen is RM14 (D-loops annotated as a point) and RM15.
- Roadmap: RM12 is now the whole longevity analysis on the alignments as planned with the maintainer (aligner check, positive controls, site by site, selection pressure, convergence, structures); RM4, RM7 and RM11 wait on the desk. Documents only.

- **The build on Hugging Face** (D6). `bun run hf` packages the committed build into `out/hf/` (not in
  git): `public/data/` as it is, `alignments/alignments.parquet` (every row of every aligned FASTA as one
  table: gene, kind, slug, scientific name, accession, aligned sequence; 64,789 rows, 22 MB, read back and
  compared after writing) and a dataset card made of the data README and the alignments README under a
  header that says the licence is mixed, part non-commercial, and names the tables the dataset viewer
  shows. Uploaded by hand to https://huggingface.co/datasets/longevity-genie/mitoage (public, 46 MB) on
  2026-11-13. The site still builds from the files in git; nothing on the site reads Hugging Face.
- **The alignment on each gene page** (RM10). The pages of the 13 proteins and the two rRNAs have a section
  "Alignment": one row per species in the order of the site's tree, the residues coloured by side chain (the
  bases by letter), a bar above each column for how conserved it is among the rows on show, and the maximum
  lifespan beside each row. Filter by class and order, sort by lifespan, switch to an overview of small cells,
  hide the columns where more than half of the rows have a gap (on at the start), find a species; a cell
  tells its species, column and residue, with a link to the species page. The viewer fetches that gene's
  protein (or rRNA) file and one list of species (`/genes/alignment-species.json`) when it scrolls into view;
  the protein, codon and rRNA files are linked under it. The codon alignment is a download, not drawn. The
  Data page lists the alignment files in a card of their own, each described as what it is (before, the
  codon alignments carried the description of the codon-usage table). `src/lib/alignment.ts` is tested on
  the committed files (its column counts equal the manifest's, which the pipeline counts another way) and
  by breaking the gap rule and the conservation share.
- **Alignments of the mitochondrial genes** (D5, RM10's first part). `bun run align` aligns each of the 13
  proteins (amino acids), derives the codon alignment each implies, and aligns the 12S and 16S rRNA genes,
  for the 2,316 live species of build 2, from the pinned RefSeq release, with MAFFT v7.526 (FFT-NS-2;
  another version stops the run). Output: `public/data/alignments/`, 28 gzipped FASTA files (11 MB), a
  manifest (`alignments.json`: counts, columns, checksums, the 31 gene absences, the 48 genes annotated
  twice, 2 codon rows left out for a frameshift in the record) and a README. Checked: every alignment is
  its input with gaps; every codon row translates to its protein under the species' genetic code (no
  mismatch in any of the 13 genes); two runs with 2 and 8 threads give identical files. Tests on the
  committed files and on the library, one of them confirmed by breaking the codon threading. Not on the
  site's pages yet: the files are served under `/data/alignments/`.
- Roadmap: RM10 gains the prior-art check on alignments and site-level lifespan screens; RM11 records the mitoport idea and the bounded test proposed for it. Documents only.
- **A species page says where its record comes from** (RM1). The lifespan card and the life-history card
  link to the source that holds the value (AnAge, FishBase, SeaLifeBase or the USGS longevity records);
  before, every species linked to AnAge, also the 575 whose value comes from another source. A new card,
  "About this record", gives the source and its version, what the value is based on (captivity, the wild,
  an estimate), its quality, its licence with a line where the value is non-commercial, the record's
  status against build 1 with its dates, an earlier name, and the review flags as sentences. A retired
  species carries a notice with its reason at the top of the page. Words and links are in
  `src/lib/provenance.ts`, tested on every species of the build and by breaking the link rule. Viewed
  as screenshots of the built page at a desktop's and a phone's width, light and dark, for a FishBase
  species, a renamed one, a retired one and human.
- Roadmap: RM10, multiple sequence alignments of the 13 proteins and two rRNAs, with the numbers of a hand run (MAFFT, all 2,316 live species, under a minute in total) and a proposed design waiting for the maintainer; RM3 is no longer blocked, since built pages can be viewed by headless screenshots where the seat runs. Documents only.
- The roadmap is written (RM1 to RM9) from the build 2 report's "Not done", its open questions and the code as it is; the lead's notes record its first seating. Documents only. Checked on the pulled tree: type check, the site build as the workflow runs it (7,783 pages, link check passed); tests pass except `pipeline/tests/lifespan.test.ts`, which needs the pinned inputs this clone lacks (RM7). No page was viewed.
- The build 2 report states the final test count (192, not 144).
- Decision numbers after rebasing onto main (which recorded its own D2): the parquet data layer is D3 and the dropped size rule D4 in code comments and the build 2 report.
- The FASTA download test formats its expected counts with the thousands separator the message uses (it failed once the species list passed 1,000 rows with build 2).
- Regenerated build 2 data (`bun run data`, 2026-11-13): 2,335 species; `public/data/` holds species, region_stats, codon_usage, genome_features, lifespan_observations and changelog parquet, species.csv, review_list.csv, README and the frozen build1/; `src/data/generated/` holds build-info, taxonomy and phylogeny JSON. The JSON copies of the large tables (species, region stats, codon usage, genome features, feature defs and values, correlations) and the committed explorer.json/correlations.parquet are removed (D2).
- Build 2 documents: `docs/BUILD2_REPORT.md` (counts, change tables, lifespan source x class, AnAge-only vs extended correlations, pinned versions, cross-check agreement, file sizes, what was not done; tables from `bun run pipeline/report.ts`), `docs/BUILD2_CROSSCHECK.md` (from `bun run pipeline/crosscheck.ts`) and `docs/BUILD2_OPEN_QUESTIONS.md` (each default with its alternative and cost).
- Decision D4: the 5 MB per-file rule is dropped from CLAUDE.md (the maintainer: "so drop this rule"); `validate.ts` now checks committed outputs against GitHub's own limits (fails at 100 MB, warns at 50 MB). D3 is unchanged: correlations and explorer.json are still computed at site build.
- New lampreys are labelled `Cephalaspidomorphi` and new lungfish/coelacanths `Sarcopterygii`, as in build 1, so class scopes stay comparable with the 2016 paper (they had been given NCBI-style `Hyperoartia`/`Dipnoi`/`Coelacanthi`).
- Decision D3: the site reads the committed parquet (`public/data/`) at build time through `src/data/index.ts` (hyparquet, top-level await, DataApi unchanged; `getCorrelations` takes an optional `dataset`); feature values, correlations (default and AnAge-only datasets, PIC on the committed `phylogeny.json`) and `explorer.json` are computed during `bun run build` and served as `/data/explorer.json` and `/data/correlations.parquet`; the large JSON copies are no longer committed. The dated-tree test now checks that exactly the species missing from the committed tree lack a branch length, instead of a build 1 count.
- Build 2 assembly (`pipeline/steps/build2.ts`, `bun run data`): the 922 build 1 species are re-verified against RefSeq release 237 (884 same accession.version, 2 new versions, 18 switched to a live species-level successor, 17 retired without one; Andrias davidianus retired, no curated lifespan), renamed to the NCBI name where NCBI transferred them (old name kept in `previous_scientific_names`, slug kept), and get AnAge build 15 lifespans; 1,413 new species (complete RefSeq mitogenome + curated lifespan) get id 10,000,000 + NCBI taxid. Genome values of live species are computed from the release record (annotated segments only for join() features); retired species keep their build 1 values. Every difference against build 1 is in `public/data/changelog.parquet` with its class (`steps/diff.ts`: rule_full_span, upstream re-annotation against the source INSDC record, gap fill, successor, ...) and rule-scoped corrections for the complement-labelled base columns and the full-span rule; every lifespan value of every source is in `lifespan_observations.parquet`; unresolved matches go to `review_list.csv`. `validate.ts` checks row metadata against the changelog, unique and correctly minted ids and slugs, one licensed chosen lifespan per species, the priority rule and the 5 MB limit of committed files. `bun run pipeline/crosscheck.ts` compares the output with the audit tables.
- Pinned build 2 sources in TypeScript (`pipeline/sources/`): RefSeq mitochondrion release 237 (md5-checked, streamed), NCBI Taxonomy new_taxdump (names with synonyms), AnAge build 15 (md5-pinned), FishBase and SeaLifeBase v26.06, USGS BBL v2025.1, and EURING, whose absence is reported ("EURING: not retrieved") and never substituted. A missing pinned input stops the build. Matching (`steps/lifespan.ts`): NCBI taxid first, then scientific name, NCBI synonym, the source's synonym table, binomial of a trinomial; ambiguous matches are excluded, never guessed. Per-taxon precedence: AnAge > FishBase (fish) / SeaLifeBase (aquatic invertebrates) / EURING > USGS BBL (birds). One complete RefSeq mitogenome per species (`steps/refseq.ts`). Tests on real source rows, each checked by breaking the code it guards.
- Data contract for build 2 (`src/data/schema.ts`): row provenance (`RowProvenance`: added/last-modified build and date, `record_status`, `source_version`) on species, region stats, codon usage and genome features; species lifespan metadata (`LifespanInfo`: source, version, record id, quality, sample size, record type, licence), NCBI taxids, previous names, retired reason, review flags, change kinds; `LifespanObservation`, `ChangelogEntry`, correlation datasets (`default`, `anage_only`). All new fields are optional, so build 1 consumers keep working.
- Frozen build 1 snapshot: `bun run data` converts every 2015 CSV verbatim to `public/data/build1/*.parquet` (lossless typing, SHA-256 of each source CSV in `build1/README.md`); tested by a cell-by-cell round trip.
- **Charts in the Compare section.** Every comparative table now has a chart of its rows above it,
  with a switch for what the chart shows (`?chart=`):
  - *Distribution*: range, mean ± SD, median and mean of the parameter, one row per region or taxon
    (lengths of the regions on a log scale).
  - *Variation*: the coefficient of variation, or the SD for the skews.
  - *Lifespan r*: Pearson r with log10 maximum lifespan and its 95% confidence interval (Fisher z).
  - *Lifespan map* (regions only): r of every parameter in every region of the group, with the cells
    whose Benjamini–Hochberg q-value over the map is below 0.05 in bold. AT % is left out of the
    map, as the mirror of GC %.

  The chart follows the table's sorting and page. Region pages gain a scatter of the listed species
  with selectable axes (any two of the region's parameters, or one against lifespan; `?x=&y=`), which
  narrows with the table's search and class filter and reports Pearson and Spearman for the plotted
  species. Codon usage is drawn by amino acid, each codon a segment coloured by its third base, as a
  share of all codons or within the amino acid (`?bars=share`). None of the charts' statistics is
  corrected for shared ancestry; the plot explorer remains the place for phylogenetic contrasts.
- `CLAUDE.md` §2: a session without a seat pushes `main` as a fast-forward where the maintainer's
  global instructions give a standing permission to push (D2 in `docs/DECISIONS.md`).
- The species list (`/species/`, `/species/life-history/`) has a "FASTA of these rows" button: the
  mitochondrial genomes of the filtered species as one file, in the table's order. The site still
  hosts no sequences: the browser fetches the RefSeq records from NCBI E-utilities, 100 accessions a
  request (`src/lib/fasta.ts`, `DataTable`'s `fasta` prop). NCBI answers 200 and leaves out a record
  it does not have, so every answer is checked against the accessions asked for and the page names
  any that are missing; a request that fails saves nothing and says why. `/species/table.json` gains
  a `refseq` field. Not on the taxon pages' species tables, nor on the species side-by-side view.

- The genome map on the genes index and on every gene page switches species: a search box and
  quick picks (human, house mouse, naked mole-rat, bowhead whale, chicken, zebrafish, fruit fly)
  load `/species/{slug}.json` and redraw the map, keeping the gene of the page highlighted. The
  species is kept in `?species=`. Before, both maps were fixed to the human genome.
- The site is mtDNA-first (1bcf523, landed before this changelog existed). Menu: Species, Tree,
  Genes, Compare, Data, About. Compare holds the comparative statistics of the original site's
  stats pages (every region by parameter with n, mean, SD, CV, min, median, max and r with log10
  lifespan; child taxa; codon usage; per-region pages with every species' values, CSV
  everywhere), the species side-by-side view and the plot explorer (moved from `/explore/`).
  Life-history traits live under Species (`/species/life-history/`). Old `/stats-for/`,
  `/export-section/`, `/browse/`, `/statistics/` and `/explore/` URLs redirect.
