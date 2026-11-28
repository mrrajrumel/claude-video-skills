<div align="center">

<img src="assets/banner.png" alt="Claude Video Skills: 35 skills for video, curated by Rumel Ahmed" width="100%">

### 35 Claude skills for video, in one install

Download · transcribe · edit · reels &amp; shorts · 3D · HTML-to-video · motion graphics

**Works with** Claude · ChatGPT &amp; Codex · Gemini CLI · Antigravity · GitHub Copilot · Cursor · VS Code, and any agent that reads [Agent Skills](https://agentskills.io)

[![Skills](https://img.shields.io/badge/skills-35-FFD84D?style=for-the-badge&labelColor=141414)](#-skills-at-a-glance) [![Licence](https://img.shields.io/badge/licence-MIT-FFD84D?style=for-the-badge&labelColor=141414)](LICENSE) [![Claude Code plugin](https://img.shields.io/badge/Claude_Code-plugin-FFD84D?style=for-the-badge&labelColor=141414)](#-install) [![Stars](https://img.shields.io/github/stars/mrrajrumel/claude-video-skills?style=for-the-badge&color=FFD84D&labelColor=141414)](https://github.com/mrrajrumel/claude-video-skills/stargazers)

**[Works with](#-works-with)** &nbsp;·&nbsp; **[Install](#-install)** &nbsp;·&nbsp; **[Demos](#-demo-videos)** &nbsp;·&nbsp; **[Skills](#-skills-at-a-glance)** &nbsp;·&nbsp; **[Which skill?](#-which-skill-should-i-use)** &nbsp;·&nbsp; **[Credits](#-credits)**

Curated, packaged and maintained by **[Rumel Ahmed](https://github.com/mrrajrumel)**

</div>

<br>

## ⚡ Quick start

```bash
npx skills add mrrajrumel/claude-video-skills
```

Then just ask your AI: *"Download this video and cut 3 shorts from it."* The right skill takes it from there. Using a chat app instead (claude.ai, ChatGPT)? See [Option 4](#-install).

> [!TIP]
> **Like it? Give it a ⭐.** Stars help other creators find this collection, and they tell me which skills to add next. [Star the repo →](https://github.com/mrrajrumel/claude-video-skills/stargazers)

Every skill is bundled in full here (scripts, references, engines, templates and media libraries), so one install gives you everything. Each skill is the work of its original author, credited below and in [`NOTICE.md`](NOTICE.md); every skill folder carries its own `LICENSE`.

## 🎬 Demo videos

| | 16:9 | 9:16 | 1:1 |
|---|---|---|---|
| **How to install**, all five ways (45 s) | [![Install guide](demos/previews/install-16x9.gif)](demos/install-guide-16x9.mp4) | [9:16 video](demos/install-guide-9x16.mp4) | [1:1 video](demos/install-guide-1x1.mp4) |
| **What you can make**, six example prompts (39 s) | [![Use cases](demos/previews/use-cases-16x9.gif)](demos/use-cases-16x9.mp4) | [9:16 video](demos/use-cases-9x16.mp4) | [1:1 video](demos/use-cases-1x1.mp4) |
| **Promo reel** (25 s) | | [9:16 video](demos/promo-reel-9x16.mp4) | |

The demos were made with skills from this collection (the explainer and sound-effects skills): the motion is code-rendered and the sounds are recorded CC0 effects from the bundled library, credited in [`demos/CREDITS.txt`](demos/CREDITS.txt). The example prompts show the kind of request that triggers each skill; what you get depends on your footage and setup.

## 🤝 Works with

Every skill uses the open **[Agent Skills](https://agentskills.io)** format (a folder with a `SKILL.md`), so the same files work across AI tools.

| AI tool | How to install | Skills folder it reads |
|---|---|---|
| **Claude Code** | `npx skills add mrrajrumel/claude-video-skills` · plugin · `install.sh` | `~/.claude/skills/` |
| **Claude apps** (claude.ai, desktop, mobile) | Upload ZIPs: Customize → Skills → + → Upload a skill | — |
| **ChatGPT** | Upload ZIPs: Skills → Create → Upload from your computer | — |
| **OpenAI Codex** | `npx skills add … -a codex` · `install.sh --agent codex` | `~/.codex/skills/` |
| **Gemini CLI** | `npx skills add … -a gemini-cli` · `install.sh --agent gemini` | `~/.gemini/skills/` |
| **Google Antigravity** | `npx skills add … -a antigravity` · `install.sh --agent antigravity` | `~/.gemini/config/skills/` (app), `.agents/skills/` (project) |
| **GitHub Copilot / VS Code** | `npx skills add … -a github-copilot` · `install.sh --agent copilot` | `~/.copilot/skills/`, `.agents/skills/` |
| **Cursor** | `npx skills add … -a cursor` · `install.sh --agent cursor` | `~/.cursor/skills/` |
| **Any other agent** | `install.sh --agent universal` or `--dest <its skills folder>` | `~/.agents/skills/` |

> [!NOTE]
> **Chat apps vs. coding agents.** Instruction-only skills (the 13 Three.js skills, `ffmpeg-usage`, `yt-dlp`, `whisper-transcribe`) work everywhere. Skills that run scripts on your footage (FFmpeg editing, reels, HyperFrames, motion graphics) work best in a coding agent on your own computer, where FFmpeg, Node.js and Python are installed; in a chat app's sandbox they can be limited by missing tools or blocked downloads.

### Just ask your AI to import it

In an agent that can run commands, you can simply say: *"Install the skills from https://github.com/mrrajrumel/claude-video-skills"*. The repo includes an [`AGENTS.md`](AGENTS.md) that tells any AI how to install them in its own environment, and a [`skills.json`](skills.json) index of every skill. In a chat app, the AI can read the skills but usually can't install them for you; it will point you to the upload ZIPs instead.

## 📦 Install

Five ways, pick one. **Option 1** is the quickest.

<details open>
<summary><b>Option 1 · the skills CLI (any coding agent)</b></summary>

```bash
npx skills add mrrajrumel/claude-video-skills
```

It finds the AI tools you have installed and asks which to add the skills to. Pick the skills you want, or all of them. Target one tool with `-a`, for example `-a codex`, `-a gemini-cli`, `-a antigravity`, `-a cursor` or `-a claude-code`.
</details>

<details>
<summary><b>Option 2 · install script (no Node needed)</b></summary>

```bash
git clone https://github.com/mrrajrumel/claude-video-skills
cd claude-video-skills
bash install.sh                      # Claude Code: ~/.claude/skills
bash install.sh --agent codex        # or gemini, antigravity, antigravity-cli, copilot, cursor, universal
bash install.sh --agent all          # every supported agent at once
bash install.sh --project            # only the current project
bash install.sh ghost-editor shorts  # only the named skills
bash install.sh --uninstall          # remove them again
```
</details>

<details>
<summary><b>Option 3 · Claude Code plugin</b></summary>

In Claude Code:

```text
/plugin marketplace add mrrajrumel/claude-video-skills
/plugin install video-creator-skills@rumel-video-skills
```

On Claude Code 2.1.275 or later you can do it in one step:

```text
/plugin install video-creator-skills --marketplace mrrajrumel/claude-video-skills
```

The plugin is named `video-creator-skills` because Claude Code reserves plugin names that start with `claude-`. Its skills show up as `video-creator-skills:<skill>`.
</details>

<details>
<summary><b>Option 4 · chat apps: Claude apps and ChatGPT (upload ZIPs)</b></summary>

Download the ZIP for each skill you want from **[`dist/app-uploads/`](dist/app-uploads/)** (open a ZIP on GitHub, then **Download raw file**). Each one is ready to upload: the skill folder is at the top level and its description fits the 200-character limit chat apps use.

- **Claude apps (claude.ai, desktop, mobile):** turn on code execution in **Settings → Capabilities**, then go to **Customize → Skills → + → Create skill → Upload a skill**.
- **ChatGPT:** go to **Skills → Create → Upload from your computer**. ChatGPT scans each skill before it becomes available.

One skill per ZIP. To rebuild the ZIPs yourself: `python3 tools/build-app-zips.py`.
</details>

<details>
<summary><b>Option 5 · by hand</b></summary>

Copy any folder from `skills/` into your agent's skills folder (see [Works with](#-works-with)), for example `~/.claude/skills/` for every Claude Code project or `.claude/skills/` for one.

</details>

After installing, restart Claude Code or start a new session. The install script and the plugin show a one-time thank-you note with a link to star the repo; nothing else is ever shown or sent.

## 🧠 How the skills work

Every skill is a folder with a `SKILL.md`. Claude reads the short description of each installed skill and loads the full instructions when a request matches.

- **Self-contained skills** (the Three.js set, ffmpeg-usage, yt-dlp, whisper-transcribe, object-separation and the three explainers) need nothing beyond the tools they name.
- **Toolkit skills** (ffmpeg-skill, ghost-editor, shorts, the HyperFrames set, motion-broll, sound-effects) come with their full scripts, references, engines and media libraries bundled inside their own folders in this repository, so nothing is downloaded from the original authors' repositories. A few run a one-time setup for packages (for example `shorts` runs `setup.sh` for its Python and Node packages, and `ghost-editor` can download extra media its author keeps outside git). Install the HyperFrames skills together, because they share the launcher in `hyperframes/`.
- **motion-video-director** is a loader: its upstream repository has no licence, so this collection links to it instead of copying it, and the loader fetches the original when the skill runs.

## 🗂 Skills at a glance

35 skills in five groups. Click a skill for its details.

### Download, transcribe and edit

| Skill | What it does | Original author |
|---|---|---|
| [`yt-dlp`](skills/yt-dlp/SKILL.md) | Download video, audio, subtitles and playlists from YouTube and thousands of other sites; format selection, output templates, cookies and the Python API. | [the yt-dlp project](https://github.com/yt-dlp/yt-dlp) |
| [`whisper-transcribe`](skills/whisper-transcribe/SKILL.md) | Speech-to-text with OpenAI Whisper: model choice, SRT/VTT subtitles, translation to English, word timestamps and fixes for hallucinations. | [OpenAI](https://github.com/openai/whisper) |
| [`ffmpeg-skill`](skills/ffmpeg-skill/SKILL.md) | 42 tested FFmpeg tools behind one request table: cut, join, reframe, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports, and a check of every output. | [kajisho5](https://github.com/kajisho5/ffmpeg-skill) |
| [`ffmpeg-usage`](skills/ffmpeg-usage/SKILL.md) | A reference of ready-made ffmpeg commands: conversion, resizing, GIFs, audio, trimming and joining, subtitles, thumbnails, compression and platform presets. | [Yong Choi (ychoi-kr)](https://github.com/ychoi-kr/claude-ffmpeg-skill) |

<details>
<summary><code>yt-dlp</code> details</summary>

- **Triggers when:** Use when the user wants to download video or audio from YouTube or other sites, extract audio, grab subtitles or playlists, or script yt-dlp from the command line or Python.
- **Needs:** yt-dlp, ffmpeg (Python optional)
- **Original author:** [the yt-dlp project](https://github.com/yt-dlp/yt-dlp) · licence: Unlicense (public domain)
- **In this collection:** Written for this collection from the yt-dlp README
- **Files:** [`skills/yt-dlp/`](skills/yt-dlp/)

</details>

<details>
<summary><code>whisper-transcribe</code> details</summary>

- **Triggers when:** Use when the user wants speech in an audio or video file transcribed, subtitled (SRT/VTT) or translated to English with OpenAI Whisper, from the command line or Python.
- **Needs:** openai-whisper, ffmpeg; a GPU helps
- **Original author:** [OpenAI](https://github.com/openai/whisper) · licence: MIT
- **In this collection:** Written for this collection from the Whisper README and CLI source
- **Files:** [`skills/whisper-transcribe/`](skills/whisper-transcribe/)

</details>

<details>
<summary><code>ffmpeg-skill</code> details</summary>

- **Triggers when:** Edit video and audio with local FFmpeg: cut, join, reframe, speed, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports and checks. Use whenever the user mentions a video or audio file (mp4, mov, wav, m4a), footage, captions, a reel or short, YouTube/TikTok delivery, LUFS or ffmpeg, even without saying "edit".
- **Needs:** FFmpeg 6.1+, Python 3.10+
- **Original author:** [kajisho5](https://github.com/kajisho5/ffmpeg-skill) · licence: MIT
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/ffmpeg-skill/`](skills/ffmpeg-skill/)

</details>

<details>
<summary><code>ffmpeg-usage</code> details</summary>

- **Triggers when:** ffmpeg recipes and best practices: convert, concatenate, merge, resize, compress, GIF creation, audio extraction, subtitles, optimize for social platforms.
- **Needs:** ffmpeg
- **Original author:** [Yong Choi (ychoi-kr)](https://github.com/ychoi-kr/claude-ffmpeg-skill) · licence: MIT
- **In this collection:** Original skill and example script, unchanged
- **Files:** [`skills/ffmpeg-usage/`](skills/ffmpeg-usage/)

</details>

### Reels and shorts

| Skill | What it does | Original author |
|---|---|---|
| [`ghost-editor`](skills/ghost-editor/SKILL.md) | Turns a raw talking-head phone recording into a finished vertical reel: best takes, pause trimming, face-safe captions, motion scenes, SFX and checked B-roll in 19 named styles, with approval gates. | [kurbaitaev](https://github.com/kurbaitaev/ghost-editor) |
| [`shorts`](skills/shorts/SKILL.md) | Pulls the best 15–55 s moments out of a long video, scores them, lets you pick, then renders animated captions and exports for YouTube Shorts, TikTok and Reels. | [Daniel Agrici](https://github.com/agricidaniel/claude-shorts) |

<details>
<summary><code>ghost-editor</code> details</summary>

- **Triggers when:** Turns a raw talking-head phone recording into a finished vertical 1080x1920 reel (Instagram, TikTok, Shorts): best takes, pause trimming, captions, motion scenes, SFX, B-roll, 19 named styles. Not for landscape screen recordings.
- **Needs:** macOS (Apple silicon), ffmpeg, Node, Python, Whisper, GEMINI_API_KEY
- **Original author:** [kurbaitaev](https://github.com/kurbaitaev/ghost-editor) · licence: MIT
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/ghost-editor/`](skills/ghost-editor/)

</details>

<details>
<summary><code>shorts</code> details</summary>

- **Triggers when:** Interactive longform-to-shortform video creator: extracts scored, captioned vertical clips (YouTube Shorts, TikTok, Reels) from a long video. Use for "shorts", "short clips", "extract clips", "reels from video", "vertical clips".
- **Needs:** FFmpeg, Python 3.10+, Node 18+; NVIDIA GPU optional
- **Original author:** [Daniel Agrici](https://github.com/agricidaniel/claude-shorts) · licence: MIT
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/shorts/`](skills/shorts/)

</details>

### Three.js (r186)

| Skill | What it does | Original author |
|---|---|---|
| [`threejs-fundamentals`](skills/threejs-fundamentals/SKILL.md) | Scene, cameras, renderer, tone mapping, animation loop, transforms, math and cleanup. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-geometry`](skills/threejs-geometry/SKILL.md) | Built-in shapes, 3D text, BufferGeometry, instancing, batching, points and lines. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-materials`](skills/threejs-materials/SKILL.md) | Every material type, PBR, blending, stencil and node materials. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-lighting`](skills/threejs-lighting/SKILL.md) | Light types and physical units, shadows, HDR environments, light probes. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-textures`](skills/threejs-textures/SKILL.md) | Loading, colour spaces, UV channels, texture types, render targets, memory. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-animation`](skills/threejs-animation/SKILL.md) | Keyframes, the animation mixer, skeletal and morph animation, blending. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-loaders`](skills/threejs-loaders/SKILL.md) | glTF with Draco/meshopt/KTX2, other formats, HDR/EXR, caching, cloning, disposal. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-asset-pipeline`](skills/threejs-asset-pipeline/SKILL.md) | Compressing and validating glTF with gltf-transform; loader wiring for each output; gltfjsx. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-interaction`](skills/threejs-interaction/SKILL.md) | Raycasting, camera controls, transform gizmos, drag, hover and box selection. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-shaders`](skills/threejs-shaders/SKILL.md) | GLSL ShaderMaterial, shader chunks, onBeforeCompile, and the same effects in TSL. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-postprocessing`](skills/threejs-postprocessing/SKILL.md) | EffectComposer chains, built-in renderer effects and the WebGPU RenderPipeline. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-performance`](skills/threejs-performance/SKILL.md) | Measuring and cutting draw calls, memory, fill rate, CPU work and shader stalls. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| [`threejs-react-three-fiber`](skills/threejs-react-three-fiber/SKILL.md) | Three.js from React: Canvas, JSX scene graph, hooks, events, loading, drei helpers. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |

<details>
<summary><code>threejs-fundamentals</code> details</summary>

- **Triggers when:** Three.js scene setup: scenes and fog, cameras, the renderer and tone mapping, the animation loop, object hierarchies, transforms, core math and cleanup, on WebGL or with WebGPU and TSL. Use when creating a scene from scratch, configuring a camera or renderer, handling resize, or arranging objects.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-fundamentals/`](skills/threejs-fundamentals/)

</details>

<details>
<summary><code>threejs-geometry</code> details</summary>

- **Triggers when:** Creating and shaping three.js geometry: built-in shapes, 3D text, vertex buffers and attributes, merging, instancing, batching, point clouds and lines, on WebGL or with WebGPU and TSL. Use when building 3D shapes or text, custom vertex data, custom meshes, instanced meshes, or point clouds.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-geometry/`](skills/threejs-geometry/)

</details>

<details>
<summary><code>threejs-materials</code> details</summary>

- **Triggers when:** Choosing and configuring three.js materials - unlit, diffuse, specular, PBR, toon, point and line materials - shared properties like blending and stencil, environment response, and the WebGPU node-material and TSL equivalents. Use when styling meshes or tuning material behavior.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-materials/`](skills/threejs-materials/)

</details>

<details>
<summary><code>threejs-lighting</code> details</summary>

- **Triggers when:** Light types and physical units, shadow maps, HDR environment lighting, light probes, and lighting performance, on WebGL or with WebGPU and TSL. Use when adding or tuning lights, fixing shadow acne, setting up image-based lighting, or dimming an environment map.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-lighting/`](skills/threejs-lighting/)

</details>

<details>
<summary><code>threejs-textures</code> details</summary>

- **Triggers when:** Three.js textures: image loading, color spaces, UV channels and transforms, texture types from canvas to HDR and KTX2, render targets, texture memory. Use when working with images on materials, UV coordinates, cubemaps, render targets or texture optimization; on WebGL or with WebGPU and TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-textures/`](skills/threejs-textures/)

</details>

<details>
<summary><code>threejs-animation</code> details</summary>

- **Triggers when:** Keyframe, skeletal and morph-target animation, procedural motion and clip blending, on WebGL or with WebGPU and TSL. Use when animating objects, playing glTF animations, posing bones, driving morph targets, or mixing and crossfading clips.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-animation/`](skills/threejs-animation/)

</details>

<details>
<summary><code>threejs-loaders</code> details</summary>

- **Triggers when:** Loading three.js assets: glTF with Draco, meshopt and KTX2 compression, other model formats, textures, HDR and EXR environments, progress, caching, cloning and disposal. Use when loading 3D models, textures or environment maps, or managing loading progress, on WebGL or with WebGPU and TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-loaders/`](skills/threejs-loaders/)

</details>

<details>
<summary><code>threejs-asset-pipeline</code> details</summary>

- **Triggers when:** Shrinking glTF assets for three.js with gltf-transform: inspect, validate and optimize commands, Draco, meshopt and quantization, KTX2, WebP and AVIF textures, the loader setup each output needs, and gltfjsx for React. Use when compressing, optimizing or validating 3D models before loading them.
- **Needs:** Node (for @gltf-transform/cli)
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-asset-pipeline/`](skills/threejs-asset-pipeline/)

</details>

<details>
<summary><code>threejs-interaction</code> details</summary>

- **Triggers when:** Picking with raycasting, camera controls, transform gizmos, drag, hover and box selection for three.js, identical under WebGL and WebGPU. Use when handling mouse, touch or keyboard input, detecting clicks on 3D objects, adding camera controls, or making scene objects interactive.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-interaction/`](skills/threejs-interaction/)

</details>

<details>
<summary><code>threejs-shaders</code> details</summary>

- **Triggers when:** Custom GLSL vertex and fragment shaders: uniforms, varyings, shader chunks, extending built-in materials, instanced attributes, plus the same effects as node materials with TSL on WebGPU. Use when writing a shader, a custom material or effect, moving vertices in a shader, or porting GLSL to TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-shaders/`](skills/threejs-shaders/)

</details>

<details>
<summary><code>threejs-postprocessing</code> details</summary>

- **Triggers when:** Three.js post-processing: composer pass chains, built-in renderer effects, and the WebGPU/TSL node pipeline — bloom, depth of field, ambient occlusion, custom screen effects. Use when adding visual effects, color grading, blur, glow, or screen-space shaders, on WebGL or with WebGPU and TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-postprocessing/`](skills/threejs-postprocessing/)

</details>

<details>
<summary><code>threejs-performance</code> details</summary>

- **Triggers when:** Measuring and optimizing three.js speed: render statistics, memory counters, fewer draw calls via merging, instancing, batching and LOD, fill rate, shadows, CPU work per frame, shader stalls and GPU compute for particles, WebGL or WebGPU with TSL. Use when a scene is slow, janks or exceeds memory.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-performance/`](skills/threejs-performance/)

</details>

<details>
<summary><code>threejs-react-three-fiber</code> details</summary>

- **Triggers when:** Building three.js scenes from React with React Three Fiber and drei: renderer setup, the scene graph as JSX, frame-loop, state and loading hooks, pointer events, and adaptive performance, on WebGL or with WebGPU and TSL. Use when writing React components that render three.js.
- **Needs:** @react-three/fiber 9.8, drei 10.7
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-react-three-fiber/`](skills/threejs-react-three-fiber/)

</details>

### HyperFrames (HTML rendered to video)

| Skill | What it does | Original author |
|---|---|---|
| [`hyperframes`](skills/hyperframes/SKILL.md) | Start here for any HyperFrames video: the render contract, the work loop and what each kind of video needs. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`hyperframes-cli`](skills/hyperframes-cli/SKILL.md) | Every CLI command: scaffold, check, snapshot, timeline edits, preview, render, history and recovery. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`hyperframes-registry`](skills/hyperframes-registry/SKILL.md) | About 450 ready-made blocks and components (transitions, titles, captions, charts, 3D) installed as editable source. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`media-use`](skills/media-use/SKILL.md) | Music, SFX, images, logos, voiceover, avatars, transcripts, cutouts and colour grades, from HeyGen or free local tools. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`figma`](skills/figma/SKILL.md) | Brings Figma assets, brand tokens, components and storyboard frames into a video as real motion. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`remotion-to-hyperframes`](skills/remotion-to-hyperframes/SKILL.md) | Ports Remotion, Motion Canvas, Lottie, Three.js, p5.js or rendered footage into HyperFrames and verifies it frame by frame. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`reverse-any-video`](skills/reverse-any-video/SKILL.md) | Rebuilds any video as an editable HyperFrames project, checked against the original frame by frame. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`slideshow`](skills/slideshow/SKILL.md) | Live HyperFrames decks with fragments, hotspots and presenter notes, served by hyperframes present. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| [`style-sampling`](skills/style-sampling/SKILL.md) | New episodes in five proven explainer styles (collage, finance, animated science, 3D brand, 3D true crime). | [HeyGen](https://github.com/heygen-com/hyperframes) |

<details>
<summary><code>hyperframes</code> details</summary>

- **Triggers when:** Read first to make, edit, animate or render any video with HyperFrames (HTML rendered to video), including launch films, explainers, music videos, charts, maps, vertical clips, title cards, captions and overlays. Holds the render contract, the work loop and what each kind of video needs.
- **Needs:** Node 22+, FFmpeg; install the HyperFrames skills together
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/hyperframes/`](skills/hyperframes/)

</details>

<details>
<summary><code>hyperframes-cli</code> details</summary>

- **Triggers when:** HyperFrames CLI - scaffold, check frames, edit timelines, preview, render, share and project history; read JSON and recover from failures.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/hyperframes-cli/`](skills/hyperframes-cli/)

</details>

<details>
<summary><code>hyperframes-registry</code> details</summary>

- **Triggers when:** About 450 ready-made HyperFrames blocks and components installed as editable source - transitions, overlays, titles, kinetic type, captions, charts, map overlays, 3D, camera moves. Use it before hand-building any named visual (CRT scanlines, glitch, film grain, a chart); also for hyperframes add and catalog.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/hyperframes-registry/`](skills/hyperframes-registry/)

</details>

<details>
<summary><code>media-use</code> details</summary>

- **Triggers when:** Get or make any media for a HyperFrames video - music, sound effects, images, icons, logos, voiceover, avatar and generated video, transcripts, cutouts, colour grades and looks - with HeyGen or free local tools, and mix placed audio. Also for footage that looks dark, flat or dull, or should be stylized or hidden.
- **Needs:** as above; HeyGen sign-in for some sources
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/media-use/`](skills/media-use/)

</details>

<details>
<summary><code>figma</code> details</summary>

- **Triggers when:** Bring Figma into a HyperFrames video - rendered assets, brand tokens, components, storyboard frames as reconstructed motion (frames read as states, not slides), shaders and connector-assisted motion. Use when the person asks to use a Figma design, frame, logo or brand in a video; a bare figma.com link is not that ask.
- **Needs:** as above, FIGMA_TOKEN
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/figma/`](skills/figma/)

