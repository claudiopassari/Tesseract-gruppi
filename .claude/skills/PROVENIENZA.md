# Skill del progetto: provenienza e licenze

Strumenti di sviluppo per Claude, fuori dalla build: non entrano in `index.html`.

| Skill | Origine | Licenza | Modifiche |
|---|---|---|---|
| `principi-claudio` | «Le euristiche di Claudio», manuale 1.4 (Claudio Passari) | dell'autore | trascrizione in forma di skill, con la precedenza fra le skill |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills), commit `c82f95bc9d46711013adb11f692bcd915f559ce0` | `LICENSE.txt` nella cartella | nessuna |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), commit `18e8440f8e9eebe072fe1617bf19af957e942a97` | MIT (README del repository) | nessuna |
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable), commit `ba1ff6f68a9f5ac8b0ef3275214765a0ec41a83f`, versione 4.13.16 | Apache 2.0 (`LICENSE` nella cartella) | **tolta la cartella `scripts`** (lanciatore che scarica ed esegue un programma binario e installa hook): si usa il percorso previsto dalla skill quando il lanciatore non c'è, cioè la lettura diretta di `reference/` |

Scartate: `ui-ux-pro-max` (marchi, loghi e immagini con servizi esterni, Tailwind e shadcn: non adatte a un'app in un solo file senza librerie), `theme-factory`, `brand-guidelines` e `canvas-design` di Anthropic (presentazioni, marchio Anthropic, grafica artistica), `webapp-testing` (il progetto ha già Playwright e `tools/confronta-stili.js`).

Precedenza: vedi `principi-claudio/SKILL.md`.
