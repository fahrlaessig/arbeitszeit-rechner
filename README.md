# Arbeitszeit-Rechner

Kleine Single-Page-Seite zur Berechnung der Netto-Arbeitszeit (Soll 7:36 h, Pause vorbelegt mit 30 min).

- Nur Beginn eingetragen → zeigt, wann Feierabend ist
- Beginn + Ende → Netto-Zeit und Über-/Minusstunden
- Eingabeformate: `8`, `830`, `0830`, `8:30`, `8.30`, `8h30`, `8 30`, `8,5`, `4pm`, `16 Uhr`
- Pause: `30`, `45 min`, `0:30`, `1h`, `1h15`, `0,5`

Statische Seite (`index.html`, `style.css`, `app.js`), kein Build nötig. Eine Content-Security-Policy erlaubt nur Skripte und Styles von der eigenen Domain.
