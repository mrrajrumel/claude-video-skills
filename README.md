<div align="center">

<img src="assets/banner.png" alt="Claude Video Skills: 36 skills for video, curated by Rumel Ahmed" width="100%">

### 36 AI skills for video, in one install

Download · transcribe · edit · reels &amp; shorts · 3D · HTML-to-video · motion graphics

[![Skills](https://img.shields.io/badge/skills-36-FFD84D?style=for-the-badge&labelColor=141414)](#-skills) [![Licence](https://img.shields.io/badge/licence-MIT-FFD84D?style=for-the-badge&labelColor=141414)](LICENSE) [![Agent Skills](https://img.shields.io/badge/format-Agent_Skills-FFD84D?style=for-the-badge&labelColor=141414)](https://agentskills.io/specification) [![For AI agents](https://img.shields.io/badge/for_AI_agents-AGENTS.md-FFD84D?style=for-the-badge&labelColor=141414)](AGENTS.md) [![Stars](https://img.shields.io/github/stars/mrrajrumel/claude-video-skills?style=for-the-badge&color=FFD84D&labelColor=141414)](https://github.com/mrrajrumel/claude-video-skills/stargazers)

Works with **Claude** · **ChatGPT &amp; Codex** · **Gemini CLI** · **Antigravity** · **GitHub Copilot** · **Cursor** · **VS Code**

[Quick start](#-quick-start) · [Demos](#-demos) · [Install](#-install) · [Skills](#-skills) · [Which skill?](#-which-skill-should-i-use) · [Credits](#-credits--licences) · [For AI agents](AGENTS.md) · [Connect](#-about-the-author)

</div>

## ⚡ Quick start

```bash
npx skills add mrrajrumel/claude-video-skills
```

Then just ask: *"Download this video and cut 3 shorts from it."* Your AI picks the right skill on its own.

> [!TIP]
> **Like it? Give it a ⭐** It helps other creators find this collection. [Star the repo →](https://github.com/mrrajrumel/claude-video-skills/stargazers)

## 🎬 Demos

| | 16:9 | 9:16 | 1:1 |
|---|---|---|---|
| **How to install** · 45 s | [![Install guide](demos/previews/install-16x9.gif)](demos/install-guide-16x9.mp4) | [▶ watch](demos/install-guide-9x16.mp4) | [▶ watch](demos/install-guide-1x1.mp4) |
| **What you can make** · 39 s | [![Use cases](demos/previews/use-cases-16x9.gif)](demos/use-cases-16x9.mp4) | [▶ watch](demos/use-cases-9x16.mp4) | [▶ watch](demos/use-cases-1x1.mp4) |
| **Promo reel** · 25 s | | [▶ watch](demos/promo-reel-9x16.mp4) | |
| **Street Film 3D** · 25 s | | [![Street Film 3D](demos/previews/street-film-3d.gif)](demos/street-film-3d-9x16.mp4) | |

<sub>Made with this collection's own explainer and sound-effects skills. Sounds are recorded CC0 effects, credited in <a href="demos/CREDITS.txt">demos/CREDITS.txt</a>.</sub>

## 📦 Install

All skills use the open **[Agent Skills](https://agentskills.io/specification)** format (a folder with a `SKILL.md`), so the same files work in every tool below. AI assistants: see **[AGENTS.md](AGENTS.md)** for install instructions.

| Your AI tool | Install with |
|---|---|
| **Claude Code** | `npx skills add mrrajrumel/claude-video-skills` · plugin (option 3) · `install.sh` |
| **OpenAI Codex** | `npx skills add … -a codex` · `install.sh --agent codex` |
| **Gemini CLI** | `npx skills add … -a gemini-cli` · `install.sh --agent gemini` |
| **Google Antigravity** | `npx skills add … -a antigravity` · `install.sh --agent antigravity` |
| **GitHub Copilot / VS Code** | `npx skills add … -a github-copilot` · `install.sh --agent copilot` |
| **Cursor** | `npx skills add … -a cursor` · `install.sh --agent cursor` |
| **Claude apps · ChatGPT** | upload ZIPs (option 4) |
| **Anything else** | `install.sh --agent universal` or `--dest <skills folder>` |

<details open>
<summary><b>1 · Skills CLI</b> (any coding agent)</summary>

```bash
npx skills add mrrajrumel/claude-video-skills
```

Finds the AI tools you have and asks where to install. Add `-a <tool>` to pick one.
</details>

<details>
<summary><b>2 · Install script</b> (no Node needed)</summary>

```bash
git clone https://github.com/mrrajrumel/claude-video-skills
cd claude-video-skills
bash install.sh                      # Claude Code
bash install.sh --agent codex        # or gemini, antigravity, antigravity-cli, copilot, cursor, universal, all
bash install.sh --project            # current project only
bash install.sh ghost-editor shorts  # only some skills
bash install.sh --uninstall          # remove
```
</details>

<details>
<summary><b>3 · Claude Code plugin</b></summary>

```text
/plugin marketplace add mrrajrumel/claude-video-skills
/plugin install video-creator-skills@rumel-video-skills
```

Or in one step on Claude Code 2.1.275+: `/plugin install video-creator-skills --marketplace mrrajrumel/claude-video-skills`
</details>

<details>
<summary><b>4 · Chat apps</b> (Claude apps, ChatGPT)</summary>

Get a ready-to-upload ZIP per skill from [`dist/app-uploads/`](dist/app-uploads/) (open one, then **Download raw file**).

- **Claude apps:** turn on code execution in **Settings → Capabilities**, then **Customize → Skills → + → Create skill → Upload a skill**.
- **ChatGPT:** **Skills → Create → Upload from your computer**.

One skill per ZIP.
</details>

<details>
<summary><b>5 · By hand</b></summary>

Copy any folder from `skills/` into your tool's skills folder, e.g. `~/.claude/skills/` (Claude Code), `~/.codex/skills/` (Codex) or `.agents/skills/` in a project.
</details>

> [!NOTE]
> **Chat apps vs. coding agents.** The 13 Three.js skills, `ffmpeg-usage`, `yt-dlp` and `whisper-transcribe` are instructions only and work anywhere. Skills that process your footage need FFmpeg, Node.js or Python, so they work best in a coding agent on your own computer.

> [!TIP]
> **Prefer to just ask?** Tell your AI: *"Install the skills from https://github.com/mrrajrumel/claude-video-skills"*. The repo's **[🤖 AGENTS.md](AGENTS.md)** tells any AI assistant how to install them in its own environment.

## 🗂 Skills

### Download, transcribe and edit

| Skill | What it does | Needs |
|---|---|---|
| [`yt-dlp`](skills/yt-dlp/) | Download video, audio, subtitles and playlists from YouTube and thousands of other sites; format selection, output templates, cookies and the Python API. | yt-dlp, ffmpeg (Python optional) |
| [`whisper-transcribe`](skills/whisper-transcribe/) | Speech-to-text with OpenAI Whisper: model choice, SRT/VTT subtitles, translation to English, word timestamps and fixes for hallucinations. | openai-whisper, ffmpeg; a GPU helps |
| [`ffmpeg-skill`](skills/ffmpeg-skill/) | 42 tested FFmpeg tools behind one request table: cut, join, reframe, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports, and a check of every output. | FFmpeg 6.1+, Python 3.10+ |
| [`ffmpeg-usage`](skills/ffmpeg-usage/) | A reference of ready-made ffmpeg commands: conversion, resizing, GIFs, audio, trimming and joining, subtitles, thumbnails, compression and platform presets. | ffmpeg |

### Reels and shorts

| Skill | What it does | Needs |
|---|---|---|
| [`ghost-editor`](skills/ghost-editor/) | Turns a raw talking-head phone recording into a finished vertical reel: best takes, pause trimming, face-safe captions, motion scenes, SFX and checked B-roll in 19 named styles, with approval gates. | macOS (Apple silicon), ffmpeg, Node, Python, Whisper, GEMINI_API_KEY |
| [`shorts`](skills/shorts/) | Pulls the best 15–55 s moments out of a long video, scores them, lets you pick, then renders animated captions and exports for YouTube Shorts, TikTok and Reels. | FFmpeg, Python 3.10+, Node 18+; NVIDIA GPU optional |

### Three.js (r186)

| Skill | What it does | Needs |
|---|---|---|
| [`threejs-fundamentals`](skills/threejs-fundamentals/) | Scene, cameras, renderer, tone mapping, animation loop, transforms, math and cleanup. | three@0.186 |
| [`threejs-geometry`](skills/threejs-geometry/) | Built-in shapes, 3D text, BufferGeometry, instancing, batching, points and lines. | three@0.186 |
| [`threejs-materials`](skills/threejs-materials/) | Every material type, PBR, blending, stencil and node materials. | three@0.186 |
| [`threejs-lighting`](skills/threejs-lighting/) | Light types and physical units, shadows, HDR environments, light probes. | three@0.186 |
| [`threejs-textures`](skills/threejs-textures/) | Loading, colour spaces, UV channels, texture types, render targets, memory. | three@0.186 |
| [`threejs-animation`](skills/threejs-animation/) | Keyframes, the animation mixer, skeletal and morph animation, blending. | three@0.186 |
| [`threejs-loaders`](skills/threejs-loaders/) | glTF with Draco/meshopt/KTX2, other formats, HDR/EXR, caching, cloning, disposal. | three@0.186 |
| [`threejs-asset-pipeline`](skills/threejs-asset-pipeline/) | Compressing and validating glTF with gltf-transform; loader wiring for each output; gltfjsx. | Node (for @gltf-transform/cli) |
| [`threejs-interaction`](skills/threejs-interaction/) | Raycasting, camera controls, transform gizmos, drag, hover and box selection. | three@0.186 |
| [`threejs-shaders`](skills/threejs-shaders/) | GLSL ShaderMaterial, shader chunks, onBeforeCompile, and the same effects in TSL. | three@0.186 |
| [`threejs-postprocessing`](skills/threejs-postprocessing/) | EffectComposer chains, built-in renderer effects and the WebGPU RenderPipeline. | three@0.186 |
| [`threejs-performance`](skills/threejs-performance/) | Measuring and cutting draw calls, memory, fill rate, CPU work and shader stalls. | three@0.186 |
| [`threejs-react-three-fiber`](skills/threejs-react-three-fiber/) | Three.js from React: Canvas, JSX scene graph, hooks, events, loading, drei helpers. | @react-three/fiber 9.8, drei 10.7 |

### HyperFrames (HTML rendered to video)

| Skill | What it does | Needs |
|---|---|---|
| [`hyperframes`](skills/hyperframes/) | Start here for any HyperFrames video: the render contract, the work loop and what each kind of video needs. | Node 22+, FFmpeg; install the HyperFrames skills together |
| [`hyperframes-cli`](skills/hyperframes-cli/) | Every CLI command: scaffold, check, snapshot, timeline edits, preview, render, history and recovery. | as above |
| [`hyperframes-registry`](skills/hyperframes-registry/) | About 450 ready-made blocks and components (transitions, titles, captions, charts, 3D) installed as editable source. | as above |
| [`media-use`](skills/media-use/) | Music, SFX, images, logos, voiceover, avatars, transcripts, cutouts and colour grades, from HeyGen or free local tools. | as above; HeyGen sign-in for some sources |
| [`figma`](skills/figma/) | Brings Figma assets, brand tokens, components and storyboard frames into a video as real motion. | as above, FIGMA_TOKEN |
| [`remotion-to-hyperframes`](skills/remotion-to-hyperframes/) | Ports Remotion, Motion Canvas, Lottie, Three.js, p5.js or rendered footage into HyperFrames and verifies it frame by frame. | as above |
| [`reverse-any-video`](skills/reverse-any-video/) | Rebuilds any video as an editable HyperFrames project, checked against the original frame by frame. | as above, HyperFrames Pro |
| [`slideshow`](skills/slideshow/) | Live HyperFrames decks with fragments, hotspots and presenter notes, served by hyperframes present. | as above |
| [`style-sampling`](skills/style-sampling/) | New episodes in five proven explainer styles (collage, finance, animated science, 3D brand, 3D true crime). | as above, HyperFrames Pro |

### Motion graphics

| Skill | What it does | Needs |
|---|---|---|
| [`street-film-3d`](skills/street-film-3d/) | Turns a script and a logo into a 3D ad: photo-real app shots, cars, one main character, shops, your own photos and videos, moving captions and sound. Clean B-roll too. [Tutorial](skills/street-film-3d/README.md). | Node, Python 3.10+, ffmpeg, Chrome or Playwright; Blender (`pip install bpy`) for photo-real shots |
| [`motion-broll`](skills/motion-broll/) | Motion-graphic B-roll for a talking-head video: one morphing shape driven by a cursor, every change on a spoken word. | Node, Python 3, ffmpeg, Playwright |
| [`object-separation`](skills/object-separation/) | Separates a person, product or hand from the background on your own machine, with per-frame masks. | Python 3.10+, ffmpeg, PyTorch, SAM 2 (downloads 156–898 MB) |
| [`sound-effects`](skills/sound-effects/) | A measured sound pass: cue list, beat grid, real CC0 effects, -16 LUFS mix and five timestamps to check by ear. | Python 3.10+, ffmpeg, librosa |
| [`explainer-default`](skills/explainer-default/) | A calm 45–90 s product demo: airy canvas, camera push-ins, the product UI rebuilt up close. | Node, Playwright + Chromium, ffmpeg |
| [`explainer-engaging`](skills/explainer-engaging/) | A 10–30 s one-take, loopable explainer: one hero element travels through the workflow as stations. | Node, Playwright + Chromium, ffmpeg |
| [`explainer-high-energy`](skills/explainer-high-energy/) | A 12–20 s beat-locked hype promo: kinetic type, shape-carried transitions, a HUD frame. | Node, Playwright + Chromium, ffmpeg |
| [`motion-video-director`](skills/motion-video-director/) | An all-in-one director for code-drawn motion graphics and edits, from references and an ElevenLabs VO script to final render. | Node 18+, Python 3.10+, ffmpeg, Playwright; optional API keys; original fetched on first use |

## 🧭 Which skill should I use?

| You want to… | Use |
|---|---|
| Download a video or its audio | `yt-dlp` |
| Transcribe speech or make subtitles | `whisper-transcribe` |
| Run one quick ffmpeg command | `ffmpeg-usage` |
| Do a full, checked edit or platform export | `ffmpeg-skill` |
| Polish one raw talking-head take into a reel | `ghost-editor` |
| Cut several shorts out of a long video | `shorts` |
| Add motion-graphic B-roll to a talking head | `motion-broll` |
| Make a product demo, story loop or hype promo | `explainer-default` · `explainer-engaging` · `explainer-high-energy` |
| Turn a script into a 3D ad with a character, cars and shops | `street-film-3d` |
| Build any video as editable HTML | `hyperframes` (routes to the other HyperFrames skills) |
| Copy or remake an existing video | `reverse-any-video` |
| Add sound effects to a motion-graphics video | `sound-effects` |
| Cut a subject out of footage | `object-separation` |
| Produce a whole video end to end with a voiceover | `motion-video-director` |
| Write Three.js or React Three Fiber code | the `threejs-*` skills |

Two skills sound alike? Name the one you want in your request.

## 🔒 Good to know

- **HyperFrames** sends a usage ping with the skill name when its skills start (honours its opt-out). `reverse-any-video` and `style-sampling` need a paid HyperFrames Pro plan; some `media-use` sources use HeyGen credits.
- **ghost-editor** sends frames to Google Gemini for its B-roll checks and needs a `GEMINI_API_KEY`.
- **motion-video-director** isn't bundled (its author published no licence): it downloads the original from its author's repo on first use.
- **Your media:** only download or reuse content you have the right to use.

## 🙏 Credits & licences

Curated, packaged and documented by **[Rumel Ahmed](https://github.com/mrrajrumel)**. Every skill is the work of its original author and keeps its own licence. Thank you to all of them:

| Skills | Original author | Licence |
|---|---|---|
| `yt-dlp` | [the yt-dlp project](https://github.com/yt-dlp/yt-dlp) · skill written for this collection | Unlicense |
| `whisper-transcribe` | [OpenAI](https://github.com/openai/whisper) · skill written for this collection | MIT |
| `ffmpeg-skill` | [kajisho5](https://github.com/kajisho5/ffmpeg-skill) | MIT |
| `ffmpeg-usage` | [Yong Choi (ychoi-kr)](https://github.com/ychoi-kr/claude-ffmpeg-skill) | MIT |
| `ghost-editor` | [kurbaitaev](https://github.com/kurbaitaev/ghost-editor) | MIT |
| `shorts` | [Daniel Agrici](https://github.com/agricidaniel/claude-shorts) | MIT |
| 13 `threejs-*` skills | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) | MIT |
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `figma`, `remotion-to-hyperframes`, `reverse-any-video`, `slideshow`, `style-sampling` | [HeyGen](https://github.com/heygen-com/hyperframes) | Apache-2.0 (modified, see NOTICE) |
| `motion-broll`, `object-separation`, `sound-effects`, `explainer-default`, `explainer-engaging`, `explainer-high-energy` | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) | MIT |
| `street-film-3d` | [Rumel Ahmed](https://github.com/mrrajrumel) · written for this collection | MIT |
| `motion-video-director` | [mattypark](https://github.com/mattypark/Motion-graphics-skill) | none published · loader only |

Each skill's licence is in its folder (`skills/<name>/LICENSE`) and in [`LICENSES/`](LICENSES/); what changed is in [`NOTICE.md`](NOTICE.md). The collection's own files are [MIT](LICENSE). If you redistribute a skill, keep its `LICENSE` with it.

## 👋 About the author

**Rumel Ahmed**, curator of this collection. Questions, bugs or a skill to suggest? [Open an issue](https://github.com/mrrajrumel/claude-video-skills/issues) or reach out.

### <img src="https://img.shields.io/badge/-Connect-0f172a?style=flat&logo=letsencrypt&logoColor=10B981" alt="Connect" /> Connect With Me

<p align="left">
  <a href="mailto:rajrum3l@gmail.com">
    <img src="https://img.shields.io/badge/Email-rajrum3l@gmail.com-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" />
  </a>
  <a href="https://github.com/mrrajrumel" target="_blank">
    <img src="https://img.shields.io/badge/GitHub-mrrajrumel-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
  <a href="https://linkedin.com/in/mrrajrumel" target="_blank">
    <img src="https://img.shields.io/badge/LinkedIn-mrrajrumel-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="https://instagram.com/mrrajrumel" target="_blank">
    <img src="https://img.shields.io/badge/Instagram-mrrajrumel-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" />
  </a>
  <a href="https://facebook.com/mrrajrumel" target="_blank">
    <img src="https://img.shields.io/badge/Facebook-mrrajrumel-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="Facebook" />
  </a>
  <a href="https://twitter.com/mrrajrumel" target="_blank">
    <img src="https://img.shields.io/badge/Twitter-mrrajrumel-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white" alt="Twitter" />
  </a>
</p>

---

<div align="center">

If these skills save you time, please <a href="https://github.com/mrrajrumel/claude-video-skills/stargazers"><b>⭐ star the repo</b></a>.<br>
<sub>Made with care by Rumel Ahmed · collection MIT · skills © their original authors</sub>

</div>
