#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
export TZ=Asia/Shanghai

exports=$(git ls-files -- ':(icase)*.xml' ':(icase)*.wxr' ':(exclude)layouts/rss.xml')
if [[ -n "$exports" ]]; then
  printf 'XML/WXR source files must not be committed:\n%s\n' "$exports" >&2
  exit 1
fi

if [[ ! -f themes/PaperMod/theme.toml ]]; then
  git submodule update --init --recursive -- themes/PaperMod
fi

version=0.166.0
tools_dir=".tools/hugo/$version"

has_pinned_hugo() {
  command -v "$1" >/dev/null && [[ "$("$1" version)" == "hugo v$version"[-+\ ]* ]]
}

if has_pinned_hugo "$tools_dir/hugo"; then
  hugo_bin="$tools_dir/hugo"
elif has_pinned_hugo hugo; then
  hugo_bin=hugo
else
  # Cloudflare and GitHub runners may ship a different Hugo release.
  case "$(uname -sm)" in
    "Linux x86_64")
      arch=amd64
      sha256=45228f5a52eb118b0ca168068f01d7df0447314a24056f1d29667ed9fc368308 ;;
    "Linux aarch64"|"Linux arm64")
      arch=arm64
      sha256=0e15cbc595e799401698c11af39d2594b64292b39d9ec7a19665bd43e05fcb2c ;;
    *) echo "Install Hugo $version in PATH or at $tools_dir/hugo." >&2; exit 1 ;;
  esac
  mkdir -p "$tools_dir"
  archive="$tools_dir/hugo.tar.gz"
  url="https://github.com/gohugoio/hugo/releases/download/v$version/hugo_${version}_linux-${arch}.tar.gz"
  curl -fsSL --retry 3 "$url" -o "$archive"
  printf '%s  %s\n' "$sha256" "$archive" | sha256sum -c -
  tar -xzf "$archive" -C "$tools_dir" hugo
  hugo_bin="$tools_dir/hugo"
fi

"$hugo_bin" --gc --minify --panicOnWarning
python3 scripts/check_site.py
