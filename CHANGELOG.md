# Änderungen

Die aktuelle Version steht in der App unten in der Seitenleiste bzw. unter **Einstellungen**.
Bei einem Update die Nummer in `js/data.js` (`PL.VERSION`) und `sw.js` (`VERSION`) erhöhen – und in `js/data.js` bei `PL.CHANGELOG` einen kurzen Eintrag für „Was ist neu“ ergänzen.

## 0.28.0
- **Klausuren-Tab**: Neue Datei `js/klausuren.js` (`PL.views.exams`, Route `#/klausuren` und `#/klausuren/<id>`). Übersicht mit der nächsten Klausur (Countdown, Lernstand aus Karteikarten und Themen, „Lernen“), den weiteren, einem kleinen Monatskalender, Karteikarten ohne Klausur und eingeklapptem Vergangenem. Pro Klausur: Karteikarten, Themen zum Abhaken, Dateien (PDFs direkt öffnen) und Dateien von anderen fürs selbe Fach – „Übernehmen“ kopiert sie zur Klausur in die eigenen Dateien (`note.from`). Am iPhone ersetzt „Klausuren“ in der Tab-Leiste „Fächer“ (jetzt unter „Mehr“), neues Symbol `i-exam`
- **Karteikarten-System**: `PL.state.learn` speichert pro Karte `{ b, d, n, w, l, t, r, s }` (Stufe, nächste Wiederholung …); alte Einträge werden beim Lesen umgerechnet, `s` bleibt für ältere Versionen. Bewertung in drei Stufen; in der Sitzung kommt Nicht gewusst nach 3 Karten, Teilweise nach 6 wieder, ab Stufe 2 gemeistert (neu und gleich gewusst sofort). Danach 1, 3, 7, 16 Tage, gedeckelt auf den Tag vor der verknüpften Klausur. Sitzungen ohne Rundenlimit, Neues in der Reihenfolge des Zettels, „Zurück“ nimmt die letzte Bewertung zurück, Ergebnis mit „Das war schwer“
- **Abfrage-Modus**: `settings.quizMode` (`aufdecken` Standard, `antworten`). Stand als dreiteiliger Balken (gemeistert · am Lernen · neu), `note.keys` am Zettel für den Lernstand ohne die Datei zu laden
- **KI-Anleitung nach Wunsch**: `PL.study.guide(o)` baut die Anleitung aus Art (`normal`, `karten`, `quiz`, `vokabeln`, `training`), Bildern aus dem PDF (Datei statt Chat-Text, mit Regeln fürs Zuschneiden), Umfang, Sprache, Klausurtraining und einem freien Wunsch zusammen; `PL.study.GUIDE` bleibt der Standard. Im Hochladen-Fenster aufklappbar unter „Anleitung für die KI“, die Auswahl merkt sich `settings.studyGuide`
- **Bilder in Fragen**: `bild` und `antwortBild` (data:image, einzeln oder Liste) an Fragen und Aufgaben-Schritten; Screenshots in halber Pixelbreite, antippen zeigt sie groß; ist ein Screenshot viel zu breit (ganze A4-Breite am iPhone), zeigt die Karte die Textantwort mit „Als Bild zeigen“. Lange Fragen: erster Absatz groß, weitere als Angaben darunter

## 0.27.0
- **Reaktionen im Chat**: Neue Datei `js/chatreact.js` (`PL.chat.react`) und neue Tabelle `chat_reactions` mit der Funktion `pl_chat_react` (**`supabase/chat.sql` noch einmal ausführen**). Eine Reaktion pro Person und Nachricht, ein neues Emoji ersetzt das alte, dasselbe nimmt sie zurück. Am Handy/iPad Nachricht gedrückt halten (dort auch „Text kopieren“), mit der Maus der Smiley neben der Blase; „+“ öffnet alle Emojis. Antippen der Reaktion zeigt, wer reagiert hat. Live über einen eigenen Realtime-Kanal. Solange die Tabelle fehlt (`react.ready` ist false), ist nichts davon zu sehen und der Chat läuft wie bisher

## 0.26.1
- **Ausfall mit Ersatz**: Liegt zur Zeit einer ausfallenden Stunde eine Klausur, Veranstaltung oder ein anderes Fach, heißt der Eintrag in den Neuigkeiten „… statt Physik“ und trägt ein eigenes Schild; echte Ausfälle bekommen „Entfällt“. Erkannt aus Prüfungsliste, Stundenplan und Hinweistext (`insteadOf` in `feed.js`). Kommt der Ersatz erst später dazu, gilt der Eintrag wieder als neu

## 0.26.0
- **Interaktive Lernzettel**: Neues Dateiformat `.punkt` (JSON, nur Inhalte, nie HTML) und neue Datei `js/study.js` mit Einlesen/Prüfen (`PL.study.parse`), Lernansicht (`PL.study.open`, Klassen `sz-`/`sq-`) und Abfrage in Runden (Karteikarten, Auswahl, Stimmt/Stimmt nicht, Eingabe). Falsches kommt in derselben Runde noch einmal und in der nächsten zuerst
- **Lernstand**: `PL.state.learn`, Schlüssel aus der Frage selbst (bleibt bei einer verbesserten Fassung erhalten, wird nie mitgeteilt). Eine Frage sitzt nach zwei richtigen Runden in Folge. Kurzfassung `note.learn` für Dateiliste und Klausur
- **Hinzufügen**: Im Hochladen-Fenster Umschalter „Normal | Interaktiv“, Datei oder eingefügter Text, dazu eine kopierbare Anleitung für die KI (`PL.study.GUIDE`, beschreibt zugleich das Format). Filter „Interaktiv“ unter Dateien

## 0.25.0
- **Ganze Woche am iPhone**: Die Tagesansicht (`phoneDay`) ist entfernt, am iPhone erscheint dasselbe Wochenraster wie auf iPad/PC (kompaktere Maße unter `html.f-phone .tt…`).
- **Vergangene Stunden ausgegraut**: `.tt-block.past` für frühere Tage und heute beendete Stunden; `data-end` am Block und ein Minuten-Timer in `plan.js` grauen ohne Neuzeichnen nach.

## 0.24.9
- **Einstellungen ohne Kachel-Übersicht**: Ab 1000 px Breite (wenn `.set-nav` sichtbar ist) leitet `render()` in `js/app.js` `#/einstellungen` per `location.replace` auf `#/einstellungen/profil` um. Am Handy bleibt die Liste. Ohne Fenster bei „Was ist neu“

## 0.24.8
- **Ferien und Feiertage (NRW)**: Neue Datei `js/ferien.js` mit den Schulferien laut Ferienordnung NRW (2025/26 bis 2029/30, erster bis letzter Ferientag) und berechneten gesetzlichen Feiertagen (`PL.holidayOn`, `PL.ferienOn`, `PL.feiertagOn`, `PL.ferienBetween`). An diesen Tagen liefert `PL.blocksOn` keine Stunden (außer `raw` beim Bearbeiten). Anzeige: grüne Spalte im Wochenraster (`.tt-hol`), Band im Monatskalender (`.mc-day.hol`, Name am Anfang) mit Hinweis im Tagesfeld, Zeile in der iPhone-Tagesansicht, Ferien/Feiertage unter „Als Nächstes“ und `PL.holidayEmpty()` statt „kein Unterricht“. Schalter `settings.ferien` unter Einstellungen → Stundenplan. Ohne Eintrag bei „Was ist neu“

