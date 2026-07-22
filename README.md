# 360° Photo Viewer

Flutter app: equirectangular restaurant panorama with table-anchored **Book** CTAs that open a **Reserve Table** form.

Design tokens follow [Experience Quality](https://www.figma.com/design/DvkkRmdpmdi4AovFW0fkDb/Experience-Quality?node-id=306-4276) (gold, lavender, primary `#745AEB`, Playfair + Poppins, glass chrome).

## Run

```bash
cd /Users/explorex/Documents/dev/explorex/360-photo-viewer
flutter run
```

## Knowledge graph (graphify)

This repo uses [graphify](https://github.com/Graphify-Labs/graphify) to keep a code knowledge map under `graphify-out/` (committed). After each commit, a **post-commit** hook rebuilds the map from AST (no API cost); refreshed files land as working-tree changes for the next commit.

**One-time setup (each clone):**

```bash
uv tool install graphifyy          # or: pipx install graphifyy
./scripts/setup-graphify-hooks.sh  # sets repo-local core.hooksPath=.githooks + installs hooks/merge driver
graphify cursor install            # optional: always-on Cursor rule at .cursor/rules/graphify.mdc
```

**Useful commands:**

```bash
graphify extract . --code-only     # full rebuild (code only)
graphify update .                  # incremental after code edits
graphify query "table hotspot booking flow"
graphify hook status
GRAPHIFY_SKIP_HOOK=1 git commit …  # skip rebuild for one commit
```

Open `graphify-out/graph.html` in a browser, or read `graphify-out/GRAPH_REPORT.md`. Platform folders are excluded via `.graphifyignore`.

## Structure

- `lib/screens/panorama_viewer_screen.dart` — `panorama_viewer` + hotspots
- `lib/models/table_hotspot.dart` — tokenized table pin model (`fromJson` / `toJson`)
- `lib/utils/equirectangular.dart` — pixel ↔ latitude/longitude conversion
- `lib/data/table_hotspot_loader.dart` — loads `assets/tables.json` (swap for API later)
- `assets/tables.json` — demo table pins (token payload)
- `lib/widgets/reservation_form_sheet.dart` — reservation bottom sheet
- `lib/theme/` — Experience Quality colors/theme
- `assets/restaurant_360.jpg` — sample equirectangular image

## Table pin token schema

Pins are placed on the **2D equirectangular panorama file** using pixel coordinates (preferred). The loader converts them to `panorama_viewer` spherical angles. Optional `latitude` / `longitude` remain for backward compatibility.

### Envelope

| Field | Type | Notes |
| --- | --- | --- |
| `imageWidth` | number | Optional. Full width of the 2D panorama file in pixels |
| `imageHeight` | number | Optional. Full height of the 2D panorama file in pixels |
| `tables` | array | Table pin objects |

If `imageWidth` / `imageHeight` are omitted and any table uses `x` / `y`, dimensions are read from the panorama image asset.

A bare `[...]` list (no envelope) is still accepted when every table uses `latitude` / `longitude`, or when the loader supplies image size.

### Table fields

| Field | Type | Range / notes |
| --- | --- | --- |
| `id` | string | Stable table id for booking APIs |
| `label` | string | CTA caption (e.g. `"Table 1"`) |
| `x` | number | **Preferred.** Horizontal pixel on the 2D file (0 = left edge) |
| `y` | number | **Preferred.** Vertical pixel on the 2D file (0 = top edge) |
| `latitude` | number | Optional fallback. Vertical angle **−90…90** (0 = horizon; negative = look down) |
| `longitude` | number | Optional fallback. Horizontal angle **−180…180** (0 = image center) |
| `seats` | number | Max party size (optional, default `2`) |
| `metadata` | object | Optional extras (zone, etc.) — UI ignores for now |

When both pixels and lat/lon are present on a table, **pixels win**.

### Conversion (equirectangular W×H)

Matches `panorama_viewer` (`Hotspot` latitude/longitude; y=0 is the top of the image = +90° latitude):

```
longitude = (x / W) * 360 − 180
latitude  = 90 − (y / H) * 180
```

### How to pick pixels

1. Open the equirectangular panorama (e.g. `assets/restaurant_360.jpg`) in any image editor (Preview, Photoshop, GIMP, etc.).
2. Note the file’s width × height (or set `imageWidth` / `imageHeight` in the token).
3. Place the cursor on the **center of the table** you want to pin and read the **(x, y)** pixel coordinates (origin = top-left).
4. Put those values in `tables.json` (or your API response).

### Example payload (`assets/tables.json`)

```json
{
  "imageWidth": 4096,
  "imageHeight": 2048,
  "tables": [
    {
      "id": "t1",
      "label": "Table 1",
      "x": 1593,
      "y": 1161,
      "seats": 2,
      "metadata": { "zone": "window" }
    },
    {
      "id": "t2",
      "label": "Table 2",
      "x": 2446,
      "y": 1115,
      "seats": 4
    }
  ]
}
```

`TableHotspot.listFromToken` accepts `{ "tables": [...] }` or a bare `[...]`.

## Calibrating in the app (debug)

1. Run a **debug** build (`flutter run`).
2. Drag the panorama until the target table is visible.
3. Tap empty space on the table (not the Book button).
4. A chip shows `x … · y …` (and lat/lon); the pixel pair is **copied to the clipboard** and printed to the console.
5. Paste into `assets/tables.json` (or your API) and hot-reload.

Release builds skip tap-to-log (no debug overlay).

Drag to look around; tap **Book** on a table hotspot to open the form.
