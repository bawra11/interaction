#!/usr/bin/env bash
# IVAF local bootstrap - run this on your Mac in Terminal:
#   bash <(curl -fsSL https://raw.githubusercontent.com/bawra11/interaction/bawra_/ivaf-platform-95fc/scripts/bootstrap-mac.sh)
# Or from a cloned repo:
#   bash scripts/bootstrap-mac.sh

set -euo pipefail

REPO_URL="${IVAF_REPO_URL:-https://github.com/bawra11/interaction.git}"
BRANCH="${IVAF_BRANCH:-bawra_/ivaf-platform-95fc}"

# Prefer explorex worktree layout beside 360-photo-viewer
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [[ -d "$HOME/Documents/dev/explorex/360-photo-viewer" ]] || [[ -d "$HOME/Documents/dev/explorex" ]]; then
  if [[ -f "$SCRIPT_DIR/setup-explorex-local.sh" ]]; then
    echo "==> Detected explorex layout - handing off to setup-explorex-local.sh"
    exec bash "$SCRIPT_DIR/setup-explorex-local.sh"
  fi
  echo "error: run from a clone of bawra_/ivaf-platform-95fc (private repo; no raw curl)."
  echo "  git clone https://github.com/bawra11/interaction.git"
  echo "  cd interaction && git fetch origin bawra_/ivaf-platform-95fc"
  echo "  git worktree add ../ivaf-web bawra_/ivaf-platform-95fc"
  echo "  cd ../ivaf-web && bash scripts/setup-explorex-local.sh"
  exit 1
fi

DEFAULT_DIR="${IVAF_DIR:-$HOME/Documents/dev/interaction}"

echo "==> IVAF local bootstrap"
echo "    branch: $BRANCH"
echo ""

# --- Node / npm ---
need_node_install=0
if ! command -v node >/dev/null 2>&1; then
  need_node_install=1
else
  NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]" 2>/dev/null || echo 0)"
  if [[ "$NODE_MAJOR" -lt 18 ]]; then
    echo "Node $(node -v) is too old (need 18+)."
    need_node_install=1
  else
    echo "✓ Node $(node -v) / npm $(npm -v)"
  fi
fi

if [[ "$need_node_install" -eq 1 ]]; then
  if [[ -s "$HOME/.nvm/nvm.sh" ]]; then
    # shellcheck disable=SC1091
    source "$HOME/.nvm/nvm.sh"
  elif command -v brew >/dev/null 2>&1; then
    echo "→ Installing nvm via curl (Homebrew node optional)…"
  fi

  if [[ ! -s "$HOME/.nvm/nvm.sh" ]]; then
    echo "→ Installing nvm…"
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  fi

  # shellcheck disable=SC1091
  export NVM_DIR="$HOME/.nvm"
  # shellcheck disable=SC1091
  [[ -s "$NVM_DIR/nvm.sh" ]] && source "$NVM_DIR/nvm.sh"

  echo "→ Installing Node.js 22 LTS via nvm…"
  nvm install 22
  nvm alias default 22
  nvm use 22
  echo "✓ Node $(node -v) / npm $(npm -v)"
fi

# Ensure npm works
if ! command -v npm >/dev/null 2>&1; then
  echo "error: npm still not found after Node install"
  exit 1
fi

# --- Repo ---
if [[ -f "./package.json" ]] && grep -q '"name": "ivaf"' ./package.json 2>/dev/null; then
  APP_DIR="$(pwd)"
  echo "✓ Already in IVAF app: $APP_DIR"
elif [[ -f "$DEFAULT_DIR/package.json" ]] && grep -q '"name": "ivaf"' "$DEFAULT_DIR/package.json" 2>/dev/null; then
  APP_DIR="$DEFAULT_DIR"
  echo "✓ Found existing clone: $APP_DIR"
else
  APP_DIR="$DEFAULT_DIR"
  mkdir -p "$(dirname "$APP_DIR")"
  if [[ -d "$APP_DIR/.git" ]]; then
    echo "→ Updating $APP_DIR …"
    git -C "$APP_DIR" fetch origin
  else
    echo "→ Cloning $REPO_URL → $APP_DIR …"
    rm -rf "$APP_DIR"
    git clone "$REPO_URL" "$APP_DIR"
  fi
fi

cd "$APP_DIR"
git fetch origin "$BRANCH" 2>/dev/null || git fetch origin
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH" 2>/dev/null || true

if [[ ! -f package.json ]]; then
  echo "error: package.json missing in $APP_DIR"
  echo "You were probably in 360-photo-viewer before. This script uses:"
  echo "  $APP_DIR"
  exit 1
fi

if ! grep -q '"name": "ivaf"' package.json; then
  echo "error: $APP_DIR is not the IVAF Next.js app (package.json name != ivaf)"
  exit 1
fi

echo "→ npm install…"
npm install

if [[ ! -f .env.local ]]; then
  cp .env.example .env.local
  echo "✓ Created .env.local (demo mode)"
fi

rm -rf .next

echo ""
echo "==> Starting Next.js on http://localhost:3000"
echo "    Demo login: admin@ivaf.in (any password)"
echo "    Ctrl+C to stop"
echo ""
npm run dev
