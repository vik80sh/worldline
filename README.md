# Worldline

**Live:** https://vik80sh.github.io/worldline/ (publish with `scripts/publish.sh`)

**Run locally:** double-click `Start Worldline.command` (http://localhost:8010).

Tabs: World, Economies, Jobs, AI future, Space and tech, India, My finance.

    npm run dev      # develop
    npm test         # unit tests, build, browser checks (needs Google Chrome)
    node scripts/fetch_imf.mjs public/data/imf.json   # refresh IMF forecasts

- `lib/world.mjs`: every world event, its label and source, and the Goldman Sachs GDP table. Edit here; targets move often.
- `lib/model.mjs`: the personal finance simulation. Its effect sizes are assumptions.
- Live data: World Bank; Open-Meteo (free for non-commercial use, CC BY 4.0). IMF forecasts are a saved copy.

Forecasts and targets are often wrong. Nothing here is financial advice.
