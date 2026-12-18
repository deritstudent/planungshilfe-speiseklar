# Speiseklar

Wochenplan für eine fiktive Betreuungseinrichtung. Die Küchenleitung trägt Gerichte und Kinder ein, die API meldet Konflikte über die Schnittmenge der Allergene. Die 14 Kategorien folgen Anhang II der Verordnung (EU) Nr. 1169/2011. Ausnahmen und der Schwellenwert für Schwefeldioxid sind nicht modelliert. Speiseklar ist eine Planungshilfe.

## Start

Voraussetzung ist Node.js 22.13 oder neuer. SQLite kommt aus `node:sqlite`.

```bash
npm install
npm test
npm run dev
```

Die Oberfläche liegt auf http://localhost:5173, die API auf http://localhost:3001.

| Rolle | Benutzername | Passwort |
| --- | --- | --- |
| Küchenleitung | kueche | kueche |
| Gruppenleitung | leitung | leitung |

Die Zugänge gelten nur für die lokale Demo. Die Datenbankdatei `backend/data/speiseklar.sqlite` ist nicht Teil des Repositorys. Wer den Beispielplan neu braucht, löscht diese Datei und startet die API erneut. Der Seed füllt die aktuelle Kalenderwoche.

## Aufbau

- `frontend` — React-SPA
- `backend/src/domain` — Konfliktregel und Kalenderwoche, ohne HTTP
- `backend/src/app.ts` — Express-API
- `docs` — Konzept, Backlog, Architektur, Demo