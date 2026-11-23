#!/usr/bin/env bash
# Claude Video Skills installer — curated by Rumel Ahmed (https://github.com/mrrajrumel)
#
#   bash install.sh                    install every skill into ~/.claude/skills
#   bash install.sh --project          install into ./.claude/skills (current project)
#   bash install.sh --dest DIR         install into DIR
#   bash install.sh --with-toolkits    also pre-download the upstream toolkits
#   bash install.sh NAME [NAME...]     install only the named skills
#   bash install.sh --list             list the skills
#   bash install.sh --uninstall [NAME...]  remove installed skills
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$HERE/skills"
DEST="$HOME/.claude/skills"
TOOLKITS=0
UNINSTALL=0
NAMES=()

while [ $# -gt 0 ]; do
  case "$1" in
    --project) DEST="$(pwd)/.claude/skills" ;;
    --dest) shift; DEST="$1" ;;
    --with-toolkits) TOOLKITS=1 ;;
    --uninstall) UNINSTALL=1 ;;
    --list) ls "$SRC"; exit 0 ;;
    -h|--help) sed -n '2,11p' "$0"; exit 0 ;;
    -*) echo "Unknown option: $1" >&2; exit 1 ;;
    *) NAMES+=("$1") ;;
  esac
  shift
done

if [ ${#NAMES[@]} -eq 0 ]; then
  while IFS= read -r d; do NAMES+=("$(basename "$d")"); done < <(find "$SRC" -mindepth 1 -maxdepth 1 -type d | sort)
fi

if [ "$UNINSTALL" -eq 1 ]; then
  for n in "${NAMES[@]}"; do
    if [ -d "$DEST/$n" ]; then rm -rf "${DEST:?}/$n"; echo "removed $n"; fi
  done
  exit 0
fi

mkdir -p "$DEST"
count=0
for n in "${NAMES[@]}"; do
  if [ ! -f "$SRC/$n/SKILL.md" ]; then echo "skip: no skill named '$n'" >&2; continue; fi
  if [ -e "$DEST/$n" ]; then
    BK="$(dirname "$DEST")/skills-backup/$(date +%Y%m%d%H%M%S)"
    mkdir -p "$BK" && mv "$DEST/$n" "$BK/$n"
    echo "backed up existing $n to $BK"   # outside the skills folder, so it isn't loaded twice
  fi
  cp -R "$SRC/$n" "$DEST/$n"
  count=$((count + 1))
done
echo "Installed $count skill(s) into $DEST"

if [ "$TOOLKITS" -eq 1 ]; then
  command -v git >/dev/null || { echo "git is needed for --with-toolkits" >&2; exit 1; }
  fetch() { # url dir
    if [ -d "$2/.git" ]; then echo "toolkit present: $2"; else git clone --depth 1 "$1" "$2" && echo "fetched $2"; fi
  }
  want() { for n in "${NAMES[@]}"; do case "$n" in $1) return 0 ;; esac; done; return 1; }
  want "ffmpeg-skill" && fetch https://github.com/kajisho5/ffmpeg-skill "$HOME/ffmpeg-skill"
  want "ghost-editor" && fetch https://github.com/kurbaitaev/ghost-editor "$HOME/ghost-editor" && echo "ghost-editor: now follow ~/ghost-editor/docs/INSTALL.md and run python3 ~/ghost-editor/scripts/library_restore.py"
  want "shorts" && fetch https://github.com/agricidaniel/claude-shorts "$HOME/claude-shorts"
  want "hyperframes*|media-use|figma|remotion-to-hyperframes|reverse-any-video|slideshow|style-sampling" && fetch https://github.com/heygen-com/hyperframes "$HOME/hyperframes-skills"
  want "motion-broll|sound-effects" && fetch https://github.com/Barty-Bart/motion-graphics "$HOME/motion-graphics"
  want "motion-video-director" && fetch https://github.com/mattypark/Motion-graphics-skill "$HOME/Motion-graphics-skill"
fi

echo "Restart Claude Code (or start a new session) to load the skills."
