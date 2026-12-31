# Msimu

A farming app for Kenya, in Kiswahili and English.

| What | Where it covers |
|---|---|
| Weather, usual rain, soil, shop prices | 47 counties |
| Price forecasts and market comparison | Meru only |
| Crop water advice, planting calendar, 3D field, earnings, records | any farm |

Built with vanilla JavaScript, Tailwind CSS and three.js. Data is prepared on Kaggle and served from Hugging Face.

```bash
npm --prefix frontend install
npm start          # http://localhost:8000
```

Advice is a guide until an extension officer has checked it.

- [PROJECT.md](PROJECT.md): status and open work
- [backend/README.md](backend/README.md): notebooks and data
- [frontend/assets/CREDITS.md](frontend/assets/CREDITS.md): photo credits

Weather is from Open-Meteo (free tier is non-commercial). Soil is iSDAsoil (CC-BY 4.0). WFP and HDX data is CC BY-IGO.
