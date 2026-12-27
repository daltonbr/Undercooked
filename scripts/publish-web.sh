#!/usr/bin/env bash
# Publica o build WebGL (dist/web) na branch gh-pages do GitHub Pages.
#
# A branch é recriada do zero a cada publicação (commit órfão), para o build de ~96 MB
# não se acumular no histórico. Só a branch gh-pages recebe force push; master e a branch
# de trabalho não são alteradas.
#
# Uso (no Git Bash, a partir da pasta LetCook/):
#   bash scripts/publish-web.sh

set -euo pipefail

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
build_dir="$repo_root/dist/web"

if [ ! -f "$build_dir/index.html" ]; then
    echo "Build WebGL não encontrado em $build_dir. Gere o build na Unity antes de publicar." >&2
    exit 1
fi

remote="$(git -C "$repo_root" remote get-url origin)"
staging="$(mktemp -d)"
trap 'rm -rf "$staging"' EXIT

cp -r "$build_dir"/. "$staging"/

# Evita o Jekyll do GitHub Pages processar os arquivos da Unity.
touch "$staging/.nojekyll"

git -C "$staging" init -q -b gh-pages
git -C "$staging" add -A

stamp="$(date '+%Y-%m-%d %H:%M')"
git -C "$staging" -c user.name=publish-web -c user.email=publish-web@localhost commit -q -m "Publish WebGL build $stamp

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>"

git -C "$staging" push --force "$remote" gh-pages:gh-pages

echo "Publicado em gh-pages a partir de $build_dir"
