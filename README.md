# MitoAge

Static website for **MitoAge**, a database for comparative analysis of mitochondrial DNA with a
special focus on animal longevity: the mitochondrial genomes of hundreds of animal species, from base
composition to codon usage, against their maximum lifespan.

Built with [Astro](https://astro.build) (static output), [SolidJS](https://www.solidjs.com) islands and
d3 scales. All code is TypeScript. Runs on [Bun](https://bun.sh).

Live at <https://just-dna.life/mitoage/>. A draft of the MitoAge 2 paper is in
[`docs/manuscript/`](docs/manuscript/) (see [Manuscript](#manuscript)).

![The MitoAge home page](docs/screenshots/HOME.jpg)

## Screenshots

Build 2 (2026-11-13), captured on 2026-11-14.

| | |
| --- | --- |
| ![A species page: the bowhead whale, its key numbers and where it sits among all species](docs/screenshots/SPECIES_PAGE.jpg) | ![The zoomable radial tree of all species, coloured by class, with lifespan in the outer ring](docs/screenshots/TREE.jpg) |
| **Species page**: key numbers, the species among all others, composition, genes, codon usage and the genome map | **Tree**: every species by rank or by time, lifespan, GC or genome size in the outer ring |
| ![The plot explorer: GC content against maximum lifespan in mammals, with the corrected statistics](docs/screenshots/PLOT_EXPLORER.jpg) | ![The COX1 alignment of the mammals, longest-lived first, lifespan beside each row](docs/screenshots/ALIGNMENT.jpg) |
| **Plot explorer**: any two features, or one against a life-history trait, with q, contrast r and partial r | **Alignments**: each protein and rRNA aligned across species, lifespan beside the rows |

![Compare: r of each region's GC content with lifespan across mammals, with its 95% interval](docs/screenshots/COMPARE.jpg)

**Compare**: the comparative statistics of every region or child taxon, each table with a chart of its rows.

## Manuscript

The MitoAge 2 paper is kept in rounds, one folder per version shared with the co-authors on Google Drive:
[`docs/manuscript/v0.2/mitoage2.md`](docs/manuscript/v0.2/mitoage2.md) is the current round, restructured for
Nucleic Acids Research as a regular research article: what changed since the 2016 release, the controls for
body mass and shared ancestry, the analyses, and the website. Its figures and the scripts that draw or capture
them are in [`docs/manuscript/v0.2/figures/`](docs/manuscript/v0.2/figures/) (Figures 1 and 2 are charts of the
correlation table the site build writes; Figures 3, 4 and 5 are screenshots of this site), and its Supplementary
Methods and tables in [`docs/manuscript/v0.2/supplementary/`](docs/manuscript/v0.2/supplementary/).
[`docs/manuscript/NOTES.md`](docs/manuscript/NOTES.md) gives the source of every number, how the figures are
made, and the questions only the authors can answer.

## Related repositories

- [dna-seq/mitoage-pipelines](https://github.com/dna-seq/mitoage-pipelines) (Python): the reviewer-facing
  reproduction project. It downloads every input with pinned versions, rebuilds build 2 from build 1
  independently of the TypeScript pipeline here and compares the result with the published build
  ([docs/BUILD2_REPRODUCTION.md](https://github.com/dna-seq/mitoage-pipelines/blob/main/docs/BUILD2_REPRODUCTION.md)),
  and holds the research analyses that read the build (longevity in the alignments, mtDNA-encoded peptides,
  mito-nuclear pairing).
- [longevity-genie/mitoage](https://huggingface.co/datasets/longevity-genie/mitoage) on Hugging Face: the
  published build (tables, gene alignments and the frozen build 1), packaged by `bun run hf`. It and the
  datasets of the analyses (build 2's source snapshots, nuclear partners, embeddings, aligner variants,
  predicted structures, result tables) are gathered in the [MitoAge collection](https://huggingface.co/collections/longevity-genie/mitoage-6af952ac7256661d479577a5).

## MCP server (experimental)

`mcp/` is a Model Context Protocol server, published to npm as
[`mitoage-mcp`](https://www.npmjs.com/package/mitoage-mcp), that serves this build to language-model
agents. It is its own package inside this repository, with its own version and its own release
(`.github/workflows/mcp-release.yml`, on a `mcp-v*` tag), so the site's cadence and the package's
never force each other. The downloads stay the access route to cite; this is a second one.

It opens one SQLite copy of the published tables (`bun run sqlite`, about 114 MB), downloaded once
from a pinned revision of the Hugging Face dataset, and offers seven tools: `build_info`,
`search_species`, `species_profile`, `correlation`, `rank_features`, `region_summary` and a read-only
`query`. The design follows from the re-analysis this release is about: an agent asked whether an
mtDNA feature predicts lifespan will otherwise download a table and correlate two columns, which is
the uncontrolled estimate the paper argues against. So no tool returns a correlation alone — each one
carries its q-value, the partial correlation on body mass, the correlation on independent contrasts
and the filters of the dataset it was computed on, with a verdict that uses the manuscript's Table 3
definitions and reports a control that was never computed as not assessed rather than as a failure.

`mcp/README.md` is the package's own page. Needs Node 24 or newer, for the built-in `node:sqlite`.

## Commands

| Command | What it does |
| --- | --- |
| `bun install` | Install dependencies |
| `bun run inputs` | put the raw inputs of `bun run data` in place on a clone that has none: the 2015 export's CSVs written back from the committed parquet copies (each kept only with its recorded SHA-256) and the pinned build 2 sources from the public snapshot `longevity-genie/mitoage-build2-sources` (each checked against its md5); needs network |
| `bun run data` | Run the data pipeline (`pipeline/`), writing `src/data/generated/` and `public/data/` |
| `bun run align` | Align the 13 proteins and two rRNAs of every live species with MAFFT (pinned version), writing `public/data/alignments/` |
| `bun run mitoport` | Fetch the coevolution tables of mitoage-pipelines from Hugging Face at a pinned revision, refuse any file whose SHA-256 is not the pinned one, and write them as parquet to `public/data/mitoport/` (D20). Needs nothing of `bun run data`'s inputs |
| `bun run hf` | Package the committed build for Hugging Face into `out/hf/`: the data files, the alignments as one parquet table, the dataset card. The dataset is [longevity-genie/mitoage](https://huggingface.co/datasets/longevity-genie/mitoage); `public/data/mitoport/` is left out (another build's tables, published by mitoage-pipelines) |
| `bun run complexes` | write `src/data/generated/complexes.json`, the data of the pages under `/complexes/`, from the per-residue table of complex IV and the chains of the solved structures in `docs/analyses/cluster-2026-11-15/` (D21) |
| `bun run duplicates` | list the species of one genus whose mitochondrial protein genes are nearly identical (99.9% or more), from the committed build and its alignments, into `docs/analyses/possible-duplicates/`; it reports and merges nothing (RM8) |
| `bun run screen` | compare every live record's COX1 and CYTB with independent GenBank sequences of its named species and of the other species of its genus (`fetch`, needs network; `compare`, a cluster job, `pipeline/screen.sbatch`; `summarize`, into `docs/analyses/independent-screen/`); it reports and flags nothing in the build (RM25) |
| `bun run record-reports` | write the drafts of the reports on RefSeq records the audit found wrong, one per record with its evidence, the screen's comparisons, and the GenBank record it was made from with that record's submitter, into `docs/analyses/record-reports/`; needs network once for the records not in `data/cache/genbank` (a rerun with them cached is offline); it sends nothing (RM25) |
| `bun run release-compare` | compare a newer RefSeq mitochondrion release with the pinned one for our species, without rebuilding: which records are replaced, suppressed or new, and what became of the audited ones, into `docs/analyses/release-compare/`; it changes nothing in the database (RM25, desk #67) |
| `bun run review-analyses calibrated` | read the calibration run's per-scope tables and write, per scope, the expected chance passes beside the observed "Both" count, with the reading the plan fixed in advance, into `docs/analyses/review-analyses/`; it reads committed files only and changes nothing in the database (the expected-chance-passes arm of the methods review; RM22, A1) |
| `bun run power-simulation` | `simulate <scope> <out.tsv>` measures, by simulation on that scope's own dated tree, how strong a relationship each step of the correlation funnel can see (heavy: a cluster job, `pipeline/power-simulation.sbatch`, one array task per scope); `summarise <dir>` turns those tables into the smallest detectable correlation per scope and step, into `docs/analyses/power-simulation/` (the detectable-size arm of the methods review; RM22, B1) |
| `bun run perm-kernel check` | run the phylogenetic permutation test's precondition: whether the phylogenetic permutation kernel can be tuned to keep lifespan's own phylogenetic signal, per scope, into `docs/analyses/perm-kernel/`; it reads committed files only, computes no p value and changes nothing in the database (the phylogenetic permutation arm of the methods review; RM22, A2) |
| `bun run review-release1 c0` | run the 2016 rule (p < 0.05, no correction, families included) on release 1's own values, lifespans and taxonomy, over a curve of group sizes, into `docs/analyses/release1-compare/`; it reads committed files only and changes nothing in the database (the like-for-like comparison with release 1, its first step; RM22, C0) |
| `bun run review-release1 c1c3` / `c4c5` | the rest of the release-1 waterfall: the same species under release 1's values and lifespans, then build 2's, then through the whole funnel, then with the new species, into `docs/analyses/release1-compare/`; `c4c5` calls the site build's own correlation code, so its counts are Table 3's by construction (the like-for-like comparison with release 1, the rest; RM22, C1 to C5) |
| `bun run sqlite` | Write `out/hf/mitoage.sqlite`, the SQLite copy of the build the MCP server reads: one table per download, plus the correlations. Runs after `bun run hf` (which empties `out/hf/`) and needs `dist/data/correlations.parquet` from `bun run build` |
| `bun run mcp` | Compile the MCP server in `mcp/` to `mcp/dist/` |
| `bun run dev` | Dev server |
| `bun run build` | Build the static site into `dist/` |
| `bun run preview` | Serve `dist/` locally (set the same `BASE_PATH` as the build) |
| `bun run check` | Type-check `.ts`/`.tsx` with TypeScript 7 (`.astro` files are not covered: `astro check` does not support TypeScript 7.0) |
| `bun test` | Unit tests: pipeline, tree layout, explorer and comparative statistics |

### Deploy targets and the base path

`astro.config.ts` reads the deploy target from the environment:

| Target | `SITE_URL` | `BASE_PATH` |
| --- | --- | --- |
| Own domain (default) | `https://www.mitoage.info` | `/` |
| GitHub Pages (live at <https://just-dna.life/mitoage/>) | `https://just-dna.life` | `/mitoage` |

```sh
SITE_URL=https://just-dna.life BASE_PATH=/mitoage bun run build
```

Every push to `main` deploys through `.github/workflows/deploy.yml`. The workflow fails if any
built page has a root-absolute link without the base path.

Every internal URL must go through `href()` from `src/lib/url.ts` (or the helpers in
`src/lib/urls.ts`, which already call it): links, fetches from islands, download links, icons,
canonical and Open Graph URLs. Never hard-code a root-absolute path such as `"/species/"`.

## Layout of the code

```
src/
  data/            data contract (schema.ts) and access layer (index.ts; mitoport.ts reads the coevolution
                   tables of public/data/mitoport/), generated JSON
  styles/          tokens.css (design tokens, light + dark), global.css, components.css, charts.css
  layouts/         BaseLayout.astro: SEO, Open Graph, JSON-LD, theme, header and footer
  components/
    brand/         the mitochondrion, the round badge, the compact icon
    ui/            Header, Footer, Hero, Card, StatCard, Button, Chip, Breadcrumb, TabNav (in-page),
                   SectionTabs (between the pages of a section), CompositionBar, DataTable (sortable,
                   filterable, CSV export, FASTA of the filtered rows; `figure` draws a chart of
                   the rows it shows), SearchBox, CodonHeatmap, LinearGenomeTrack (unused)
    charts/        Scatter (reusable scatter-plot island), RangePlot (rows of ranges, bars and dots)
    genome/        circular genome map (GenomeExplorer adds the species switch of the genes
                   pages), gene-page charts and correlation tables, AlignmentViewer (the gene's
                   alignment on a canvas: species by columns, conservation, lifespan beside the rows)
    tree/          zoomable radial taxonomy tree (canvas), clade scatter and species table (with the
                   FASTA of its species), taxon-page cards
    species/       the species list (genome and life-history views)
    compare/       Compare section: CompareNav; stats/ holds the comparative tables (regions,
                   child taxa, codon usage, every species of a region) and their charts (RowsChart,
                   CorrMap, CodonBars, SpeciesScatter); Compare.tsx, DotPlot and Marker are the
                   species side-by-side view (with the FASTA of the chosen species)
    explore/       the plot explorer (shown at /compare/plot/): axis picker, strongest correlations
  lib/             URL helpers, formatting, class colours, genetic codes, JSON-LD builders, CSV,
                   FASTA from NCBI (fasta.ts asks, fastaDownload.ts is the download an island
                   starts; testdata/ holds three real records for their tests);
                   genome/, tree/, explore/ and compare/ hold the logic behind those components
                   (compare/legacy.ts maps the old site's taxon ids for redirects)
  pages/           routes, below
```

The site is mtDNA-first. Menu: **Species · Tree · Genes · Compare · Coevolution · Data · About**.

| Route | What it is |
| --- | --- |
| `/species/`, `/species/life-history/` | Species list: genome view and life-history (AnAge) view; the filtered rows download as CSV and their genomes as one FASTA file; one page per species |
| `/tree/`, `/taxa/{rank}/{slug}/` | Taxonomy tree and taxon pages; a taxon page's species table offers the genomes of its species (after the table's filter) as one FASTA file |
| `/genes/`, `/genes/{gene}/` | The 13 protein-coding genes, rRNAs and D-loop; each protein and rRNA page shows the gene aligned across species (`public/data/alignments/`) |
| `/complexes/`, `/complexes/{i,iii,iv,v}/` | The respiratory complexes: their mitochondrial and nuclear subunits; for complex IV, which residues of COX1 to COX3 touch which nuclear subunit in the solved human structure (`src/data/generated/complexes.json`, D20) |
| `/compare/`, `/compare/{class,order,family}/{slug}/` | Comparative mtDNA statistics of all species or one taxon (3+ species): every region on one parameter (GC %, AT %, A/T/G/C %, GC and AT balance, length) with n, mean, SD, CV, min, median, max and r with log10 lifespan; the child taxa on one region; codon and amino-acid usage. Each table has a chart of its rows (`?chart=`: distribution, variation, lifespan r with its 95% interval, or the map of r for every region and parameter); codon usage is also drawn by amino acid (`?bars=share`) |
| `/compare/regions/`, `/compare/regions/{region}/` | One region in every species: all parameters, by class, order or family (with the same chart), and each species' values, with a scatter of the listed species on any two parameters or lifespan (`?x=&y=`) |
| `/compare/species/?species=a,b` | Two to six species side by side, genome first; their genomes download as one FASTA file, in the order chosen |
| `/compare/plot/?x=&y=&scope=` | Plot explorer: any two mtDNA features, or one against a life-history trait |
| `/coevolution/` | Mito-nuclear coevolution (D20): how far 61 nuclear proteins change with the mitochondrial subunits of the respiratory complexes across mammals (rate, ESM-2 embedding and residue coupling, per protein and as group medians), each species' discordance at complex IV's mito-nuclear contact pairs per class, the lifespan tests (none follows lifespan; the build stops if the tables ever say otherwise) and the downloads. The tables are mitoage-pipelines', computed on build c525adb, read from `public/data/mitoport/`; the 316 species with a discordance value show it on their own page (`#coevolution`) |

Old URLs get static redirects: `/explore/` (keeps the query), `/compare/?species=`,
`/stats-for/...`, `/export-section/...`, `/browse/...`, `/statistics/` and `/view/{id}/species/`.
They are left out of the sitemap (`astro.config.ts`).

Pages read data only through `~/data` (`src/data/index.ts`), which is server-side. It loads the committed
parquet downloads in `public/data/` (species, region_stats, codon_usage, genome_features) with hyparquet once, at
build time (a top-level await), plus the small JSON in `src/data/generated/` (build-info, taxonomy, phylogeny);
feature values and correlations are derived from them during the build (decision D3), using the pure
functions in `pipeline/steps/` and `pipeline/lib/` (never `pipeline/lib/cache.ts`, which is Bun-only).
`/data/explorer.json` and `/data/correlations.parquet` are build-time endpoints (`src/pages/data/`). Islands receive
data as props or fetch static JSON emitted at build time (`/search-index.json`,
`/species/gc-lifespan.json`, `/species/{slug}.json`, `/species/table.json`, `/species/retired.json`, `/tree/tree.json`,
`/genes/{gene}/gc-lifespan.json`, `/genes/alignment-species.json`, `/compare/plot/correlations/{trait}/{scope}.json`,
`/compare/plot/values/{chunk}.json`, `/compare/species-index.json`, `/compare/taxonomy.json`,
`/compare/stats/{group}.json`, `/compare/codons/{group}.json`, `/compare/values/{region}.json`
and `.csv`, `/data/*`). The plot explorer's `/compare/plot/values/{chunk}.json` holds what
`explorer.json` leaves out to stay small: per-gene codon and amino-acid frequencies (`{gene}-codon`,
`{gene}-aa`) and the extended mtDNA features, one file per region (`{region}-ext`). Large tables render their first view at build time and load the rest, and
island props are packed (`packRows` in `src/lib/compare/rows.ts`), to keep pages under about 150 KB.

The site hosts no sequences. A species page links to its FASTA and GenBank record at NCBI, and
"FASTA of these rows" on the species list (`DataTable`'s `fasta` prop, `src/lib/fasta.ts`) fetches
the filtered species' RefSeq records from NCBI E-utilities in the browser, 100 accessions a request,
and offers them as one file in the table's order. NCBI answers 200 and leaves out a record it does
not have, so every answer is checked against the accessions asked for: the page names the missing
ones, and a request that fails (after three attempts for no answer, a 429 or a 5xx) saves nothing.

The same download, `downloadFasta` in `src/lib/fastaDownload.ts` (fetch, save, and the sentence
shown), serves two more places, so all three say the same things:

- **Taxon pages**: the species table (`CladeSpeciesTable`) passes `fasta` to its `DataTable` once it
  holds every species of the clade. A large clade starts with its first page of rows and loads the
  rest from `/tree/tree.json`; until then there is no button, because a file of the first 20 genomes
  would pass for the clade's. Both sources build their rows in `src/lib/tree/speciesRows.ts`, and
  the tree payload carries each species' accession for this (`leaf.refseq`, which added 32.7 KB to
  the 306.4 KB file of build 2, 8.1 KB to its 96.7 KB gzipped).
- **Species side by side**: "FASTA of these species" asks for the chosen species in the order of
  their cards (`src/lib/compare/speciesFasta.ts`). The accession comes with each species' record
  (`/species/{slug}.json`), so `/compare/species-index.json` is unchanged. A chosen entry that did not
  load is named as left out.

All three name the build's retired records a file holds (`src/lib/retired.ts`). The site still lists
retired species, most of them because RefSeq removed their record, and NCBI still serves a removed
record, so without this a download would hand one out under a plain "Downloaded". The record stays
in the file, since it is one of the rows asked for; the note names it and turns amber. The list is
`/species/retired.json` (record status "retired", by accession, 1.6 KB), fetched once per page when a
download starts; if it cannot be read, the note says the check could not be made, never that there
is no retired record.

The charts of the Compare section draw what `src/lib/compare/charts.ts` returns: it turns the rows
of a table into the marks of a range chart, a group's summaries into the lifespan-correlation map
(q-values by Benjamini–Hochberg over the map), codon summaries into rows by amino acid and species
rows into scatter points. A chart inside a `DataTable` (`figure`) is given the rows the table shows,
so it follows the table's sorting, page and filters and cannot disagree with it. A chart that is
itself a `<table>` (CorrMap) stays outside the `DataTable`, whose cell styles would reach it.

The taxonomy tree (`src/components/tree/RadialTree.tsx`) draws on a canvas and zooms with d3-zoom
(part of `d3`). Its maths is pure and tested in `src/lib/tree/`: `layout.ts` places the tree,
`camera.ts` maps it to the screen (semantic zoom: the ring, arcs and text keep their size; in the rank
layout ranks never sit more than one step apart, so a genus and its family fit with readable names),
fits a clade into view and hit-tests, and `labels.ts` places clade names on their stems.
`treeDraw.ts` does the drawing. OneZoom was considered and not used: its licence is non-commercial
and share-alike, and it is built around its own data pipeline.

Section stylesheets (`genome.css`, `tree.css`, `explorer.css`, `compare.css`,
`compare/stats/stats.css`) are imported by the pages, not the islands, and each starts with
`@layer tokens, reset, base, components, utilities;`. Keep that line in any new stylesheet: a
sheet bundled before `global.css` would otherwise reorder the cascade layers for the whole page.

**Confidence in a record.** Every species carries a confidence level from the data pipeline (`data_confidence`
in the species table; the rules are `pipeline/steps/confidence.ts`, the records an audit found wrong
`pipeline/curation/sequence-audit.ts`). `src/lib/confidence.ts` holds the levels, the words for each reason and
the default (every level but the lowest, "unreliable", is shown). The mark is the `.conf` class in
`components.css`, one tone per level. The species list and the plot explorer have a selector of levels
(`.conf-pick`), whose choice is kept in the page address (`levels=high,unreliable`; `levels=none`; nothing for
the default); `DataTable` draws a level column with `kind: "level"`. A species page says its level with the
reasons in words and what the audit saw in its record. Correlations exist on three species sets (`default`,
`anage_only`, `high_confidence`), all in `/data/correlations.parquet`; the pages show `default`, and the gene and taxon pages `high_confidence`
beside it.

## Design system

The look follows the "Trust me, I'm a Biologist" brand: dark-green to lime gradients, a faceted
low-poly texture with a constellation of dots and lines, a round green badge with arc lettering and
heavy rounded type (Nunito, self-hosted).

* **Tokens** live in `src/styles/tokens.css`. Components use semantic tokens (`--color-*`,
  `--grad-*`, `--shadow-*`, `--radius-*`, `--space-*`, `--fs-*`), never raw palette values.
  Dark theme redefines the same tokens (OS preference, or the header toggle, stored in
  `localStorage` as `mitoage-theme`).
* **Data colours** are fixed site-wide: nucleotides `--nt-a`, `--nt-t`, `--nt-g`, `--nt-c`,
  `--nt-other`; taxonomic classes `--class-*` (see `src/lib/classes.ts`); genome feature types
  `--feat-cds`, `--feat-rrna`, `--feat-trna`, `--feat-dloop`; charts `--chart-*`; heatmap
  `--heat-lo`, `--heat-hi`; the diverging ramp of correlation maps `--diverge-neg`,
  `--diverge-zero`, `--diverge-pos`; text on a nucleotide colour `--nt-on`, `--nt-on-g`.
* **Navigation** comes from `NAV_ITEMS` and `FOOTER_LINKS` in `src/lib/site.ts`.

## Data sources and citation

Mitochondrial genomes from NCBI RefSeq (build 2: release 237); lifespan and life-history traits from AnAge
(build 15); where AnAge has no maximum lifespan, FishBase (fish), SeaLifeBase (aquatic invertebrates), and for
birds the EURING list of European ringing records (read from the Internet Archive's copy) then the USGS Bird Banding
Laboratory. FishBase and SeaLifeBase values are CC BY-NC 4.0. Build 1 is frozen in
`public/data/build1/`; every change since is in `public/data/changelog.parquet`. How build 2 was made is in
`docs/BUILD2_REPORT.md` and `plans/DATA_BUILD2_DECISIONS.md`; an independent rebuild from build 1, with a
downloader for every source, is in
[dna-seq/mitoage-pipelines](https://github.com/dna-seq/mitoage-pipelines/blob/main/docs/BUILD2_REPRODUCTION.md).

Toren D, Barzilay T, Tacutu R, Lehmann G, Muradian KK, Fraifeld VE. MitoAge: a database for
comparative analysis of mitochondrial DNA, with a special focus on animal longevity.
*Nucleic Acids Res.* 2016;44(D1):D1262–5. doi:10.1093/nar/gkv1187
