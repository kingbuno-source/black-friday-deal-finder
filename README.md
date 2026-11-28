[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/kingbuno-source/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/kingbuno-source/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealHound — Black Friday 2026

A deal finder for Black Friday and Cyber Monday 2026, built for the [make.fun bounty “Build the best real Black Friday deal finder”](https://make.fun/bounty/black-friday-deal-finder-01).

23 real deals from Amazon, Best Buy, Walmart and Target, each checked live on 27–28 November 2026. Every deal shows its product, store, link to the store, sale price, usual price, discount (worked out from the two prices), when its price was checked, where it was read, and an honest signal — **New low**, **Strong price** or **Routine sale** — with the evidence behind it.

## What it does

- Search across products, stores and categories
- Filter by store, category and deal signal
- Sort by biggest discount, biggest saving or lowest price
- A “Same product, several stores” comparison — AirPods Pro 3 at all four stores, DualSense at two — with the cheapest marked
- A phone layout that works at 390px wide

## Screenshots

`screenshots/` holds 4 real renders of the site: the full finder on desktop, the finder filtered to one store, the phone layout at 390px wide, and the cross-store comparison.

## How the deals were checked

Each price was read at the named store’s own product or sale page, or in a deals roundup that names the store (The Shortcut’s Black Friday deals, checked Friday afternoon Nov 27; DealNews for the Beats Studio Pro price history). Store pages were re-checked on Nov 28, 2026. No price, product, store or link was invented, and no price comes from before the competition opened (Nov 27, 2026, 00:42 UTC).

## Run it

The site is plain static files under `app/` — no build step, no network loads:

```sh
cd app
python3 -m http.server 8080
```

Then open http://localhost:8080/ in a browser.

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
