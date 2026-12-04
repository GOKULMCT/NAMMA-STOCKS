# Contributing

Thanks for helping make this dashboard better — small, neat improvements are the most welcome.

## How to contribute

1. Fork the repo and create a branch: `git checkout -b my-improvement`
2. Make your change, keeping the page **neat, clean and user-friendly**.
3. Test it: open `index.html` via `python3 -m http.server` and check the section you touched on desktop **and** on a phone-sized window.
4. Commit with a clear message and open a pull request describing what changed and why.

## Ground rules

- **No build step.** Plain HTML + CSS + JavaScript only — anyone should be able to open `index.html` and have it work.
- **Keep local references working.** Every `css/…`, `js/…` and `assets/…` link in `index.html` must resolve to a file in the repo.
- **Don't invent prices.** This repo is a dated snapshot (Fri 4 Dec 2026, 11:23 AM IST). If you update prices, update the snapshot date everywhere it appears (`index.html`, `js/data.js`, `README.md`).
- **Calculators are illustrations, not advice.** Keep the disclaimers in the footer and the SIP section.
- **Keep it accessible:** labelled inputs, alt text on images, and visible focus states.
