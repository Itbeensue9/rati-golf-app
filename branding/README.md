# Stripey Society placeholder logos

- `crest` – the main brand: gold "SS" monogram in a round club seal. Good for merch, website and the paywall.
- `app-icon` – golf ball with one gold ball-flight arc. Used as the phone app icon.
- `wordmark-ivory` / `wordmark-black` – the name in Playfair Display for dark / light backgrounds.

`svg/` files scale to any size (print, embroidery quotes). `png/` files are 1024px (wordmark 1600px).
Regenerate with `python3 branding/make_logos.py` (needs `pip install fonttools` and `npm install`).

## Current logo: wildstyle "Stripey" (option A)

- `stripey-logo` – sharp, angular graffiti "Stripey" with blade spikes and an arrow, ivory-to-gold fill, black outline, gold rim, 3D gold drop. Used in the app.
- `stripey-app-icon` – the bladed "S". The phone app icon.
- `stripey-instagram-post` (1080×1080), `-portrait` (1080×1350), `-story` (1080×1920).
- Made by `make_wildstyle_logo.py`. Letters: Bangers (SIL Open Font License, free for commercial use).

## Option B: drippy "Stripey"

- `stripey-drip-*` files, made by `make_drip_logo.py`. Letters: Sedgwick Ave Display (SIL Open Font License).

`stripey-options.png` shows both side by side. The crest and serif wordmark above are older alternates.

## Flowing style (Options C and D)

`make_throwie_logo.py` draws a flowing, bubbly "Stripey" with a thick white outline, a 3D shade,
highlight streaks, drips and dots, in **gold** (C) and **red** (D). Letters: Sedgwick Ave Display (OFL).
Files: `svg/stripey-flow-{gold,red}-*.svg` and `png/stripey-flow-{gold,red}-*.png`
(transparent logo, logo on black, app icon, Instagram post / portrait / story).
`png/stripey-options.png` compares all four options. The app still uses Option A.

## Minimal logos (current brand)

Rati moved away from the graffiti looks toward something serious, elegant and minimal.
`make_minimal_logos.py` makes three options in ivory and champagne gold, each with one thin ball-flight arc:

1. **Classic serif** (in the app now): spaced Playfair Display STRIPEY, SOCIETY in spaced Inter between hairlines.
2. **Monogram**: italic serif S in a thin gold ring, used for the app icon.
3. **Modern sans**: light, wide Inter STRIPEY with an italic serif "Society".

Files: `svg/minimal-*.svg`, `png/minimal-*.png` (transparent, on black, black ink for white backgrounds,
Instagram post / portrait / story), and `png/minimal-options.png` side by side.
The graffiti options (A to D) above are kept for reference only.

## Crafted logos (current brand)

The minimal set looked too generic, so `make_crafted_logos.py` makes bolder, hand-made feeling marks with a
light print texture (slightly uneven edges and small ink gaps):

1. **Clubhouse** (in the app now): heavy lowercase serif "stripey" (Fraunces Black), tight spacing, a golf ball as the dot of the i.
2. **Signature**: script "Stripey" (Yellowtail) with a gold underline that finishes as a ball flight.
3. **Patch**: condensed STRIPEY (Anton) in a stitched badge, for hats and bags.

App icon: the heavy "s" with a gold ball. Files: `svg/crafted-*.svg`, `png/crafted-*.png`
(transparent, on black, on cream, Instagram post / portrait / story) and `png/crafted-options.png`.

## Sharp logo and social pack

Rati picked the Clubhouse logo and asked for sharper lettering, so `make_crafted_logos.py` also writes
`svg/sharp-*.svg`: the same artwork without the print texture. The app now uses the sharp version.

`make_social_pack.mjs` builds `social-pack/`: profile pictures, logo posts, launch posts (4:5), stories,
four story highlight covers, X header, YouTube banner, Facebook cover and a brand board (colours and fonts).