</details>

<details>
<summary><code>remotion-to-hyperframes</code> details</summary>

- **Triggers when:** Bring existing video code or footage into HyperFrames and verify it frame by frame against the original - Remotion first, also Motion Canvas, Lottie, Three.js, p5.js, canvas or plain HTML/CSS animation, or renders from Manim, After Effects or Blender. Use to port, convert, migrate or reuse work made with another tool.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/remotion-to-hyperframes/`](skills/remotion-to-hyperframes/)

</details>

<details>
<summary><code>reverse-any-video</code> details</summary>

- **Triggers when:** Rebuild any video file as an editable HyperFrames project - motion graphics, talking heads, live action or AI-generated footage - checked against the original frame by frame. Use to reverse, recreate, remake, replicate or copy a video.
- **Needs:** as above, HyperFrames Pro
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/reverse-any-video/`](skills/reverse-any-video/)

</details>

<details>
<summary><code>slideshow</code> details</summary>

- **Triggers when:** Build a HyperFrames slideshow to present live - slides, fragment reveals, branching hotspots and presenter mode with speaker notes, served by hyperframes present - or turn an existing page into one. Use when the person wants a HyperFrames deck or presentation rather than a rendered video.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/slideshow/`](skills/slideshow/)

</details>

<details>
<summary><code>style-sampling</code> details</summary>

- **Triggers when:** Make a new episode in a proven video style - Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer, 3D True Crime - on the person's topic, with HyperFrames. Use for "an episode of", "in the style of", "sample this style". One video to copy is reverse-any-video.
- **Needs:** as above, HyperFrames Pro
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/style-sampling/`](skills/style-sampling/)

