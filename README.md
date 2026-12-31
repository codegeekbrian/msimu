# Msimu

I built Msimu to help farmers in Kenya decide what to plant and when. It works in Kiswahili and English.

| What I cover | Where |
|---|---|
| Weather, usual rain, soil, shop prices | 47 counties |
| Price forecasts and market comparison | Meru only |
| Crop water advice, planting calendar, 3D field, earnings, records | any farm |

I wrote it in vanilla JavaScript with Tailwind CSS and three.js. I prepare the data on Kaggle and serve it from Hugging Face.

```bash
npm --prefix frontend install
npm start          # http://localhost:8000
```

Live: https://codegeekbrian.github.io/msimu/ (a workflow publishes `frontend/` whenever `main` changes).

The advice is a guide until an extension officer has checked it.

- [CHANGELOG.md](CHANGELOG.md): what I built and when
- [PROJECT.md](PROJECT.md): where I am and what is left
- [backend/README.md](backend/README.md): my notebooks and data
- [frontend/assets/CREDITS.md](frontend/assets/CREDITS.md): photo credits

Weather is from Open-Meteo (free tier is non-commercial). Soil is iSDAsoil (CC-BY 4.0). WFP and HDX data is CC BY-IGO.