## 0.24.7
- **Hausaufgaben bis morgen**: Neuer Bereich in der Übersicht (`PL.hwGroup` in `plan.js`) mit den Unterabschnitten „Überfällig“ und dem nächsten Schultag (`nextSchoolDay()`: erster Tag mit Stunden, ohne Stundenplan morgen; Überschrift dann „Bis Montag“ usw.). „Als Nächstes“ (`PL.nextGroup`) zeigt nur noch Termine und Ausfälle, „weitere“ führt zum Kalender. Neue Klasse `.grp-sub`, Handy-Reihenfolge um `.o5` erweitert

## 0.24.6
- **Offene Hausaufgaben ohne Haken**: Neues Symbol `i-task-open` (leeres Kästchen). Genutzt für fällige Hausaufgaben in Übersicht und Stundenplan (`lessonSub`, Wochenraster, Legende), in der Tagesansicht des Kalenders (`termine.js`) und in der Suche für offene Aufgaben. `i-tasks` mit Haken bleibt für den Menüpunkt und erledigte Aufgaben

## 0.24.5
- **Badge für neue geteilte Dateien**: Neue Dateien von anderen (für alle oder direkt geteilt) zählen als ungelesen (`PL.feed.newShares()`, `isNewShare(key)`, gleicher Gelesen-Stand wie in den Neuigkeiten). Zähler an „Dateien“ in Seitenleiste, iPad-Leiste und „Mehr“ (iPhone: auch am Mehr-Reiter), blaues Badge am Reiter „Von anderen“ und Punkt an der Datei, bis man sie öffnet. `F.refreshShares()` holt nur `note_shares` und `public_files` – beim Start, alle 2 Min. und beim Zurückkehren in die App

## 0.24.4
- **Klausur aus Untis-Änderungen erkennen**: Untis liefert Prüfungsstunden im Stundenplan nicht immer als Art „Prüfung“, sondern nur als Raumwechsel/Zusatzstunde. Hat man am Tag selbst eine Klausur/Test/Abiprüfung im Fach eingetragen und Untis zeigt dort im selben Fach geänderte Stunden (`newRoom`, Zusatzstunde, `irregular`), werden diese als Prüfung angezeigt (`PL.dayItems`). `PL.eventSlot` fasst mehrere Prüfungsblöcke zu einer Spanne zusammen (z. B. „1.–4. Std.“); ohne Untis-Änderung bleibt die eigene Prüfung ohne Stunde

## 0.24.3
- **Untis auf diesem Gerät nicht verbunden**: Der Untis-Zugang liegt nur auf dem Gerät, auf dem verbunden wurde; übernommene Hausaufgaben/Klausuren kommen über das Konto trotzdem überall an. `U.elsewhere()` erkennt das (nicht verbunden, aber `untisMap` oder Einträge mit `untisId`). Dann steht über dem Stundenplan ein Hinweis mit „Hier verbinden“ und „Nicht mehr zeigen“ (gerätelokal), und der Aktualisieren-Knopf öffnet das Verbinden
- **Fix**: Bei eigenen Prüfungen ohne Stunde stand ein überflüssiges „·“ am Ende (Tageszeile, „Klausuren und Tests“, Übersicht)

## 0.24.2
- **Untis aktualisieren im Kalender**: Runder Knopf neben „Heute“ (nur mit Untis verbunden, nicht beim Bearbeiten). `U.sync` holt mit `force` die aktuelle und nächste Woche samt Klausuren/Hausaufgaben und zusätzlich die angezeigte Woche, wenn sie weiter weg liegt. Symbol dreht sich währenddessen (`.icon-btn.spin`), danach Toast mit Uhrzeit oder Untis-Fehler

## 0.24.1
- **Untis-Daten prüfen** (Einstellungen → Stundenplan & Untis, `U.debugSheet`/`U.debugText`): Text mit Abrufstand, ob die Prüfungsliste freigegeben ist (`cache.examsState`: Anzahl oder `off`), den Klausuren der nächsten 90 Tage samt zugeordnetem Fach, den eigenen Prüfungen (verknüpft oder nicht) und allem Ungewöhnlichen im Stundenplan der nächsten drei Wochen (Prüfungen, Ausfälle, Raum-/Lehrerwechsel, Hinweise). Knöpfe „Kopieren“ und „Neu abrufen“. Zum Finden, warum eine Untis-Klausur nicht ankommt

## 0.24.0
- **Klausuren aus Untis abgleichen**: Neue Untis-Klausuren werden direkt Termine, mit Uhrzeit und Raum aus Untis (`event.untis = { start, end, room }`, bei jedem Abruf aktualisiert). Steht am selben Tag schon eine eigene Prüfung (Klausur, Test, Abiprüfung) im Fach oder ohne Fach, fragt das Sheet „Klausur prüfen“ (`U.showExamConflict`, nach den Hausaufgaben-Abfragen): „Untis übernehmen“ verknüpft nur (`untisId`, `untis`) – Titel, Art, Themen und Dateien bleiben; „Nur meine behalten“ oder „Beide behalten“. Bisher wurde stillschweigend verknüpft
- **Eigene Klausuren ohne Stunde**: Nicht mit Untis verknüpfte Prüfungen färben keine Stunde mehr und haben in Listen keine Stunde/Uhrzeit (`PL.eventSlot` liefert dafür `null`); sie stehen im Stundenplan nur oben beim Tag. Verknüpfte färben die Stunde zur Untis-Uhrzeit

## 0.23.2
- **Untis-Klausuren in Untis-Orange**: Termine mit `untisId` tragen das Schild „Untis“ in der Terminliste, beim ausgewählten Tag, in der Karte „Nächste Prüfung“ und in „Klausuren und Tests“ im Stundenplan-Tab. Im Monatskalender ein oranger Punkt am Kästchen (`.mc-ev.is-untis`) und „aus Untis“ in der Legende, wenn der Monat solche Termine hat

## 0.23.1
- **Untis-Hausaufgaben in Untis-Orange**: Aufgaben mit `untisId` tragen das Schild „Untis“ (`.tag-untis`) und einen orangen Haken (`.is-untis`) auf der Übersicht („Als Nächstes“, Hausaufgaben-Karte), in der Aufgabenliste, am Hausaufgaben-Zeichen im Stundenplan, im Stunden-Sheet und in der Tageszeile des Monatskalenders. Neue Tokens `--untis`, `--untis-ink`, `--untis-soft` (hell und dunkel, unabhängig vom Farbschema)

