#!/bin/bash
# PGLS with Pagel's lambda for every lifespan test of the correlation table (docs/REVIEW_ANALYSES_PLAN.md, A3;
# D18) on the cluster host haumea, one array task per scope (32 scopes with lifespan tests). The cluster runs
# only code that is on main. Submit from the root of a checkout pulled from main:
#   sbatch --array=1-32 pipeline/pgls-table.sbatch
# Each task writes out/pgls/<scope>.tsv (":" in the scope's name becomes "_"); then, on the login node,
#   bun run pipeline/pgls-table.ts summarize out/pgls out/pgls-summary.tsv
# Run `bun install` in the clone and let it finish BEFORE submitting. The tasks never install anything:
# they share one node_modules on shared storage, and 32 of them resolving or fetching a package at once
# race and tear it — on 2026-12-21 four tasks died on `ENOENT reading node_modules/hyparquet/src/indexes.js`
# while the others ran. The guard below turns that race into one clear refusal before any work is done.
#SBATCH --job-name=mitoage-pgls
#SBATCH --partition=compute
#SBATCH --account=itmz
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=6G
#SBATCH --time=02:00:00
#SBATCH --output=out/pgls/logs/%A_%a.log
set -eo pipefail
export PATH=/data/uq2347/bun/bin:$PATH
cd "$SLURM_SUBMIT_DIR"
mkdir -p out/pgls/logs
# The dependencies this job reads, checked before it starts: an incomplete node_modules otherwise shows up
# as an ENOENT deep inside a package, once per racing task, after the array is already running.
for m in hyparquet/src/indexes.js hyparquet/package.json; do
  if [ ! -f "node_modules/$m" ]; then
    echo "node_modules/$m is missing: run 'bun install' in $PWD and let it finish before submitting" >&2
    exit 1
  fi
done
scope=$(bun run --no-install pipeline/pgls-table.ts scopes | sed -n "${SLURM_ARRAY_TASK_ID}p")
if [ -z "$scope" ]; then echo "no scope at index $SLURM_ARRAY_TASK_ID"; exit 1; fi
# git is not installed on the compute nodes: read the commit from .git directly.
echo "commit $(cat .git/refs/heads/main 2>/dev/null || cat .git/HEAD) scope $scope"
bun run --no-install pipeline/pgls-table.ts fit "$scope" "out/pgls/${scope//:/_}.tsv"
