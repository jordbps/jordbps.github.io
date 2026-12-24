# Birth weather

A page that shows the weather where and when someone was born in the Philippines, and how the rice harvest was doing.
Live at https://jordbps.github.io/birth-weather/

An independent, non-commercial project. It isn't an official product of any organisation.

| File | What it is |
|---|---|
| `index.html` | The page, the town list and the weather lookup |
| `scene.js` | Draws the animated card |
| `duel.js` | Draws the two-person contest |
| `gifenc.esm.js`, `mp4-muxer.mjs` | Make the GIF and the video (MIT licence) |
| `preview.jpg` | Picture shown when the link is shared |
| `data/psa-palay-*.csv` | Original tables from PSA, downloaded 22 December 2026 |
| `data/yield.json` | Yield by province and half-year, made by `data/build_yield.py` |
| `data/this-year.json` | Estimated 2026 temperature and rain by region |
| `data/riceatlas-philippines.csv` | Philippine rows of RiceAtlas |
| `data/ricecalendar.json` | Usual planting and harvest dates by province, made by `data/build_calendar.py` |

## Sources
- **Weather:** Open-Meteo.com archive (ERA5 and ERA5-Land), CC BY 4.0. Free for non-commercial use.
- **Birth year and now:** CRU TS 4.09 (University of East Anglia), yearly temperature and rain by region, 1901 to 2024, from the World Bank Climate Change Knowledge Portal. https://doi.org/10.57966/tw2k-9h36. Read live by the page; it isn't stored here.
- **Towns:** GeoNames, CC BY 4.0, with some cities added by hand.
- **Rice yields:** Philippine Statistics Authority, OpenSTAT: *Palay and Corn: Volume of Production* (0012E4EVCP0) and *Area Harvested* (0022E4EAHC0), 1987 to 2026. The latest figures may be preliminary.
- **Rice calendar:** Laborte, A.G. et al. (2017). RiceAtlas, a spatial database of global rice calendars and production. *Scientific Data* 4:170074. https://doi.org/10.1038/sdata.2017.74. Data: https://doi.org/10.7910/DVN/JE6R2R

## How the growth stage is worked out
It is the usual stage for the province and date, not a record of that year.
Stages count back from the usual harvest peak: about 30 days of ripening, and about 35 days before that from forming a head to flowering.
Metro Manila uses Bulacan, Davao Occidental uses Davao del Sur and Tawi-Tawi uses Sulu, because RiceAtlas doesn't list them. Batanes uses a national calendar.

## How a harvest is judged
The yield for the half-year of birth is compared with the average for the same half-year in the five years before and the five years after.
Yields have risen steadily, so comparing only with earlier years would make almost every harvest look good.
The card shows one bar per year, with the birth year in yellow and a dashed line at the average of the other years. Within 3% is called "average".
Fewer than five years to compare: no verdict. Metro Manila uses the national figure.

## Birth year and 2026
Average temperature and total rain for the region in the birth year (CRU), against 2026.

CRU isn't out for 2026 yet, so `data/this-year.json` holds estimates, made on 23 December 2026:
1. ERA5 for 2025 and for 2026 to 16 December, from Open-Meteo (`models=era5`), at one to three towns per region. The last 15 days of 2026 are filled with the same days of 2025.
2. The change from 2025 to 2026 at those towns is added to the World Bank's ERA5 regional figure for 2025 (a difference for temperature, a ratio for rain).
3. The result's departure from ERA5's 2015 to 2024 average is applied to CRU's average for the same years.

From 2015 to 2024, in the three regions checked, ERA5 and CRU departures mostly agree within 0.3°C and about 15% for rain, so small differences on a card mean little. Redo this in January, and use CRU itself when it is released.

CRU is used rather than ERA5 because ERA5's rainfall for the Philippines jumps between the 1960s and 1970s (in Calabarzon, from about 1,640 to 2,370 mm a year), which looks like a change in observations rather than in climate.
A single birth year can be unusual, for example in El Niño.
