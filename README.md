# Multitool SPA

Panel unico con herramientas web para productividad diaria. Incluye utilidades de seguridad, datos, conversiones, texto y productividad, todo en una sola SPA.

## Stack
- React + Vite
- CSS plano (sin frameworks)
- API gratis de Frankfurter para conversion de monedas

## Herramientas incluidas
- Centro de contrasenas (generador + verificador)
- Calculadora cientifica
- CSV Studio (cargar, filtrar, graficar y exportar)
- Inventario offline (localStorage + CSV)
- Convertidor de unidades
- Conversor de monedas
- Pomodoro + cronometro
- QR Studio (generador + lector de imagen)
- Imagen Lab (compresion/resize)
- Notas y snippets (localStorage)
- Hash Lab (MD5/SHA-256)
- Validadores JSON/CSV
- Conteo de texto
- Kanban
- Regex Lab
- Paletas + export CSS
- Beautifier/Minifier
- Contraste WCAG
- Markdown con preview
- IDs y timestamps
- Selector de idioma ES/EN

## Como correr
```bash
npm install
npm run dev
```

## Notas
- La conversion de monedas usa `https://api.frankfurter.app` (gratis, sin key).
- Los datos locales se guardan en `localStorage` del navegador.

---

# Multitool SPA (English)

Single-panel web toolkit for daily productivity. Security, data, conversion, text, and workflow tools in one SPA.

## Stack
- React + Vite
- Plain CSS (no frameworks)
- Free Frankfurter API for currency conversion

## Included tools
- Password Center (generator + checker)
- Scientific calculator
- CSV Studio (load, filter, chart, export)
- Offline inventory (localStorage + CSV)
- Unit converter
- Currency converter
- Pomodoro + stopwatch
- QR Studio (generator + image reader)
- Image Lab (compress/resize)
- Notes and snippets (localStorage)
- Hash Lab (MD5/SHA-256)
- JSON/CSV validators
- Text counter
- Kanban
- Regex Lab
- Palettes + CSS export
- Beautifier/Minifier
- WCAG contrast checker
- Markdown preview
- IDs and timestamps
- ES/EN language toggle

## Run locally
```bash
npm install
npm run dev
```

## Notes
- Currency conversion uses `https://api.frankfurter.app` (free, no key).
- Local data is stored in browser `localStorage`.
