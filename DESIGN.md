---
name: Punktlandung
description: Abi-Notenrechner und Oberstufen-Alltag als ruhiges, natives Listen-Werkzeug in zwei Modi (Hell Nativ, Dunkel Graphit) mit der Palette „Marker“.
colors:
  accent: "#8A6D00"
  accent-text: "#7A6000"
  accent-soft: "#FFF1A8"
  accent-ink: "#FFFFFF"
  marker: "#FFD700"
  selection: "#FFE45C"
  brand-dot: "#FFC800"
  ground: "#F4F4F2"
  card: "#FFFFFF"
  fill: "#ECECE9"
  fill-2: "#E0E0DC"
  ink: "#111111"
  ink-2: "#444444"
  ink-3: "#666666"
  faint: "#A3A3A0"
  hairline: "rgba(17, 17, 17, .12)"
  hairline-strong: "rgba(17, 17, 17, .18)"
  bar: "rgba(244, 244, 242, .85)"
  bar-line: "rgba(17, 17, 17, .14)"
  ok: "#1F7A45"
  warn: "#C2410C"
  bad: "#C4161C"
  switch-on: "#34C759"
  accent-dark: "#FFD700"
  accent-soft-dark: "rgba(255, 215, 0, .14)"
  accent-ink-dark: "#000000"
  ground-dark: "#000000"
  card-dark: "#161616"
  fill-dark: "#242424"
  fill-2-dark: "#333333"
  ink-dark: "#F5F5F5"
  ink-2-dark: "#BDBDBD"
  ink-3-dark: "#8F8F8F"
  faint-dark: "#5C5C5C"
  hairline-dark: "rgba(255, 255, 255, .09)"
  bar-dark: "rgba(14, 14, 14, .85)"
  bar-line-dark: "rgba(255, 255, 255, .1)"
  sheet-dark: "#121212"
  sheet-card-dark: "#1E1E1E"
  ok-dark: "#5BC98A"
  warn-dark: "#FF9A52"
  bad-dark: "#F2705E"
  switch-on-dark: "#30D158"
typography:
  large-title:
    fontFamily: "-apple-system, SF Pro Display, Segoe UI Variable Display, Segoe UI, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  hero-figure:
    fontFamily: "-apple-system, SF Pro Display, Segoe UI Variable Display, Segoe UI, system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  figure:
    fontFamily: "-apple-system, SF Pro Display, Segoe UI Variable Display, Segoe UI, system-ui, sans-serif"
    fontSize: "48px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  section-title:
    fontFamily: "-apple-system, SF Pro Display, Segoe UI Variable Display, Segoe UI, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  bar-title:
    fontFamily: "-apple-system, SF Pro Display, Segoe UI Variable Display, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
  body:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.4
  row-title:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
  points:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    fontFeature: "tnum"
  secondary:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
  caption:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
  tab-label:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
rounded:
  meter: "4px"
  tag: "7px"
  seg-item: "8px"
  code: "9px"
  control: "10px"
  field: "11px"
  button: "12px"
  card: "14px"
  sheet: "16px"
  pill: "16px"
  pad-sheet: "22px"
  pad-panel: "24px"
  full: "50%"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.marker}"
    rounded: "{rounded.button}"
    typography: "{typography.row-title}"
    height: "44px"
    padding: "0 16px"
  button-primary-dark:
    backgroundColor: "{colors.accent-dark}"
    textColor: "{colors.ground-dark}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 16px"
  button-secondary:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 16px"
  button-ghost:
    textColor: "{colors.accent-text}"
    height: "44px"
    padding: "0 8px"
  header-button:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: "40px"
  header-button-plus:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.marker}"
    rounded: "{rounded.full}"
    size: "40px"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
  card-dark:
    backgroundColor: "{colors.card-dark}"
    rounded: "{rounded.card}"
  list-row:
    height: "56px"
    padding: "8px 16px"
    typography: "{typography.row-title}"
  lesson-row:
    height: "60px"
    padding: "8px 16px"
  lesson-row-now:
    backgroundColor: "{colors.accent-soft}"
  task-row:
    height: "60px"
    padding: "8px 16px"
  code-tile:
    rounded: "{rounded.code}"
    size: "32px"
    typography: "{typography.label}"
  code-tile-lg:
    rounded: "{rounded.button}"
    size: "48px"
  icon-tile:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.code}"
    size: "32px"
  tag-neutral:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.tag}"
    height: "22px"
    padding: "0 7px"
  tag-accent:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-text}"
    rounded: "{rounded.tag}"
    height: "22px"
    padding: "0 7px"
  tag-now:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tag}"
    height: "22px"
    padding: "0 7px"
  tag-exam:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tag}"
    height: "22px"
    padding: "0 7px"
  segmented:
    backgroundColor: "{colors.fill}"
    rounded: "{rounded.control}"
    padding: "2px"
  segmented-selected:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.seg-item}"
    height: "32px"
  segmented-selected-dark:
    backgroundColor: "{colors.fill-2-dark}"
    textColor: "{colors.ink-dark}"
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    height: "32px"
    padding: "0 12px"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  badge:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.seg-item}"
    height: "16px"
    padding: "0 4px"
  badge-dark:
    backgroundColor: "{colors.accent-dark}"
    textColor: "{colors.accent-ink-dark}"
  tab-bar:
    backgroundColor: "{colors.bar}"
    typography: "{typography.tab-label}"
  pad-tabs:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.pad-panel}"
    padding: "4px"
  pad-tab-active:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.accent-text}"
    height: "40px"
    padding: "0 18px"
  sidebar-item-active:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.seg-item}"
    height: "36px"
  pad-sidebar:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.pad-panel}"
    width: "304px"
  pad-sidebar-item-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-text}"
    rounded: "{rounded.button}"
    height: "48px"
  sheet:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.sheet}"
    padding: "8px 16px 16px"
  sheet-dark:
    backgroundColor: "{colors.sheet-dark}"
    rounded: "{rounded.sheet}"
  pad-sheet:
    rounded: "{rounded.pad-sheet}"
    width: "580px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "44px"
    padding: "0 13px"
  meter:
    backgroundColor: "{colors.fill}"
    rounded: "{rounded.meter}"
    height: "8px"
  switch:
    backgroundColor: "{colors.fill-2}"
    rounded: "{rounded.pill}"
    width: "46px"
    height: "28px"
  switch-on:
    backgroundColor: "{colors.switch-on}"
---

# Design System: Punktlandung

## Overview

**Creative North Star: "Das ruhige Hausaufgabenheft"**

Punktlandung sieht aus wie eine App, die schon immer auf dem iPhone war: gruppierte Listen auf grauer Fläche, weiße Karten, Systemschrift, große Titel. Ein System, zwei Modi, eine Palette. Die Palette heißt „Marker“: neutrales Schwarz-Weiß-Grau, in das ein Textmarker genau dort streicht, wo etwas jetzt passiert. Hell heißt „Nativ“ (warmes Gruppengrau, weiße Karten, ein lesbares Ocker als Akzent, ein blasser Markerstrich als Fläche, Hauptknopf schwarz mit gelber Schrift), Dunkel heißt „Graphit“ (schwarzer Grund, anthrazitfarbene Karten, reines Textmarker-Gelb als Akzent und als Hauptknopf mit schwarzer Schrift). Beide Modi teilen jede Form, jeden Abstand und jede Bewegung; nur die Farbrollen wechseln.

