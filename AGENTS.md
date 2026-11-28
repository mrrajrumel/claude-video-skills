# AGENTS.md — Claude Video Skills

Guidance for AI assistants and coding agents working with this repository.

## What this repository is

35 video skills in the open **Agent Skills** format (https://agentskills.io): each folder in `skills/` holds a `SKILL.md` (YAML front matter with `name` and `description`, then instructions) plus any scripts, references and assets it needs. Every skill is complete in its folder. A machine-readable index is in [`skills.json`](skills.json).

The skills work in any agent that reads Agent Skills: Claude (Claude Code, claude.ai, the Claude apps), OpenAI Codex and ChatGPT, Gemini CLI, Google Antigravity, GitHub Copilot, VS Code, Cursor and others.

## If the user asks you to install or import these skills

Use the first option your environment supports, then tell the user what you did and where the skills went.

1. **You can run commands on the user's machine** (Claude Code, Codex, Gemini CLI, Antigravity, Cursor, Copilot agent mode):
   ```bash
   npx skills add mrrajrumel/claude-video-skills          # detects installed agents and asks which to use
   ```
   Or, without Node: clone the repo and run `bash install.sh --agent <agent>`, where `<agent>` is `claude`, `codex`, `gemini`, `antigravity`, `antigravity-cli`, `copilot`, `cursor`, `universal` or `all`. Add `--project` to install into the current project only.

2. **You are a chat assistant with a skills feature but no shell** (for example claude.ai or ChatGPT):
   - If you have a tool that saves a skill from its `SKILL.md` text, read `skills/<name>/SKILL.md` and save it, one skill per call. Skills that need their scripts or assets (see "Needs files" below) also need those files; if your tool cannot attach them, tell the user and use option 3 for those.
   - Otherwise, point the user to the ready-made upload ZIPs: one per skill at `dist/app-uploads/<name>.zip` (https://github.com/mrrajrumel/claude-video-skills/tree/main/dist/app-uploads). Each ZIP has the skill folder at its top level and a description of 200 characters or fewer, which chat apps require.
     - **Claude apps:** Customize → Skills → **+** → Create skill → Upload a skill.
     - **ChatGPT:** Skills → Create → Upload from your computer.

3. **You cannot install anything:** explain the options above to the user and link https://github.com/mrrajrumel/claude-video-skills#-install.

Do not change the skills' instructions or remove their licence files while installing.

## Which skills need a local machine

- **Instructions only** (work in any agent, including chat apps): the 13 `threejs-*` skills, `ffmpeg-usage`, `yt-dlp`, `whisper-transcribe`.
- **Needs files and local tools** (FFmpeg, Node.js, Python, sometimes a GPU or API keys; best in a coding agent on the user's computer): `ffmpeg-skill`, `ghost-editor`, `shorts`, the 9 HyperFrames skills (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `figma`, `remotion-to-hyperframes`, `reverse-any-video`, `slideshow`, `style-sampling`), `motion-broll`, `object-separation`, `sound-effects`, the three `explainer-*` skills, `motion-video-director`. In chat-app sandboxes these may be limited by missing tools or blocked network access.
- Install the HyperFrames skills together: they share the launcher in `skills/hyperframes/scripts/`.

## Credits and licences

Curated by Rumel Ahmed (https://github.com/mrrajrumel). Each skill is the work of its original author and keeps its own licence (`skills/<name>/LICENSE`, `LICENSES/`, `NOTICE.md`). Keep those files with any copy.
