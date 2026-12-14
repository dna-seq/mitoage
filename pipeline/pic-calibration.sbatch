#!/bin/bash
# The PIC calibration (docs/PIC_CALIBRATION.md) on a cluster, one array task per scope of the correlation
# table (32 scopes with lifespan tests). Submit from the root of a checkout pulled from main, with the
# run's own account, comment and eta:
#   MITOAGE_BUN_BIN=<the directory holding bun on the compute nodes> \
#     sbatch --array=1-32 --account=<the cluster account> --export=ALL \
#     --comment '<seat=...; what=...; eta=...; cuda=->' pipeline/pic-calibration.sbatch
# The account and the path to bun belong to the machine, not to this repository, so neither is written
# here (the same rule as pipeline/power-simulation.sbatch).
# Each task writes out/pic-calibration/<scope>.tsv (":" in the scope's name becomes "_").
#SBATCH --job-name=mitoage-pic
#SBATCH --partition=compute
#SBATCH --nice=100
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=6G
#SBATCH --time=04:00:00
#SBATCH --output=out/pic-calibration/logs/%A_%a.log
set -eo pipefail
export PATH="${MITOAGE_BUN_BIN:?set it to the directory holding bun on the compute nodes}:$PATH"
cd "$SLURM_SUBMIT_DIR"
mkdir -p out/pic-calibration/logs
scope=$(bun run pipeline/pic-calibration.ts scopes | sed -n "${SLURM_ARRAY_TASK_ID}p")
if [ -z "$scope" ]; then echo "no scope at index $SLURM_ARRAY_TASK_ID"; exit 1; fi
# git is not installed on the compute nodes: read the commit from .git directly.
echo "commit $(cat .git/refs/heads/main 2>/dev/null || cat .git/HEAD) scope $scope"
bun run pipeline/pic-calibration.ts calibrate "$scope" "out/pic-calibration/${scope//:/_}.tsv"