_Farbe seit 2026-11-29: Palette „Marker“, vom Nutzer gewählt; sie ersetzt Apple-Blau. Apple-Blau und die frühere orange Fassung liegen als Vergleichspaletten in dev/app/palettes.css._

Die Dichte ist die einer guten Einstellungs-App: Zeilen von 56 bis 60 px, Haarlinien ab dem Text statt ab dem Rand, Zahlen rechtsbündig in Tabellenziffern. Was heute passiert und was als Nächstes fällig ist, steht vorn; Noten und Abitur liegen einen Tipp tiefer. Die Oberfläche verweigert das Kennzahlen-Dashboard: keine Kachelwand, kein großer Schnitt auf der Startseite, keine Deko-Diagramme.

Die Onboarding-Screens (`dev/onboarding/1-graphit`, `dev/onboarding/4-nativ`) sind der Ursprung der beiden Modi, tragen aber eigene Schriften. Die App selbst verwendet ausschließlich den System-Schriftstapel.

**Key Characteristics:**
- Gruppierte iOS-Listen mit eingerückten Haarlinien als Grundbaustein jeder Seite
- Fachkürzel als getönte Quadrate in der Fachfarbe, statt Icons oder Farbbalken
- Ein Akzent (Marker-Gelb), der nur dort steht, wo etwas jetzt, Ziel oder Aktion ist; Warnungen sind orange, nie gelb
- Systemschrift mit großen Titeln; Untertitel immer unter dem Titel; Zahlen immer in Tabellenziffern
- Flach: Tiefe entsteht durch Tonstufen (Grund, Karte, Fläche), Schatten nur bei Überlagerung
- Drei Gerüste (iPhone, iPad, PC), jedes mit eigener Navigation; nie eine geschrumpfte PC-Seite

## Colors

Neutrale Tonstufen tragen die ganze Oberfläche; Marker-Gelb ist ein Signal, keine Flächenfarbe. Jeder Ton existiert pro Modus einmal (Suffix `-dark` = Graphit).

### Primary
- **Ocker** (`accent`, hell): Akzent als Markierung und Fläche: Zähler-Badges, Jetzt-Rahmen im Wochenraster, Zielwerte, Kurvenlinie und Punkte im Fach-Verlauf, laufendes Halbjahr im Balkendiagramm, Termin-Punkt in der Tagesleiste, Fokusring. Ein Gelb, das auf Weiß noch steht.
- **Tiefes Ocker** (`accent-text`, hell): jeder Akzent als Schrift und Linie: aktiver Tab, aktive iPad-Leiste und Seitenleisten-Icon, Links, Zurück, Ghost-Knöpfe, Startzeit der laufenden Stunde, Jetzt-Linie, „bald fällig“, heutiges Datum, Countdown bei höchstens zwei Tagen.
- **Markerstrich** (`accent-soft` / `accent-soft-dark`): die einzige großflächige Tönung: Hintergrund der laufenden Stunde, aktiver Eintrag der iPad-Seitenleiste, Auswahl im Monatskalender, Bearbeiten-Hinweis, Ablage-Ziel beim Hochladen.
- **Textmarker-Gelb** (`marker`): reines Gelb, hell nur als Fläche mit dunkler Schrift: das „Jetzt“-Schild auf der laufenden Stunde und die Schrift des schwarzen Hauptknopfs. Dunkel ist es zugleich Akzent, Akzent-Schrift (`accent-dark`) und Hauptknopf.
- **Markierung** (`selection`): Textauswahl wie mit dem Textmarker, Schrift Tinte 1.
- **Akzent-Schrift auf Akzent** (`accent-ink` / `accent-ink-dark`): Schrift auf jeder Akzentfläche (Badges, Zähler, heutiger Tag im Monatskalender): hell Weiß, dunkel Schwarz.
- **Landepunkt** (`brand-dot`): nur der Punkt im Logo-Zeichen.

### Neutral
- **Gruppengrau** (`ground`) / **Graphit** (`ground-dark`): Seitengrund und Sheet-Grund (hell).
- **Kartenweiß** (`card`) / **Anthrazit** (`card-dark`): Karten, Kopf-Knöpfe, iPad-Leiste und iPad-Seitenleiste, ausgewählte Segmente und Filter-Chips im Ruhezustand.
- **Füllgrau 1 und 2** (`fill`, `fill-2` und Pendants): Segment-Spur, Sekundärknopf, Neutral-Tags, Icon-Kacheln, Meter-Spur, aktiver iPad-Tab; Füllgrau 2 für gedrückte Zustände, ausgewähltes Segment im Dunkeln, Sheet-Griff, ruhige Balken in Diagrammen und die eigene Chat-Blase (hell).
- **Tinte 1 bis 3** (`ink`, `ink-2`, `ink-3` und Pendants): Haupttext und Hauptknopf-Fläche (hell), Sekundärtext (Untertitel, Werte, Icons in der iPad-Seitenleiste), Tertiärtext (Zeilen-Untertitel, Achsen, Zeiten, inaktive Tabs). **Blass** (`faint`): Platzhalter, nicht zutreffende Punkte.
- **Haarlinie** (`hairline`, `hairline-strong`): Trennlinien zwischen Zeilen, Kartenfüße, Rasterlinien; die kräftige Stufe für offene Zellen, EVA- und Leer-Rahmen.
- **Leistenglas** (`bar`, `bar-line`): Tab-Leiste, kompakter Titel und die iPad-Leiste nach dem Scrollen, mit Unschärfe.
- **Sheet-Graphit** (`sheet-dark`, `sheet-card-dark`): Im dunklen Modus hebt sich das Sheet eine Stufe vom Grund ab, Karten darin noch eine.

