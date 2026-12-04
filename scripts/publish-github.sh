#!/usr/bin/env bash
# Create GitHub repo and push (run after: gh auth login)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
REPO_NAME="${1:-virtual-pharma-lab}"

if ! gh auth status &>/dev/null; then
  echo "Run: gh auth login"
  exit 1
fi

if git remote get-url origin &>/dev/null; then
  echo "Remote origin already set:"
  git remote -v
else
  gh repo create "$REPO_NAME" --public \
    --description "Interactive pharmacology laboratory — educational dose calculator" \
    --source=. \
    --remote=origin \
    --push
fi

git push -u origin main

echo ""
echo "Enable GitHub Pages:"
echo "  Repo → Settings → Pages → Source: GitHub Actions"
echo ""
echo "Site URL (after workflow finishes):"
gh api "repos/{owner}/${REPO_NAME}/pages" --jq '.html_url' 2>/dev/null ||
  echo "  https://$(gh api user -q .login).github.io/${REPO_NAME}/"