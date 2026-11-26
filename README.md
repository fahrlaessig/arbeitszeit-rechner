# Arbeitszeit-Rechner

Kleine Single-Page-Seite zur Berechnung der Netto-Arbeitszeit (Soll 7:36 h, Pause vorbelegt mit 30 min).

- Nur Beginn eingetragen → zeigt, wann Feierabend ist
- Beginn + Ende → Netto-Zeit und Über-/Minusstunden
- Eingabeformate: `8`, `830`, `0830`, `8:30`, `8.30`, `8h30`, `8 30`, `8,5`, `4pm`, `16 Uhr`
- Pause: `30`, `45 min`, `0:30`, `1h`, `1h15`, `0,5`

Alles in einer Datei (`index.html`), kein Build nötig. Eine Content-Security-Policy erlaubt nur genau das eingebettete Style und Skript (per SHA-256-Hash).

**Nach jeder Änderung an `<style>` oder `<script>`:** `python3 csp-hash.py` ausführen, sonst blockiert der Browser sie.