</details>

### Motion graphics

| Skill | What it does | Original author |
|---|---|---|
| [`motion-broll`](skills/motion-broll/SKILL.md) | Motion-graphic B-roll for a talking-head video: one morphing shape driven by a cursor, every change on a spoken word. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| [`object-separation`](skills/object-separation/SKILL.md) | Separates a person, product or hand from the background on your own machine, with per-frame masks. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| [`sound-effects`](skills/sound-effects/SKILL.md) | A measured sound pass: cue list, beat grid, real CC0 effects, -16 LUFS mix and five timestamps to check by ear. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| [`explainer-default`](skills/explainer-default/SKILL.md) | A calm 45–90 s product demo: airy canvas, camera push-ins, the product UI rebuilt up close. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| [`explainer-engaging`](skills/explainer-engaging/SKILL.md) | A 10–30 s one-take, loopable explainer: one hero element travels through the workflow as stations. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| [`explainer-high-energy`](skills/explainer-high-energy/SKILL.md) | A 12–20 s beat-locked hype promo: kinetic type, shape-carried transitions, a HUD frame. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| [`motion-video-director`](skills/motion-video-director/SKILL.md) | An all-in-one director for code-drawn motion graphics and edits, from references and an ElevenLabs VO script to final render. | [mattypark](https://github.com/mattypark/Motion-graphics-skill) |

<details>
<summary><code>motion-broll</code> details</summary>

- **Triggers when:** Turn a talking-head video and its transcript into motion-graphic B-roll timed to the speaker's words, in a continuous one-shape style (one element that morphs and never cuts, driven by a cursor, spring motion). Use when someone gives a video (and ideally a transcript) and asks for motion graphics, B-roll, animated cutaways or overlays.
- **Needs:** Node, Python 3, ffmpeg, Playwright
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/motion-broll/`](skills/motion-broll/)

</details>

<details>
<summary><code>object-separation</code> details</summary>

- **Triggers when:** Separate a person, product or hand from the background in a video, on the user's own computer with SAM 2. Scans the machine first to pick the right model size, then outputs the same video with the separated subject highlighted in green, plus frame-by-frame masks. Use when someone wants to separate, isolate, cut out or rotoscope something in a video.
- **Needs:** Python 3.10+, ffmpeg, PyTorch, SAM 2 (downloads 156–898 MB)
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/object-separation/`](skills/object-separation/)

