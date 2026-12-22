# Rakesh Bantu: research site

Live at <https://banturakesh.github.io/Portfolio/>. A single static page: `index.html`, `assets/site.css` and `assets/site.js`, with no build step and no framework.

## Figures

Every figure on the page is drawn from real data in the browser.

| Figure | Data | Source |
|---|---|---|
| 1. TDC leaderboards vs. kNN-5 floors | `assets/data/tdc.js` | [SplitSentinel](https://github.com/BANTURAKESH/SplitSentinel) README, leaderboard snapshot 2026-10-14 |
| 2. Scaffold overlap after counterion removal | inline in `index.html` | SplitSentinel README, TDC ADMET case study table |
| 3. GSFM ablation, exercise mimetics | inline in `index.html` | [Exercise Mimetics team repo](https://github.com/BioITHackathons/Exercise-Mimetics-Discovery-via-Gene-Set-Foundation-Models-and-CFDE-Data-Integration), `result-figures/fig_gsfm_ablation.png` |
| 4. Vdss and PPB study | inline in `index.html` | Bantu, Phukan and Haydar, *Molecular Diversity* 30, 1785–1801 ([doi](https://doi.org/10.1007/s11030-025-11235-1)) |

To rebuild `tdc.js`:

```bash
python figures/make_data.py path/to/SplitSentinel/README.md
```

## Local preview

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

Add `?theme=dark` or `?theme=light` to the URL to force a theme.