## 0.23.0
- **Kontakte im Chat**: Umschalter „Chats | Kontakte“ über der Chat-Liste. Wer mit einem in einer Gruppe ist, wird automatisch Kontakt (`state.contacts = [{ id: user_id, email, name }]`, synchronisiert Eintrag für Eintrag) – auch wenn man die Gruppe später verlässt. Nur Einzelchats machen niemanden zum Kontakt
- **Entfernen** über das Profil („Aus Kontakten entfernen“): landet in `state.removedContacts` und kommt nicht wieder automatisch; in Gruppen sieht man die Person weiter. Im Profil eines Gruppenmitglieds geht „Als Kontakt speichern“ wieder
- **Nachricht-Knopf** neben jedem Kontakt: öffnet den bestehenden Einzelchat oder legt einen an (`C.openDirect`). Profile öffnen sich jetzt auch aus den Kontakten
- **Neuer Chat / Gruppe**: Kontakte stehen zuerst als Vorschläge („Deine Kontakte“), danach weitere Leute aus Einzelchats; entfernte Kontakte nicht
- Keine neue SQL nötig

## 0.22.0
- **Themen für Klausuren**: Im Termin-Sheet eine Themenliste (`event.topics = [{ id, text, done }]`) zum Abhaken; bei bestehenden Terminen wird sofort gespeichert. Mehrzeiliges Einfügen legt mehrere Themen an (Aufzählungszeichen werden entfernt), Entfernen lässt sich rückgängig machen. Synchronisiert Eintrag für Eintrag über die IDs
- **Lernstand**: Balken mit „3/5“ bzw. „1 von 3 Themen gelernt“ in der nächsten Prüfung, Terminliste, „Als Nächstes“, Kalender-Seitenspalte und auf der Fach-Seite; alles gelernt in Grün
- Belastungs-Statistik im Kalender (Termine und Seitenspalte) vorerst entfernt; `PL.workloadCard`/`PL.loadBars` bleiben im Code

## 0.21.0
- **Fotos im Chat**: Bild-Knopf in der Eingabe (Mediathek oder Kamera), am PC auch Einfügen (Strg V) und Hineinziehen. Vorschau vor dem Senden, höchstens 10 auf einmal; verkleinert auf 1600 px (JPEG). Gespeichert privat unter `<id>/chat/<nachricht>.jpg` im Bucket `lernzettel` und als Nachricht `kind: 'note'` mit `payload.photo` – damit gelten die vorhandenen Regeln (`pl_chat_can_read`), keine neue SQL nötig. Zählt zum eigenen Cloud-Speicher; „Für alle löschen“ und „Alles löschen“ entfernen die Datei. Ältere Versionen zeigen es als Datei-Karte
- **Aufgaben teilen**: Neuer Reiter „Aufgabe“ hinter dem Plus im Chat und Chat-Knopf im Aufgaben-Sheet. Nachricht ist Text mit `payload.task` (ältere Versionen zeigen die Textzeile); Empfänger übernehmen sie mit „In meine Aufgaben“
- Bildansicht hat einen „Sichern“-Knopf; Detailspalte am PC zeigt die letzten Fotos
- Eigene Karten (Lernzettel, Termin, Aufgabe) stehen in Füllgrau statt auf Akzentgelb

## 0.20.1
- **Fix**: Der Titel „Chat“ brach in der schmalen Chat-Liste auf dem iPad mitten im Wort um („Cha / t“). Er bleibt jetzt auf einer Zeile, notfalls mit „…“
- Doppelter Knopf „Neuer Chat“ neben dem runden Plus entfernt – das Plus macht dasselbe

## 0.20.0
- **Notizen in Dateien**: Eigene Notizen direkt in der App schreiben (Editor über die ganze Fläche, speichert von selbst kurz nach dem Tippen). Eine Notiz ist intern eine Datei (`text/markdown`, Eintrag mit `text: true`) und hat damit alles, was Dateien haben: Fach, Klausur, Cloud und Gerät, Teilen mit Personen, für alle und in Chats, Suche, Löschen
- **Ohne Titel** heißt die Notiz wie ihre erste Zeile; leere neue Notizen werden nicht angelegt. Scheitert das Speichern beim Schließen, erscheint ein Hinweis, eine neue Notiz bleibt dann offen
- **Abgleich**: `rev` im Eintrag (Stand in der Cloud) und in der lokalen Kopie (Stand auf dem Gerät). Offline Geschriebenes wird später hochgeladen, andere Geräte holen die neue Fassung beim nächsten Abgleich. Überschreiben in der Cloud = alte Fassung löschen, neue hochladen (keine neue SQL-Regel nötig). Bei gleichzeitigem Bearbeiten auf zwei Geräten gewinnt die zuletzt gespeicherte Fassung
- **Einstiege**: Plus auf der Dateien-Seite und „Hinzufügen“ im Fach fragen „Notiz schreiben“ oder „Datei hochladen“; außerdem im Hochladen-Fenster, unter „Neu eintragen“, in der Suche und in der rechten Spalte am PC. Neuer Filter „Notizen“
- **Lesen**: Notizen von anderen, aus dem Chat und Textdateien (`.txt`, `.md`) öffnen sich in einer Nur-Lesen-Ansicht statt als Download
- Der Dateityp für GoodNotes, OneNote & Co. heißt jetzt „Notiz-App“

## 0.19.0
- **Profilbild**: Unter Einstellungen → Profil & Darstellung ein Foto wählen und selbst zuschneiden (Ziehen, zwei Finger, Mausrad oder Regler; Pfeiltasten und +/−). Gespeichert als 256 × 256 JPEG in `profile_avatars`; andere laden es nur bei einer neuen Versionsnummer nach und halten es zwischengespeichert
- **Anwesenheit wie bei Discord**: Online, solange die App offen ist; abwesend im Hintergrund oder nach 10 Minuten ohne Eingabe; offline nach gut 2 Minuten ohne Meldung oder sofort beim Schließen. Von Hand: Abwesend, Bitte nicht stören (keine Chat-Hinweise in der App), Unsichtbar (die Datenbank speichert dann keine Meldungen)
- **Statusmeldung**: bis 60 Zeichen mit Vorschlägen, verschwindet auf Wunsch nach 1 Std., 4 Std. oder am Ende des Tages
- **Im Chat**: Bild und Punkt in Chat-Liste, Übersicht, Kopfzeile, Chat-Infos und rechter Spalte; im Einzelchat steht oben „Online · Statusmeldung“ statt der E-Mail; in Gruppen das Bild neben der letzten Nachricht einer Reihe, antippen öffnet das Profil mit „Nachricht schreiben“. Das eigene Bild oben in der Chat-Liste öffnet „Dein Status“
- **Sichtbarkeit**: Nur wer mit einem einen Chat teilt, sieht Bild, Anwesenheit und Statusmeldung (Row Level Security in `supabase/profile.sql`, einmal in Supabase ausführen)

## 0.18.17
- **Abiprüfung**: Wer für eine Prüfung ein anderes Fach wählt, sieht „Punkte des alten Fachs entfernt“ mit **Rückgängig** – ein versehentlicher Wechsel kostet keine eingetragenen Punkte mehr
- **Fix**: „Heute“ im Stundenplan war nach dem Blättern mit Pfeilen oder Wischen noch gut eine Sekunde ausgegraut; jetzt schaltet er sofort um. Mitten im Einrasten springt „Heute“ von der angesteuerten Woche aus zurück
- **Prüfung bei jedem Push**: Eine GitHub Action prüft die Syntax aller Skripte und ob die Version in `js/data.js` und `sw.js` übereinstimmt

