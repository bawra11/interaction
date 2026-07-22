#!/usr/bin/env bash
# Enable committed Graphify git hooks for this clone (repo-local only).
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v graphify >/dev/null 2>&1; then
  echo "graphify not found. Install first:"
  echo "  uv tool install graphifyy"
  echo "  # or: pipx install graphifyy"
  exit 1
fi

git config --local core.hooksPath .githooks
graphify hook install
graphify hook status
echo
echo "Done. Mapping updates run automatically after each commit (post-commit)."
echo "Skip once with: GRAPHIFY_SKIP_HOOK=1 git commit ..."
