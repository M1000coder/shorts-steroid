# Shorts Steroid ⚡

**Hook, script and storyboard timed to the second — before you film.**

> Proof: 12 scored hooks, a word budget at your speaking speed, shot-by-shot storyboard, caption timing checks and a QC verdict with exact fixes.
> **Try it: open `index.html`, enter your topic, pick a hook, export captions.**

![Shorts Steroid hero](assets/hero.svg)

**Problem:** creators guess timing and quality, then discover problems after filming.
**Result:** measured timing, scored quality and exact fixes *before* you record or post.
**Try it:** open `index.html` in a browser (or enable GitHub Pages: Settings → Pages → `main` / root). No install, no account, no upload — everything runs locally, offline once downloaded.

## What it does

- 12 generated hooks, each scored with reasons (length, number, tension, direct address); greeting-first penalised
- Timed script builder for 15–90s with word budget at your speaking speed
- Shot-by-shot storyboard: time, say, show, SFX — hook/proof first, one CTA last
- Caption chunking (≤6 words / ≤42 chars) with per-caption timing and chars/sec check; .srt + .vtt export
- QC gate /100 with READY / FIX THEN POST / REWORK verdict and exact fixes, incl. safe-zones/proof/audio/watermark checks
- Export Markdown plan, captions, JSON; inputs auto-saved locally

## Quick start (30 seconds)

1. Open `index.html`.
2. Use the built-in example or paste your own.
3. Apply the fixes, export, film/post.

## For AI assistants

Give `skill/SKILL.md` to your AI, or paste `prompts/TAC_PROMPT.txt`, then describe your project. The AI must use the same timing/QC rules and never ask for a password, code or card.

## Tests

```bash
node tests/test_core.js
```

## Honest limits

Scores are craft heuristics, not a virality or algorithm guarantee. No auto-posting, no fake engagement, no scraping.

Free forever, including commercial use of your own content.
