<div align="center">

# Claude Video Skills

**35 Claude skills for video, in one place: download, transcribe, edit, reels and shorts, Three.js, HyperFrames and motion graphics.**

[![Skills](https://img.shields.io/badge/skills-35-2ea44f)](#skills-at-a-glance) [![Licence: MIT](https://img.shields.io/badge/collection_licence-MIT-blue)](LICENSE) [![Claude Code plugin](https://img.shields.io/badge/Claude_Code-plugin-d97757)](#option-3-claude-code-plugin) [![GitHub stars](https://img.shields.io/github/stars/mrrajrumel/claude-video-skills?style=social)](https://github.com/mrrajrumel/claude-video-skills/stargazers)

Curated, packaged and maintained by **[Rumel Ahmed](https://github.com/mrrajrumel)**

</div>

```bash
npx skills add mrrajrumel/claude-video-skills
```

Every skill is bundled in full in this repository (scripts, references, engines, templates and media libraries), so one install gives you everything. Each skill is the work of its original author, credited below and in [`NOTICE.md`](NOTICE.md); every skill folder carries its own `LICENSE` file.

## Demo videos

Short walkthroughs, each in three formats: 16:9 for YouTube, 9:16 for Reels, Shorts and TikTok, 1:1 for feeds. Click a preview to open the video.

| | 16:9 | 9:16 | 1:1 |
|---|---|---|---|
| **How to install**, all five ways (45 s) | [![Install guide](demos/previews/install-16x9.gif)](demos/install-guide-16x9.mp4) | [9:16 video](demos/install-guide-9x16.mp4) | [1:1 video](demos/install-guide-1x1.mp4) |
| **What you can make**, six example prompts (39 s) | [![Use cases](demos/previews/use-cases-16x9.gif)](demos/use-cases-16x9.mp4) | [9:16 video](demos/use-cases-9x16.mp4) | [1:1 video](demos/use-cases-1x1.mp4) |
| **Promo reel** (25 s) | | [9:16 video](demos/promo-reel-9x16.mp4) | |

The demos were made with skills from this collection (the explainer and sound-effects skills): the motion is code-rendered and the sounds are recorded CC0 effects from the bundled library, credited in [`demos/CREDITS.txt`](demos/CREDITS.txt). The example prompts show the kind of request that triggers each skill; what you get depends on your footage and setup.

## Contents

- [Demo videos](#demo-videos)
- [Install](#install)
- [How the skills work](#how-the-skills-work)
- [Skills at a glance](#skills-at-a-glance)
- [Download, transcribe and edit](#download-transcribe-and-edit)
- [Reels and shorts](#reels-and-shorts)
- [Three.js (r186)](#threejs-r186)
- [HyperFrames (HTML rendered to video)](#hyperframes-html-rendered-to-video)
- [Motion graphics](#motion-graphics)
- [Which skill should I use?](#which-skill-should-i-use)
- [Requirements](#requirements)
- [Privacy, costs and licences to know about](#privacy-costs-and-licences-to-know-about)
- [Credits](#credits)
- [Licences](#licences)
- [About the author](#about-the-author)

## Install

### Option 1: the skills CLI (Claude Code and other agents)

```bash
npx skills add mrrajrumel/claude-video-skills
```

Pick the skills you want, or all of them.

### Option 2: install script

```bash
git clone https://github.com/mrrajrumel/claude-video-skills
cd claude-video-skills
bash install.sh              # all skills into ~/.claude/skills
bash install.sh --project    # into ./.claude/skills of the current project
bash install.sh --with-toolkits   # also pre-download the motion-video-director original
bash install.sh threejs-fundamentals hyperframes   # only the named skills
```

### Option 3: Claude Code plugin

```text
/plugin marketplace add mrrajrumel/claude-video-skills
/plugin install claude-video-skills@claude-video-skills
```

### Option 4: Claude apps (claude.ai, desktop, mobile)

1. Make sure code execution is on: **Settings → Capabilities** (Free, Pro, Max) or **Organization settings** (Team, Enterprise).
2. Zip one skill folder from `skills/`. The folder itself must be the top level of the ZIP (`ghost-editor/SKILL.md`, not `SKILL.md`).
3. Go to **Customize → Skills**, click **+**, then **Create skill → Upload a skill**, and choose the ZIP. One skill per ZIP.

> **Note:** claude.ai accepts skill descriptions of up to 200 characters. Most skills in this collection were written for Claude Code and have longer descriptions, so shorten the `description:` line in `SKILL.md` before zipping if the upload is refused. Options 1–3 and 5 have no such limit.

### Option 5: by hand

Copy any folder from `skills/` into `~/.claude/skills/` (all projects) or `.claude/skills/` (one project).

## How the skills work

Every skill is a folder with a `SKILL.md`. Claude reads the short description of each installed skill and loads the full instructions when a request matches.

- **Self-contained skills** (the Three.js set, ffmpeg-usage, yt-dlp, whisper-transcribe, object-separation and the three explainers) need nothing beyond the tools they name.
- **Toolkit skills** (ffmpeg-skill, ghost-editor, shorts, the HyperFrames set, motion-broll, sound-effects) come with their full scripts, references, engines and media libraries bundled inside their own folders in this repository, so nothing is downloaded from the original authors' repositories. A few run a one-time setup for packages (for example `shorts` runs `setup.sh` for its Python and Node packages, and `ghost-editor` can download extra media its author keeps outside git). Install the HyperFrames skills together, because they share the launcher in `hyperframes/`.
- **motion-video-director** is a loader: its upstream repository has no licence, so this collection links to it instead of copying it, and the loader fetches the original when the skill runs.

## Skills at a glance

| # | Skill | Category | What it does | Original author |
|---|---|---|---|---|
| 1 | [`yt-dlp`](skills/yt-dlp/SKILL.md) | Download, transcribe and edit | Download video, audio, subtitles and playlists from YouTube and thousands of other sites; format selection, output templates, cookies and the Python API. | [the yt-dlp project](https://github.com/yt-dlp/yt-dlp) |
| 2 | [`whisper-transcribe`](skills/whisper-transcribe/SKILL.md) | Download, transcribe and edit | Speech-to-text with OpenAI Whisper: model choice, SRT/VTT subtitles, translation to English, word timestamps and fixes for hallucinations. | [OpenAI](https://github.com/openai/whisper) |
| 3 | [`ffmpeg-skill`](skills/ffmpeg-skill/SKILL.md) | Download, transcribe and edit | 42 tested FFmpeg tools behind one request table: cut, join, reframe, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports, and a check of every output. | [kajisho5](https://github.com/kajisho5/ffmpeg-skill) |
| 4 | [`ffmpeg-usage`](skills/ffmpeg-usage/SKILL.md) | Download, transcribe and edit | A reference of ready-made ffmpeg commands: conversion, resizing, GIFs, audio, trimming and joining, subtitles, thumbnails, compression and platform presets. | [Yong Choi (ychoi-kr)](https://github.com/ychoi-kr/claude-ffmpeg-skill) |
| 5 | [`ghost-editor`](skills/ghost-editor/SKILL.md) | Reels and shorts | Turns a raw talking-head phone recording into a finished vertical reel: best takes, pause trimming, face-safe captions, motion scenes, SFX and checked B-roll in 19 named styles, with approval gates. | [kurbaitaev](https://github.com/kurbaitaev/ghost-editor) |
| 6 | [`shorts`](skills/shorts/SKILL.md) | Reels and shorts | Pulls the best 15–55 s moments out of a long video, scores them, lets you pick, then renders animated captions and exports for YouTube Shorts, TikTok and Reels. | [Daniel Agrici](https://github.com/agricidaniel/claude-shorts) |
| 7 | [`threejs-fundamentals`](skills/threejs-fundamentals/SKILL.md) | Three.js (r186) | Scene, cameras, renderer, tone mapping, animation loop, transforms, math and cleanup. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 8 | [`threejs-geometry`](skills/threejs-geometry/SKILL.md) | Three.js (r186) | Built-in shapes, 3D text, BufferGeometry, instancing, batching, points and lines. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 9 | [`threejs-materials`](skills/threejs-materials/SKILL.md) | Three.js (r186) | Every material type, PBR, blending, stencil and node materials. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 10 | [`threejs-lighting`](skills/threejs-lighting/SKILL.md) | Three.js (r186) | Light types and physical units, shadows, HDR environments, light probes. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 11 | [`threejs-textures`](skills/threejs-textures/SKILL.md) | Three.js (r186) | Loading, colour spaces, UV channels, texture types, render targets, memory. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 12 | [`threejs-animation`](skills/threejs-animation/SKILL.md) | Three.js (r186) | Keyframes, the animation mixer, skeletal and morph animation, blending. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 13 | [`threejs-loaders`](skills/threejs-loaders/SKILL.md) | Three.js (r186) | glTF with Draco/meshopt/KTX2, other formats, HDR/EXR, caching, cloning, disposal. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 14 | [`threejs-asset-pipeline`](skills/threejs-asset-pipeline/SKILL.md) | Three.js (r186) | Compressing and validating glTF with gltf-transform; loader wiring for each output; gltfjsx. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 15 | [`threejs-interaction`](skills/threejs-interaction/SKILL.md) | Three.js (r186) | Raycasting, camera controls, transform gizmos, drag, hover and box selection. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 16 | [`threejs-shaders`](skills/threejs-shaders/SKILL.md) | Three.js (r186) | GLSL ShaderMaterial, shader chunks, onBeforeCompile, and the same effects in TSL. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 17 | [`threejs-postprocessing`](skills/threejs-postprocessing/SKILL.md) | Three.js (r186) | EffectComposer chains, built-in renderer effects and the WebGPU RenderPipeline. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 18 | [`threejs-performance`](skills/threejs-performance/SKILL.md) | Three.js (r186) | Measuring and cutting draw calls, memory, fill rate, CPU work and shader stalls. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 19 | [`threejs-react-three-fiber`](skills/threejs-react-three-fiber/SKILL.md) | Three.js (r186) | Three.js from React: Canvas, JSX scene graph, hooks, events, loading, drei helpers. | [CloudAI-X](https://github.com/cloudai-x/threejs-skills) |
| 20 | [`hyperframes`](skills/hyperframes/SKILL.md) | HyperFrames (HTML rendered to video) | Start here for any HyperFrames video: the render contract, the work loop and what each kind of video needs. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 21 | [`hyperframes-cli`](skills/hyperframes-cli/SKILL.md) | HyperFrames (HTML rendered to video) | Every CLI command: scaffold, check, snapshot, timeline edits, preview, render, history and recovery. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 22 | [`hyperframes-registry`](skills/hyperframes-registry/SKILL.md) | HyperFrames (HTML rendered to video) | About 450 ready-made blocks and components (transitions, titles, captions, charts, 3D) installed as editable source. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 23 | [`media-use`](skills/media-use/SKILL.md) | HyperFrames (HTML rendered to video) | Music, SFX, images, logos, voiceover, avatars, transcripts, cutouts and colour grades, from HeyGen or free local tools. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 24 | [`figma`](skills/figma/SKILL.md) | HyperFrames (HTML rendered to video) | Brings Figma assets, brand tokens, components and storyboard frames into a video as real motion. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 25 | [`remotion-to-hyperframes`](skills/remotion-to-hyperframes/SKILL.md) | HyperFrames (HTML rendered to video) | Ports Remotion, Motion Canvas, Lottie, Three.js, p5.js or rendered footage into HyperFrames and verifies it frame by frame. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 26 | [`reverse-any-video`](skills/reverse-any-video/SKILL.md) | HyperFrames (HTML rendered to video) | Rebuilds any video as an editable HyperFrames project, checked against the original frame by frame. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 27 | [`slideshow`](skills/slideshow/SKILL.md) | HyperFrames (HTML rendered to video) | Live HyperFrames decks with fragments, hotspots and presenter notes, served by hyperframes present. | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 28 | [`style-sampling`](skills/style-sampling/SKILL.md) | HyperFrames (HTML rendered to video) | New episodes in five proven explainer styles (collage, finance, animated science, 3D brand, 3D true crime). | [HeyGen](https://github.com/heygen-com/hyperframes) |
| 29 | [`motion-broll`](skills/motion-broll/SKILL.md) | Motion graphics | Motion-graphic B-roll for a talking-head video: one morphing shape driven by a cursor, every change on a spoken word. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| 30 | [`object-separation`](skills/object-separation/SKILL.md) | Motion graphics | Separates a person, product or hand from the background on your own machine, with per-frame masks. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| 31 | [`sound-effects`](skills/sound-effects/SKILL.md) | Motion graphics | A measured sound pass: cue list, beat grid, real CC0 effects, -16 LUFS mix and five timestamps to check by ear. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| 32 | [`explainer-default`](skills/explainer-default/SKILL.md) | Motion graphics | A calm 45–90 s product demo: airy canvas, camera push-ins, the product UI rebuilt up close. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| 33 | [`explainer-engaging`](skills/explainer-engaging/SKILL.md) | Motion graphics | A 10–30 s one-take, loopable explainer: one hero element travels through the workflow as stations. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| 34 | [`explainer-high-energy`](skills/explainer-high-energy/SKILL.md) | Motion graphics | A 12–20 s beat-locked hype promo: kinetic type, shape-carried transitions, a HUD frame. | [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) |
| 35 | [`motion-video-director`](skills/motion-video-director/SKILL.md) | Motion graphics | An all-in-one director for code-drawn motion graphics and edits, from references and an ElevenLabs VO script to final render. | [mattypark](https://github.com/mattypark/Motion-graphics-skill) |

## Download, transcribe and edit

### `yt-dlp`

Download video, audio, subtitles and playlists from YouTube and thousands of other sites; format selection, output templates, cookies and the Python API.

- **Triggers when:** Use when the user wants to download video or audio from YouTube or other sites, extract audio, grab subtitles or playlists, or script yt-dlp from the command line or Python.
- **Needs:** yt-dlp, ffmpeg (Python optional)
- **Original author:** [the yt-dlp project](https://github.com/yt-dlp/yt-dlp) · licence: Unlicense (public domain)
- **In this collection:** Written for this collection from the yt-dlp README
- **Files:** [`skills/yt-dlp/SKILL.md`](skills/yt-dlp/SKILL.md)

### `whisper-transcribe`

Speech-to-text with OpenAI Whisper: model choice, SRT/VTT subtitles, translation to English, word timestamps and fixes for hallucinations.

- **Triggers when:** Use when the user wants speech in an audio or video file transcribed, subtitled (SRT/VTT) or translated to English with OpenAI Whisper, from the command line or Python.
- **Needs:** openai-whisper, ffmpeg; a GPU helps
- **Original author:** [OpenAI](https://github.com/openai/whisper) · licence: MIT
- **In this collection:** Written for this collection from the Whisper README and CLI source
- **Files:** [`skills/whisper-transcribe/SKILL.md`](skills/whisper-transcribe/SKILL.md)

### `ffmpeg-skill`

42 tested FFmpeg tools behind one request table: cut, join, reframe, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports, and a check of every output.

- **Triggers when:** Edit video and audio with local FFmpeg: cut, join, reframe, speed, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports and checks. Use whenever the user mentions a video or audio file (mp4, mov, wav, m4a), footage, captions, a reel or short, YouTube/TikTok delivery, LUFS or ffmpeg, even without saying "edit".
- **Needs:** FFmpeg 6.1+, Python 3.10+
- **Original author:** [kajisho5](https://github.com/kajisho5/ffmpeg-skill) · licence: MIT
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/ffmpeg-skill/SKILL.md`](skills/ffmpeg-skill/SKILL.md)

### `ffmpeg-usage`

A reference of ready-made ffmpeg commands: conversion, resizing, GIFs, audio, trimming and joining, subtitles, thumbnails, compression and platform presets.

- **Triggers when:** ffmpeg recipes and best practices: convert, concatenate, merge, resize, compress, GIF creation, audio extraction, subtitles, optimize for social platforms.
- **Needs:** ffmpeg
- **Original author:** [Yong Choi (ychoi-kr)](https://github.com/ychoi-kr/claude-ffmpeg-skill) · licence: MIT
- **In this collection:** Original skill and example script, unchanged
- **Files:** [`skills/ffmpeg-usage/SKILL.md`](skills/ffmpeg-usage/SKILL.md)

## Reels and shorts

### `ghost-editor`

Turns a raw talking-head phone recording into a finished vertical reel: best takes, pause trimming, face-safe captions, motion scenes, SFX and checked B-roll in 19 named styles, with approval gates.

- **Triggers when:** Turns a raw talking-head phone recording into a finished vertical 1080x1920 reel (Instagram, TikTok, Shorts): best takes, pause trimming, captions, motion scenes, SFX, B-roll, 19 named styles. Not for landscape screen recordings.
- **Needs:** macOS (Apple silicon), ffmpeg, Node, Python, Whisper, GEMINI_API_KEY
- **Original author:** [kurbaitaev](https://github.com/kurbaitaev/ghost-editor) · licence: MIT
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/ghost-editor/SKILL.md`](skills/ghost-editor/SKILL.md)

### `shorts`

Pulls the best 15–55 s moments out of a long video, scores them, lets you pick, then renders animated captions and exports for YouTube Shorts, TikTok and Reels.

- **Triggers when:** Interactive longform-to-shortform video creator: extracts scored, captioned vertical clips (YouTube Shorts, TikTok, Reels) from a long video. Use for "shorts", "short clips", "extract clips", "reels from video", "vertical clips".
- **Needs:** FFmpeg, Python 3.10+, Node 18+; NVIDIA GPU optional
- **Original author:** [Daniel Agrici](https://github.com/agricidaniel/claude-shorts) · licence: MIT
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/shorts/SKILL.md`](skills/shorts/SKILL.md)

## Three.js (r186)

### `threejs-fundamentals`

Scene, cameras, renderer, tone mapping, animation loop, transforms, math and cleanup.

- **Triggers when:** Three.js scene setup: scenes and fog, cameras, the renderer and tone mapping, the animation loop, object hierarchies, transforms, core math and cleanup, on WebGL or with WebGPU and TSL. Use when creating a scene from scratch, configuring a camera or renderer, handling resize, or arranging objects.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-fundamentals/SKILL.md`](skills/threejs-fundamentals/SKILL.md)

### `threejs-geometry`

Built-in shapes, 3D text, BufferGeometry, instancing, batching, points and lines.

- **Triggers when:** Creating and shaping three.js geometry: built-in shapes, 3D text, vertex buffers and attributes, merging, instancing, batching, point clouds and lines, on WebGL or with WebGPU and TSL. Use when building 3D shapes or text, custom vertex data, custom meshes, instanced meshes, or point clouds.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-geometry/SKILL.md`](skills/threejs-geometry/SKILL.md)

### `threejs-materials`

Every material type, PBR, blending, stencil and node materials.

- **Triggers when:** Choosing and configuring three.js materials - unlit, diffuse, specular, PBR, toon, point and line materials - shared properties like blending and stencil, environment response, and the WebGPU node-material and TSL equivalents. Use when styling meshes or tuning material behavior.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-materials/SKILL.md`](skills/threejs-materials/SKILL.md)

### `threejs-lighting`

Light types and physical units, shadows, HDR environments, light probes.

- **Triggers when:** Light types and physical units, shadow maps, HDR environment lighting, light probes, and lighting performance, on WebGL or with WebGPU and TSL. Use when adding or tuning lights, fixing shadow acne, setting up image-based lighting, or dimming an environment map.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-lighting/SKILL.md`](skills/threejs-lighting/SKILL.md)

### `threejs-textures`

Loading, colour spaces, UV channels, texture types, render targets, memory.

- **Triggers when:** Three.js textures: image loading, color spaces, UV channels and transforms, texture types from canvas to HDR and KTX2, render targets, texture memory. Use when working with images on materials, UV coordinates, cubemaps, render targets or texture optimization; on WebGL or with WebGPU and TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-textures/SKILL.md`](skills/threejs-textures/SKILL.md)

### `threejs-animation`

Keyframes, the animation mixer, skeletal and morph animation, blending.

- **Triggers when:** Keyframe, skeletal and morph-target animation, procedural motion and clip blending, on WebGL or with WebGPU and TSL. Use when animating objects, playing glTF animations, posing bones, driving morph targets, or mixing and crossfading clips.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-animation/SKILL.md`](skills/threejs-animation/SKILL.md)

### `threejs-loaders`

glTF with Draco/meshopt/KTX2, other formats, HDR/EXR, caching, cloning, disposal.

- **Triggers when:** Loading three.js assets: glTF with Draco, meshopt and KTX2 compression, other model formats, textures, HDR and EXR environments, progress, caching, cloning and disposal. Use when loading 3D models, textures or environment maps, or managing loading progress, on WebGL or with WebGPU and TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-loaders/SKILL.md`](skills/threejs-loaders/SKILL.md)

### `threejs-asset-pipeline`

Compressing and validating glTF with gltf-transform; loader wiring for each output; gltfjsx.

- **Triggers when:** Shrinking glTF assets for three.js with gltf-transform: inspect, validate and optimize commands, Draco, meshopt and quantization, KTX2, WebP and AVIF textures, the loader setup each output needs, and gltfjsx for React. Use when compressing, optimizing or validating 3D models before loading them.
- **Needs:** Node (for @gltf-transform/cli)
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-asset-pipeline/SKILL.md`](skills/threejs-asset-pipeline/SKILL.md)

### `threejs-interaction`

Raycasting, camera controls, transform gizmos, drag, hover and box selection.

- **Triggers when:** Picking with raycasting, camera controls, transform gizmos, drag, hover and box selection for three.js, identical under WebGL and WebGPU. Use when handling mouse, touch or keyboard input, detecting clicks on 3D objects, adding camera controls, or making scene objects interactive.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-interaction/SKILL.md`](skills/threejs-interaction/SKILL.md)

### `threejs-shaders`

GLSL ShaderMaterial, shader chunks, onBeforeCompile, and the same effects in TSL.

- **Triggers when:** Custom GLSL vertex and fragment shaders: uniforms, varyings, shader chunks, extending built-in materials, instanced attributes, plus the same effects as node materials with TSL on WebGPU. Use when writing a shader, a custom material or effect, moving vertices in a shader, or porting GLSL to TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-shaders/SKILL.md`](skills/threejs-shaders/SKILL.md)

### `threejs-postprocessing`

EffectComposer chains, built-in renderer effects and the WebGPU RenderPipeline.

- **Triggers when:** Three.js post-processing: composer pass chains, built-in renderer effects, and the WebGPU/TSL node pipeline — bloom, depth of field, ambient occlusion, custom screen effects. Use when adding visual effects, color grading, blur, glow, or screen-space shaders, on WebGL or with WebGPU and TSL.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-postprocessing/SKILL.md`](skills/threejs-postprocessing/SKILL.md)

### `threejs-performance`

Measuring and cutting draw calls, memory, fill rate, CPU work and shader stalls.

- **Triggers when:** Measuring and optimizing three.js speed: render statistics, memory counters, fewer draw calls via merging, instancing, batching and LOD, fill rate, shadows, CPU work per frame, shader stalls and GPU compute for particles, WebGL or WebGPU with TSL. Use when a scene is slow, janks or exceeds memory.
- **Needs:** three@0.186
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-performance/SKILL.md`](skills/threejs-performance/SKILL.md)

### `threejs-react-three-fiber`

Three.js from React: Canvas, JSX scene graph, hooks, events, loading, drei helpers.

- **Triggers when:** Building three.js scenes from React with React Three Fiber and drei: renderer setup, the scene graph as JSX, frame-loop, state and loading hooks, pointer events, and adaptive performance, on WebGL or with WebGPU and TSL. Use when writing React components that render three.js.
- **Needs:** @react-three/fiber 9.8, drei 10.7
- **Original author:** [CloudAI-X](https://github.com/cloudai-x/threejs-skills) · licence: MIT
- **In this collection:** Original skill, unchanged
- **Files:** [`skills/threejs-react-three-fiber/SKILL.md`](skills/threejs-react-three-fiber/SKILL.md)

## HyperFrames (HTML rendered to video)

### `hyperframes`

Start here for any HyperFrames video: the render contract, the work loop and what each kind of video needs.

- **Triggers when:** Read first to make, edit, animate or render any video with HyperFrames (HTML rendered to video), including launch films, explainers, music videos, charts, maps, vertical clips, title cards, captions and overlays. Holds the render contract, the work loop and what each kind of video needs.
- **Needs:** Node 22+, FFmpeg; install the HyperFrames skills together
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/hyperframes/SKILL.md`](skills/hyperframes/SKILL.md)

### `hyperframes-cli`

Every CLI command: scaffold, check, snapshot, timeline edits, preview, render, history and recovery.

- **Triggers when:** HyperFrames CLI - scaffold, check frames, edit timelines, preview, render, share and project history; read JSON and recover from failures.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/hyperframes-cli/SKILL.md`](skills/hyperframes-cli/SKILL.md)

### `hyperframes-registry`

About 450 ready-made blocks and components (transitions, titles, captions, charts, 3D) installed as editable source.

- **Triggers when:** About 450 ready-made HyperFrames blocks and components installed as editable source - transitions, overlays, titles, kinetic type, captions, charts, map overlays, 3D, camera moves. Use it before hand-building any named visual (CRT scanlines, glitch, film grain, a chart); also for hyperframes add and catalog.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/hyperframes-registry/SKILL.md`](skills/hyperframes-registry/SKILL.md)

### `media-use`

Music, SFX, images, logos, voiceover, avatars, transcripts, cutouts and colour grades, from HeyGen or free local tools.

- **Triggers when:** Get or make any media for a HyperFrames video - music, sound effects, images, icons, logos, voiceover, avatar and generated video, transcripts, cutouts, colour grades and looks - with HeyGen or free local tools, and mix placed audio. Also for footage that looks dark, flat or dull, or should be stylized or hidden.
- **Needs:** as above; HeyGen sign-in for some sources
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/media-use/SKILL.md`](skills/media-use/SKILL.md)

### `figma`

Brings Figma assets, brand tokens, components and storyboard frames into a video as real motion.

- **Triggers when:** Bring Figma into a HyperFrames video - rendered assets, brand tokens, components, storyboard frames as reconstructed motion (frames read as states, not slides), shaders and connector-assisted motion. Use when the person asks to use a Figma design, frame, logo or brand in a video; a bare figma.com link is not that ask.
- **Needs:** as above, FIGMA_TOKEN
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/figma/SKILL.md`](skills/figma/SKILL.md)

### `remotion-to-hyperframes`

Ports Remotion, Motion Canvas, Lottie, Three.js, p5.js or rendered footage into HyperFrames and verifies it frame by frame.

- **Triggers when:** Bring existing video code or footage into HyperFrames and verify it frame by frame against the original - Remotion first, also Motion Canvas, Lottie, Three.js, p5.js, canvas or plain HTML/CSS animation, or renders from Manim, After Effects or Blender. Use to port, convert, migrate or reuse work made with another tool.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/remotion-to-hyperframes/SKILL.md`](skills/remotion-to-hyperframes/SKILL.md)

### `reverse-any-video`

Rebuilds any video as an editable HyperFrames project, checked against the original frame by frame.

- **Triggers when:** Rebuild any video file as an editable HyperFrames project - motion graphics, talking heads, live action or AI-generated footage - checked against the original frame by frame. Use to reverse, recreate, remake, replicate or copy a video.
- **Needs:** as above, HyperFrames Pro
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/reverse-any-video/SKILL.md`](skills/reverse-any-video/SKILL.md)

### `slideshow`

Live HyperFrames decks with fragments, hotspots and presenter notes, served by hyperframes present.

- **Triggers when:** Build a HyperFrames slideshow to present live - slides, fragment reveals, branching hotspots and presenter mode with speaker notes, served by hyperframes present - or turn an existing page into one. Use when the person wants a HyperFrames deck or presentation rather than a rendered video.
- **Needs:** as above
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/slideshow/SKILL.md`](skills/slideshow/SKILL.md)

### `style-sampling`

New episodes in five proven explainer styles (collage, finance, animated science, 3D brand, 3D true crime).

- **Triggers when:** Make a new episode in a proven video style - Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer, 3D True Crime - on the person's topic, with HyperFrames. Use for "an episode of", "in the style of", "sample this style". One video to copy is reverse-any-video.
- **Needs:** as above, HyperFrames Pro
- **Original author:** [HeyGen](https://github.com/heygen-com/hyperframes) · licence: Apache-2.0
- **In this collection:** Bundled in full (scripts, references, assets); setup step points to the bundled files
- **Files:** [`skills/style-sampling/SKILL.md`](skills/style-sampling/SKILL.md)

## Motion graphics

### `motion-broll`

Motion-graphic B-roll for a talking-head video: one morphing shape driven by a cursor, every change on a spoken word.

- **Triggers when:** Turn a talking-head video and its transcript into motion-graphic B-roll timed to the speaker's words, in a continuous one-shape style (one element that morphs and never cuts, driven by a cursor, spring motion). Use when someone gives a video (and ideally a transcript) and asks for motion graphics, B-roll, animated cutaways or overlays.
- **Needs:** Node, Python 3, ffmpeg, Playwright
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/motion-broll/SKILL.md`](skills/motion-broll/SKILL.md)

### `object-separation`

Separates a person, product or hand from the background on your own machine, with per-frame masks.

- **Triggers when:** Separate a person, product or hand from the background in a video, on the user's own computer with SAM 2. Scans the machine first to pick the right model size, then outputs the same video with the separated subject highlighted in green, plus frame-by-frame masks. Use when someone wants to separate, isolate, cut out or rotoscope something in a video.
- **Needs:** Python 3.10+, ffmpeg, PyTorch, SAM 2 (downloads 156–898 MB)
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/object-separation/SKILL.md`](skills/object-separation/SKILL.md)

### `sound-effects`

A measured sound pass: cue list, beat grid, real CC0 effects, -16 LUFS mix and five timestamps to check by ear.

- **Triggers when:** Add a measured sound pass to a motion-graphics video (HyperFrames, Remotion, GSAP, Claude Motion or motion-broll): cue list, beat-grid check, real CC0 sound effects per cue, mix to -16 LUFS with true peaks below -4 dBFS, plus 5 timestamps to check by ear. Use when someone wants sound effects or sound design added to a motion-graphics video.
- **Needs:** Python 3.10+, ffmpeg, librosa
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/sound-effects/SKILL.md`](skills/sound-effects/SKILL.md)

### `explainer-default`

A calm 45–90 s product demo: airy canvas, camera push-ins, the product UI rebuilt up close.

- **Triggers when:** Make a clean 45–90 second product demo video for any software product, rendered from code to MP4 with music. Airy light canvas, short centred lines the camera pushes into, the product's own UI rebuilt and shown up close as it is used, integrations, and a logo close. Use when someone wants a product demo, launch video, feature walkthrough or "how it works" video.
- **Needs:** Node, Playwright + Chromium, ffmpeg
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/explainer-default/SKILL.md`](skills/explainer-default/SKILL.md)

### `explainer-engaging`

A 10–30 s one-take, loopable explainer: one hero element travels through the workflow as stations.

- **Triggers when:** Make a 10–30 second continuous-shot explainer for any product, rendered from code to MP4 with sound. One hero element travels through the product's workflow laid out as stations on one big canvas; the camera follows it, then pulls out to reveal the whole journey. Use when someone wants an engaging, story-driven, one-take explainer or a loopable product animation.
- **Needs:** Node, Playwright + Chromium, ffmpeg
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/explainer-engaging/SKILL.md`](skills/explainer-engaging/SKILL.md)

### `explainer-high-energy`

A 12–20 s beat-locked hype promo: kinetic type, shape-carried transitions, a HUD frame.

- **Triggers when:** Make a 12–20 second high-energy motion-graphics promo for any product, rendered from code to MP4 with synthesised music. Fast beat-locked scene changes, kinetic typography, a shape that carries across every transition, a HUD frame. Use when someone wants a hype reel, teaser, launch sting or showreel-style promo for a product, app or brand.
- **Needs:** Node, Playwright + Chromium, ffmpeg
- **Original author:** [Bart (Barty-Bart)](https://github.com/Barty-Bart/motion-graphics) · licence: MIT
- **In this collection:** Bundled in full; setup step points to the bundled files
- **Files:** [`skills/explainer-high-energy/SKILL.md`](skills/explainer-high-energy/SKILL.md)

### `motion-video-director`

An all-in-one director for code-drawn motion graphics and edits, from references and an ElevenLabs VO script to final render.

- **Triggers when:** Plan, direct and produce code-drawn 2D/3D motion graphics and edited videos (reels, hooks, SaaS/product explainers, talking-head edits) locally: references + story, an ElevenLabs VO script, then build, preview and render. Use when the user asks to make, edit, animate, caption, voice or sound-design a video.
- **Needs:** Node 18+, Python 3.10+, ffmpeg, Playwright; optional API keys; original fetched on first use
- **Original author:** [mattypark](https://github.com/mattypark/Motion-graphics-skill) · licence: No licence published
- **In this collection:** Loader only: fetches the original on first use
- **Files:** [`skills/motion-video-director/SKILL.md`](skills/motion-video-director/SKILL.md)

## Which skill should I use?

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

## Requirements

| Tool | Used by |
|---|---|
| ffmpeg / ffprobe | nearly all video skills |
| Node.js 18+ (22+ for HyperFrames) | HyperFrames, explainers, motion-broll, shorts, motion-video-director, gltf-transform |
| Python 3.10+ | ffmpeg-skill, shorts, object-separation, sound-effects, whisper-transcribe, ghost-editor |
| Playwright + Chromium | explainers, motion-broll, motion-video-director |
| Git | toolkit skills (to fetch their upstream files) |
| A GPU (optional) | Whisper, SAM 2, shorts transcription |

## Privacy, costs and licences to know about

- **HyperFrames telemetry:** the HyperFrames skills send a usage ping with the skill name when they start (tied to your HeyGen account if signed in); it honours the HyperFrames opt-out. `reverse-any-video` and `style-sampling` need a paid HyperFrames Pro plan, and some `media-use` sources use HeyGen credits.
- **ghost-editor** sends frames to Google Gemini for its B-roll checks and needs a `GEMINI_API_KEY`.
- **motion-video-director** can browse sites such as Pinterest with Playwright and download assets; it marks anything without a clear licence as reference-only and asks before using it in a published video. Optional API keys stay in a git-ignored `.env`.
- **Downloaded media:** only download or reuse content you have the right to use, and check each source's licence (sound-effects and motion-video-director both include licence checks).

## Credits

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

## Licences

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

## About the author

**Rumel Ahmed** put this collection together: finding the best video skills for Claude, bundling each one complete in a single repository, writing the setup steps, installer and plugin packaging, and documenting every skill in this README.

- GitHub: **[@mrrajrumel](https://github.com/mrrajrumel)**
- This repository: [mrrajrumel/claude-video-skills](https://github.com/mrrajrumel/claude-video-skills)
- Questions, bugs or a skill to suggest: [open an issue](https://github.com/mrrajrumel/claude-video-skills/issues)

If this collection helps you, please ⭐ **star the repository** so others can find it.

---

<div align="center">

Made with care by <a href="https://github.com/mrrajrumel"><b>Rumel Ahmed</b></a> · MIT-licensed collection · skills © their original authors

</div>
