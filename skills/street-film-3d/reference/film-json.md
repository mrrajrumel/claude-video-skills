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
| `shots[]` with `"shot": "clip"` | also `name` (`front`, `phone-close`, `phone-stand`, `phone-walk`, `walk`), `place` (`station`, `street`, `shops`, `pavement`), `from` (start second) and `speed` |
| `end` | `title`, `link`, `note` (small print), `seconds`, `logoColor` |
| `shops[]` | up to 2: `name`, `paint`, `img` (their logo, only with permission) |
| `slides[]` | what street screens show: `a` name, `b` type, `c` line, `bg` colour |
| `words` | `ask` (line under street offers), `banner` (2 short lines), `toilet` |
| `app` | phone wording: `id`, `idText`, `show`, `saved`, `was`, `paid`, `fuel`, `fuelText`, `filling`, `map`, `wcTitle`, `wcText`, `currency` |
| `app.savings` | `id` (cafe), `fuel`, `shop`: each has `shop`, `was`, `off`, `label` |
| `cast` | `driver` and `staff`: `look` (`hoodie`, the main character, or `plain`), `skin`, `hair`, `coat`, `legs`, `maskColor`; `beard` works with `plain` |

`paid` on the phone is worked out from `was` minus `off`, so the sums are always right. Make the caption match `off`.

Signs, letters and plates can use A to Z, digits and `& . , ' - /`. Captions can use any character.
