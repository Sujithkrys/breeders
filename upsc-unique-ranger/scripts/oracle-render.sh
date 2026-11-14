#!/usr/bin/env bash
# Render on the Oracle ARM box (after oracle-setup.sh). Run from the repo root.
#   bash upsc-unique-ranger/scripts/oracle-render.sh test   one still, to check the setup (~1 min)
#   bash upsc-unique-ranger/scripts/oracle-render.sh film   the whole film in tmux (keeps running after you disconnect)
# Follow a film render:  tmux attach -t film   (detach: Ctrl-b then d)
# Result: upsc-unique-ranger/films/article-1/video/article-1-film.mp4 (copy it home with scp)
set -euo pipefail
[ -f .render-env ] && set -a && . ./.render-env && set +a
case "${1:-}" in
  test)
    mkdir -p /tmp/upsc-test
    b=""; [ -n "${BROWSER_EXECUTABLE:-}" ] && b="--browser-executable=$BROWSER_EXECUTABLE"
    npx remotion still upsc-unique-ranger/src/index.ts A1-hook-map /tmp/upsc-test/hook-map.jpg \
      --public-dir upsc-unique-ranger/public --gl=swangle --scale=0.5 --timeout=600000 $b
    echo "ok: /tmp/upsc-test/hook-map.jpg" ;;
  film)
    tmux new-session -d -s film "CONC=${CONC:-3} bash upsc-unique-ranger/scripts/film.sh 2>&1 | tee /tmp/upsc-film-run.log"
    echo "rendering in tmux session 'film' (log: /tmp/upsc-film-run.log)" ;;
  *) echo "usage: $0 test|film"; exit 1 ;;
esac