### Status
- **Erledigt-Grün** (`ok`), **Hinweis-Orange** (`warn`), **Ausfall-Rot** (`bad`), jeweils mit hellerem Dunkel-Pendant: erfüllte Bedingung, Raum- oder Lehrkraftänderung, Entfall und überfällig. Hinweise sind bewusst orange (#C2410C / #FF9A52), damit eine Raumänderung nie als Akzent gelesen wird. Als Tag immer als 14–16 % Mischung mit der Kartenfarbe, Schrift in der vollen Farbe. Info-Töne sind neutral (Tinte 2 auf Füllgrau). **Schaltergrün** (`switch-on`) nur für den eingeschalteten Schalter und die Unterlage der Wisch-Zeile.

### Fachfarben
Fachfarben sind Nutzerdaten, keine Systemtöne (Beispieldaten: Mathe #3B82F6, Biologie #22C55E, Deutsch #EF4444, Englisch #EAB308, Physik #8B5CF6, Geschichte #D946EF, SoWi #84CC16, Sport #F97316). Sie erscheinen nie pur als Fläche, sondern gemischt: Kürzel-Kachel 18 % Fach in Kartenfarbe mit 45 % Fach in Tinte als Schrift; Wochenraster-Zelle 12 %; Termin im Kalender 16 %; Lernzettel-Kachel 14 %; Avatare 22 %. Pur nur als 8-px-Punkt in Chips, Seitenleiste und Aufgaben-Zeilen.

### Named Rules
**The Marker-Means-Now Rule.** Der Akzent steht nur für Jetzt, Ziel, Countdown bei höchstens zwei Tagen, Auswahl, Zähler und Hauptaktion. Nie als Fläche einer Karte, nie als Dekoration, nie als zweite Kurve, nie als Warnung. Wenn auf einem Bildschirm mehr als eine Handvoll gelbe Stellen leuchten, ist eine davon falsch.

**The Marker-Button Rule.** Der Hauptknopf ist hell Tinte 1 (#111111) mit Textmarker-Gelb als Schrift, dunkel Textmarker-Gelb mit schwarzer Schrift. Dieselben Farben trägt das Plus im Seitenkopf. Ein Hauptknopf pro Bereich.

**The Highlighter-Fill Rule.** Reines Textmarker-Gelb (#FFD700) und die Markierung (#FFE45C) stehen nur als Fläche unter dunkler Schrift, nie als Schrift auf Weiß. Gelbe Schrift im hellen Modus ist immer Tiefes Ocker.

**The Mix-Don't-Paint Rule.** Fach- und Statusfarben werden immer mit der Kartenfarbe gemischt (`color-mix`), damit sie in beiden Modi ruhig bleiben. Eine pure Fachfarbe als Fläche gibt es nicht.

### Farbschemata (ab 0.18)
Die Werte oben beschreiben das Standardschema **Marker**. Unter Einstellungen → Profil & Darstellung gibt es fünf weitere (`settings.palette`, Liste `PL.PALETTES` in `js/ui.js`, Tokens unter `[data-palette]` in `css/styles.css`): **Apple** (#F5F5F7, #1D1D1F, Blau #007AFF als Akzent und Hauptknopf), **Koralle** (Papier #F6F4F1, Stein #E4DED2, Koralle #F95C4B, Hauptknopf schwarz mit Korallen-Schrift), **Lime** (#F7F7F1, Graphit #6F7780, Neon-Lime #C7FF2E nur als Fläche, hell als Schrift auf dem schwarzen Knopf), **Navy** (#0A3C6E als Hauptknopf, #1783C1 als Akzent) und **Monochrom** (Graustufen, Akzent ist Tinte). Ein Schema setzt Grund, Karten, Tinten, Akzent, Markerstrich, Hauptknopf und Markierung für beide Modi; Status-, Noten-, Fach- und Untis-Farben gehören keinem Schema. Die Regeln oben gelten sinngemäß: „Marker“ heißt dann die Akzentfarbe des Schemas. Hell-Blöcke stehen als `[data-palette]:not([data-theme="dark"])`, damit sie nicht in den dunklen Modus durchsickern; `data-theme`/`data-palette` können auch auf einzelnen Elementen stehen (Mini-Vorschau `PL.paletteMini`).

## Typography

**Display Font:** -apple-system / SF Pro Display (mit Segoe UI Variable Display, Segoe UI, system-ui)
**Body Font:** -apple-system / SF Pro Text (mit Segoe UI Variable Text, Segoe UI, system-ui)

**Character:** Reine Systemschrift, damit die App auf iPhone und Windows wie das jeweilige Betriebssystem wirkt. Charakter entsteht durch Größensprünge und Tabellenziffern, nicht durch die Schriftwahl. Es gibt keine Monospace mehr; auch Kürzel und Achsen stehen in der Textschrift.

### Hierarchy
- **Large Title** (700, 32 px, 1.1, −0.02em; 30 px am PC, 34 px am iPad): Seitentitel oben links. Der Untertitel (15 px, Tinte 2) steht immer darunter, nie als Zeile darüber.
- **Hero Figure** (600, 64 px, 1, −0.03em): nur der Abiturschnitt auf der Abitur-Seite.
- **Figure** (600, 48 px; Halbjahresnote 28 px; Stepper 34 px): Fachschnitt im Fach-Detail, Wunschschnitt im Ziel-Rechner. Einheit daneben in 17 px Tinte 3.
- **Section Title** (600, 20 px, 1.2, −0.01em): Gruppenüberschriften über Karten („Heute“, „Als Nächstes“), rechts optional Meta in 14 px Tinte 3 oder ein Akzent-Link in 15 px.
- **Bar Title** (600, 17 px): kompakter Titel beim Scrollen, Seitentitel in der iPad-Leiste bei offener Seitenleiste, Sheet-Titel, Markenname, Wochen-Label.
- **Body / Row Title** (400 bzw. 500, 16 px, 1.4): Zeilentitel 500, Einstellungszeilen 400.
- **Points** (600, 17 px, Tabellenziffern): Punktwerte rechtsbündig in Fachzeilen.
- **Secondary** (15 px): Kartentexte, Schlüssel-Wert-Zeilen, Erklärtexte.
- **Caption** (13 px, Tinte 3): Zeilen-Untertitel, Uhrzeiten, Tooltips, Tabellenköpfe.
- **Label** (500, 12 px): Tags, Fachkürzel, Achsen, Wochentage, Seitenleisten-Gruppe „Mehr“. Gemischte Schreibweise, nie Versalien mit Sperrung.
- **Tab Label** (500, 11 px): Tab-Leiste; Badges 600, 11 px. iPad-Leiste: 600, 15 px.

### Named Rules
**The Tabular-Figures Rule.** Jede Zahl, die man mit einer anderen vergleicht (Punkte, Schnitte, Uhrzeiten, Speicher, Zähler), steht in `tabular-nums` und rechtsbündig.

**The Big-Title Rule.** Jede Hauptseite beginnt mit einem großen Titel links und dem Untertitel darunter; am iPhone erscheint beim Scrollen der kompakte 17-px-Titel in einer Glasleiste.

## Layout

Drei Gerüste, ein Inhalt. Das Gerüst steht als Klasse am `<html>`: Ein Inline-Skript in `index.html` setzt es vor dem ersten Bild, `js/shell.js` hält es bei jeder Größenänderung aktuell. iPad wird am Gerät erkannt (Touch, iPad- oder Mac-Kennung, kurze Bildschirmseite ab 700 px) oder mit `?device=ipad` erzwungen und setzt zusätzlich `data-device="ipad"`.

- **iPhone (`f-phone`, alles, was weder iPad noch PC ist):** Inhalt einspaltig mit 16 px Seitenrand, oben `safe-area + 8 px`, unten `safe-area + 104 px` Platz für die Tab-Leiste. Tab-Leiste fest unten mit fünf Einträgen (Übersicht, Klausuren, Kalender, Aufgaben, Mehr; Fächer liegt seit 0.28 unter „Mehr“). Kopf: großer Titel links, rechts runde 40-px-Knöpfe. Beim Scrollen blendet der kompakte Titel (`cbar`, 44 px plus Safe Area) ein. Kalender zeigt eine Tagesleiste mit fünf Tagen statt des Wochenrasters.
- **iPad (`f-pad`):** weder PC-Seitenleiste noch gestrecktes iPhone. Dieselben fünf Bereiche wie die iPhone-Tab-Leiste stehen als Leiste oben (64 px) in der Mitte: Kapsel in Kartenfarbe mit 24 px Radius, Einträge 40 px, 600 15 px Tinte 2, aktiv Füllgrau mit Akzent-Schrift. Die Leiste ist durchsichtig und bekommt erst beim Scrollen Glas und Haarlinie. Links ein runder Knopf, der die Seitenleiste ausklappt: eine schwebende Fläche, 304 px breit, 8 px vom Rand, 24 px Radius, Einträge 48 px in 17 px, Icons 22 px in Tinte 2, aktiv Markerstrich mit Akzent-Schrift und Akzent-Icon. Quer schiebt die Seitenleiste den Inhalt um 320 px zur Seite, die fünf Bereiche weichen dem Seitentitel; hoch liegt sie als Schublade über einer Abdunklung (20 %, dunkel 50 %) und schließt beim Seitenwechsel. Der Zustand quer bleibt in `localStorage` (`punktlandung:pad-sb`), Start ist eingeklappt. Großer Titel 34 px, Kopfknöpfe 44 px. Inhalt zentriert bis 1080 px (Lesespalten 760 px), Seitenrand 28–32 px. Quer zweispaltig wie am PC, hoch einspaltig mit Noten als iPhone-Liste; bei offener Seitenleiste fallen Zweispalter auf eine Spalte zurück.
- **PC (`f-desk`, ab 900 px Breite im Querformat):** Raster `232px 1fr`, ab 1300 px `256px 1fr`. Seitenrand 32 px, ab 1300 px 48 px; Inhalt maximal 1180 px. Übersicht zweispaltig (`1.1fr / 1fr`): links Heute und Chats (nur so viele, wie neben der rechten Spalte Platz haben), rechts Als Nächstes und der verdeckte Abischnitt. Noten als Matrix Fächer × Halbjahre (`1.35fr / 1fr` mit Seitenspalte), Fach und Abitur `1.15fr / 1fr`, Kalender `1fr / 320px`. Lesespalten (Neuigkeiten, Einstellungen) bleiben bei 760 px.
- **Plus im Seitenkopf:** Das Plus ist kein schwebender Knopf. Die Shell setzt es als letzten Kopf-Knopf rechts in den Seitenkopf der aktuellen Seite und passt Aktion und Beschriftung an die Seite an.
- **Rhythmus:** 4er-Raster (4, 8, 12, 16, 24, 32, 48). 24 px zwischen Abschnitten, 12 px zwischen gestapelten Karten, 16 px Karten-Innenabstand, 8 px unter Abschnittstiteln, 4 px Einzug der Abschnittstitel gegenüber der Karte.
- **Reihenfolge am iPhone:** Die Spalten lösen sich per `display: contents` auf und werden nach Priorität sortiert (Heute, Als Nächstes, Abischnitt, Chats mit drei Zeilen).

**The Own-Frame Rule.** Jedes Gerät bekommt sein eigenes Gerüst: Tab-Leiste und Sheets von unten am iPhone, iPadOS-Leiste oben mit ausklappbarer Seitenleiste und Sheets in der Mitte am iPad, Seitenleiste und zentrierte Dialoge am PC. Elemente, die nur ein Gerüst sinnvoll nutzt, werden im anderen versteckt (`hide-phone`, `hide-desk`, `only-wide`, `only-narrow`, `fine-only`), nicht verkleinert.

## Elevation & Depth

Flach durch Tonstufen. Grund, Karte und Füllfläche stapeln sich ohne Schatten; im dunklen Modus übernimmt die Helligkeitsstufe (Grund, Karte, Sheet, Karte im Sheet) die Rolle der Höhe. Schatten erscheinen nur, wo etwas über dem Inhalt liegt oder physisch gegriffen wird. Leisten (Tab-Leiste, kompakter Titel, iPad-Leiste nach dem Scrollen) sind Glas: `blur(20px) saturate(180%)` über halbtransparentem Grund.

### Shadow Vocabulary
- **Segment-Lift** (`box-shadow: 0 1px 3px rgba(0, 0, 0, .12)`): gleitendes Feld im Segmentschalter, nur hell; dunkel ohne Schatten.
- **Leisten-Kapsel** (`box-shadow: 0 1px 3px rgba(0, 0, 0, .08), 0 0 0 1px` Haarlinie; dunkel nur die Haarlinie): die fünf Bereiche oben am iPad.
- **Sheet-Schatten** (`box-shadow: 0 -8px 32px rgba(0, 0, 0, .18)`): das Sheet von unten über der Abdunklung (Scrim 32 %, dunkel 55 % Schwarz).
- **Schwebe-Schatten** (`box-shadow: 0 24px 64px rgba(0, 0, 0, .22)`; dunkel `0 0 0 1px rgba(255, 255, 255, .1), 0 24px 64px rgba(0, 0, 0, .5)`): zentrierter Dialog am PC, iPad-Sheet, dunkles Sheet und die iPad-Schublade im Hochformat.
- **Schalter-Knopf** (`box-shadow: 0 2px 5px rgba(0, 0, 0, .22)`): weißer Knopf im Schalter.
- **Badge-Freistellung** (`box-shadow: 0 0 0 2px` Grundfarbe): Zähler auf einem Kopf-Knopf.
- **Tinten-Rahmen** (`box-shadow: inset 0 0 0 1.5px` Tinte 1): Klausur, im Wochenraster wie als Schild; laufende Stunde im Wochenraster mit Ocker.

**The Flat-Until-Lifted Rule.** Karten haben nie Schatten. Ein Schatten bedeutet: Das liegt gerade über dem Rest (Sheet, Dialog, Schublade, Tooltip) oder ist ein greifbarer Knopf.

## Shapes

Weich, aber nicht verspielt, abgestuft nach Größe: Meter 4 px, Tags 7 px, Segment-Innen 8 px, Fachkürzel und Icon-Kacheln 9 px (48er-Kachel 12 px), Steuerflächen 10 px, Felder 11 px, Knöpfe 12 px, Karten 14 px, Sheets 16 px oben (zentrierter Dialog rundum 16 px), iPad-Sheet 22 px, iPad-Leiste und iPad-Seitenleiste 24 px, Chat-Blasen 18 px. Kreise für Kopf-Knöpfe, Stepper, Häkchen, Avatare, Punkte. Filter-Chips und Schalter sind Pillen. Rahmen gibt es kaum; Kanten entstehen durch Tonwechsel, Trennung durch 1-px-Haarlinien, die links am Text beginnen (Standard 60 px, Aufgaben 52 px, Stunden 76 px). Hervorhebung einer Zelle im Wochenraster ist ein 1,5-px-Innenrahmen, kein Schatten.

## Components

### Buttons
Ruhig und fest, mit leichtem Eindrücken.
- **Form:** 44 px hoch, 12 px Radius, 600 16 px, 16 px seitlich; klein 34 px / 10 px, groß 52 px / 14 px.
- **Primär:** siehe Marker-Button Rule. Hover bei feinem Zeiger: 12 % Tinte eingemischt.
- **Sekundär:** Füllgrau mit Tinte, Hover Füllgrau 2.
- **Ghost:** transparent, Akzent-Schrift, 8 px seitlich, Hover 8 % Akzent.
- **Kopf-Knopf:** 40-px-Kreis (iPad 44 px) in Kartenfarbe; das Plus in Hauptknopf-Farben.
- **Zustände:** Farbwechsel 150 ms; `:active` skaliert auf 0,97 (Knopf), 0,94 (Kopf-Knopf), 0,92 (Stepper) mit 100 ms Ausroll-Kurve. Fokus: 2 px Akzent-Outline, 2 px Abstand.

### Abschnitt und Listenkarte
Jede Seite besteht aus Abschnitten: Titel über der Karte (Section Title, 4 px eingerückt, rechts Meta oder Link), darunter eine Listenkarte in Kartenfarbe ohne Innenabstand. Kartenfuß als eigene Zeile mit Haarlinie oben, 14 px Tinte 2 und Chevron; als Knopf in Akzent-Schrift („Fach hinzufügen“).

### Gruppierte Listenzeile
Der Grundbaustein. Raster `auto 1fr auto`: links Fachkürzel, Icon-Kachel oder Häkchen, Mitte Titel (500) und Untertitel (13 px Tinte 3), rechts Wert, Tag oder Chevron (Tinte 3, 60 % Deckkraft). Mindesthöhe 56 px (Stunden und Aufgaben 60 px), 8 px 16 px Innenabstand. Die Haarlinie zwischen Zeilen beginnt am Text. Gedrückt 6 % Tinte, Hover nur bei feinem Zeiger 3 % Tinte.

### Fachkürzel- und Icon-Kachel
32 px Quadrat, 9 px Radius, Kürzel in 600 12 px, Fachfarbe gemischt (siehe Colors). Große Variante 48 px, 12 px Radius, 16 px. Vergangene oder ausgefallene Stunden: 50 % Deckkraft. Neutrale Icon-Kachel gleicher Größe in Füllgrau mit 17-px-Icon in Tinte 2. Im „Mehr“-Fenster 30 px mit weißem Icon auf Systemfarbe, wie in den iOS-Einstellungen.

### Tags
22 px hoch, 7 px Radius, 500 12 px, gemischte Schreibweise. Varianten: Neutral (EVA, LK, Hausaufgabe) in Füllgrau, Akzent in Markerstrich, „Jetzt“ auf der laufenden Stunde in vollem Textmarker-Gelb mit Tinte 1, Hinweis (Raum) in Orange gemischt, Ausfall in Rot gemischt, Klausur neutral mit 1,5-px-Tinten-Innenrahmen. Ein Tag pro Zeile.

### Segmentschalter
Spur in Füllgrau, 2 px Innenabstand, 10 px Radius; Segmente 32 px, 8 px Radius, 500 14 px Tinte 2. Das Ausgewählte ist ein eigenes Feld unter den Knöpfen (Kartenfarbe mit Segment-Lift hell, Füllgrau 2 dunkel), das zum gewählten Segment gleitet (240 ms Feder-Kurve). Es gleitet nur bei einem echten Wechsel; bei Größenänderung, Neuzeichnen oder geladener Schrift springt es ohne Übergang an die neue Stelle. Volle Breite als Variante.

### Filter-Chips
Pillen, 32 px, 16 px Radius, Kartenfarbe (in Karten Füllgrau), 500 14 px Tinte 2, optional 8-px-Fachpunkt. Ausgewählt: invertiert (Tinte als Fläche, Grund als Schrift). Horizontal scrollend ohne Leiste, in Sheets umbrechend. In Sheets (Fachwahl, „Bis wann?“) ist die Auswahl stattdessen eine 2-px-Innenumrandung: Fach in seiner Farbe (65 % Fach in Tinte) auf 12 % Fachfarbe, sonst Tinte 1 auf Kartenfarbe – invertierte Chips wirkten im Formular wie ausgegraut.

### Häkchen und Wisch-Zeile
Häkchen: 24-px-Kreis mit 1,75-px-Innenring in Tinte 3; erledigt gefüllt in Tinte 2, der Haken zeichnet sich in 240 ms per `stroke-dashoffset`, der Titel wird Tinte 3 und durchgestrichen. Abhaken als Folge: Haken zeichnen, eine Zeile, die den Filter verlässt, blendet in 160 ms aus, danach wird neu sortiert und die übrigen Zeilen gleiten in 320 ms (Feder-Kurve, FLIP) an ihren Platz. Wisch-Zeile (Aufgaben): Die Zeile folgt dem Finger nach rechts auf einer Unterlage in Schaltergrün „Erledigt“ (bzw. Tinte 3 „Wieder offen“), nach links mit Gummiband; ab der Auslöseschwelle (30 % der Breite, Weg plus Schwung) dunkelt die Unterlage um 18 % und das Icon wächst auf 1,25. Auslösen schiebt die Zeile in Wischrichtung ganz hinaus, erst dann wird umgeschaltet; Loslassen darunter federt in 320 ms zurück. `touch-action: pan-y` erhält das vertikale Scrollen.

### Sheet
iPhone: von unten, Grund als Fläche, 16 px Radius oben, bis 92 vh, Griff 36 × 5 px in Füllgrau 2, ziehbar; Einfahren 420 ms, Schließen 300 ms, beides mit der Feder-Kurve, Scrim blendet in 240 ms. iPad: 580 px breit, 22 px Radius, fährt von unten in die Mitte (480 ms, Schließen 340 ms). PC (ab 720 px Breite): zentrierter Dialog bis 540 px, rundum 16 px, erscheint aus 0,96 Skalierung und 8 px Versatz in 260 ms und geht in 160 ms. Aufgeräumt wird beim `animationend`, nicht nach fester Zeit. Beim Herunterziehen hellt der Hintergrund mit dem Weg auf und blendet beim Schließen von dort aus; nach oben gibt das Sheet nur gedämpft nach (Gummiband, höchstens etwa 40 px), solange sein Inhalt nicht selbst scrollt.

**Kopf:** dreispaltig, links „Schließen“ als Ghost-Knopf (400), in der Mitte der Titel (600 17 px) mit optionalem Untertitel, rechts frei. Gespeichert wird mit dem Hauptknopf unten im Sheet-Fuß (am PC rechtsbündig über einer Haarlinie, mit Tastenkürzel). Das ist eine bewusste Anpassung des Entwurfs „Abbrechen | Titel | Sichern“; die Bestätigung durch den Nutzer steht noch aus.

### Navigation
- **Tab-Leiste (iPhone):** fünf Spalten, Glas, 24-px-Icons, 11-px-Beschriftung, inaktiv Tinte 3, aktiv Akzent-Schrift. Noten bleibt aktiv auf Abitur und Fach-Detail.
- **Leiste oben (iPad):** siehe Layout; Zähler in der Kapsel als 18-px-Badge neben dem Wort.
- **Seitenleiste (PC):** 232 px bzw. 256 px, Haarlinie rechts, klebend. Marke oben (Logo-Zeichen mit Landepunkt, 17 px). Einträge 36 px, 8 px Radius, 15 px 500 Tinte 2 mit 18-px-Icon in Tinte 3; aktiv Kartenfarbe, Tinte 1, Icon in Akzent-Schrift. Unterpunkte (Abitur unter Noten) 32 px ohne Icon, eingerückt. Gruppe „Mehr“ mit 12-px-Label, aufklappbare Gruppe „Deine Fächer“ mit Fachpunkt und Schnitt, Konto unten. Zähler hier neutral in 12 px Tinte 3, nicht als Badge.
- **Badges (nur Tabs, iPad-Leiste, Kopf-Knöpfe, „Mehr“-Fenster):** Akzentfläche, 16 px hoch, 600 11 px, Schrift in Akzent-Schrift-auf-Akzent.

### Wochenraster
Kalender am PC und iPad: Spalte für Zeiten plus fünf Tage, Zellen mit 1-px-Haarlinien-Innenrahmen. Stunde als Zelle mit 8 px Radius, 12 % Fachfarbe, Fachname 600 13 px in Fachfarbe-Tinte, Raum 12 px. Ausfall: Füllgrau, durchgestrichen, Hinweis in Rot. Raumänderung: neuer Raum in Hinweis-Orange. EVA: Füllgrau mit kräftigem Haarlinien-Rahmen. Klausur: 1,5-px-Tinten-Innenrahmen. Laufende Stunde: 1,5-px-Ocker-Innenrahmen, Jetzt-Linie in Akzent-Schrift. Heute: Datum in Akzent-Schrift. Wochenwechsel gleitet 240 ms um 32 px.

### Heute-Liste mit Jetzt-Linie (Signatur)
Stundenzeilen `48px 32px 1fr auto` (Zeit, Kürzel, Fach und Raum, Tag), 60 px hoch, Haarlinie ab 76 px. Die laufende Stunde liegt auf dem Markerstrich, Startzeit in Akzent-Schrift, mit dem gelben „Jetzt“-Schild und einer 2-px-Fortschrittslinie in Akzent-Schrift am unteren Rand (`scaleX` = verstrichener Anteil); die Haarlinien neben ihr entfallen. Raumänderung als durchgestrichener alter Raum plus neuer Raum in Tinte 1.

### Verdeckter Abischnitt (Signatur)
Zeile in eigener Karte, 64 px: Icon-Kachel, „Abiturschnitt / Prognose aus allen Noten“, rechts eine 36-px-Fläche in Füllgrau mit drei 8-px-Punkten und Auge. Antippen deckt den Wert auf (600 22 px, Tabellenziffern) und zeigt das durchgestrichene Auge; der Zustand gilt für die Sitzung. Kartenfuß führt zum Abitur-Rechner.

### Noten-Matrix
Tabelle Fächer × Halbjahre, Zeilen 56 px mit Haarlinie oben, Werte 16 px rechtsbündig in Tabellenziffern. Laufendes Halbjahr: Kopf in Tinte 1, Spalte mit 3 % Tinte hinterlegt. Prognosen Tinte 3, nicht gewertete Halbjahre durchgestrichen, Schnitt-Spalte und Fuß 600. Ganze Zeile tippbar.

### Meter und Diagramme
- **Meter (Abitur-Blöcke):** 8 px Spur in Füllgrau, 4 px Radius; Füllung in Tinte (Schätzung: Tinte 3 bei 55 %), Mindestmarke 2 px in Tinte 3, Werte darüber 600 in Tabellenziffern, Fuß 12 px Tinte 3.
- **Lernstand (ab 0.22):** dieselbe Meter-Sprache für Klausur-Themen. In Zeilen 4 px hoch (72 px breit in Listenzeilen, 44 px in Terminzeilen) mit „3/5“ in 12 px Tinte 3 Tabellenziffern daneben; in der nächsten Prüfung 8 px über höchstens 360 px mit „1 von 3 Themen gelernt“ links und Prozent rechts. Füllung Tinte 2, komplett gelernt in `ok`-Grün, nie Akzentgelb. Ohne Themen zeigen Zeilen nichts. Im Termin-Sheet: Themen als 48-px-Zeilen mit Häkchen, erledigt durchgestrichen in Tinte 3, Entfernen-Kreuz (am PC erst bei Hover), Eingabe plus Knopf darunter.
- **Ziel-Rechner:** Stepper mit 40-px-Kreisen in Füllgrau und 34-px-Wert, Ergebnis in einer Füllgrau-Fläche mit 12 px Radius; der erforderliche Wert in Akzent-Schrift.
- **Verlauf (Fach-Detail):** eine Reihe, 2-px-Akzentlinie mit Punkten (Füllung Akzent, Rand Kartenfarbe), Prognose gestrichelt `4 5` mit hohlen Punkten, Haarlinien-Gitter, Achsen 12 px Tinte 3, Werte 600 13 px. Tooltip invertiert (Tinte als Fläche), 10 px Radius, erscheint in 120 ms.
- **Halbjahresbalken (Noten):** Balken in Füllgrau 2, nur das laufende Halbjahr in Akzent (dunkel Textmarker-Gelb); Ziellinie in Tinte 2.
- **Belastung (Kalender):** schlichte Balken in Füllgrau 2, die laufende Woche in Tinte 2, Werte 600 12 px in Tinte 1.

### Klausuren (ab 0.28)
Übersicht nach dem Muster der Übersicht-Seite: links die nächste Klausur als Karte (48-px-Fachkachel, Titel 600 20 px, rechts Countdown 600 36 px in Tabellenziffern, bei höchstens zwei Tagen in Akzent-Schrift), darunter der Lernstand und zwei Knöpfe (Hauptknopf „Lernen · n Karten“), dann „Danach“ und „Vergangen“ als Listen. Rechts (am iPhone nach der nächsten Klausur) ein kleiner Monatskalender: 40-px-Tage, Klausurtage in Füllgrau mit 6-px-Punkten in der Fachfarbe, heute auf dem Markerstrich, Monatswechsel gleitet 260 ms um 24 px. Zeilen tragen zwei schmale Balken (Karteikarten, Themen) mit Symbol und „15/53“. In der Klausur: Karteikarten, Themen, Dateien und „Von anderen“ als Listen; Zeilen mit eigenem Knopf rechts (Lernen, Übernehmen, Details), nie zwei Hauptknöpfe auf einer Seite.

### Interaktiver Lernzettel (ab 0.26)
Ein Blatt über der App wie die Notiz, aber auf Seitengrund: Abschnitte als Karten (16 px Innenabstand, 20 px zwischen Blöcken), Fuß „n Fragen dazu üben“. Merke und Beispiel in Füllgrau 1, Achtung in gemischtem Hinweis-Orange. Ab 1000 px stehen Lernstand und Inhalt links fest (300 px). Abfrage: eine Frage pro Bildschirm (600 24 px), Antworten als 56-px-Karten, Knöpfe (52 px) unten in Daumennähe; richtig und falsch gemischt in `ok`/`bad`, immer mit Haken oder Kreuz. Lernstand in der Meter-Sprache der Klausur-Themen. Code ist die einzige Stelle mit Festbreitenschrift (Schlüsselwörter 600, Kommentare Tinte 3, Texte `ok`).

**Karteikarten (ab 0.28):** Die Frage steht in einer Karte (16 px Radius, Kartenfarbe) mit kleinem Schild (Neu, Am Lernen, Wiederholung; Nochmal in gemischtem Orange) und dem Abschnitt; die Antwort erscheint in derselben Karte unter einer Haarlinie (280 ms aus 6 px). Unten drei gleich gewichtete Knöpfe (60 px): Bezeichnung 600 15 px, darunter in 12 px Tinte 3, was danach passiert, mit Kreuz in Rot, Strich in Orange, Haken in Grün – kein Hauptknopf, damit nichts vorgegeben wirkt. Karten gleiten 150 ms nach links hinaus und 260 ms von rechts herein (Zurück umgekehrt), bei weniger Bewegung nur Überblenden. Lernstand als dreiteiliger 8-px-Balken: gemeistert Tinte 2, am Lernen 34 % Tinte 2, neu Spur; alles gemeistert in `ok`-Grün; darunter eine Legende mit 8-px-Quadraten. Screenshots in weißer Fläche mit Haarlinie und 12 px Radius, höchstens in halber Pixelbreite; antippen öffnet die Bildansicht.

**Anleitung für die KI (ab 0.28):** im Hochladen-Fenster eine aufklappbare Zeile (Chevron dreht 240 ms). Darin die Art als Auswahlliste im iOS-Stil: Icon-Kachel, Titel und eine Zeile Beschreibung, die gewählte Zeile mit Haken in Akzent-Schrift (keine Fläche); darunter Schalter, Segmentschalter und ein freies Feld. „Anleitung kopieren“ ist ein normaler Knopf (der Hauptknopf bleibt „Hochladen“), danach „Kopiert“ mit Haken.

### Chat
Liste mit Avataren (Fachfarben-Mischung 22 %), ungelesen: Zeit in Akzent-Schrift plus Zähler auf Akzent. Unterhaltung mit 18-px-Blasen: fremde in Kartenfarbe, eigene hell in Füllgrau 2, dunkel in Hauptknopf-Farben (Gelb mit Schwarz). Senden-Knopf in Hauptknopf-Farben. Eingabe als 40-px-Pille. Am iPhone verschwindet die Tab-Leiste in einer offenen Unterhaltung.

**Fotos und Aufgaben (ab 0.21):** Der Bild-Knopf sitzt in der Eingabe zwischen Plus und GIF. Vor dem Senden zeigt ein Sheet die gewählten Fotos als quadratisches 3er-Raster (12 px Ecken, rundes Entfernen-Kreuz auf 55 % Schwarz), höchstens zehn. Im Verlauf ist ein Foto eine Blase ohne Innenabstand (260 px breit, höchstens 360 px hoch, Seitenverhältnis sofort reserviert, Füllgrau 1 als Platzhalter), Uhrzeit als dunkle Pille unten rechts wie beim GIF; beim Hochladen 55 % Deckkraft. Antippen öffnet die Bildansicht mit „Sichern“. Eine geteilte Aufgabe ist eine Karte wie Lernzettel und Termin: Aufgaben-Kachel in Fachfarbe mit Fachkürzel, Titel mit roter Fahne bei „wichtig“, darunter Fach und Frist; Empfänger übernehmen sie mit „In meine Aufgaben“. Eigene Karten stehen in Füllgrau 2 wie eigene Blasen, nie auf Akzentgelb.

**Profilbild und Anwesenheit (ab 0.19):** Ein Profilbild ersetzt den Anfangsbuchstaben im runden Avatar (Bild füllt den Kreis, `object-fit: cover`, Füllgrau 2 dahinter); ohne Bild bleibt die Mischung von 22 %. Größen: 26 px (Gruppen-Nachrichten, Detailspalte), 34 px (Kopfzeile, Übersicht), 40 px (Chat-Liste), 88 px (Profil, Einstellungen). Unten rechts sitzt der Anwesenheitspunkt (9–20 px je nach Avatar), freigestellt durch einen 2–4-px-Ring in der Farbe der Fläche dahinter (`--ring`, vererbt vom Behälter: Grund, Karte, Sheet-Grund oder Sheet-Karte; beim Hover die Hover-Tönung). Offline zeigt keinen Punkt. Im Einzelchat steht unter dem Namen „Online · Statusmeldung“ statt der E-Mail; in Gruppen steht das 26-px-Bild neben der letzten Nachricht einer Reihe und öffnet antippbar das Profil. Das eigene Bild oben in der Chat-Liste öffnet „Dein Status“: vier Zeilen als gruppierte Liste (Haarlinie ab dem Text, Haken in Akzent-Schrift rechts), darunter Statusmeldung mit Vorschlags-Chips und „Meldung löschen“ als Segmentschalter in voller Breite. Zuschneiden: runde 300-px-Bühne auf schwarzem Band, außerhalb des Kreises 55 % abgedunkelt sichtbar, Zoom-Regler darunter. In den Einstellungen trägt das 88-px-Bild keinen Anwesenheitspunkt, sondern unten links eine neutrale Kamera-Plakette (Füllgrau 2, Tinte); der Status steht als eigene Zeile darunter.

**The Shape-Carries-State Rule.** Anwesenheit wird durch Form und Farbe zugleich gezeigt: Online voller Kreis (Grün `ok`), Abwesend Mond (Orange `warn`, nie Marker-Gelb), Bitte nicht stören Kreis mit Querbalken (Rot `bad`), Unsichtbar leerer Ring (Tinte 3, nur für einen selbst sichtbar). Kein Punkt doppelt am selben Ort: Wo das Bild den Punkt trägt, steht daneben nur der Text.

### Felder und Schalter
- **Feld:** 44 px, 11 px Radius, Kartenfläche mit kräftiger Haarlinie, 15 px (16 px bei grobem Zeiger, damit Safari nicht zoomt), Platzhalter blass. Fokus: Rahmen in Akzent plus 3-px-Ring aus 22 % Akzent.
- **Schalter:** 46 × 28 px, Füllgrau 2 aus, Schaltergrün an. Weißer 24-px-Knopf gleitet 240 ms mit der Feder-Kurve.

### Willkommen im Stories-Stil (js/onboarding.js, Klassen `ob-`)
Der erste Bildschirm ohne Fächer, vom Nutzer festgelegt nach dem Vorbild eines App-Willkommensbildschirms (Revolut): vier Folien mit Fortschrittsbalken oben (3 px, linear, 6,5 s pro Folie), Markenzeile mit Pause-Knopf (ab 1300 px zusätzlich Vor/Zurück), großer Überschrift (32 px; iPad hoch 44 px; quer 40–52 px) und einem Satz, darunter ein lebender App-Ausschnitt aus Beispieldaten: Schnitt rollt von 1,9 auf 1,8, Wunschschnitt wandert auf 1,5, Untis-Änderungen laufen ein, eine Aufgabe wird abgehakt. Unten genau zwei Knöpfe, 52 px, 14 px Radius: „Konto erstellen“ (Hauptknopf, führt nach dem Registrieren in die Fächer-Einrichtung) und „Anmelden“ (Kartenfläche). Ist der Online-Speicher nicht erreichbar, heißen sie „Loslegen“ und „Backup importieren“; nach dem Anmelden steht kurz ein gesperrter Knopf „Deine Daten werden geladen …“. Hell = Nativ, dunkel = Graphit, alles aus den App-Tokens, Systemschrift. Querformat: links Spalte mit Text und Knöpfen, rechts der Ausschnitt auf einer Fläche (hell Füllgrau 1 mit weißen Karten; dunkel Kartenfarbe mit Karten in Füllgrau 1, damit Helleres oben liegt).
Bedienung: Tippen rechts/links, Wischen, gedrückt halten pausiert (mit Zeigerfang), Pfeiltasten, Leertaste, Pause-Knopf (WCAG 2.2.2). Pause gilt für Balken, Notenband und Abläufe im Ausschnitt; ein offenes Formular pausiert ebenfalls. Nach dem Neuzeichnen geht es auf derselben Folie weiter, der Balken ab dem alten Stand, der Ausschnitt im Endzustand.
Bewegung: Folienwechsel = Ausblenden 220 ms, Text kommt mit 14 px Versatz in Wechselrichtung (460 ms, Staffel 90/50 ms), immer nur ein Übergang, die neue Folie liegt oben. Intro nur beim ersten Öffnen: Marke steht in der Mitte, Bogen und Landepunkt erscheinen, dann rückt sie an ihren Platz – **Ausnahme von der Zwei-Kurven-Regel:** dieser eine Weg auf dem Bildschirm nutzt `cubic-bezier(0.77, 0, 0.175, 1)` (ease-in-out), 620 ms. Tippen während des Intros überspringt es. Das Notenband läuft auf Wunsch des Nutzers endlos (38/44/52 s, nahtlos), pausiert mit den Folien. Weniger Bewegung: Folien blenden erst aus, dann ein (120/180 ms), Abläufe im Ausschnitt bleiben als reine Überblendungen erhalten, das Notenband steht still.

## Do's and Don'ts

### Do:
- **Do** jede Seite aus Abschnitten bauen: Titel über der Karte, Listenkarte mit Listenzeilen; Haarlinien beginnen am Text (Standard-Einzug 60 px, Aufgaben 52 px), nicht am Kartenrand.
- **Do** den Akzent nur für Jetzt, Ziel, Countdown bei höchstens zwei Tagen, Auswahl, Zähler und Hauptaktion einsetzen; als Schrift im hellen Modus immer Tiefes Ocker `#7A6000`, im dunklen Modus `#FFD700`.
- **Do** den Hauptknopf hell schwarz mit gelber Schrift (`#111111` / `#FFD700`) und dunkel gelb mit schwarzer Schrift (`#FFD700` / `#000000`) halten.
- **Do** Hinweise (Raum, Lehrkraft) in Orange und Klausuren als neutrales Schild mit Tinten-Rahmen zeigen, damit nichts davon als Akzent gelesen wird.
- **Do** Fach- und Statusfarben mit `color-mix` in die Kartenfarbe mischen; pur nur als 8-px-Punkt.
- **Do** alle vergleichbaren Zahlen in `tabular-nums` und rechtsbündig setzen.
- **Do** den Untertitel einer Seite unter den großen Titel setzen, nie als Zeile darüber.
- **Do** den Abiturschnitt auf der Übersicht verdeckt zeigen (drei Punkte und Auge); aufgedeckt wird er nur per Tippen, groß steht er erst auf der Abitur-Seite.
- **Do** Badges nur für handlungsrelevante Zähler vergeben: offene Aufgaben, ungelesene Chats, neue Neuigkeiten. In der Seitenleiste stehen Zähler neutral in Tinte 3.
- **Do** die Übersicht immer gleich aufbauen (Heute, Als Nächstes, Abischnitt, Chats mit drei Zeilen), ohne Tageszeit-Logik.
- **Do** Neue Chat-Nachrichten unten in 260 ms aus 10 px und 0,96 aufsteigen lassen (eigene aus der rechten, andere aus der linken unteren Ecke, höchstens vier, nicht beim Laden), Hell ↔ Dunkel in 280 ms überblenden (View Transition) und die Bildansicht in 120 ms ausblenden, wie sie eingeblendet wurde.
- **Do** Bewegung mit den beiden Kurven halten: `cubic-bezier(0.23, 1, 0.32, 1)` für Zustandswechsel, `cubic-bezier(0.32, 0.72, 0, 1)` für Sheet, Seitenleiste, Segmentfeld, Schalter und Wisch-Zeile; bei `prefers-reduced-motion` nur überblenden, ohne alles global abzuschalten.

### Don't:
- **Don't** den Abiturschnitt oder andere Kennzahlen groß und unverdeckt auf die Startseite stellen; keine Kachelwand, kein Kennzahlen-Dashboard.
- **Don't** den Akzent als Kartenfläche, Hintergrund, Dekoration, Warnung oder zweite Datenreihe verwenden; gelbe Flächen gibt es nur als Hauptknopf, Badge, laufendes Halbjahr im Balkendiagramm, Jetzt-Schild und Markerstrich.
- **Don't** weiße Schrift fest auf eine Akzentfläche setzen; dort steht immer `accent-ink` (hell Weiß, dunkel Schwarz).
- **Don't** reines Textmarker-Gelb `#FFD700` als Schrift oder Linie auf Weiß verwenden; es steht nur als Fläche unter dunkler Schrift.
- **Don't** Karten mit Schatten oder Rahmen versehen; Tiefe kommt aus den Tonstufen.
- **Don't** fremde Schriften in die App holen; die Onboarding-Schriften bleiben im Onboarding.
- **Don't** Badges für Information ohne Handlungsbedarf zeigen (z. B. Anzahl der Noten oder Lernzettel).
- **Don't** Beschriftungen in gesperrten Versalien über Titel setzen; Abschnittstitel sind 20 px in gemischter Schreibweise.
- **Don't** die PC-Seite ins iPhone- oder iPad-Gerüst schrumpfen; die Gerüste wechseln, und nur-breit-sinnvolle Elemente werden ausgeblendet.
