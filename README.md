# Alx Bns Travels

Static travel-video gallery based on [Multiverse by HTML5 UP](https://html5up.net/multiverse). Serve the repository root to preview it locally.

```sh
python3 -m http.server 3000
```

## Edit the gallery

Update `trips.json` in display order. Each trip contains its title, description, video aspect ratio, poster variants, and playback provider and ID. Place the WebP variants in `images/posters/` as `<name>-<width>.webp`, and list the available widths in ascending order in `poster.sizes`. The usual widths are 320, 640, and 1280 pixels when the source image is large enough.

Regenerate the cards in `index.html` with `node scripts/build.mjs` and commit both files. The generator updates the section between the trip markers. `node scripts/build.mjs --check` verifies that the page matches the catalog. The site host serves the committed static files directly.

## Move a video to Mux

Start with Morocco 2 (landscape) and Milano (portrait). Upload the original export to Mux and wait for it to be ready. For a publicly viewable video, use the public **playback ID** in the trip's `video` field.

```json
{ "provider": "mux", "id": "PLAYBACK_ID" }
```

Regenerate and test playback, captions if available, fullscreen, and the direct video link from the deployed site. Move the other entries once both layouts work. Keep local copies of the original exports.