## 0.18.16
- **Kalender/Stundenplan**: „Heute“ ist im aktuellen Monat bzw. in der aktuellen Woche nicht mehr unsichtbar (das ließ rechts eine leere Lücke), sondern steht ausgegraut neben den Pfeilen

## 0.18.15
- **Fix**: Beim Weiterklicken im Monatskalender (und in der Wochenansicht des Stundenplans) rutschte der Vor-Pfeil nach links, sobald „Heute“ erschien – der nächste Klick traf dann „Heute“. Der Button hält jetzt immer seinen Platz und ist nur unsichtbar, wenn man schon beim aktuellen Monat bzw. der aktuellen Woche ist

## 0.18.14
- **Belastung**: Mehrere fällige Aufgaben an einem Tag stehen als helles Zahl-Pill statt als blasse umrandete Ziffer; die Legende erklärt Punkt und Zahl („fällige Aufgaben“). Die Karte passt sich ihrer eigenen Breite an (Container Queries) und wird in der schmalen Kalenderspalte kompakter

## 0.18.13
- **Fix**: Schnelles Klicken auf die Wochenpfeile im Stundenplan stoppte alle zwei Wochen hart – der Streifen hält nur zwei Wochen vor und zurück, danach wurde die Bewegung abgebrochen und die Seite springend neu gezeichnet. Jetzt wird um die aktuelle Woche neu aufgebaut und die Bewegung an derselben Stelle mit gleichem Schwung fortgesetzt

## 0.18.12
- **Kalender**: Bei zwei Spalten steht „Belastung“ links direkt unter dem Monatskalender statt unter beiden Spalten – eine lange Liste rechts lässt links keine leere Fläche mehr

## 0.18.11
- **Kalender**: „Vergangen“ zeigt nur die letzten drei Termine, darunter „… ältere anzeigen“ – so wird die rechte Spalte bei vielen alten Klausuren nicht mehr endlos lang

## 0.18.10
- **Fix**: Im Stundenplan stand an einer Stunde mit Test (oder Abiprüfung) immer „Klausur“ – in der Wochenansicht, in der Übersicht und im Stundenfenster. Jetzt steht dort die Art des eigenen Termins; bei Prüfungen nur aus Untis wird sie aus dem Namen erkannt (Test, Lernkontrolle, Kurzarbeit)

## 0.18.9
- **Kalender**: Klausuren sind im Monatskalender und im Stundenplan kräftig in Fachfarbe gefüllt und haben einen Rahmen in Fachfarbe – Tests und Referate bleiben am Streifen links erkennbar, Abiprüfungen am hellen Rahmen

## 0.18.8
- **Kalender**: Tests und Referate sind im Monatskalender und im Stundenplan besser zu sehen – kräftigere Fachfarbe und ein Farbstreifen links. Klausuren bleiben an ihrem Rahmen erkennbar

## 0.18.7
- **Kalender**: Bei zwei Spalten (ab 1100 px) fällt „Danach“ in der Karte zur nächsten Prüfung weg – dieselben Termine stehen direkt daneben in der Liste. Am Handy bleibt es, weil die Liste dort erst unter dem Monatskalender kommt

## 0.18.6
- **Kalender**: Die Prüfungen unter „Danach“ brechen in eine neue Zeile um, statt rechts abgeschnitten zu werden – vorher war die dritte gar nicht zu sehen
- **Kalender**: Die Filter (Alle, Klausuren, Tests & Referate, Sonstiges) passen am Handy ganz in eine Zeile
- **Kalender**: Vergangene Termine zeigen den Titel auf bis zu zwei Zeilen wie die anstehenden, statt ihn mit „…“ zu kürzen
- **Monatskalender**: In schmalen Tageskästchen steht nur noch das Fachkürzel statt „IF Kla…“; die Art erkennt man an der Form

## 0.18.5
- **Fächerauswahl**: Die Leiste mit „Weiter“ klebt jetzt direkt am unteren Rand und ist deckend dunkel – darunter und daneben scheinen keine Fächer mehr durch
- Die Vorlagen heißen jetzt kurz **BWL** und **VWL** statt Betriebs- und Volkswirtschaftslehre

## 0.18.4
- **Fächerauswahl**: Lange Namen (z. B. Betriebswirtschaftslehre, Sozialwissenschaften) brechen an den Wortfugen auf bis zu drei Zeilen um, statt mit „…“ abgeschnitten zu werden. Auf schmalen Handys sind die Kacheln etwas enger, damit auch „Mathematik“ oder „Philosophie“ ganz in eine Zeile passen; unter 360 px gibt es nur eine Spalte

## 0.18.3
- **Fix**: Mit 5 Prüfungen (je 4-fach) zählte die Zulassungsregel „mind. 2 Prüfungen mit ≥ 5 Punkten“ eine Prüfung erst ab 6,25 Punkten. Jetzt zählt jede Prüfung ab 5 Punkten, egal wie viele Prüfungen
- **Fix**: Beim ersten Anmelden auf einem Gerät mit eigenen Daten hat „Daten aus meinem Konto“ am iPhone und iPad manchmal nichts geladen – das Fenster war beim Laden noch nicht ganz zu, die Frage kam danach erneut
- **Fix**: Wird für eine Abiprüfung ein anderes Fach gewählt, werden die schriftlichen und mündlichen Punkte des alten Fachs gelöscht

## 0.18.2
- **Neue Fächervorlagen**: Betriebswirtschaftslehre (BWL), Volkswirtschaftslehre (VWL), Mediendesign (MD), Außenhandel (AH) und Wirtschaftsrecht (WR)

## 0.18.1
- **Fix**: Wer angemeldet „Alles löschen“ gewählt hat (oder sich mit einem leeren Konto anmeldet), hing im Willkommen fest – dort standen nur „Konto erstellen“ und „Anmelden“. Angemeldet zeigt das Willkommen jetzt „Fächer einrichten“ und „Abmelden“

## 0.18.0
- **Farbschemata**: Unter Einstellungen → Profil & Darstellung wählt jeder eins von sechs Schemata, jeweils hell und dunkel: **Marker** (wie bisher, Schwarz und Textmarker-Gelb), **Apple** (Systemgrau und Blau), **Koralle** (warmes Papier, Stein, Koralle), **Lime** (Graphit und Neon-Lime), **Navy** (Dunkelblau und klares Blau) und **Monochrom** (nur Graustufen). Grundlage sind die Paletten aus der Inspirationssammlung. Das Schema wird mit dem Konto auf alle Geräte übertragen
- Jedes Schema zeigt sich in der Auswahl als kleine Übersicht ohne Text, im aktuellen Modus. „Was ist neu“ zeigt dieselbe Auswahl, Antippen probiert das Schema sofort aus
- Notenstufen, Hinweise, Ausfälle und Untis-Farben bleiben in allen Schemata gleich, damit sie überall dasselbe bedeuten
- Markierter Text, die Statusleisten-Farbe und der Knopf in Hinweis-Meldungen folgen jetzt dem Schema

