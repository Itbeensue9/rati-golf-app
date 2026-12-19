# App Store screenshots

Re-make the store screenshots after the app's look changes (for example once real course thumbnails are in).

1. `npx expo export --platform web --output-dir /tmp/webdist` and serve that folder on port 8099 (any static server that falls back to `index.html`).
2. `node scripts/app-store/capture.cjs phone` and `node scripts/app-store/capture.cjs ipad` save raw screens to `/tmp/shots/`.
3. Copy `site/coming-soon/Inter_*.ttf` to `/tmp/shots/`, then `node scripts/app-store/frame.cjs` adds the captions.

Sizes: iPhone 1206 x 2622 and iPad 13-inch 2064 x 2752, the two sizes App Store Connect requires.