</details>

<details>
<summary><code>sound-effects</code> details</summary>

- **Triggers when:** Add a measured sound pass to a motion-graphics video (HyperFrames, Remotion, GSAP, Claude Motion or motion-broll): cue list, beat-grid check, real CC0 sound effects per cue, mix to -16 LUFS with true peaks below -4 dBFS, plus 5 timestamps to check by ear. Use when someone wants sound effects or sound design added to a motion-graphics video.
- **Needs:** Python 3.10+, ffmpeg, librosa
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/sound-effects/`](skills/sound-effects/)

</details>

<details>
<summary><code>explainer-default</code> details</summary>

- **Triggers when:** Make a clean 45–90 second product demo video for any software product, rendered from code to MP4 with music. Airy light canvas, short centred lines the camera pushes into, the product's own UI rebuilt and shown up close as it is used, integrations, and a logo close. Use when someone wants a product demo, launch video, feature walkthrough or "how it works" video.
- **Needs:** Node, Playwright + Chromium, ffmpeg
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/explainer-default/`](skills/explainer-default/)

</details>

<details>
<summary><code>explainer-engaging</code> details</summary>

- **Triggers when:** Make a 10–30 second continuous-shot explainer for any product, rendered from code to MP4 with sound. One hero element travels through the product's workflow laid out as stations on one big canvas; the camera follows it, then pulls out to reveal the whole journey. Use when someone wants an engaging, story-driven, one-take explainer or a loopable product animation.
- **Needs:** Node, Playwright + Chromium, ffmpeg
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/explainer-engaging/`](skills/explainer-engaging/)

</details>

<details>
<summary><code>explainer-high-energy</code> details</summary>

- **Triggers when:** Make a 12–20 second high-energy motion-graphics promo for any product, rendered from code to MP4 with synthesised music. Fast beat-locked scene changes, kinetic typography, a shape that carries across every transition, a HUD frame. Use when someone wants a hype reel, teaser, launch sting or showreel-style promo for a product, app or brand.
- **Needs:** Node, Playwright + Chromium, ffmpeg
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/explainer-high-energy/`](skills/explainer-high-energy/)

