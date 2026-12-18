# Architektur

Notation: C4 Model (Simon Brown), hier in Text und als überblickshafte Diagramme.

## Kontext

Küchenleitung und Gruppenleitung nutzen Speiseklar. Die Stoffliste ist im System hinterlegt und wird nicht von einem externen Dienst geladen.

```mermaid
flowchart LR
  kueche[Küchenleitung]
  leitung[Gruppenleitung]
  app[Speiseklar]
  kueche -->|plant und pflegt| app
  leitung -->|liest Plan und Konflikte| app
```

## Container

```mermaid
flowchart LR
  spa[React SPA im Browser]
  api[Express API]
  db[(SQLite)]
  spa -->|JSON| api
  api --> db
```

Die SPA ist eine Single-Page-Application mit React Router. Die API prüft das Token und schreibt in SQLite. Die Datei entsteht lokal unter `backend/data/` und wird nicht versioniert.

## Komponenten der API

- Auth: Passwortprüfung und Token, Rollen `kitchen` und `group_lead`.
- Katalog: Allergenliste, Gruppen, Kinder, Gerichte.
- Woche: liest und ersetzt den Plan von Montag bis Freitag.
- Domäne: `findConflicts` vergleicht Plan, Gerichte und Kinder, ohne HTTP und ohne Datenbank.

Die Oberfläche ruft die Konflikte nicht selbst nach. Sie zeigt, was die API aus der reinen Funktion berechnet. Dadurch bleibt die Regel an einer Stelle.
