# Birth weather

A page that shows the weather where and when someone was born in the Philippines, and how the rice harvest was doing.
Live at https://jordbps.github.io/birth-weather/

| File | What it is |
|---|---|
| `index.html` | The page, the town list and the weather lookup |
| `scene.js` | Draws the animated card |
| `gifenc.esm.js`, `mp4-muxer.mjs` | Make the GIF and the video (MIT licence) |
| `data/psa-palay-*.csv` | Original tables from PSA, downloaded 22 December 2026 |
| `data/yield.json` | Yield by province and half-year, made by `data/build_yield.py` |

## Sources
- **Weather:** Open-Meteo.com archive (ERA5 and ERA5-Land), CC BY 4.0. Free for non-commercial use.
- **Towns:** GeoNames, CC BY 4.0, with some cities added by hand.
- **Rice yields:** Philippine Statistics Authority, OpenSTAT: *Palay and Corn: Volume of Production* (0012E4EVCP0) and *Area Harvested* (0022E4EAHC0), 1987 to 2026. The latest figures may be preliminary.

## How a harvest is judged
The yield for the half-year of birth is compared with the average for the same half-year in the five years before and the five years after.
Yields have risen steadily, so comparing only with earlier years would make almost every harvest look good.
Within 3% is "about average", 3 to 10% is "good" or "poor", and over 10% is "very good" or "very poor".
Fewer than five years to compare: no verdict. Metro Manila uses the national figure.
