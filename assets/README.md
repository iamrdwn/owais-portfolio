# Assets

Each section has its own folder — **just paste correctly-named files in and they
appear** (a `_PASTE-HERE.txt` in each folder lists the exact names). Filenames are
already wired into `index.html`; a missing file falls back to a warm placeholder
tone, never a broken-image icon.

```
assets/
├── hero/           reel1…8.mp4  +  reel1…8.jpg   (background video wall — see below)
├── recent-reels/   reel1…6.jpg                   ("Recent reels & posts" grid)
└── social/         og-image.jpg                  (link-preview card)
```

> **`.mov` won't play reliably in Chrome/Firefox — convert to `.mp4` (H.264) first.**
> If your `.mov` is already H.264 it's a fast lossless remux; iPhone HEVC needs a
> re-encode. With `ffmpeg` (`brew install ffmpeg`):
> ```bash
> # strip audio, scale to 720w, web-optimised, ~small file:
> ffmpeg -i clip.mov -an -vf scale=720:-2 -c:v libx264 -crf 24 -preset slow \
>        -movflags +faststart assets/hero/reel1.mp4
> # grab a poster frame:
> ffmpeg -i assets/hero/reel1.mp4 -frames:v 1 assets/hero/reel1.jpg
> ```

---

## Hero background video wall

The hero has an auto-scrolling wall of vertical reel previews behind the headline.
On **desktop** the tiles play muted looping video; on **mobile** video is skipped
entirely (lighter load) and the tiles show a still **photo** instead.

### The markup (already wired)

Each tile is already pointed at its poster + has a ready (commented) video source:

```html
<div class="hero__tile t-a" style="background-image:url('assets/hero/reel1.jpg')">
  <video class="hero__vid" autoplay muted loop playsinline preload="metadata">
    <!-- REPLACE: <source src="assets/hero/reel1.mp4" type="video/mp4" media="(min-width: 768px)"> -->
  </video>
</div>
```

There are **4 columns**, and each column lists its tiles **twice** (a set + a duplicate)
so the scroll loops seamlessly. That means **8 unique clips**, each appearing twice.

### What you actually have to do

1. **Posters / photos:** drop `reel1.jpg … reel8.jpg` into `assets/hero/`. They show
   immediately (and are the mobile image — video is skipped on phones). Nothing to edit.
2. **Videos (desktop motion):** for each clip, **uncomment its `<source>`** in
   `index.html` (search `assets/hero/reel`). The `media="(min-width: 768px)"` is already
   there so phones never download the file.

### ⚠️ Uncomment the `<source>` in BOTH copies

Each column repeats its tiles for the seamless loop, so every clip's `<source>` appears
**twice** — uncomment both or the loop will jump. Mapping:

| Column | Clips (each used twice) |
|--------|-------------------------|
| 1      | `hero/reel1`, `hero/reel2` |
| 2      | `hero/reel3`, `hero/reel4` |
| 3      | `hero/reel5`, `hero/reel6` |
| 4      | `hero/reel7`, `hero/reel8` |

### Video specs (keep the page under the <3s mobile budget)

- **Format:** MP4 (H.264) — add a `.webm` `<source>` above the `.mp4` if you want it.
- **Orientation/ratio:** vertical **9:16** (reels), ~720×1280 is plenty.
- **Length:** short loops, ~4–8s. **Muted** (required — browsers block audio autoplay).
- **Weight:** compress hard — aim for **< ~1.5 MB per clip**. These are ambient previews,
  not full-screen video.
- **Poster:** always ship a matching `.jpg` (the mobile image / desktop poster).

### Tuning the motion

In `style.css`, the columns drift via `@keyframes heroDrift`. To slow it down, raise the
`animation-duration` values on `.hero__track` / `.hero__col--2…4`. Drift pauses
automatically when the hero scrolls out of view (handled in `main.js`), and respects
`prefers-reduced-motion`.

---

## Other images

| File                  | Used for                        | Ratio  | Notes                                  |
|-----------------------|---------------------------------|--------|----------------------------------------|
| `hero/reel1…8.mp4`    | Hero video wall (desktop)       | 9:16   | Short, muted, compressed. See above.   |
| `hero/reel1…8.jpg`    | Hero wall poster + mobile photo | 9:16   | One per clip.                          |
| `social/og-image.jpg`        | Social share card (`og:image`)  | 1.91:1 | 1200×630.                       |
| `recent-reels/reel1…6.jpg`   | Recent reels grid               | 4:5 / 16:9 | Vary ratios per spec.       |

### Wiring still images in

The recent-reels images are **already wired** as inline `background-image` on their
tiles — just paste the named file into the folder and it appears (a missing file shows
a warm placeholder tone instead of a broken icon). No HTML editing needed.

Don't lazy-load anything in the hero — it's above the fold.

---

## Still-to-replace placeholders (search the codebase for `REPLACE`)

- Hero video wall — 8 clips + 8 posters (see above)
- Permit number — footer (`#XXXX`) + JSON-LD. (The hero credential just says
  "UAE Media Council licensed"; the number lives in the footer.)
- Demographic figures (audience block) — real IG/TikTok insights
- Gender split
- Email address (`hello@owaiskhan.co`)
- WhatsApp number (`+971XXXXXXXXX`)
- Form endpoint (`REPLACE_WITH_FORM_ENDPOINT`) — Web3Forms / Formspree
- Social URLs (JSON-LD `sameAs`)
- Canonical / `og:url` domain