## 0.17.0
- **Neues Design** (Branch `redesign`, siehe `DESIGN.md`): iOS-artige gruppierte Listen, Systemschrift, Palette „Marker“ (hell: Grau, weiße Karten, schwarzer Hauptknopf mit gelber Schrift; dunkel: Schwarz mit Gelb). Hinweise in Orange, Klausuren als neutrales Schild
- **Drei Gerüste**: iPhone mit Tab-Leiste unten und kompaktem Titel beim Scrollen; iPad mit den fünf Bereichen als Leiste oben und ausklappbarer Seitenleiste; PC mit Seitenleiste links. Plus-Knopf jetzt rechts im Seitenkopf
- **Übersicht** immer gleich: Heute (laufende Stunde mit Jetzt-Linie), Als Nächstes, Chats (so viele, wie passen), verdeckter Abischnitt. Kennzahlen und Diagramme sind auf die Seiten Noten und Abitur gewandert
- **Noten**: Tabelle Fach × Halbjahr (breit) bzw. Leistungs- und Grundkurse pro Halbjahr (iPhone), Umschalter Fächer | Abitur; **Fach** mit Verlauf und Halbjahresnote; **Abitur** mit Meter für Block I/II, Ziel-Rechner mit Plus/Minus, bearbeitbarer Halbjahrestabelle
- **Kalender**: am iPhone Tagesleiste mit den Stunden des Tages, am iPad/PC Wochenraster mit Seitenspalte (Klausuren mit Countdown, Belastung)
- **Aufgaben**: nach Tagen gruppiert (Heute, Morgen, Übermorgen, In 3 Tagen …), Fach im Eintragen-Fenster mit Umrandung markiert, Fenster am iPad breiter, Filter nach Fach, Abhaken per Tippen oder Wischen nach rechts, wichtige Aufgaben mit Fahne
- **Willkommen im Stories-Stil**: vier Folien mit lebenden App-Ausschnitten, unten „Konto erstellen“ und „Anmelden“
- Fenster mit Kopf „Schließen | Titel“, Bewegungen mit zwei Kurven, bei „Weniger Bewegung“ nur Überblenden
- Testmodus `?frisch`: startet leer im Willkommen und speichert nichts

## 0.16.4
- **Stundenplan-Design wählbar**: Beim Bearbeiten des Stundenplans zwischen A (Fächer in ihrer Farbe, wie bisher) und B (Fächer grau, Fachfarbe nur als Streifen links) wählen. In B fallen Ausfälle, Klausuren und Vertretungen aus Untis deutlich mehr auf

## 0.16.0
- **Komplett neues Design** nach Vorbildern aus Shopify, Steep, Cal.com, Craft, NotebookLM, Miro, WorkOS, Motion und Wise:
  - Farben: ruhige, leicht warme Grautöne, Karten als zarte Flächen statt mit Rand, Orange (Farbe des Landepunkts im App-Icon) nur noch als Akzent. Dunkel: fast Schwarz mit abgestuften Flächen
  - Schrift: Geist in ruhigeren Stärken, dazu Geist Mono für Zahlen, Kürzel und Uhrzeiten
  - Noten-Abzeichen, Schilder und Countdowns als zarte Farbflächen mit dunkler Schrift (besser lesbar, auch Gelb)
  - Umschalter wie bei Wise: helles Feld auf grauer Spur
- **Für jedes Gerät eigenes Gerüst**:
  - iPhone: schwebende Tab-Leiste mit Namen unter den Symbolen, die beim Runterscrollen schrumpft (wie unter iOS 26). Der Plus-Knopf rechts daneben ist orange wie der Landepunkt. „Mehr“ mit Suche und farbigen Symbolen wie in den iOS-Einstellungen
  - iPad hochkant: schmale Icon-Leiste, die sich als ganze Seitenleiste über den Inhalt aufklappen lässt
  - Computer: Seitenleiste mit Gruppen (Schule, Austausch) und deinen Fächern samt Schnitt, einklappbar zur Icon-Leiste. Der Inhalt liegt in einem schwebenden Bereich mit Kopfzeile (Pfad, Suche, Neuigkeiten, Hell/Dunkel)
- **Neue Übersicht**:
  - Kennzahlen oben: Abiturschnitt, Notenschnitt mit Verlaufslinie und Veränderung zum letzten Halbjahr, offene Aufgaben, nächste Klausur
  - Abiturschnitt als große Zahl mit Fortschritt bis 900 Punkte und dem **Wunschschnitt als gestrichelte Linie**
  - Notenschnitt pro Halbjahr als Balken, aktuelles Halbjahr dunkel, Ziel gestrichelt
  - **Als Nächstes**: Termine und fällige Aufgaben der nächsten 7 Tage nach Tagen, Aufgaben direkt abhaken
  - Heute: Stundenplan mit Jetzt-Linie und Fortschritt der laufenden Stunde
  - **Einrichtung als Zeitleiste** (wie bei Wise): Prüfungsfächer, Stundenplan, erste Note, Konto – verschwindet, wenn alles erledigt ist
  - Hinweis, wenn Beispieldaten aktiv sind, mit „Eigene Daten anlegen“
- **Eintragen**: Der Plus-Knopf fragt „Was möchtest du eintragen?“ (Note, Hausaufgabe, Termin, Datei, Stunde). Am Computer zusätzlich eine Eintragen-Leiste auf der Übersicht
- **Fenster für Note und Hausaufgabe** am Computer in zwei Spalten: links Punkte bzw. Aufgabe, rechts Fach, Halbjahr, Art usw. (wie bei Motion)
- **Suche** mit Strg K (Mac: ⌘ K) oder „/“: Seiten, Fächer, Aufgaben, Termine, Dateien, Chats und Befehle. Tastenkürzel N (Note), H (Hausaufgabe), T (Termin), D (Datei), Strg ↵ speichert im offenen Fenster
- **Fächer**: Karten mit großem Schnitt, Balken pro Halbjahr in Fachfarbe (aktuelles Halbjahr kräftig, Prognose schraffiert) und der nächsten Klausur
- **Abitur**: Zulassung & Bestehen als Zeitleiste; der Wunschschnitt im Ziel-Rechner wird gespeichert
- **Aufgaben** nach Tagen mit Tageskacheln (wie im Craft-Kalender)
- **Kalender**: Jetzt-Linie in der heutigen Spalte, Stunden als zarte Flächen in Fachfarbe
- **Einstellungen** als Übersicht mit Suche (wie bei Cal.com), jeder Bereich als eigene Seite; am Computer mit Navigation links. Neu: Übersicht der Tastenkürzel
- **Ohne Update-Fenster**: Dieses Update öffnet kein „Was ist neu“-Fenster, der Eintrag steht nur unter „Was ist neu“ (`silent: true` in `PL.CHANGELOG`). Updates ohne eigenen Eintrag zeigen ebenfalls kein Fenster mehr (bisher kam dann noch einmal der letzte Eintrag)

