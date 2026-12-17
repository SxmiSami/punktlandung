# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Schülerinnen und Schüler der gymnasialen Oberstufe (Q1.1 bis Q2.2) auf dem Weg zum Abitur, zuerst die eigene Stufe des Entwicklers und Freunde aus seinem Umfeld. Sie kennen die App meist schon vom Hörensagen oder haben sie gezeigt bekommen. Sie nutzen sie zwischen zwei Stunden auf dem iPhone, abends am PC und im Unterricht oder zum Lernen auf dem iPad.

Ihr Job: wissen, wo sie fürs Abi stehen und was als Nächstes ansteht (Klausuren, Hausaufgaben, Ausfälle), ohne fünf Apps und eine Excel-Tabelle zu pflegen.

## Product Purpose

Punktlandung ist ein Abi-Notenrechner, der zugleich den Schulalltag organisiert. Noten eintragen, und der Abiturschnitt wird live nach den echten Regeln berechnet, mit Prognose, Wunschschnitt und Ziel-Rechner. Drumherum liegen Stundenplan, Klausuren, Hausaufgaben, Lernzettel, Neuigkeiten und Chat.

Erfolg der Landing Page: Jemand aus der Stufe versteht in Sekunden, was die App kann, öffnet sie, legt ein Konto an und fügt sie zum Home-Bildschirm hinzu.

## Positioning

Rechnet den Abiturschnitt so, wie er wirklich entsteht (Block I mit doppelt gewerteten LKs, Block II mit schriftlichen und mündlichen Prüfungen, KMK-Tabelle), live bei jeder neuen Note. Und es ist zugleich der ganze Oberstufen-Alltag in einer App, mit Daten direkt aus WebUntis.

Reihenfolge der Gründe, wie vom Nutzer bestätigt:
1. Live-Abischnitt mit Prognose, Wunschschnitt und Ziel-Rechner
2. Alles an einem Ort: Noten, Stundenplan, Aufgaben, Lernzettel, Chat
3. Untis-Anbindung: Stundenplan, Ausfälle, Raumänderungen, EVA, Klausuren und Hausaufgaben automatisch
4. Kostenlos, offline, auf iPhone, iPad und PC

## Operating Context

- Die Schule nutzt WebUntis. Hausaufgaben verlinken auf Wunsch auf OneNote-Seiten.
- Die App läuft als installierbare Web-App (PWA) über GitHub Pages. Auf dem iPhone wird sie per „Zum Home-Bildschirm“ installiert.
- Auf dem iPhone gibt es Widgets über die App Scriptable (Abischnitt, Termine, Aufgaben, Stundenplan).
- Halbjahre heißen Q1.1, Q1.2, Q2.1, Q2.2; Noten sind Punkte von 0 bis 15.

## Capabilities and Constraints

- Übersicht: Abiturschnitt live mit Prognose und Wunschschnitt, Notenschnitt pro Halbjahr, „Als Nächstes“ für 7 Tage, Stundenplan von heute, letzte Noten, Lernstand der anstehenden Klausuren.
- Fächer: Klausuren und sonstige Mitarbeit pro Halbjahr; Zeugnisnoten überschreiben die Rechnung.
- Abitur: Block I (max. 600) und Block II (max. 300), Zulassungs-Check, Ziel-Rechner. Standard sind die NRW-Regeln; Anzahl der Prüfungen, LK-Gewichtung und Klausuranteil sind einstellbar.
- Kalender: Stundenplan mit Doppelstunden und A/B-Wochen, Klausuren und Tests mit Countdown und Themenliste zum Abhaken (Lernstand).
- Untis: Stundenplan übernehmen, Ausfälle, Raumänderungen und EVA live, Klausuren und Hausaufgaben automatisch.
- Neuigkeiten: Feed mit Dateien und Hausaufgaben aus Untis, Mitteilungen, Klausuren, Ausfällen und geteilten Lernzetteln.
- Aufgaben: Hausaufgaben mit Fälligkeit zum Abhaken, optional mit OneNote-Link.
- Lernzettel: Fotos und PDFs pro Fach, in der Cloud, nur auf dem Gerät oder beides, mit Teilen.
- Klausuren: eigener Bereich mit allen Klausuren, Countdown, kleinem Kalender, Lernstand, Karteikarten, PDFs und Dateien von anderen fürs selbe Fach (am iPhone in der Tab-Leiste statt Fächer).
- Interaktive Lernzettel: `.punkt`-Dateien, die abfragen und sich den Lernstand merken; auch per KI aus einem PDF erstellbar. Karteikarten-System: in der Sitzung kommt Ungewusstes nach ein paar Karten wieder (alles in einer Sitzung lernbar), Gemeistertes nach 1, 3, 7 Tagen, spätestens am Tag vor der Klausur; Abfrage per Aufdecken mit Selbstbewertung oder per Antworten.
- Chat: Einzel- und Gruppenchats mit Freunden, die ein Konto haben; Lernzettel, Klausurtermine und GIFs lassen sich hineinschicken.
- Pro Gerät eigenes Gerüst: iPhone mit schwebender Tab-Leiste, iPad mit schmaler Seitenleiste, PC mit Seitenleiste, Suche (Strg K) und Tastenkürzeln.
- Hell- und Dunkelmodus, offline nutzbar, Backup als JSON-Datei.
- Konto: Anmelden kann sich jeder, Daten synchronisieren dann über alle Geräte (Supabase). Cloud-Speicher für Lernzettel ist auf 10 freigeschaltete Konten ausgelegt; ohne Freischaltung bleiben Dateien auf dem Gerät.
- Technik: reines HTML, CSS und JavaScript ohne Build-Schritt, Service Worker, Sprache Deutsch.

## Brand Commitments

- Der Name „Punktlandung“ ist fest.
- Alles andere ist im Redesign frei: Logo, Farben, Schriften und Bildsprache dürfen neu entstehen, auch pro Entwurf unterschiedlich. Das bisherige Icon (gepunktete Flugbahn mit orangem Landepunkt) und der Satz „Dein Abi. Auf den Punkt.“ sind vorhanden, aber nicht bindend.

## Evidence on Hand

- Echte App-Oberfläche und eingebaute Beispieldaten (Demo-Modus in der App) als Vorführmaterial.
- App-Icon unter `icons/`, aktuelle Version 0.16.4.
- Bestätigt: Die App ist kostenlos.
- Nicht vorhanden und nicht erfinden: Nutzerzahlen, Bewertungen, Zitate oder Testimonials, Presse, Schulen als Partner, Downloads aus App Stores (es gibt keine Store-App).

## Product Principles

1. Rechnet wie das echte Abi: Regeln und Zahlen müssen stimmen, sonst ist alles andere egal.
2. Ein Ort für den Oberstufen-Alltag statt vieler Apps.
3. Die Daten gehören der Person: lokal zuerst, Cloud und Konto als Zusatz.
4. Jedes Gerät bekommt sein eigenes Layout, keine geschrumpfte PC-Seite.
5. Ruhig und schnell im Alltag: wichtige Zahlen und Termine auf einen Blick.
