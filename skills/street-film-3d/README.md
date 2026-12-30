# Street Film 3D

Give your AI a script and a logo. Get back a 3D street film with cars, a main character, shops, phone close-ups and sound.

<img src="../../demos/previews/street-film-3d.gif" width="216" alt="Demo film: a driver stops for fuel, opens the app, gets a coffee, shows his ID and sees what he saved">

[Watch the demo with sound](../../demos/street-film-3d-9x16.mp4) · [Every field in film.json](reference/film-json.md) · [Instructions the AI follows](SKILL.md)

Made by [Rumel Ahmed](https://github.com/mrrajrumel) for a UK driver app. Everything is made in code: no stock clips, no paid services. If it saves you a day of editing, please [star the collection](https://github.com/mrrajrumel/claude-video-skills/stargazers).

## Use it

Type `/`, pick **street-film-3d**, and paste your script:

> /street-film-3d A driver has been out all day. He stops for fuel and saves £2. He gets a coffee, shows his ID and saves 70p. Made for drivers. My logo is logo.png and our colour is #0f6b5c.

The AI picks a shot and a text style for each line, shows you a still of each one, then renders the film.

You need Python 3.10+, Node.js, ffmpeg and Chrome. Without a graphics card a 20 second film at full size takes about 20 to 40 minutes. Use `--scale 0.5` for drafts.

## Mix four kinds of shot

| Kind | What you get |
|---|---|
| **Street** | cars, a fuel stop, a cafe, a till, phone close-ups |
| **Character** | the same person in every scene, with real filmed moves: he looks, blinks, turns and walks |
| **Photo-real** | the car drives out of a phone, a map with pins, the money saved in big 3D numbers |
| **Yours** | any photo or video you own |

![Photo-real shots](docs/photo-real.jpg)

Words move in six styles, from a calm fade to a phone alert, a search bar and a playlist that adds up the savings.

# Tutorial: from a script to a film

## 1. Write one person's day

A film works when we follow someone: a need, a stop, what they got, back on the road. Keep each line short, because people read it in two seconds.

```
On the road all day?
Stop for fuel.        £2.00 off.
Stop for coffee.      Show your ID.   70p off.
Made for every driver.
```

## 2. Give each line a shot

| Line | Shot |
|---|---|
| On the road all day? | `rear` |
| Stop for fuel. | `pump` |
| £2.00 off. | `fuelscan` |
| Stop for coffee. | `walk` |
| Show your ID. | `till` |
| 70p off. | `scan` |
| Made for every driver. | `fleet` |
| (no words, before the logo) | `rise` |

![Every shot in the demo film](docs/shots.jpg)

Lines with no place in them get the main character, a photo-real shot or your own picture:

| Line | In film.json |
|---|---|
| Out all day? | `"shot": "hero", "name": "launch"` |
| Every stop saves you more. | `"shot": "clip", "name": "front", "style": "stack"` |
| Open the app. | `"shot": "clip", "name": "phone-close", "style": "notify"` |
| Find a shop near you. | `"shot": "hero", "name": "nearby", "style": "search"` |
| Come and see us. | `"shot": "media", "file": "shop.jpg", "fit": "card"` |
| It all adds up. | `"shot": "hero", "name": "total"` |

You can also just ask: "/street-film-3d use my shop video for the last line".

Photo-real shots need Blender. Set it up once:

```bash
uv venv -p 3.11 .blender
uv pip install -p .blender/bin/python bpy pillow fonttools brotli skia-pathops
```

## 3. Prepare the logo

One colour, transparent background, PNG or SVG. Thick simple shapes look best, because the logo becomes solid 3D. If yours has fine detail, use the simple version you would put on a pen.

## 4. Fill in film.json

Copy `examples/demo/film.json`, change the brand, the shots and the end card. For savings on the phone screen, set the price and the amount off. The total is worked out for you:

```json
"app": {
  "savings": {
    "fuel": { "shop": "Fuel", "was": 56, "off": 2, "label": "5p a litre off" },
    "id": { "shop": "Corner Coffee", "was": 3.5, "off": 0.7, "label": "20% off" }
  }
}
```

## 5. Look at stills before you render

```bash
python3 scripts/make.py stills film.json --scale 0.5
```

This takes a minute or two and saves an hour of waiting. Check that no words are cut off, the logo is clear and the captions match the amounts on the phone.

## 6. Render

```bash
python3 scripts/make.py render film.json
```

The film appears in `film-film/film.mp4`, named after your JSON file.

Change one shot and render again: finished shots are kept, so only the changed one is drawn.

## 7. Clean B-roll for your voice-over

```bash
python3 scripts/make.py broll film.json
```

You get the same scenes with no words on them, only the shots with the main character. It takes seconds after a render.

## Changing the look

| I want | Change |
|---|---|
| a square film for the feed | `"shape": "1:1"` |
| a different driver | `python3 scripts/newmove.py my-walk.gif walk`, for each of the five moves in `poses/` |
| sharper photo-real shots | `"photo": { "scale": 1, "samples": 32 }` (much slower) |
| my partner's shop on the street | `"shops": [{ "name": "Their Shop", "paint": "#22356f", "img": "their-logo.png" }]` (ask them first) |
| another currency | `"app": { "currency": "€" }` |

## Adding your own camera move

Open `engine/film.js` and find `MOVES`. A move is where it happens and where the camera goes:

```js
low: { at: 90, cam: (u, x, z) => [x + 1.2, 0.5, z + 6 - u, x, 1, z, 45] },
```

`u` runs from 0 to 1 during the shot. `x` and `z` are the car. Return camera x, y, z, then the point to look at, then the lens angle. Add the name to `MOVES` in `scripts/make.py` and it is ready to use.

## Licence

[MIT](LICENSE) for the code. Credits for the typeface, three.js, the car model and the character are in [NOTICE.md](NOTICE.md). The licence gives no right to anyone's logo. Show real savings, or label them as examples.
