# film.json

Only `brand`, `logo` and `shots` are required.

| Field | Meaning |
|---|---|
| `brand.main`, `brand.deep`, `brand.accent` | main colour, very dark version (backgrounds), light warm accent. Hex values |
| `brand.name` | used in file and window names, never drawn in the film |
| `logo` | PNG or SVG, path from the JSON file |
| `car` | colour of the lead car, default `brand.main` |
| `shape` | `9:16`, `4:5`, `1:1` or `16:9` |
| `fps` | default 30 |
| `shots[]` | `shot` (camera move), `text` (0 to 2 lines, 22 characters each), `seconds` (1 to 6), `size` (type size, 1 = normal) |
| `shots[].style` | how the words move: `soft`, `stack`, `notify`, `search`, `beat`, `list` |
| `type` | the style for shots without one: `mix` (default), `soft` or `beat` |
| `"shot": "clip"` | also `name` (`front`, `phone-close`, `phone-stand`, `phone-walk`, `walk`), `place` (`pavement`, `street`, `station`, `shops`) and `he` (which part of a move to play) |
| `"shot": "hero"` | also `name` (`launch`, `nearby`, `total`). Needs Blender |
| `"shot": "media"` | also `file` (photo or video), `fit` (`full` or `card`), `from` (start second) |
| `"style": "list"` | also `items`: `["fuel", "id", "shop"]`, or your own `[["Name", 2.5]]` |
| `photo` | quality of hero shots: `scale` (0.6) and `samples` (12). Higher is sharper and slower |
| `end` | `title`, `link`, `note` (small print), `seconds`, `logoColor` |
| `shops[]` | up to 2: `name`, `paint`, `img` (their logo, only with permission) |
| `slides[]` | what street screens show: `a` name, `b` type, `c` line, `bg` colour |
| `words` | `ask` (line under street offers), `banner` (2 short lines), `toilet` |
| `app` | phone wording: `id`, `idText`, `show`, `saved`, `was`, `paid`, `fuel`, `fuelText`, `filling`, `map`, `wcTitle`, `wcText`, `currency` |
| `app.savings` | `id` (cafe), `fuel`, `shop`: each has `shop`, `was`, `off`, `label` |

`paid` on the phone is worked out from `was` minus `off`, so the sums are always right. Make the caption match `off`.

Signs, letters and plates can use A to Z, digits and `& . , ' - /`. Captions can use any character.