</details>

<details>
<summary><code>motion-video-director</code> details</summary>

- **Triggers when:** Plan, direct and produce code-drawn 2D/3D motion graphics and edited videos (reels, hooks, SaaS/product explainers, talking-head edits) locally: references + story, an ElevenLabs VO script, then build, preview and render. Use when the user asks to make, edit, animate, caption, voice or sound-design a video.
- **Needs:** Node 18+, Python 3.10+, ffmpeg, Playwright; optional API keys; original fetched on first use
- **Original author:** [mattypark](https://github.com/mattypark/Motion-graphics-skill) · licence: No licence published
- **In this collection:** Loader only: fetches the original on first use
- **Files:** [`skills/motion-video-director/`](skills/motion-video-director/)

</details>

## 🧭 Which skill should I use?

Several skills trigger on similar requests. Name the skill in your request when it matters.

| You want to… | Use |
|---|---|
| Download a video or its audio | `yt-dlp` |
| Transcribe speech or make subtitles | `whisper-transcribe` |
| Run one quick ffmpeg command | `ffmpeg-usage` |
| Do a full, checked edit or platform export | `ffmpeg-skill` |
| Polish one raw talking-head take into a reel | `ghost-editor` |
| Cut several shorts out of a long video | `shorts` |
| Add motion-graphic B-roll to a talking head | `motion-broll` |
| Make a product demo, story loop or hype promo from code | `explainer-default`, `explainer-engaging`, `explainer-high-energy` |
| Build any video as editable HTML | `hyperframes` (it routes to the other HyperFrames skills) |
| Copy or remake an existing video | `reverse-any-video` |
| Add sound effects to a finished motion-graphics video | `sound-effects` |
| Cut a subject out of footage | `object-separation` |
| Plan and produce a whole video end to end with a voiceover | `motion-video-director` |
| Write Three.js or React Three Fiber code | the `threejs-*` skills |

## 🔧 Requirements

| Tool | Used by |
|---|---|
| ffmpeg / ffprobe | nearly all video skills |
| Node.js 18+ (22+ for HyperFrames) | HyperFrames, explainers, motion-broll, shorts, motion-video-director, gltf-transform |
| Python 3.10+ | ffmpeg-skill, shorts, object-separation, sound-effects, whisper-transcribe, ghost-editor |
| Playwright + Chromium | explainers, motion-broll, motion-video-director |
| Git | toolkit skills (to fetch their upstream files) |
| A GPU (optional) | Whisper, SAM 2, shorts transcription |

## 🔒 Privacy, costs and licences to know about

- **HyperFrames telemetry:** the HyperFrames skills send a usage ping with the skill name when they start (tied to your HeyGen account if signed in); it honours the HyperFrames opt-out. `reverse-any-video` and `style-sampling` need a paid HyperFrames Pro plan, and some `media-use` sources use HeyGen credits.
- **ghost-editor** sends frames to Google Gemini for its B-roll checks and needs a `GEMINI_API_KEY`.
- **motion-video-director** can browse sites such as Pinterest with Playwright and download assets; it marks anything without a clear licence as reference-only and asks before using it in a published video. Optional API keys stay in a git-ignored `.env`.
- **Downloaded media:** only download or reuse content you have the right to use, and check each source's licence (sound-effects and motion-video-director both include licence checks).

## 🙏 Credits

**Collection:** curated, packaged and documented by **[Rumel Ahmed](https://github.com/mrrajrumel)**.

**Skills:** written by their original authors. Thank you to all of them:

| Source repository | Author | Licence | Skills |
|---|---|---|---|
| [yt-dlp](https://github.com/yt-dlp/yt-dlp) | the yt-dlp project | Unlicense (public domain) | `yt-dlp` |
| [openai/whisper](https://github.com/openai/whisper) | OpenAI | MIT | `whisper-transcribe` |
| [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | kajisho5 | MIT | `ffmpeg-skill` |
| [ychoi-kr/claude-ffmpeg-skill](https://github.com/ychoi-kr/claude-ffmpeg-skill) | Yong Choi (ychoi-kr) | MIT | `ffmpeg-usage` |
| [kurbaitaev/ghost-editor](https://github.com/kurbaitaev/ghost-editor) | kurbaitaev | MIT | `ghost-editor` |
| [agricidaniel/claude-shorts](https://github.com/agricidaniel/claude-shorts) | Daniel Agrici | MIT | `shorts` |
| [CloudAI-X/threejs-skills](https://github.com/cloudai-x/threejs-skills) | CloudAI-X | MIT | `threejs-fundamentals`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-textures`, `threejs-animation`, `threejs-loaders`, `threejs-asset-pipeline`, `threejs-interaction`, `threejs-shaders`, `threejs-postprocessing`, `threejs-performance`, `threejs-react-three-fiber` |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | HeyGen | Apache-2.0 | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `figma`, `remotion-to-hyperframes`, `reverse-any-video`, `slideshow`, `style-sampling` |
| [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | Bart (Barty-Bart) | MIT | `motion-broll`, `object-separation`, `sound-effects`, `explainer-default`, `explainer-engaging`, `explainer-high-energy` |
| [mattypark/Motion-graphics-skill](https://github.com/mattypark/Motion-graphics-skill) | mattypark | No licence published | `motion-video-director` |

## 📜 Licences

This repository uses two layers of licensing:

1. **The collection** (this README, `NOTICE.md`, `install.sh`, the plugin manifests, the Setup sections added to skills, and the `yt-dlp` and `whisper-transcribe` skills written for this collection) is **MIT-licensed, © 2026 [Rumel Ahmed](https://github.com/mrrajrumel)**. See [`LICENSE`](LICENSE).
2. **Each imported skill** keeps its original author's copyright and licence. Its licence is in the skill's own folder (`skills/<name>/LICENSE`) and in [`LICENSES/`](LICENSES/). What was changed is listed in [`NOTICE.md`](NOTICE.md).

| Skills | Copyright | Licence | Licence file |
|---|---|---|---|
| `yt-dlp`, `whisper-transcribe` | © 2026 Rumel Ahmed (skill text); tools by the yt-dlp project / OpenAI | MIT (upstream tools: Unlicense / MIT) | [`LICENSE`](LICENSE), [`LICENSES/yt-dlp_Unlicense.txt`](LICENSES/yt-dlp_Unlicense.txt), [`LICENSES/whisper_OpenAI_MIT.txt`](LICENSES/whisper_OpenAI_MIT.txt) |
| `ffmpeg-skill` | © 2026 kajisho5 | MIT | [`LICENSES/ffmpeg-skill_kajisho5_MIT.txt`](LICENSES/ffmpeg-skill_kajisho5_MIT.txt) |
| `ffmpeg-usage` | © 2025 Yong Choi | MIT | [`LICENSES/claude-ffmpeg-skill_ychoi-kr_MIT.txt`](LICENSES/claude-ffmpeg-skill_ychoi-kr_MIT.txt) |
| `ghost-editor` | © 2026 kurbaitaev | MIT (bundled fonts and media: see `skills/ghost-editor/docs/THIRD_PARTY`) | [`LICENSES/ghost-editor_kurbaitaev_MIT.txt`](LICENSES/ghost-editor_kurbaitaev_MIT.txt) |
| `shorts` | © 2026 Daniel Agrici | MIT | [`LICENSES/claude-shorts_agricidaniel_MIT.txt`](LICENSES/claude-shorts_agricidaniel_MIT.txt) |
| 13 `threejs-*` skills | © 2026 CloudAI-X | MIT | [`LICENSES/threejs-skills_CloudAI-X_MIT.txt`](LICENSES/threejs-skills_CloudAI-X_MIT.txt) |
| 9 HyperFrames skills | HeyGen | Apache-2.0 (modified; changes in `NOTICE.md`) | [`LICENSES/hyperframes_HeyGen_Apache-2.0.txt`](LICENSES/hyperframes_HeyGen_Apache-2.0.txt) |
| 6 Barty-Bart skills | © 2026 Bart | MIT (sound files: CC0, see `skills/sound-effects/LICENSES.md`) | [`LICENSES/motion-graphics_Barty-Bart_MIT.txt`](LICENSES/motion-graphics_Barty-Bart_MIT.txt) |
| `motion-video-director` | mattypark | No licence published: only a loader is included, the original is not copied | [`LICENSE`](LICENSE) (loader only) |

If you redistribute any skill, keep its `LICENSE` file and copyright notice with it.

## 👋 About the author

**Rumel Ahmed** put this collection together: finding the best video skills for Claude, bundling each one complete in a single repository, writing the setup steps, installer and plugin packaging, and documenting every skill in this README.

- GitHub: **[@mrrajrumel](https://github.com/mrrajrumel)**
- This repository: [mrrajrumel/claude-video-skills](https://github.com/mrrajrumel/claude-video-skills)
- Questions, bugs or a skill to suggest: [open an issue](https://github.com/mrrajrumel/claude-video-skills/issues)

If this collection helps you, please ⭐ **star the repository** so others can find it.

---

<div align="center">

Made with care by <a href="https://github.com/mrrajrumel"><b>Rumel Ahmed</b></a> · MIT-licensed collection · skills © their original authors

</div>
