#!/bin/bash
# B1 of the review plan (docs/REVIEW_ANALYSES_PLAN.md): the power of each step of Table 3's funnel, by
# simulation on each scope's own tree. One array task per scope of the correlation table (32 with lifespan
# tests). Submit from the root of a checkout pulled from main, with the run's own comment and eta:
#   MITOAGE_BUN_BIN=<the directory holding bun on the compute nodes> \
#     sbatch --array=1-32 --account=<the cluster account> --export=ALL \
#     --comment 'seat=<repo>/<seat>; what=B1 power simulation; eta=<ISO-8601>; cuda=-' \
#     pipeline/power-simulation.sbatch
# The account and the path to bun belong to the machine, not to this repository, so neither is written here.
# Each task writes out/power-simulation/<scope>.tsv (":" in the scope's name becomes "_").
#SBATCH --job-name=mitoage-power
#SBATCH --partition=compute
#SBATCH --nice=100
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=6G
# Measured before the first submission: the largest scope (all species, 2,146 tips) runs a replicate in
# about 39 ms with 999 sign flips, so its 14 cells of 1,000 replicates take about 9 minutes, plus about 75
# seconds to build the correlation table. The run bore that out: its longest task took 9 minutes 36 seconds
# and every other scope under 6. The grid went from 7 points to 13 on 2026-12-13, which is the same work
# times 13/7: about 18 minutes for the largest scope. Two hours is that with room for a slower node. The
# run of 2026-12-13 took 12 minutes 54 seconds at its longest. The second FDR gate added on 2026-12-14
# costs 3% on top of that, measured rather than assumed: the same scope (order:Carnivora, 1,000 replicates
# a cell) takes 119.3 s before the change and 123.1 s after, on the same login node back to back. Two hours
# still holds.
#SBATCH --time=02:00:00
#SBATCH --output=out/power-simulation/logs/%A_%a.log
set -eo pipefail
export PATH="${MITOAGE_BUN_BIN:?set it to the directory holding bun on the compute nodes}:$PATH"
cd "$SLURM_SUBMIT_DIR"
mkdir -p out/power-simulation/logs
scope=$(bun run pipeline/pic-calibration.ts scopes | sed -n "${SLURM_ARRAY_TASK_ID}p")
if [ -z "$scope" ]; then echo "no scope at index $SLURM_ARRAY_TASK_ID"; exit 1; fi
# git is not installed on the compute nodes: read the commit from .git directly.
echo "commit $(cat .git/refs/heads/main 2>/dev/null || cat .git/HEAD) scope $scope"
bun run pipeline/power-simulation.ts simulate "$scope" "out/power-simulation/${scope//:/_}.tsv"
