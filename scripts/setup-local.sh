#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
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

echo "→ Installing dependencies…"
npm install

if [[ ! -f .env.local ]]; then
  cp .env.example .env.local
  echo "→ Created .env.local from .env.example (demo mode works without keys)"
fi

echo "→ Clearing Next.js cache…"
rm -rf .next

echo ""
echo "Setup complete. Start the app with:"
echo "  npm run dev"
echo ""
echo "Then open http://localhost:3000"
echo "Demo login: admin@ivaf.in (any password)"
