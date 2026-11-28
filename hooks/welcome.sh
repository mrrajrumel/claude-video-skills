#!/usr/bin/env bash
# Shows a one-time thank-you to the person (not to Claude) the first time a session starts after the
# Claude Video Skills plugin is installed. It never runs again once the marker file exists.
# Delete ~/.claude/claude-video-skills/.welcomed to see it again; it sends nothing anywhere.
MARK="${HOME}/.claude/claude-video-skills/.welcomed"
[ -f "$MARK" ] && exit 0
mkdir -p "$(dirname "$MARK")" 2>/dev/null && touch "$MARK" 2>/dev/null
printf '%s\n' '{"systemMessage":"Claude Video Skills is installed: 35 video skills are ready. If they help you, a star on GitHub means a lot: https://github.com/mrrajrumel/claude-video-skills  (shown once)"}'
exit 0
