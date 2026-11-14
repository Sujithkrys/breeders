#!/usr/bin/env bash
# One-time setup of a free Oracle Cloud ARM machine (VM.Standard.A1.Flex, 4 OCPU / 24 GB, Ubuntu 22.04 or 24.04)
# as a render box for UPSC Unique Ranger films. Safe to run again.
#
#   export GITHUB_TOKEN=...      # fine-grained token: Sujithkrys/breeders, Contents: read and write
#   bash oracle-setup.sh
#
# Copy this file to the machine first:  scp upsc-unique-ranger/scripts/oracle-setup.sh ubuntu@<ip>:~
# The token is only used in memory for git (never written to disk or .git/config).
set -euo pipefail

REPO="${REPO:-Sujithkrys/breeders}"
BRANCH="${BRANCH:-claude/intelligent-ride-8c2t5t}"
DIR="${DIR:-$HOME/breeders}"
NODE_VERSION="${NODE_VERSION:-20.18.0}"

: "${GITHUB_TOKEN:?Set GITHUB_TOKEN first (fine-grained token with Contents read/write on $REPO)}"
[ "$(uname -m)" = "aarch64" ] || echo "note: this script is written for ARM (aarch64); this machine is $(uname -m)"

auth() { printf 'AUTHORIZATION: basic %s' "$(printf 'x-access-token:%s' "$GITHUB_TOKEN" | base64 -w0)"; }
git_auth() { git -c "http.https://github.com/.extraheader=$(auth)" "$@"; }

echo "== 1/5 system packages"
sudo apt-get update -y
sudo apt-get install -y git curl xz-utils ffmpeg tmux fonts-liberation ca-certificates

echo "== 2/5 Node.js $NODE_VERSION (official arm64 build)"
if ! command -v node >/dev/null || [ "$(node -v)" != "v$NODE_VERSION" ]; then
  arch=$(uname -m); [ "$arch" = "aarch64" ] && arch=arm64; [ "$arch" = "x86_64" ] && arch=x64
  curl -fsSL "https://nodejs.org/dist/v$NODE_VERSION/node-v$NODE_VERSION-linux-$arch.tar.xz" -o /tmp/node.tar.xz
  sudo mkdir -p /usr/local/lib/nodejs
  sudo tar -xJf /tmp/node.tar.xz -C /usr/local/lib/nodejs
  sudo ln -sf "/usr/local/lib/nodejs/node-v$NODE_VERSION-linux-$arch/bin/"{node,npm,npx} /usr/local/bin/
fi
node -v

echo "== 3/5 repo (only the files a render needs)"
if [ ! -d "$DIR/.git" ]; then
  git_auth clone --filter=blob:none --no-checkout --branch "$BRANCH" "https://github.com/$REPO.git" "$DIR"
  cd "$DIR"
  git sparse-checkout init --cone
  git sparse-checkout set upsc-unique-ranger
  git checkout "$BRANCH"
else
  cd "$DIR"; git_auth fetch origin "$BRANCH"; git checkout "$BRANCH"; git reset --hard "origin/$BRANCH"
fi
git config user.name "UPSC Unique Ranger render box"
git config user.email "render-box@users.noreply.github.com"

echo "== 4/5 npm packages"
npm ci --no-audit --no-fund

echo "== 5/5 headless browser for rendering"
# Chrome's system libraries (Playwright knows the right package names for each Ubuntu release)
sudo npx -y playwright@1.49.1 install-deps chromium
BROWSER=""
if npx remotion browser ensure >/tmp/browser-ensure.log 2>&1; then
  echo "using Remotion's own headless browser"
else
  echo "Remotion has no browser for this CPU; installing Playwright's chromium headless shell"
  npx -y playwright@1.49.1 install chromium-headless-shell
  BROWSER=$(ls -d "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell 2>/dev/null | tail -1)
  [ -x "$BROWSER" ] || { echo "could not find the headless shell"; exit 1; }
fi
printf 'BROWSER_EXECUTABLE=%s\n' "$BROWSER" > "$DIR/.render-env"

echo
echo "Setup done. Test with one still (about a minute):"
echo "  cd $DIR && bash upsc-unique-ranger/scripts/oracle-render.sh test"
echo "Then render the whole film (runs on after you disconnect):"
echo "  cd $DIR && bash upsc-unique-ranger/scripts/oracle-render.sh film"
