#!/usr/bin/env bash
# Sets up IVAF beside 360-photo-viewer using a git worktree.
# Repo is private — run from a clone on your Mac:
#   cd ~/Documents/dev/explorex/interaction
#   git fetch origin bawra_/ivaf-platform-95fc
#   git worktree add ../ivaf-web bawra_/ivaf-platform-95fc
#   cd ../ivaf-web && bash scripts/setup-explorex-local.sh

set -euo pipefail

EXPLOREX="${EXPLOREX_DIR:-$HOME/Documents/dev/explorex}"
INTERACTION="$EXPLOREX/interaction"
IVAF_WEB="$EXPLOREX/ivaf-web"
BRANCH="bawra_/ivaf-platform-95fc"
REPO="https://github.com/bawra11/interaction.git"

echo "==> Explorex local IVAF setup"
echo "    explorex:    $EXPLOREX"
echo "    interaction: $INTERACTION"
echo "    ivaf-web:    $IVAF_WEB"
echo ""

mkdir -p "$EXPLOREX"
cd "$EXPLOREX"

# Node 18+
if ! command -v node >/dev/null 2>&1 || [[ "$(node -p "process.versions.node.split('.')[0]")" -lt 18 ]]; then
  export NVM_DIR="$HOME/.nvm"
  if [[ ! -s "$NVM_DIR/nvm.sh" ]]; then
    echo "→ Installing nvm + Node 22…"
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  fi
  # shellcheck disable=SC1091
  source "$NVM_DIR/nvm.sh"
  nvm install 22
  nvm alias default 22
  nvm use 22
fi
echo "✓ Node $(node -v) / npm $(npm -v)"

# Clone interaction once (keeps other branches)
if [[ ! -d "$INTERACTION/.git" ]]; then
  echo "→ Cloning interaction…"
  git clone "$REPO" "$INTERACTION"
else
  echo "✓ interaction clone exists"
fi

cd "$INTERACTION"
git fetch origin "$BRANCH"

# Worktree so main/other branches stay untouched in interaction/
if [[ -d "$IVAF_WEB" ]]; then
  echo "✓ ivaf-web already exists"
  cd "$IVAF_WEB"
  git fetch origin "$BRANCH" 2>/dev/null || true
  git checkout "$BRANCH"
  git pull --ff-only origin "$BRANCH" 2>/dev/null || true
else
  # Remove stale worktree registration if needed
  git worktree prune
  if git show-ref --verify --quiet "refs/heads/$BRANCH" || git show-ref --verify --quiet "refs/remotes/origin/$BRANCH"; then
    echo "→ Adding worktree $IVAF_WEB ($BRANCH)…"
    git worktree add "$IVAF_WEB" "$BRANCH" 2>/dev/null \
      || git worktree add --track -b "$BRANCH" "$IVAF_WEB" "origin/$BRANCH"
  else
    echo "→ Fetching branch and adding worktree…"
    git fetch origin "$BRANCH:$BRANCH" 2>/dev/null || git fetch origin
    git worktree add "$IVAF_WEB" "$BRANCH" 2>/dev/null \
      || git worktree add --track -b "$BRANCH" "$IVAF_WEB" "origin/$BRANCH"
  fi
  cd "$IVAF_WEB"
fi

if [[ ! -f package.json ]] || ! grep -q '"name": "ivaf"' package.json; then
  echo "error: $IVAF_WEB is not the IVAF Next app. Check branch $BRANCH."
  exit 1
fi

echo "→ npm install…"
npm install
[[ -f .env.local ]] || cp .env.example .env.local
rm -rf .next

echo ""
echo "==> Layout"
echo "    $EXPLOREX/360-photo-viewer  → Flutter (unchanged)"
echo "    $INTERACTION                → other interaction branches"
echo "    $IVAF_WEB                   → IVAF site (this app)"
echo ""
echo "==> Starting http://127.0.0.1:3000 (Turbopack)"
echo "    Demo: admin@ivaf.in / any password"
echo ""
npm run dev
