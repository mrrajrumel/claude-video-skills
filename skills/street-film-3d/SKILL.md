---
name: street-film-3d
description: Turns a short script into a finished 3D brand film on a British high street, with cars, walking drivers, a cafe, a fuel stop, phone close-ups and sound. Use when someone types /street-film-3d, gives a script for a 3D promo, reel or ad about drivers, taxis, car hire, delivery, shops or local offers, or asks for a video like the demo.
---

# Street Film 3D

One script in, one MP4 out. Everything is real 3D made in code: no stock clips, no paid services, no generated footage.

## Steps

1. **Get the script and the logo.** Ask for the logo file if it is missing: PNG or SVG, one colour, transparent background. Take brand colours from the logo or website. If the person gave only an idea, write the script yourself and show it in the same message as the stills.
2. **Turn the script into shots.** Each sentence becomes one shot from the table below. Copy `examples/demo/film.json`, change it, and keep it next to the logo. All fields are in `reference/film-json.md`.
3. **Check:** `python3 scripts/make.py check film.json`
4. **Look first:** `python3 scripts/make.py stills film.json --scale 0.5`, then open every picture. Fix anything cut off, hidden or wrong before going on.
5. **Render once:** `python3 scripts/make.py render film.json`. A 20 second film takes about 20 to 40 minutes without a graphics card, so run it in the background and read its progress lines.
6. **Check the MP4** (length, sound, a few frames) and hand it over.

Run the commands from this skill's folder. First run only: `pip install -r requirements.txt`. You also need Node.js, ffmpeg and Chrome (or `playwright install chromium`).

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
| a feeling, a promise or a question with no place in it | `clip` (see below) |
| big finish before the logo | `rise` (keep it last, with empty text) |

## The main character

Every film follows the same person: loose black curls, black face mask, black hoodie with the sleeves pushed up, cargo trousers, white trainers, black watch. He drives the lead car, does every scene on foot, and his is the hand holding the phone. Keep him unless the person asks for someone else. `cast.driver` changes his colours; `"look": "plain"` swaps the outfit for a simple jacket.

## Character clips

Five ready clips show the same character. They are cut out and stood in the real 3D street, with evening light and a shadow, so they match the shots around them. Pick the clip from what the line means, then write it as a shot:

`{ "shot": "clip", "name": "phone-close", "text": ["Open the app."], "seconds": 1.6 }`

| The line is about | `name` | What it shows |
|---|---|---|
| meeting him, a promise, speaking to the viewer | `front` | half body, looks at us, then turns away |
| opening the app, finding, reading an offer | `phone-close` | close-up, reads the phone, slow push in |
| choosing, booking, waiting, comparing | `phone-stand` | full body with the phone, camera goes round him |
| on the way somewhere, following the map | `phone-walk` | full body, walks while reading the phone |
| arriving, leaving, back to work | `walk` | full body, walks, no phone |

Rules for picking:

- Use a clip where the line has no place in it. If the script names a shop, a pump, a till or a street, use the street shot.
- Clips are 2.8 seconds long. 1.6 to 2 seconds looks best, because he turns away after that. Use `from` to start later.
- `place` moves a clip: `station` (by the car at the fuel stop), `street`, `shops` or `pavement`. Match it to the shot before or after.
- Never put two clips side by side, and use three or four in one film at most.
- When you show the person the shot list, name the clip chosen for each line, so they can swap it.

New clips: `python3 scripts/cutout.py my-move.gif` cuts out the background on this computer (needs `pip install "rembg[cpu]"`), then copy a similar entry in `clips/clips.json` and change its name and words. Use a GIF or video of about 3 seconds on a plain backdrop.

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
- Logo looks blobby in 3D: ask for a simpler one-colour version.
