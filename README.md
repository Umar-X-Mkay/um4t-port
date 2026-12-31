# Umar Farooq — Personal Portfolio Website

A luxury black and metallic gold personal portfolio website for **Umar Farooq** (also styled **UM4R F4ROOQ**), a web developer in Saddar, Peshawar, Pakistan. Built with **HTML5**, **CSS3**, **vanilla JavaScript**, **Three.js**, and **GSAP + ScrollTrigger** — no build step and no extra dependencies.

![Umar Farooq Portfolio screenshot](screenshot.svg)

- **Live site:** https://umarfarooq-one.vercel.app/
- **GitHub:** https://github.com/Umar-X-Mkay
- **Résumé:** [`resume.html`](resume.html) (printable; use Print / Save as PDF)

## Project Structure

```text
um4t-port/
├── index.html          # Portfolio single page
├── resume.html         # Printable résumé
├── style.css
├── script.js           # ES module (Three.js hero, GSAP, modal, form)
├── assets/
│   ├── umar-profile.jpg
│   └── favicon.svg
└── README.md
```

## Featured Projects

Real, deployed work is featured first on the site:

- **TikTok Video Downloader** — live at https://tiktok-video-downloader-xi.vercel.app · source: https://github.com/Umar-X-Mkay/tiktok-video-downloader
- **This portfolio** — live at https://umarfarooq-one.vercel.app/ · source: https://github.com/Umar-X-Mkay/um4t-port
- **Daraz-Style Ecommerce Store** — live at https://daraz-style-ecommerce-website.vercel.app/ · source: https://github.com/Umar-X-Mkay/daraz-style-ecommerce-website

The automotive, travel, and product cards below them are **concept showcases**, clearly labelled as design explorations rather than client work.

## Notes on Implementation

- The Three.js hero uses a fully procedural sculpture — there is no external 3D model file to load.
- Rendering pauses when the hero is offscreen or the tab is hidden, and the 3D scene, preloader, and GSAP animation are skipped for visitors who prefer reduced motion.
- Content remains visible if the GSAP/Three.js CDNs fail, and the preloader has a CSS failsafe so it can never trap the page.
- Accessibility: skip link, visible focus styles, focus-managed modal and mobile menu, labelled form fields with inline errors.

## Contact Form

In `script.js`, set `FORM_ENDPOINT` to a [Formspree](https://formspree.io/) endpoint (or similar service) to submit entries directly via `fetch`. While `FORM_ENDPOINT` is empty, the form validates all fields and — as the form itself explains to visitors — opens the visitor's email app with the message pre-filled.

## Running Locally

Serve the folder with any static server (required for ES modules):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
