#!/usr/bin/env bash
set -euo pipefail

# scripts/ → project root
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f package.json ]]; then
  echo "error: package.json not found in $ROOT"
  echo "Clone the interaction repo and checkout the IVAF branch:"
  echo "  git clone https://github.com/bawra11/interaction.git"
  echo "  cd interaction"
  echo "  git checkout bawra_/ivaf-platform-95fc"
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "error: Node.js is required (v18+)."
  exit 1
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [[ "$NODE_MAJOR" -lt 18 ]]; then
  echo "error: Node.js 18+ required (found $(node -v))."
  exit 1
fi

echo "→ Installing dependencies (includes Tailwind / PostCSS)…"
npm install

if [[ ! -f .env.local ]]; then
  cp .env.example .env.local
  echo "→ Created .env.local from .env.example (demo mode works without keys)"
fi

# Ensure Tailwind entry CSS is present
if [[ ! -f src/app/globals.css ]]; then
  echo "error: src/app/globals.css missing — wrong branch or incomplete checkout."
  exit 1
fi

if ! grep -q '@tailwind' src/app/globals.css; then
  echo "error: Tailwind directives missing from globals.css"
  exit 1
fi

if [[ ! -f postcss.config.mjs ]]; then
  echo "error: postcss.config.mjs missing"
  exit 1
fi

echo "→ Clearing Next.js cache…"
rm -rf .next

echo ""
echo "Setup complete. Start with Turbopack (fast):"
echo "  npm run dev"
echo ""
echo "Then open http://127.0.0.1:3000"
echo "Demo login: admin@ivaf.in (any password)"
echo "If navigation feels stuck: npm run dev:clean"
