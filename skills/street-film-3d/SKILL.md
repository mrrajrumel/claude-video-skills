---
name: street-film-3d
description: Turns a short script into a finished 3D brand film on a British high street, with photo-real app shots, cars, a main character, a cafe, a fuel stop, phone close-ups and sound. Use when someone types /street-film-3d, gives a script for a 3D promo, reel or ad about drivers, taxis, car hire, delivery, shops or local offers, or asks for a video like the demo.
---

# Street Film 3D

One script in, one MP4 out. Everything is real 3D made in code: no stock clips, no paid services. The person's own photos and videos can be mixed in as shots.

## Steps

1. **Get the script and the logo.** Ask for the logo file if it is missing: PNG or SVG, one colour, transparent background. Take brand colours from the logo or website. If the person gave only an idea, write the script yourself and show it in the same message as the stills.
2. **Turn the script into shots.** Each sentence becomes one shot from the table below. Copy `examples/demo/film.json`, change it, and keep it next to the logo. All fields are in `reference/film-json.md`.
3. **Check:** `python3 scripts/make.py check film.json`
4. **Look first:** `python3 scripts/make.py stills film.json --scale 0.5`, then open every picture. Fix anything cut off, hidden or wrong before going on.
5. **Render once:** `python3 scripts/make.py render film.json`. A 20 second film takes about 20 to 40 minutes without a graphics card (more with `hero` shots), so run it in the background and read its progress lines.
6. **Check the MP4** (length, sound, a few frames) and hand it over.
7. **Clean B-roll**, if they want it: `python3 scripts/make.py broll film.json` joins the finished scenes without words, using only shots with the main character. It needs no new drawing.

First run only: `pip install -r requirements.txt`. You also need Node.js, ffmpeg and Chrome (or `playwright install chromium`). `hero` shots also need Blender, which installs like any Python package:

```
uv venv -p 3.11 .blender && uv pip install -p .blender/bin/python bpy pillow fonttools brotli skia-pathops
```

## Shots

| Script says | `shot` |
|---|---|
| driving, on the road, working all day | `rear` |
| meet the main character | `meet` |
| the car | `driver` (three-quarter view), `nose` (head-on) |
| many drivers, a fleet, a community | `fleet` |
| passing a cafe | `side` |
| passing the first shop in `shops` | `shop` |
| passing the fuel station, a digital street board | `fuel`, `board` |
| stopping for fuel, filling up | `pump`, then `fuelscan` |
| walking to a shop | `walk` |
| showing an ID or code at the till | `till`, then `scan` |
| saving on groceries | `shopscan` |
| finding a toilet or a place nearby | `map`, then `toilet` |
| a feeling, a promise or a question with no place in it | `clip` (see The main character) |
| the hook, the app itself, the total saved | `hero` (see Photo-real shots) |
| something the person has a photo or video of | `media` (see Their photos and videos) |
| big finish before the logo | `rise` (keep it last, with empty text) |

## Photo-real shots

Three studio shots in the style of ride and wallet app ads, drawn with Blender in the brand colours and logo. Write `{ "shot": "hero", "name": "launch", "text": ["Out all day?"], "seconds": 2.2 }`.

| `name` | What it shows | Use it for |
|---|---|---|
| `launch` | the car drives out of a giant phone, three offer cards pop up | the first two seconds |
| `nearby` | the main character on a map, the road circles him, pins land | finding a shop, a pump, a place |
| `total` | the money saved as big glossy numbers, with fuel, coffee, groceries and coins | the payoff before the end |

Amounts and shop names come from `app.savings`. Each shot takes 10 to 20 minutes without a graphics card, so use two or three in a film. Leave them out if Blender cannot be installed. They cannot be the last shot.

## The main character

Every film follows the same person: loose black curls, black face mask, black hoodie, cargo trousers, white trainers. He is a set of short filmed moves in `poses/`: he looks, blinks, turns, walks. Each scene plays the right move by itself, with the light and shadow of that place. For a line with no place in it, choose one:

`{ "shot": "clip", "name": "phone-close", "text": ["Open the app."], "seconds": 1.6 }`

| The line is about | `name` | What he does | Best length |
|---|---|---|---|
| meeting him, a promise, speaking to the viewer | `front` | looks at us, blinks, turns to go | 1.6 to 2 s |
| opening the app, reading an offer | `phone-close` | close-up, reads his phone, blinks | 1.4 to 1.8 s |
| choosing, booking, showing the phone, paying | `phone-stand` | reads his phone, turns with it held out | 1.6 to 2.2 s |
| on the way, following the map | `phone-walk` | walks towards us with the phone, turns away | 1.4 to 2.8 s |
| leaving, arriving, back to work | `walk` | walks towards us, turns away | 1.4 to 2.6 s |

Add `"place"` (`pavement`, `street`, `station` or `shops`) to move him. To use another part of a move, add `"he": { "m": "walk", "a": 1, "b": 2.6, "end": "hold" }` (seconds; `swing` goes there and back). Never put two of these side by side, and use three or four in one film at most. When you show the shot list, name the move chosen for each line, so it can be swapped.

Another character: film or generate the same five moves, 2 to 3 seconds each on a plain backdrop, and run `python3 scripts/newmove.py walk.gif walk` for each name. Then check `poses/poses.json`: `height` is the height of the whole picture in metres, `base` lifts it off the ground, `step` is [turns right 1 or left -1, second he starts to turn, walking speed].

## Their photos and videos

`{ "shot": "media", "file": "shop.jpg", "fit": "card", "text": ["Find us here."], "seconds": 2 }`

`fit` is `full` (fills the frame) or `card` (a rounded card over a soft copy of itself). `from` is the second a video starts at. Use only files the person owns or may use, never clips saved from someone else's ad.

## Words on screen

Pick a `style` for each shot, and change it from shot to shot:

| `style` | How it moves | Good for |
|---|---|---|
| `soft` | words come into focus one by one, light passes over the last | calm lines |
| `stack` | small and big words build up like a poster | a promise |
| `notify` | a dark pill springs open with the logo, like a phone alert | open the app, news |
| `search` | the words are typed into a search bar | find, near you |
| `beat` | big rolling number, hits on the beat | amounts (picked by itself) |
| `list` | the day's stops as a playlist, the total counts up | the sum of the day |

Changing words or styles never redraws the scenes, so it takes only a few minutes.

## What makes it good

- One idea per shot, 2 to 5 words on screen, 8 to 16 shots, 20 to 40 seconds.
- Tell it as one person's day: a need, a stop, what they got, back on the road.
- Phone shots need 2.4 seconds or more, so the receipt can be read.
- The logo stands alone. Do not type the brand name in captions, and do not add a city or slogan under it.
- On-screen savings come from `app.savings`. Use real offers, or put "Example savings" in `end.note`. Never invent an offer for a real shop.
- Use another company's logo only when the person says they have permission.
- Number plates are random and use an age number the UK has never issued. Keep it that way.

## When something fails

- "The scene did not start": read the message, it names the line.
- Changing one shot is quick: finished shots are kept in `shots/` and only the changed ones are rendered again.
- Out of memory: add `--jobs 1`.
- Too slow: `--scale 0.5` for drafts. With a real graphics card set `STREET_FILM_GPU=1`.
- A `hero` shot stopped: read `shots/hero-.../blender.log`, then run the same command again. Finished pictures are kept.
- Logo looks blobby in 3D: ask for a simpler one-colour version.
