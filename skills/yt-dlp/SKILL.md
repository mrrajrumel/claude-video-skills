---
name: "yt-dlp"
description: "Use when the user wants to download video or audio from YouTube or other sites, extract audio, grab subtitles or playlists, or script yt-dlp from the command line or Python."
---

# yt-dlp

Built from the README of github.com/yt-dlp/yt-dlp (snapshot Nov 2026). yt-dlp is a command-line audio/video downloader that supports thousands of sites (list: `supportedsites.md` in the repo).

## Before you start

1. Check it is installed: `yt-dlp --version`. If it is missing, install with `pip install -U "yt-dlp[default]"` (Python 3.11+), or use a release binary. Update with `yt-dlp -U` (binary) or pip.
2. Check `ffmpeg` and `ffprobe` are on PATH. They are needed to merge separate video and audio streams and for most post-processing (audio extraction, embedding, remuxing). Note: the ffmpeg *binary*, not the PyPI package called `ffmpeg`.
3. For full YouTube support, `yt-dlp-ejs` plus a JavaScript runtime (deno recommended; node, bun or QuickJS also work) is needed. `pip install "yt-dlp[default]"` brings in yt-dlp-ejs.
4. If the shell has no network access to the target site, say so plainly rather than retrying with other tools.
5. Only download content the user has the right to download. Respect site terms and copyright; don't help get around DRM.

## Common recipes

```bash
# Best quality (default picks best video+audio and merges them)
yt-dlp URL

# List available formats, then pick
yt-dlp -F URL
yt-dlp -f 137+140 URL

# Cap resolution
yt-dlp -f "bv*[height<=1080]+ba/b[height<=1080]" URL

# Get a compatible MP4 (H.264/AAC)
yt-dlp -t mp4 URL

# Audio only as MP3 / AAC
yt-dlp -t mp3 URL
yt-dlp -x --audio-format m4a URL

# Subtitles
yt-dlp --list-subs URL
yt-dlp --write-subs --write-auto-subs --sub-langs "en.*" --skip-download URL
yt-dlp --embed-subs URL

# Thumbnail and metadata
yt-dlp --embed-thumbnail --embed-metadata --embed-chapters URL

# Playlists
yt-dlp -o "%(playlist)s/%(playlist_index)s - %(title)s.%(ext)s" PLAYLIST_URL
yt-dlp -I 1:10 PLAYLIST_URL              # first 10 items
yt-dlp --download-archive done.txt PLAYLIST_URL   # skip already downloaded

# Just metadata, no download
yt-dlp -j URL                 # JSON per video
yt-dlp --print title --print duration_string URL
yt-dlp -s URL                 # simulate

# Section of a video
yt-dlp --download-sections "*00:01:00-00:02:30" URL

# Skip sponsor segments (YouTube)
yt-dlp --sponsorblock-remove sponsor URL

# Be polite / avoid rate limits
yt-dlp -t sleep URL
```

## Output templates (`-o`)

Fields go in `%(field)s`, e.g. `%(title)s`, `%(id)s`, `%(uploader)s`, `%(upload_date>%Y-%m-%d)s`, `%(ext)s`, `%(playlist_index)03d`. Default is `%(title)s [%(id)s].%(ext)s`. Use `-P DIR` for the download folder and `--restrict-filenames` for ASCII-safe names.

## Format selection quick reference

- `b` best single file with video+audio, `bv` best video-only, `ba` best audio-only, `bv*` best with video (may include audio).
- `/` means fallback, `+` means merge, `,` downloads several.
- Filters in brackets: `[height<=720]`, `[ext=mp4]`, `[vcodec^=avc1]`, `[filesize<50M]`.
- Sort instead of filter: `-S res:1080,ext:mp4:m4a`.

## Presets (`-t`)

`mp3`, `aac`, `mp4`, `mkv`, `sleep`. Later yt-dlp versions may add presets but won't rename these.

## Authentication and cookies

- `--cookies-from-browser chrome` (or firefox, edge, safari…) for sign-in-only or age-restricted content.
- `--cookies cookies.txt` for a Netscape-format cookie file.
- `-u USER -p PASS` or `--netrc` for sites that support it.

## Config file

Put default options one per line in `~/.config/yt-dlp/config` (Windows: `%APPDATA%\yt-dlp\config.txt`). Lines starting with `#` are comments. Use `--ignore-config` to skip it.

## Using it from Python

```python
import yt_dlp

opts = {
    'format': 'bv*[height<=1080]+ba/b',
    'outtmpl': '%(title)s [%(id)s].%(ext)s',
    'postprocessors': [{'key': 'FFmpegExtractAudio', 'preferredcodec': 'mp3'}],  # optional
}
with yt_dlp.YoutubeDL(opts) as ydl:
    ydl.download(['URL'])
    info = ydl.extract_info('URL', download=False)
    print(ydl.sanitize_info(info)['title'])
```

To turn a CLI command into Python options, the repo's `devscripts/cli_to_api.py` converts flags to the matching options dict.

## Troubleshooting

- Run with `-v` and read the output first.
- "Requested format is not available" → run `-F` and loosen the selector.
- Separate video and audio files that won't merge → ffmpeg is missing.
- HTTP 403, "Sign in to confirm you're not a bot", or missing YouTube formats → update yt-dlp first (`-U`), make sure yt-dlp-ejs and a JS runtime are installed, then try `--cookies-from-browser`.
- Sites with TLS fingerprinting → install `curl_cffi` and use `--impersonate chrome`.
- Full option list: `yt-dlp --help`.