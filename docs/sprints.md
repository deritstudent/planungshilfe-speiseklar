# Inkremente

Die Umsetzung nach der Konzeptfreigabe ist in drei Inkremente geschnitten. Die Commit-Historie trägt dieselben Schnitte. Es sind keine rückdatierten Kalenderwochen.

| Inkrement | Ziel | Ergebnis im Repository |
| --- | --- | --- |
| 1 | Fachregel und API stehen, bevor die Oberfläche darauf aufsetzt | `backend/src/domain`, `backend/src/app.ts`, Seed |
| 2 | Die Kernreise ist im Browser bedienbar | `frontend/src` |
| 3 | Dieselbe Reise ist als API-Test festgehalten, Architektur und Demo sind beschrieben | `backend/src/api.test.ts`, `docs/architektur.md`, `docs/demo-drehbuch.md` |

Scrum ist dafür gewählt, weil der Umfang in überprüfbare Inkremente zerlegt werden kann und die Freigabe des Konzepts schon gezeigt hat, dass sich der Zuschnitt noch ändern kann. Die Anpassung: eine Person hält Product Owner und Entwicklung. Ein Daily Scrum mit einem Team entfällt. An seine Stelle tritt vor jedem Inkrement die Frage, ob das Akzeptanzkriterium noch das kleinste prüfbare Stück ist.
