# Corporate Finance Lab

A static practice site for Corporate Finance I. Each task is randomised, so you can practise the same formula with new numbers.

## Topics and levels

| Level | Topics |
|---|---|
| 1 | WACC, CAPM and cost of equity, ROE and DuPont |
| 2 | Betas and relevering, NPV and IRR, firm value (Gordon), residual income |
| 3 | APV and tax shields, cost of debt with default, event studies (CAR and t-statistic) |

Each task has a **Hint** and a **Show solution** button. Answers follow the exam rule: rates to four decimals, other results to two decimals.

## Run it locally

Open `index.html` in a browser. No server or install is needed.

## Publish on GitHub Pages

1. Create a new repository on GitHub, for example `corporate-finance-lab`.
2. Upload `index.html`, `style.css`, `tasks.js`, `app.js` and this `README.md` to the repository root.
3. Go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. After a minute the site is available at `https://<your-username>.github.io/corporate-finance-lab/`.

## Progress

Statistics are stored only in your browser (localStorage) when you turn on "Save my progress". Nothing is sent to a server.

## Adding tasks

Each task is an object in `tasks.js` with:

- `id`, `topic`, `level`, `title`
- `gen()`, which returns `text`, `fields` (each with `key`, `label`, `unit`, `dec`), `answers` (keyed by field `key`), `hint` and `steps`

Rates are stored in percent units (9.46 means 9.46%).

## Disclaimer

This is a practice aid, not official exam material. Check every result against the lecture slides.

## Credits

The layout is inspired by [Ledger Lab](https://ledgerlab.tillmuenster.com/) by Till Muenster (University of Mannheim). The code and tasks here are original.
