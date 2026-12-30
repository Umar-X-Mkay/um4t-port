# Umar Khan — Personal Portfolio Website

A luxury black and metallic gold personal portfolio website for **Umar Khan** (Web Developer, Saddar, Peshawar, Pakistan), built with **HTML5**, **CSS3**, **Vanilla JavaScript**, **Three.js**, and **GSAP + ScrollTrigger**.

## Project Structure

```text
portfolio/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── umar-profile.jpg      # Place your real portrait photograph here
│   ├── david-statue.glb      # Optional 3D marble statue GLB model (procedural 3D fallback included)
│   ├── projects/
│   └── textures/
└── README.md
```

## Adding Your Photograph & Optional 3D Model

1. **Profile Photograph**: Save your actual photograph as `assets/umar-profile.jpg`. Both the Hero portrait frame and the About Me frame automatically load it.
2. **Optional 3D Statue Model**: If you have a `.glb` David statue model, place it at `assets/david-statue.glb`. `GLTFLoader` loads it automatically, and falls back to an interactive Three.js 3D sculpture if the file is absent.

## Contact Form Email Integration

In `script.js`, set `FORM_ENDPOINT` to your [Formspree](https://formspree.io/) endpoint (or similar service) to submit form entries directly via `fetch`. When `FORM_ENDPOINT` is empty, the form validates all fields and opens the visitor's email client pre-addressed to `umarfarooq65pk@gmail.com`.

## Running Locally

Serve the `portfolio/` folder with any static server (required for ES modules & `GLTFLoader`):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
