# MADE BY G®

A dark, gradient-driven designer portfolio for **MADE BY G** — product manager,
clothing designer & graphic designer. Inspired by the
[Oliver Boyle Framer template](https://fs-oliverboyle.framer.website/).

## Highlights

- **Live WebGL aurora gradients** (Three.js shader, domain-warped fbm noise) in the hero and footer, with mouse drift, an on-screen-only render loop, and a CSS fallback
- **GSAP + ScrollTrigger** — preloader with counter, per-character title reveals, scroll-scrubbed word highlights, parallax imagery, stat counters, direction-aware marquee
- **Lenis** smooth scrolling synced to ScrollTrigger
- Custom difference-blend cursor with "View" state, magnetic buttons, fullscreen mobile menu, auto-hiding header
- Fully responsive, `prefers-reduced-motion` respected, self-hosted fonts & vendored libraries — no external requests

## Run it

Any static server works:

```sh
python3 -m http.server 8090
# → http://localhost:8090
```

## Structure

```
index.html        page markup
css/style.css     design system + layout
css/fonts.css     self-hosted font faces (Space Grotesk, Inter, Instrument Serif)
js/main.js        GSAP interactions
js/gradient.js    Three.js aurora shader
js/vendor/        gsap, ScrollTrigger, lenis, three (vendored)
assets/           generated gradient SVG artwork
```
