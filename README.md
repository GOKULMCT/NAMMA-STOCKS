# Stocks · Gold · Silver Dashboard

A neat, clean, multi-page dashboard for Indian markets — **197 Indian stocks (Nifty 50 + Nifty Next 50 + Nifty Midcap 100), gold & silver per gram, bonds, FD, IPOs, SIP, SWP, portfolio, watchlist, news, FII/DII, dividends and tax summary** — one page per tool, with a ☰ Menu on every page. No account, no sign-in, no build step.

> **Snapshot:** all prices in this repo are a **static snapshot of Fri 4 Dec 2026, 11:23 AM IST**. This copy does **not** fetch live data and does **not** save your entries to a server. See [Data sources & limitations](#data-sources--limitations).

![Snapshot](https://img.shields.io/badge/snapshot-4%20Dec%202026%2011%3A23%20IST-peach)
![Static site](https://img.shields.io/badge/type-static%20HTML%2FCSS%2FJS-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## What it is

A personal-reference dashboard, built in the Krung Travel cinematic style — a three-slide hero (market / gold & silver / steady growth), drifting clouds, a thumbnail rail and a planner bar — with the full finance dashboard underneath.

Open `index.html` and you get the Home page only — hero, Today at a glance, and 12 feature cards. Tap the ☰ Menu (or a card) to open one tool on its own page:

| Page | What you get |
|---|---|
| **index.html — Home** | Hero (3 slides), Today at a glance, 12 feature cards linking to every page |
| **stocks.html — All Stocks** | 197 stocks (Nifty 50 + Next 50 + Midcap 100), search / sort / gainers-losers filter + stock screener + interactive 30-day charts (touch a chart to inspect any day) |
| **gold-silver.html — Gold & Silver** | Per-gram 24K, 22K, silver + grams calculator (8 g / 10 g / 1 kg) + 30-day gold chart |
| **bonds.html — Bonds** | G-Sec yields + bond returns calculator |
| **fd.html — Fixed Deposits** | Bank FD rate table + maturity calculator (quarterly compounding) |
| **ipos.html — IPOs** | December 2026 IPO board with price bands |
| **nifty.html — Nifty 50 Overview** | Intraday path, day range, sector movers |
| **sip.html — SIP Calculator & Tracker** | e.g. ₹1,000/month × 30 yrs @ 12% ≈ ₹35 lakh, with milestones |
| **swp.html — SWP Calculator** | How long a lump sum lasts at a monthly withdrawal |
| **portfolio.html — Portfolio Holdings** | Add what you bought — e.g. IOCL shares — invested vs current value |
| **watchlist.html — Watchlist & Price Alerts** | Set a target price, check it against the snapshot |
| **news.html — Market News** | Morning stories, FII/DII flows, dividend calendar |
| **tax.html — Tax Summary** | Short- vs long-term gains, estimated tax (reads the holdings saved on the Portfolio page) |

## How to run locally

No dependencies, no build step. Pick one:

```bash
# Option 1 — recommended (avoids file:// quirks)
python3 -m http.server 8000
# then open http://localhost:8000

# Option 2 — just double-click index.html
# (works, but some browsers restrict local files)
```

## How to deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `stocks-gold-silver-dashboard`).
2. Upload this whole folder — or push it:
   ```bash
   git init
   git add .
   git commit -m "Add Stocks Gold Silver Dashboard (snapshot 4 Dec 2026)"
   git branch -M main
   git remote add origin https://github.com/<your-username>/stocks-gold-silver-dashboard.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages → Build and deployment → Source: Deploy from a branch**, choose branch `main` and folder `/ (root)`, then **Save**.
4. Your site will be live at `https://<your-username>.github.io/stocks-gold-silver-dashboard/` within a minute or two.

> GitHub Pages serves this as a static site — exactly what this project is. No server, no database, nothing to configure.

## Project structure

```
stocks-gold-silver-dashboard/
├── index.html          # Home — hero + Today at a glance + feature cards
├── stocks.html         # All Stocks — 197 stocks, screener, detail chart
├── gold-silver.html    # Gold & Silver — per-gram rates, calculator, chart
├── bonds.html          # Bonds — yields + returns calculator
├── fd.html             # Fixed Deposits — rates + maturity calculator
├── ipos.html           # IPOs — December 2026 board
├── nifty.html          # Nifty 50 Overview — intraday path, sector movers
├── sip.html            # SIP calculator + tracker
├── swp.html            # SWP calculator
├── portfolio.html      # Portfolio holdings (saved in your browser)
├── watchlist.html      # Watchlist & price alerts
├── news.html           # Market news, FII/DII, dividend calendar
├── tax.html            # Tax summary (reads saved portfolio holdings)
├── css/
│   ├── theme.css       # Colours, dark mode, cards, tables, buttons
│   ├── style.css       # Nav, menu, calculators, features, footer, mobile
│   └── hero.css        # Hero slides, clouds, live block, rail, search bar
├── js/
│   ├── data.js         # Snapshot data: 50 Nifty stocks + IOC + 47 Nifty Next 50 + 99 Nifty Midcap 100 = 197 stocks
│   ├── app.js          # Hero, planner, metal / bond / FD / SIP / SWP calculators, menu
│   ├── charts.js       # All-stocks table + stock screener + interactive charts
│   └── portfolio.js    # Portfolio, tax summary, watchlist & price alerts
├── assets/
│   ├── images/         # hero-market.webp, hero-gold.webp, hero-growth.webp
│   └── icons/          # (add your icons here)
├── README.md
├── CONTRIBUTING.md
├── LICENSE             # MIT
├── requirements.txt    # No dependencies — see note inside
└── .gitignore
```

## Data sources & limitations

- **Prices:** Nifty 50 snapshot of Fri 4 Dec 2026, 11:23 AM IST; Nifty Next 50 and Nifty Midcap 100 at their 3 Dec 2026 close (sources: sphpnp.com / NSE Indices and ansaar.in / NSE index file). Day change is shown as 0.00% for Next 50 / Midcap 100 stocks because their 3 Dec close change was not verified per stock; dividend yield is shown as 0% for them for the same reason. Fixed in `js/data.js` (Nifty 50: 26,178.70; Gold 24K: ₹13,120/g; Silver: ₹162.38/g; 10-yr G-Sec: 7.23%).
- **FII/DII:** 3 Dec 2026 — FII net sold ₹1,096 Cr, DII net bought ₹18 Cr.
- **FD / bond rates:** snapshot rates from bank / government-bond listings on 4 Dec 2026; senior citizens usually get +0.50% on FDs.
- **What this copy cannot do:** fetch live prices, watch prices after you close it, save portfolio/watchlist entries to a server, or place orders. Entries live only in the open browser tab. Calculators are illustrations, not advice.
- **Before investing:** verify prices on NSE / your broker. Mutual funds are market-linked — returns are not guaranteed. Tax figures are estimates under current Indian equity rules (STCG 20%, LTCG 12.5% above ₹1.25 lakh/year).

## Screenshots

Add your screenshots to `docs/screenshots/` and link them here, for example:

```markdown
![Overview](docs/screenshots/overview.png)
![All Stocks](docs/screenshots/stocks.png)
```

*(No screenshots are bundled in this zip — take them from the live page after you deploy.)*

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Small, neat improvements are welcome — keep the page clean, keep every local file reference working, and don't add a build step.

## License

MIT — see [LICENSE](LICENSE).
