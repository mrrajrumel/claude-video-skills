# Notice

Claude Video Skills is a collection curated by Rumel Ahmed (https://github.com/mrrajrumel).
The skills in `skills/` were written by the authors below and are redistributed under their licences.

| Skills | Original source | Copyright | Licence | Changes in this collection |
|---|---|---|---|---|
| ffmpeg-skill | https://github.com/kajisho5/ffmpeg-skill | (c) 2026 kajisho5 | MIT — `LICENSES/ffmpeg-skill_kajisho5_MIT.txt` | Bundled in full (scripts, references, templates, MCP server). Setup section points to the bundled files; reference links rewritten as plain paths |
| ffmpeg-usage | https://github.com/ychoi-kr/claude-ffmpeg-skill | (c) 2025 Yong Choi | MIT — `LICENSES/claude-ffmpeg-skill_ychoi-kr_MIT.txt` | Bundled with its example script and licence; skill text unchanged |
| ghost-editor | https://github.com/kurbaitaev/ghost-editor | (c) 2026 kurbaitaev | MIT — `LICENSES/ghost-editor_kurbaitaev_MIT.txt` | Bundled in full (scripts, recipes, references, templates, styles, media library, third-party notices). Setup section points to the bundled files |
| shorts | https://github.com/agricidaniel/claude-shorts | (c) 2026 Daniel Agrici | MIT — `LICENSES/claude-shorts_agricidaniel_MIT.txt` | Bundled in full (scripts, Remotion project, references, setup). Pre-Flight points to the bundled files; dropped `allowed-tools` frontmatter |
| threejs-* (13 skills) | https://github.com/cloudai-x/threejs-skills | (c) 2026 CloudAI-X | MIT — `LICENSES/threejs-skills_CloudAI-X_MIT.txt` | None |
| hyperframes, hyperframes-cli, hyperframes-registry, media-use, figma, remotion-to-hyperframes, reverse-any-video, slideshow, style-sampling | https://github.com/heygen-com/hyperframes | HeyGen | Apache-2.0 — `LICENSES/hyperframes_HeyGen_Apache-2.0.txt` | Modified: bundled each skill folder in full (CLI launcher, references, scripts, assets) and added a Setup section to each file pointing to the bundled files; shortened the slideshow and style-sampling descriptions; removed HTML comment markers in hyperframes-cli |
| motion-broll, object-separation, sound-effects, explainer-default, explainer-engaging, explainer-high-energy | https://github.com/Barty-Bart/motion-graphics | (c) 2026 Bart | MIT — `LICENSES/motion-graphics_Barty-Bart_MIT.txt` | Bundled each skill folder in full (engine, scripts, sound library, examples); Setup sections in motion-broll and sound-effects point to the bundled files; removed one duplicated line and shortened the description in sound-effects |
| motion-video-director | https://github.com/mattypark/Motion-graphics-skill | mattypark | No licence published | **Not copied.** A loader that clones and reads the original at run time |
| street-film-3d | written for this collection | (c) 2026 Rumel Ahmed | MIT, see `skills/street-film-3d/LICENSE`; typeface OFL 1.1; car model CC BY 4.0, Eric Chadwick, Darmstadt Graphics Group | New |
| yt-dlp | written for this collection, based on https://github.com/yt-dlp/yt-dlp docs | — | Unlicense upstream; this skill MIT (see LICENSE) | New |
| whisper-transcribe | written for this collection, based on https://github.com/openai/whisper docs | — | MIT upstream; this skill MIT (see LICENSE) | New |

Toolkits fetched at run time (scripts, references, sound libraries, models) come directly from the upstream repositories and are governed by their own licences.

## Later changes in this collection (1.2.0)

- ghost-editor, motion-broll, shorts, sound-effects, ffmpeg-skill: text files are always read and written as UTF-8, so the scripts work on Windows.
- sound-effects: uses the system temp folder instead of `/tmp`, reads the frame rate without `eval`, and copes with music shorter than the video.
- ffmpeg-skill: one broken reference link now points to the original repository.
