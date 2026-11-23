---
name: "whisper-transcribe"
description: "Use when the user wants speech in an audio or video file transcribed, subtitled (SRT/VTT) or translated to English with OpenAI Whisper, from the command line or Python."
---

# OpenAI Whisper

Built from the README and CLI source of github.com/openai/whisper (snapshot Aug 2026). Whisper is a general-purpose speech recognition model: multilingual transcription, speech translation into English, and language identification. Code and weights are MIT-licensed.

## Before you start

1. Check it is installed: `whisper --help` or `python -c "import whisper"`. If it is missing: `pip install -U openai-whisper` (latest commit: `pip install git+https://github.com/openai/whisper.git`).
2. `ffmpeg` must be on PATH (used to decode any audio or video file). Install via apt, brew, pacman, choco or scoop.
3. If the tiktoken install fails, Rust may be needed; for `No module named 'setuptools_rust'`, run `pip install setuptools-rust`.
4. Models download on first use to `~/.cache/whisper` (change with `--model_dir`). With no network, a model already in the cache still works; otherwise say plainly that the download is blocked.
5. A GPU is used automatically when available. On CPU, choose a smaller model and pass `--fp16 False` to avoid the fp16 warning.

## Picking a model

| Model | Params | VRAM | Speed vs large | Notes |
|---|---|---|---|---|
| tiny / tiny.en | 39M | ~1 GB | ~10x | quick drafts |
| base / base.en | 74M | ~1 GB | ~7x | |
| small / small.en | 244M | ~2 GB | ~4x | good CPU choice |
| medium / medium.en | 769M | ~5 GB | ~2x | good for translation |
| large | 1550M | ~10 GB | 1x | most accurate |
| turbo (default) | 809M | ~6 GB | ~8x | optimised large-v3 |

- `.en` models do better on English-only audio, especially tiny and base.
- **turbo cannot translate.** With `--task translate` it returns the original language. Use `medium` or `large` to translate.

## Command-line recipes

```bash
# Transcribe (default model is turbo; writes txt, vtt, srt, tsv, json)
whisper audio.mp3

# One format, a set output folder
whisper talk.mp4 --model small -f srt -o subs/

# State the language (faster and more reliable than auto-detect)
whisper interview.wav --language Bengali

# Translate to English
whisper japanese.wav --model medium --language Japanese --task translate

# CPU-friendly
whisper audio.mp3 --model base --device cpu --fp16 False --threads 8

# Word timestamps and tidy subtitle lines
whisper video.mp4 -f srt --word_timestamps True --max_line_width 42 --max_line_count 2
whisper video.mp4 -f srt --word_timestamps True --highlight_words True

# Steer spelling of names and jargon
whisper meeting.m4a --initial_prompt "Kayon Designs, Lambeth, construction management plan"

# Only part of the file (seconds: start,end,start,end...)
whisper long.mp3 --clip_timestamps 60,180
```

Output formats (`-f`): `txt`, `vtt`, `srt`, `tsv`, `json`, `jsonl`, `all` (default).

## Python

```python
import whisper

model = whisper.load_model("turbo")          # or "small", "medium.en", ...
result = model.transcribe("audio.mp3", language="en", word_timestamps=False)
print(result["text"])
for seg in result["segments"]:
    print(f"[{seg['start']:.1f}-{seg['end']:.1f}] {seg['text']}")
```

Write subtitles from Python:

```python
from whisper.utils import get_writer
get_writer("srt", "out_dir")(result, "audio.mp3")
```

Language detection and lower-level decoding:

```python
audio = whisper.pad_or_trim(whisper.load_audio("audio.mp3"))
mel = whisper.log_mel_spectrogram(audio, n_mels=model.dims.n_mels).to(model.device)
_, probs = model.detect_language(mel)
print(max(probs, key=probs.get))
print(whisper.decode(model, mel, whisper.DecodingOptions()).text)
```

`transcribe()` works through the whole file in 30-second sliding windows; `decode()` handles a single 30-second chunk.

## Troubleshooting

- **Repeated or invented lines (hallucinations), often over silence or music:** try `--condition_on_previous_text False`, or `--word_timestamps True --hallucination_silence_threshold 2`.
- **Wrong language picked:** pass `--language`.
- **Out of GPU memory:** use a smaller model or `--device cpu`.
- **"FP16 is not supported on CPU" warning:** harmless; add `--fp16 False`.
- **Bad accuracy on names:** use `--initial_prompt` with the correct spellings; `--carry_initial_prompt True` applies it to every window.
- Full options: `whisper --help`.

## Pairs well with

The yt-dlp skill: `yt-dlp -x --audio-format m4a URL`, then run whisper on the result.