## 0.15.0
- **Neuer Look** nach Vorbildern aus echten Apps (Apple Card, Pocket Casts, Revolut):
  - Farben: Orange statt Lila als Akzent, neutrales Grau als Hintergrund (dunkel: fast Schwarz), keine Verläufe mehr
  - Schrift: Geist statt Manrope und Bricolage Grotesque, Überschriften sehr fett
  - Karten flach ohne Schatten, Knöpfe als Pillen, Hauptknopf schwarz (dunkel: weiß), Umschalter als Pillen mit schwarzer Auswahl
  - Abiturschnitt als normale Karte mit großer Zahl und orangem Ring statt Lila-Verlauf
  - Chat: eigene Nachrichten und Senden-Knopf schwarz bzw. weiß
- **Tab-Leiste** (mobil): schwebt als Pille über der Seite, der Plus-Knopf sitzt rund daneben. Bei mehr als fünf Reitern nur Icons
- **Onboarding**: großer Titel links, grauer Untertitel, breite Knöpfe unten; in der Einrichtung Zurück-Pfeil oben statt „Zurück“/„Abbrechen“ unten
- **App-Icon**: schwarz mit weißer Punkt-Flugbahn und orangem Landepunkt (auf dem Home-Bildschirm erst nach erneutem Hinzufügen)

## 0.14.0
- **GIFs im Chat**: Neben dem Eingabefeld gibt es einen „GIF“-Knopf. Dort GIFs suchen (mit Schnellwörtern wie „Danke“, „Haha“, „Prüfung“) oder die beliebtesten ansehen und mit einem Tipp senden
  - Braucht einen kostenlosen GIPHY-Schlüssel in `js/config.js` (`giphyKey`, siehe SYNC-EINRICHTEN.md → „GIFs im Chat“). In Supabase muss nichts geändert werden
  - Ein GIF wird als Nachricht mit dem Link gespeichert: ältere App-Versionen zeigen den Link, und ein eingefügter GIPHY-/Tenor-Link wird auch als GIF angezeigt
- **Was ist neu**: Nach einem Update erscheint beim ersten Öffnen einmal eine kurze Übersicht der Änderungen – einmal pro Konto, also nicht auf jedem Gerät neu. Neue Nutzer sehen sie nicht. Unter **Einstellungen** ganz unten lässt sie sich wieder öffnen
- **Begrüßung**: Auf der Übersicht steht statt „Hey, …“ jetzt die Begrüßung nach Tageszeit („Guten Morgen“, „Hallo“, „Guten Abend“, „Gute Nacht“) mit deinem Vornamen. Darüber steht das Datum
- **iPhone-Widget** (über Scriptable): Abischnitt, Termine, Aufgaben und ein Stundenplan-Widget, siehe `widget/WIDGET-EINRICHTEN.md`

## 0.13.0
- **OneNote-Seite an Hausaufgaben**: Beim Eintragen oder Bearbeiten einer Hausaufgabe lässt sich ein Link zu einer OneNote-Seite einfügen (in OneNote: Seite rechts anklicken bzw. gedrückt halten → „Link zu Seite kopieren“). Das OneNote-Symbol an der Aufgabe öffnet die Seite direkt in der OneNote-App, in der Aufgabe gibt es auch „Im Browser“
- Die OneNote-Verknüpfung pro Fach ist wieder raus: keine OneNote-Karte im Fach, keine Microsoft-Anmeldung, keine OneNote-Seiten in den Neuigkeiten. `microsoft` in `js/config.js` und Schritt 8 in SYNC-EINRICHTEN.md werden nicht mehr gebraucht
- Schon gespeicherte Seiten (HTML) bei den Dateien öffnen sich weiter in der App

## 0.12.0
- **Termine neu gestaltet** – auf einen Blick sehen, wann welche Prüfung ansteht:
  - **Nächste Prüfung** groß oben: Fach, Tag, Stunde, Uhrzeit, Raum und ein Countdown in Tagen. Darunter die nächsten drei Prüfungen
  - **Monatskalender** mit KW: jede Prüfung als Kästchen in Fachfarbe. Klausuren haben einen gelben, Abiprüfungen einen lila Rand, Tests und Referate sind heller, Sonstiges ist nur umrandet. Monate per Pfeil, Wischen oder Pfeiltasten wechseln
  - Tippen auf einen Tag zeigt seine Termine und fällige Hausaufgaben. Von dort lässt sich direkt ein Termin an diesem Tag eintragen
  - **Liste nach Monaten** mit Wochentag, Stunde, Uhrzeit, Raum und Anzahl der Dateien zur Klausur. Filter: Alle, Klausuren, Tests & Referate, Sonstiges
  - Vergangene Termine sind eingeklappt
- **Stundenplan**: Termine der Woche stehen in einer eigenen Zeile über den Stunden – auch Referate und Termine ohne passende Stunde
- Im Termin steht oben, wann genau er ist (Tag, Stunde, Uhrzeit, Raum, Countdown)
- Die Übersicht zeigt Termine im gleichen neuen Stil

## 0.11.0
- **Belastung**: Neue Statistik auf der Übersicht (nächste 6 Wochen) und oben bei den Terminen (nächste 8 Wochen). Jeder Tag ist ein Kästchen, das umso kräftiger gefärbt ist, je mehr ansteht – so siehst du stressige Wochen früh
- Gezählt werden Abiprüfungen (4), Klausuren (3), Tests und Referate (je 2) und offene Aufgaben (je 1). Jede Woche bekommt eine Stufe: frei, ruhig, normal, viel oder stressig
- Oben: stressigste Woche, Anzahl Klausuren, volle Wochen und Wochen ohne Prüfung
- Tippen auf einen Tag mit Termin öffnet den Termin

## 0.10.0
- **OneNote-Verknüpfung**: Bei jedem Fach einen Abschnitt aus OneNote verknüpfen, z. B. aus dem Kursnotizbuch im Team, und mit einem Tipp in der OneNote-App oder im Browser öffnen
- Ohne Anmeldung: Link zum Abschnitt einfügen („Link zu Abschnitt kopieren“ in OneNote)
- **Mit dem Schulkonto angemeldet** (Einstellungen → OneNote):
  - Abschnitt aus einer Liste wählen (eigene Notizbücher und die deiner Teams). Was zum Fach passt, steht oben
  - Die **Seiten des Abschnitts** stehen direkt im Fach, die zuletzt geänderten zuerst
  - **Neue Seiten** (z. B. von Lehrkräften in der Inhaltsbibliothek) erscheinen in den **Neuigkeiten**
  - Eine Seite **hier ansehen** oder **bei den Dateien speichern** (mit Bildern, ohne Stift-Handschrift)
- Gespeicherte Seiten (HTML) öffnen sich in der App statt als Download
- Einrichtung: SYNC-EINRICHTEN.md, Schritt 8 (App-Registrierung bei Microsoft). Vielleicht muss die IT der Schule die App einmal freigeben

