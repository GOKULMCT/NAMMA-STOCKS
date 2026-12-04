# Stocks · Gold · Silver Dashboard

A neat, clean dashboard for Indian markets — Home page first, with a Menu — **Nifty 50 stocks, gold & silver per gram, bonds, FD, IPOs, SIP, SWP, portfolio, watchlist, news, FII/DII, dividends and tax summary** — in one calm place. No account, no sign-in, no build step.

> **Snapshot:** all prices in this repo are a **static snapshot of Fri 4 Dec 2026, 11:23 AM IST**. This copy does **not** fetch live data and does **not** save your entries to a server. See [Data sources & limitations](#data-sources--limitations).

![Snapshot](https://img.shields.io/badge/snapshot-4%20Dec%202026%2011%3A23%20IST-peach)
![Static site](https://img.shields.io/badge/type-static%20HTML%2FCSS%2FJS-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## What it is

A personal-reference dashboard with one clean hero (no images, no slides), a Menu that opens one section at a time, and the full finance dashboard underneath. No emojis, no external images, no CDN libraries — every chart is drawn locally from the snapshot data.

Open `index.html` and you get:

| Section | What you get |
|---|---|
| **Today at a glance** | Nifty 50, Gold 24K/g, Silver/g, 10-yr G-Sec yield, best FD rate |
| **Everything in one place** | 12 feature cards linking to every tool on the page |
| **All Stocks — Nifty 50** | All 50 stocks, search / sort / gainers-losers filter + stock screener |
| **Gold & Silver** | Per-gram 24K, 22K, silver + grams calculator (8 g / 10 g / 1 kg) |
| **Bonds** | G-Sec yields + bond returns calculator |
| **Fixed Deposits** | Bank FD rate table + maturity calculator (quarterly compounding) |
| **IPOs** | December 2026 IPO board with price bands |
| **Nifty 50 Overview** | Intraday path, day range, sector movers |
| **SIP Calculator & Tracker** | e.g. ₹1,000/month × 30 yrs @ 12% ≈ ₹35 lakh, with milestones |
| **SWP Calculator** | How long a lump sum lasts at a monthly withdrawal |
| **Portfolio Holdings** | Add what you bought — e.g. IOCL shares — invested vs current value |
| **Watchlist & Price Alerts** | Set a target price, check it against the snapshot |
| **Market News** | Morning stories, FII/DII flows, dividend calendar |
| **Tax Summary** | Short- vs long-term gains, estimated tax |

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
├── index.html          # Page structure — hero + all sections + footer
├── css/
│   ├── theme.css       # Colours, dark mode, cards, tables, buttons
│   ├── style.css       # Nav, calculators, features, footer, mobile
│   └── hero.css        # Hero slides, clouds, live block, rail, search bar
├── js/
│   ├── data.js         # Snapshot data: 50 Nifty stocks + IOC
│   ├── app.js          # Menu navigation, planner, metal / bond / FD / SIP / SWP calculators
│   ├── charts.js       # All-stocks table, stock detail chart + stock screener
│   └── portfolio.js    # Portfolio, tax summary, watchlist & price alerts
├── assets/
│   └── icons/          # (add your icons here — the site itself uses no images)
├── README.md
├── CONTRIBUTING.md
├── LICENSE             # MIT
├── requirements.txt    # No dependencies — see note inside
└── .gitignore
```

## Data sources & limitations

- **Prices:** snapshot of Fri 4 Dec 2026, 11:23 AM IST, fixed in `js/data.js` and in the page text (Nifty 50: 26,178.70; Gold 24K: ₹13,120/g; Silver: ₹162.38/g; 10-yr G-Sec: 7.23%).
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
