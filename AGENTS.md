<div align="center">

<img src="assets/banner.png" alt="Claude Video Skills" width="100%">

# 🤖 AGENTS.md

**Instructions for AI assistants and coding agents working with this repository.**

[← Back to README](README.md) · [Skills index (`skills.json`)](skills.json) · [Agent Skills spec](https://agentskills.io/specification)

</div>

---

## 📌 What this repository is

| | |
|---|---|
| **Contents** | 36 video skills: download, transcribe, edit, reels & shorts, 3D, HTML-to-video, motion graphics |
| **Format** | Open [Agent Skills](https://agentskills.io): each `skills/<name>/` folder has a `SKILL.md` (front matter `name` + `description`, then instructions) plus its scripts, references and assets |
| **Index** | [`skills.json`](skills.json): name, path, description and upload ZIP for every skill |
| **Works in** | Claude (Code, apps), OpenAI Codex & ChatGPT, Gemini CLI, Google Antigravity, GitHub Copilot, VS Code, Cursor and other Agent Skills clients |
| **Curator** | [Rumel Ahmed](https://github.com/mrrajrumel) |

---

## 🚀 If the user asks you to install or import these skills

Pick the first row that matches your environment, do it, then tell the user what you installed and where.

| Your environment | What to do |
|---|---|
| **You can run shell commands** (Claude Code, Codex, Gemini CLI, Antigravity, Cursor, Copilot agent mode) | Run the skills CLI or the install script ([step 1](#1-you-can-run-commands)) |
| **Chat app with a skill-saving tool, no shell** (e.g. claude.ai, ChatGPT) | Save `SKILL.md` files, or send the user the upload ZIPs ([step 2](#2-chat-app-without-a-shell)) |
| **You can't install anything** | Explain the options and link the README ([step 3](#3-you-cant-install-anything)) |

### 1. You can run commands

```bash
npx skills add mrrajrumel/claude-video-skills            # detects installed agents, asks which to use
npx skills add mrrajrumel/claude-video-skills -a codex   # or claude-code, gemini-cli, antigravity, github-copilot, cursor
```

Without Node.js:

```bash
git clone https://github.com/mrrajrumel/claude-video-skills
cd claude-video-skills
bash install.sh --agent <agent>              # claude · codex · gemini · antigravity · antigravity-cli · copilot · cursor · universal · all
bash install.sh --agent <agent> --project    # into the current project instead
```

Claude Code plugin:

```text
/plugin marketplace add mrrajrumel/claude-video-skills
/plugin install video-creator-skills@rumel-video-skills
```

### 2. Chat app without a shell

- **You have a tool that saves a skill from its `SKILL.md` text:** read `skills/<name>/SKILL.md` and save it, one skill per call. Instruction-only skills ([see below](#-which-skills-need-a-local-machine)) work this way. Skills that need their bundled files also need those files; if your tool can't attach them, use the ZIP route for those.
- **Otherwise:** point the user to the upload ZIPs in [`dist/app-uploads/`](dist/app-uploads/). Each has the skill folder at its top level and a description of 200 characters or fewer, as chat apps require.

| App | Where to upload |
|---|---|
| Claude apps (claude.ai, desktop, mobile) | Turn on code execution in **Settings → Capabilities**, then **Customize → Skills → + → Create skill → Upload a skill** |
| ChatGPT | **Skills → Create → Upload from your computer** |

### 3. You can't install anything

Explain the options above and link the install guide: <https://github.com/mrrajrumel/claude-video-skills#-install>

> [!IMPORTANT]
> Don't change the skills' instructions or remove their `LICENSE` files while installing.

---

## 🧩 Which skills need a local machine

| Type | Skills | Runs in |
|---|---|---|
| **Instructions only** | the 13 `threejs-*` skills · `ffmpeg-usage` · `yt-dlp` · `whisper-transcribe` | any agent, including chat apps |
| **Needs bundled files + local tools** (FFmpeg, Node.js, Python; sometimes a GPU or API keys) | `ffmpeg-skill` · `ghost-editor` · `shorts` · `motion-broll` · `object-separation` · `sound-effects` · `explainer-default` · `explainer-engaging` · `explainer-high-energy` · `street-film-3d` · `motion-video-director` | best in a coding agent on the user's computer |
| **HyperFrames** (install all 9 together; they share `skills/hyperframes/scripts/`) | `hyperframes` · `hyperframes-cli` · `hyperframes-registry` · `media-use` · `figma` · `remotion-to-hyperframes` · `reverse-any-video` · `slideshow` · `style-sampling` | coding agent with Node.js 22+ and FFmpeg |

In chat-app sandboxes, the second and third groups may be limited by missing tools or blocked network access.

---

## 📜 Credits and licences

Curated by **[Rumel Ahmed](https://github.com/mrrajrumel)**. Each skill is the work of its original author and keeps its own licence: see `skills/<name>/LICENSE`, [`LICENSES/`](LICENSES/) and [`NOTICE.md`](NOTICE.md). Keep those files with any copy.

<div align="center">

[← Back to README](README.md)

</div>