## 0.9.1
- **Synchronisierung repariert**: Ein Gerät mit altem Stand (z. B. das iPad nach Änderungen am PC) konnte beim Öffnen seinen veralteten Stand hochladen und damit die neuen Daten überschreiben. Jetzt werden die Stände **zusammengeführt** – Änderungen von beiden Geräten bleiben erhalten (neue/geänderte/gelöschte Noten, Fächer, Termine, Aufgaben, Dateien, Einstellungen). Nur wenn dasselbe Feld auf beiden Geräten verschieden geändert wurde, gilt die neuere Änderung
- Hochgeladen wird nur noch, wenn im Konto kein neuerer Stand liegt – sonst holt die App ihn zuerst ab und führt zusammen (auch wenn zwei Geräte gleichzeitig speichern)
- Änderungen, die genau während des Hochladens gemacht werden, gehen nicht mehr verloren
- Untis-Hausaufgaben/Klausuren, die zwei Geräte gleichzeitig übernehmen, erscheinen nicht doppelt

## 0.9.0
- **Lernzettel heißt jetzt „Dateien“** (alte Links auf `#/lernzettel` funktionieren weiter)
- Für jede Datei festlegen: **Fach**, **Klausur** (passend zum Fach, kommende zuerst) und ob sie **für alle geteilt** wird – beim Hochladen oder später in den Details
- **Für alle teilen**: Alle mit einem Konto in Punktlandung sehen die Datei unter „Von anderen“ (mit Fach und Klausur) und in den Neuigkeiten. Einzelne Personen gehen weiter über „An Personen“
- Dateien von anderen lassen sich aus der eigenen Liste ausblenden
- Filter „Zu Klausuren“ und „Geteilt“; Klausuren stehen als Schild an der Datei
- Im Klausurtermin stehen die zugeordneten Dateien, mit „Datei hinzufügen“ direkt für diese Klausur hochladen
- Dafür einmal `supabase/lernzettel.sql` in Supabase neu ausführen (neue Tabelle `public_files`)

## 0.8.1
- **Passwort ändern**: Unter Einstellungen → Konto & Synchronisierung. Zur Sicherheit wird zuerst das aktuelle Passwort abgefragt, das neue gibst du zweimal ein
- Aktuelles Passwort vergessen? Von dort aus lässt sich direkt ein Link zum Zurücksetzen schicken

## 0.8.0
- **Neuigkeiten**: Alles Neue an einem Ort – über die Glocke auf der Übersicht, die Karte „Neuigkeiten“ oder (am PC) in der Seitenleiste. Der Zähler hängt am Reiter „Übersicht“
- **Dateien aus Untis**: Lernzettel und Arbeitsblätter, die Lehrkräfte an Hausaufgaben oder Mitteilungen hängen, lassen sich direkt öffnen oder mit einem Tipp **als Lernzettel** im passenden Fach speichern
- Außerdem im Feed: neue **Hausaufgaben** (mit ganzem Text, Fälligkeit und Lehrkraft), **Mitteilungen** aus Untis, **Nachrichten des Tages**, neue oder verschobene **Klausuren**, **Ausfälle, Raumänderungen, Vertretungen und EVA** der nächsten Tage und Zettel, die Freunde mit dir teilen
- Filter: Alle, Dateien, Hausaufgaben, Mitteilungen, Klausuren & Ausfälle; „Alle gelesen“ und Aktualisieren
- Mitteilungen werden erst beim Antippen ganz geladen – erst dann sind sie auch in Untis gelesen
- Die Neuigkeiten liegen nur auf diesem Gerät (wie die Untis-Zugangsdaten)
- Die Supabase-Funktion `untis` muss dafür einmal neu eingefügt werden (SYNC-EINRICHTEN.md, Schritt 7)

## 0.7.4
- Kalender: Wochen durch **Wischen** wechseln (nach links = nächste Woche, nach rechts = vorherige), mit kurzer Schiebe-Animation
- Am PC gehen auch die Pfeiltasten ← →

## 0.7.3
- Klausuren richtig im Kalender: Sie werden an die Klausurstunden aus Untis gehängt (meist ein anderer Raum), nicht mehr an die normale Stunde des Fachs
- Stunden, die laut Untis an dem Tag gar nicht stattfinden (z. B. in Klausurwochen), werden ausgeblendet – selbst ergänzte Stunden bleiben
- Zusätzliche Termine aus Untis (z. B. Stufenversammlung) sind grün als Änderung markiert

## 0.7.2
- Kalender übersichtlicher: Stunden sind neutral, die Fachfarbe steht nur noch als Streifen am linken Rand – so fallen Entfall (rot), Änderungen (grün), EVA und Klausuren (gelb) sofort auf

## 0.7.1
- Behoben: Nach dem Update auf 0.7.0 blieb die App leer, wenn noch Untis-Daten von vorher gespeichert waren
- Ein Fehler in der Untis-Anzeige kann die App nicht mehr komplett leer machen; im schlimmsten Fall erscheint eine Meldung mit „Neu laden“

## 0.7.0
- **Kalender mit Ansicht- und Bearbeiten-Modus**: Normal siehst du die Woche mit allen Änderungen und tippst eine Stunde für Details an (Raum, Lehrkraft, Klausur, fällige Hausaufgaben). Über „Bearbeiten“ änderst du den festen Stundenplan, mit „Fertig“ geht es zurück
- Farben wie in Untis: **Entfall rot**, **Raum- und Lehreränderung grün**, **EVA grün gestrichelt** mit durchgestrichenem Lehrerkürzel, **Klausuren gelb**
- Fällt eine Stunde für eine Klausur aus, stehen beide nebeneinander (Klausur links, ausfallende Stunde rechts)
- Ändert sich nur eine Stunde einer Doppelstunde, wird sie geteilt angezeigt
- Lehrerkürzel aus Untis, Vertretungen mit neuem und durchgestrichenem altem Kürzel
- Zusätzliche Termine aus Untis (z. B. Stufenversammlung) erscheinen im Kalender
- Fällige Hausaufgaben sind an der Stunde markiert
- Hausaufgabe aus Untis, aber du hast selbst schon eine eingetragen? Die App fragt, welche stimmt: Untis-Version, deine oder beide
- Legende unter dem Kalender
- Die Supabase-Funktion `untis` muss dafür einmal neu eingefügt werden (SYNC-EINRICHTEN.md, Schritt 7)

## 0.6.0
- **Klausuren aus Untis** landen automatisch bei den Terminen (mit Countdown); verschiebt Untis eine Klausur, zieht der Termin mit
- **Hausaufgaben aus Untis** landen automatisch bei den Aufgaben
- Beides lässt sich unter Einstellungen → Stundenplan einzeln ausschalten; was du löschst, kommt nicht wieder
- **EVA** (eigenverantwortliches Arbeiten) wird im Stundenplan und in der Übersicht angezeigt, dazu Hinweise aus Untis
- Die Supabase-Funktion `untis` muss dafür einmal neu eingefügt werden (SYNC-EINRICHTEN.md, Schritt 7)

## 0.5.2
- Untis-Import zuverlässiger: Der feste Stundenplan wird aus sechs Wochen nach Mehrheit erkannt – Klausuren, Vertretungen und Wochen mit vielen Änderungen bringen ihn nicht mehr durcheinander (z. B. fehlte vorher eine Stunde oder wurde fälschlich als A/B-Stunde eingetragen)
- Im Untis-Fenster steht, welche Stunden nicht übernommen wurden und warum
- Bei zwei Fächern in derselben Stunde gewinnt das, das häufiger vorkommt

