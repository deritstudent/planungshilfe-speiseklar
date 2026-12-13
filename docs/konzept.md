# Konzept Speiseklar

## Problem

In einer kleinen Betreuungseinrichtung plant eine Person die Mahlzeiten für mehrere Gruppen. Dieselben Gerichte gelten für die ganze Einrichtung, die Kinder bringen aber unterschiedliche Allergene mit. Stehen die Hinweise nur auf Papier oder in einer Tabelle ohne Abgleich, fällt ein Konflikt erst beim Kochen oder gar nicht auf.

Speiseklar macht diesen Abgleich zur Fachregel der Software: Ein Gericht und ein Kind erzeugen einen Konflikt, wenn die Schnittmenge ihrer Allergene nicht leer ist. Die Stoffliste folgt den 14 Kategorien aus Anhang II der Verordnung (EU) Nr. 1169/2011. Ausnahmen und der Schwellenwert für Schwefeldioxid sind nicht abgebildet. Die Küchenleitung kennzeichnet ein Gericht, wenn der Stoff in der Rezeptur vorkommt. Die Anwendung ist eine Planungshilfe und keine rechtliche Bewertung.

Die Personen in den Beispieldaten sind anonym („Kind A“, „Gruppe Mond“). Die Einrichtung heißt Sonnenschein und ist fiktiv.

## Nutzerinnen und Nutzer

- Küchenleitung: pflegt Gerichte, Gruppen und den Wochenplan, speichert Änderungen.
- Gruppenleitung: liest Plan und Konflikte, ändert keine Daten.

## Nutzen

- Konflikte stehen direkt am betroffenen Feld und in einer eigenen Liste.
- Beide Rollen sehen denselben Stand, ohne eine Datei weiterzuschicken.
- Die Fachregel liegt in einer reinen Funktion und ist ohne Oberfläche testbar.

## Warum eine Webanwendung

Die Planung passiert am Schreibtisch über fünf Tage, zwei Mahlzeiten und mehrere Gruppen. Dafür braucht es eine breite Tabelle, keinen einzelnen Mobilbildschirm. Küchenleitung und Gruppenleitung öffnen denselben Datenbestand im Browser, ohne Installation. Eine Single-Page-Application hält Plan, Konflikte, Gerichte und Gruppen in einer Bedienreise zusammen. Das Backend prüft die Rolle und speichert den Plan.

## MVP

Enthalten sind Anmeldung, Gerichte mit Allergenen, anonyme Kinder je Gruppe, ein einrichtungsweiter Wochenplan von Montag bis Freitag und die Konfliktansicht.

Nicht enthalten sind Nährwerte, Einkaufslisten, Elternkonten, eine mobile App und ein Produktivbetrieb. Diese Grenze hält die Demo und die Tests vollständig.

## Architektur und Vorgehen

Die Oberfläche ist eine React-SPA. Die API ist Express. Die Daten liegen in SQLite. Die Konfliktregel ist reine Domänenlogik. Die Architektur wird als C4-Modell beschrieben.

Das Vorgehen ist Scrum in der Anpassung auf eine Person: Product Owner und Entwicklung liegen zusammen, die Arbeit ist in drei Inkremente geschnitten, jedes Inkrement hat ein überprüfbares Ergebnis. Review und Retrospektive ersetzt in dieser Form das Gespräch mit einem Team.