## 0.5.1
- Untis verbinden per **QR-Code scannen**: Kamera auf den Code in WebUntis halten (Profil → Freigaben → Zugriff über Untis Mobile) – alles füllt sich aus und der Stundenplan lädt sofort
- Geht auch mit einem Foto oder Screenshot vom QR-Code
- Felder zum selbst Eintragen sind unter „Oder selbst eintragen“ eingeklappt

## 0.5.0
- **Untis**: Unter Einstellungen → Stundenplan mit WebUntis verbinden – per Link aus dem QR-Code (Schlüssel, geht auch mit Schulkonto) oder mit Passwort
- Stundenplan, Räume und Stundenzeiten werden übernommen; A/B-Wochen werden erkannt; Untis-Fächer lassen sich eigenen Fächern zuordnen oder neu anlegen
- Ausfälle („Entfällt“) und Raumänderungen erscheinen im Kalender und in der Übersicht; „Nächste Stunde“ bei Hausaufgaben überspringt ausfallende Stunden
- Zugangsdaten bleiben nur auf dem Gerät (nicht im Konto, nicht im Backup)
- Einmalig die Supabase-Funktion `untis` einrichten (siehe SYNC-EINRICHTEN.md, Schritt 7)

## 0.4.3
- Fächer in Fenstern (z. B. „Neue Hausaufgabe“, „Note eintragen“) stehen jetzt in mehreren Zeilen untereinander – alle sofort antippbar, kein seitliches Wischen mehr nötig

## 0.4.2
- Fächer in „Neue Hausaufgabe“ lassen sich auf iPhone/iPad wieder seitlich durchwischen (die Zoom-Sperre hat das Wischen blockiert)
- Seitliches Wischen im Fenster schließt es nicht mehr versehentlich

## 0.4.1
- Fenster (z. B. „Neue Hausaufgabe“) lassen sich auf iPhone/iPad nicht mehr seitlich verschieben – Wischen über die Fächer scrollt nur noch die Fächer
- Datumsfeld ragt auf iPhone/iPad nicht mehr über den Fensterrand hinaus
- Kein Zoomen mehr mit zwei Fingern oder Doppeltippen
- Kein automatisches Reinzoomen mehr beim Antippen eines Eingabefelds (die App bleibt in der richtigen Größe)

## 0.4.0
- **Chat** mit Freunden: Einzelchats und Gruppen (z. B. „Mathe-LK“), neuer Punkt „Chat“ in der Navigation mit Zähler für ungelesene Nachrichten
- Nachrichten kommen live an; Hinweis unten, wenn in einem anderen Chat etwas Neues ankommt
- Über **+** im Chat einen **Lernzettel** (alle im Chat können ihn öffnen und sichern) oder einen **Klausurtermin** schicken – Freunde übernehmen ihn mit einem Tipp in ihren Kalender
- Termine auch aus dem Termin-Fenster und Lernzettel aus „Teilen“ direkt an einen Chat senden
- Gruppen umbenennen, Leute hinzufügen, Gruppe verlassen; eigene Nachrichten für alle löschen
- Einmalig `supabase/chat.sql` in Supabase ausführen (siehe SYNC-EINRICHTEN.md, Schritt 6)

## 0.3.3
- iPad/Web-App: Seitenleiste und Inhalt beginnen unter der Statusleiste und sind oben nicht mehr verschwommen

## 0.3.2
- Web-App auf dem Home-Bildschirm heißt jetzt „Punktlandung“ (statt z. B. „Übersicht · Punktlandung“)
- App-Symbol wird beim Hinzufügen zum Home-Bildschirm richtig übernommen (kein Buchstaben-Symbol mehr)

## 0.3.1
- Speicheranzeige kompakt: kleine Wolke mit Prozentwert oben auf der Lernzettel-Seite, Details beim Antippen
- Alle Speicherwerte in Prozent (MB klein darunter)
- Einstellungen: nur noch eine Zeile für den Lernzettel-Speicher
- Dateisymbole in den typischen Farben mit Kürzel: PDF rot, Word blau, Excel grün, PowerPoint orange, ZIP gelb, Bilder, Audio, Video, E-Books, Notizen, Text, Code u. a.

## 0.3.0
- **Lernzettel**: Fotos, PDFs und andere Dateien hochladen – pro Fach und auf der neuen Seite „Lernzettel“
- Speichern wahlweise in der Cloud, nur auf diesem Gerät oder beides; jederzeit umstellbar (z. B. aus der Cloud nehmen und nur lokal behalten, wenn der Platz knapp wird)
- Anzeige, wo ein Zettel liegt: Cloud, dieses Gerät, weitere Geräte
- Speicheranzeige: eigene Cloud (250 MB), alle zusammen (1 GB) und dieses Gerät
- Fotos werden beim Hochladen verkleinert (max. 2000 px, spart meist 80–90 %)
- **Teilen** per E-Mail-Adresse mit Freunden, die ein Konto haben; „Mit mir geteilt“ mit Offline-Kopie
- Einmalig `supabase/lernzettel.sql` in Supabase ausführen (siehe SYNC-EINRICHTEN.md)

## 0.2.3
- Updates kommen in der installierten Web-App zuverlässig an: Dateien werden nicht mehr bis zu 10 Min. aus dem Browser-Cache genommen
- Beim Zurückholen der App wird nach einer neuen Version gesucht und danach automatisch einmal neu geladen (nicht, solange ein Fenster offen ist)

## 0.2.2
- Größerer Knopf „Hausaufgabe eintragen“ in der Übersicht und unter Aufgaben
- Fach der aktuellen Stunde (oder der gerade beendeten – bis 20 Min. danach bzw. bis die nächste eigene Stunde beginnt) wird automatisch ausgewählt
- Fälligkeit „Nächste Stunde“ ist vorausgewählt, dazu „Übernächste Stunde“; darunter steht klein, wann die Stunde ist
- „Morgen“ und „In 1 Woche“ entfernt (eigenes Datum geht weiter über das Datumsfeld)

## 0.2.1
- Noch nicht ausgefüllte Halbjahre sind in Block I und bei den Fächern nur grau und leer (keine Prognose-Zahlen mehr)

## 0.2.0
- **Stundenplan** mit Wochenansicht, Doppelstunden, Räumen und A/B-Wochen
- Stundenzeiten in den Einstellungen anpassbar
- **Hausaufgaben** mit Fälligkeit („Nächste Stunde“, „Morgen“, „In 1 Woche“), Markierung als wichtig und Abhaken
- Übersicht zeigt den Stundenplan für heute bzw. morgen und offene Hausaufgaben
- Termine sind jetzt Teil des Kalenders
- Schwebender +-Knopf, der zur aktuellen Seite passt
- Versionsnummer wird angezeigt

## 0.1.2
- Datei importieren direkt auf dem Startbildschirm

## 0.1.1
- Konto & Synchronisierung über Supabase

## 0.1.0
- Erste Version: Noten, Fächer, Abitur-Rechner, Termine, Offline-App
