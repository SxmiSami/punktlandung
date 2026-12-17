/* Statische Daten: Farben, Fächervorlagen, Notentabelle */
window.PL = window.PL || {};

/* App-Version – bei jedem Update erhöhen (und in sw.js anpassen) */
PL.VERSION = '0.28.0';

/* „Was ist neu“ – erscheint nach einem Update einmal pro Konto (neueste Version zuerst).
   Bei einem Update hier einen Eintrag ergänzen (kurz, für alle verständlich). link = optional
   silent: true = nach dem Update kein Fenster, der Eintrag steht nur unter „Was ist neu“ */
PL.CHANGELOG = [
  { v: '0.28.0', items: [
    { icon: 'exam', title: 'Klausuren auf einen Blick', text: 'Der neue Bereich „Klausuren“ zeigt alle Klausuren und Tests mit Countdown, kleinem Kalender und Lernstand. Tipp eine an: Dort liegen deine Lernzettel, PDFs und Themen – und Dateien, die andere fürs selbe Fach teilen, übernimmst du mit einem Tipp. Fächer findest du jetzt unter „Mehr“.' },
  ] },
  { v: '0.27.0', items: [
    { icon: 'smile', title: 'Mit Emojis reagieren', text: 'Halt im Chat eine Nachricht gedrückt und wähl ein Emoji. Am Computer nimmst du den Smiley neben der Nachricht. Tipp auf eine Reaktion, um zu sehen, von wem sie ist.' },
  ] },
  { v: '0.26.1', items: [
    { icon: 'alert', title: 'Ausfall oder doch Klausur?', text: 'Fällt ein Fach aus, weil du stattdessen eine Klausur schreibst oder eine Versammlung ist, steht das jetzt klar in den Neuigkeiten – zum Beispiel „Klausur in Mathe statt Physik“.' },
  ] },
  { v: '0.26.0', items: [
    { icon: 'cards', title: 'Interaktive Lernzettel', text: 'Lernzettel können dich jetzt abfragen. Die App merkt sich, welche Fragen sitzen, und bringt deine Schwächen zuerst. Beim Hochladen wählst du „Interaktiv“.' },
    { icon: 'chat', title: 'Aus deinem PDF gemacht', text: 'Kopier dort die Anleitung, schick sie mit deinem PDF an eine KI wie Claude oder ChatGPT und füg die Antwort in der App ein.' },
  ] },
  { v: '0.25.0', items: [
    { icon: 'calendar', title: 'Ganze Woche am iPhone', text: 'Der Stundenplan zeigt am iPhone jetzt die ganze Woche auf einen Blick – wie bei Untis. Wische zur Seite für die nächste Woche.' },
    { icon: 'clock', title: 'Vorbei ist grau', text: 'Stunden, die schon vorbei sind, werden im Stundenplan ausgegraut. So siehst du sofort, was heute noch kommt.' },
  ] },
  { v: '0.24.9', silent: true, items: [
    { icon: 'settings', title: 'Einstellungen direkt geöffnet', text: 'Am Computer und iPad öffnen die Einstellungen jetzt gleich mit der Seitenleiste – ohne Umweg über die Kachel-Übersicht.' },
  ] },
  { v: '0.24.8', silent: true, items: [
    { icon: 'sun', title: 'Ferien und Feiertage', text: 'Der Kalender zeigt jetzt die Schulferien und Feiertage in NRW – im Stundenplan, im Monatskalender und unter „Als Nächstes“. An diesen Tagen steht kein Unterricht im Plan. Abschalten kannst du das unter Einstellungen → Stundenplan.' },
  ] },
  { v: '0.24.7', items: [
    { icon: 'tasks', title: 'Hausaufgaben bis morgen', text: 'Die Übersicht zeigt deine Hausaufgaben jetzt in einem eigenen Bereich „Bis morgen“: oben, was überfällig ist, darunter, was zum nächsten Schultag fällig ist. Freitags siehst du schon die Aufgaben für Montag.' },
  ] },
  { v: '0.24.6', silent: true, items: [
    { icon: 'tasks', title: 'Offene Hausaufgaben ohne Haken', text: 'Im Kalender, im Stundenplan und auf der Übersicht zeigen offene Hausaufgaben jetzt ein leeres Kästchen statt eines Hakens – so sieht nichts mehr erledigt aus, was noch zu tun ist.' },
  ] },
  { v: '0.24.5', items: [
    { icon: 'bell', title: 'Neue geteilte Dateien sofort sehen', text: 'Teilt jemand eine Datei für alle oder mit dir, zeigt „Dateien“ jetzt ein Badge mit der Anzahl, und die neue Datei hat einen Punkt, bis du sie öffnest. Die App schaut alle zwei Minuten nach.' },
  ] },
  { v: '0.24.4', items: [
    { icon: 'calendar', title: 'Klausuren aus Untis im Stundenplan', text: 'Hast du eine Klausur eingetragen und Untis verlegt an dem Tag Stunden im Fach in einen anderen Raum oder setzt Zusatzstunden an, erscheinen diese Stunden jetzt als Klausur – mit der ganzen Zeitspanne, z. B. 1.–4. Stunde.' },
  ] },
  { v: '0.24.3', items: [
    { icon: 'alert', title: 'Untis auf jedem Gerät verbinden', text: 'Ist Untis auf einem anderen Gerät verbunden, aber nicht auf diesem, sagt dir der Kalender das jetzt. Ausfälle, Raumänderungen und Prüfungsstunden siehst du nur auf Geräten, auf denen Untis verbunden ist.' },
  ] },
  { v: '0.24.2', items: [
    { icon: 'refresh', title: 'Untis im Kalender aktualisieren', text: 'Neben „Heute“ im Kalender holt ein Knopf sofort alles neu aus Untis – auch die Woche, die du gerade ansiehst. Danach siehst du, wann zuletzt abgerufen wurde.' },
  ] },
  { v: '0.24.1', items: [
    { icon: 'info', title: 'Untis-Daten prüfen', text: 'Unter Einstellungen → Stundenplan & Untis siehst du jetzt, was Untis der App an Klausuren und Änderungen liefert. Fehlt etwas, kannst du es kopieren und weitergeben.' },
  ] },
  { v: '0.24.0', items: [
    { icon: 'calendar', title: 'Klausuren aus Untis abgleichen', text: 'Klausuren aus Untis landen direkt im Kalender. Hast du für denselben Tag schon selbst eine eingetragen, fragt die App, ob es dieselbe ist. Beim Übernehmen bleiben dein Titel, deine Themen und Dateien, aus Untis kommen nur Uhrzeit und Raum.' },
    { icon: 'clock', title: 'Eigene Klausuren ohne Stunde', text: 'Was du selbst einträgst, steht im Stundenplan nur oben beim Tag. Einer Stunde zugeordnet wird eine Klausur erst, wenn sie in Untis steht.' },
  ] },
  { v: '0.23.2', items: [
    { icon: 'calendar', title: 'Untis-Klausuren in Orange', text: 'Klausuren und Tests aus Untis haben im Kalender jetzt auch das orange Untis-Schild. Im Monatskalender zeigt ein oranger Punkt, welche Termine aus Untis kommen.' },
  ] },
  { v: '0.23.1', items: [
    { icon: 'tasks', title: 'Untis-Hausaufgaben in Orange', text: 'Hausaufgaben, die aus Untis kommen, erkennst du jetzt sofort: Sie haben ein oranges Untis-Schild und einen orangen Haken – auf der Übersicht, bei den Aufgaben, im Stundenplan und im Kalender.' },
  ] },
  { v: '0.23.0', items: [
    { icon: 'users', title: 'Kontakte im Chat', text: 'Wer mit dir in einer Gruppe ist, landet automatisch in deinen Kontakten – im Chat oben unter „Kontakte“. Mit dem Sprechblasen-Knopf schreibst du direkt eine Nachricht. Wen du nicht brauchst, entfernst du über das Profil; in der Gruppe siehst du die Person weiter.' },
  ] },
  { v: '0.22.0', items: [
    { icon: 'check', title: 'Themen für Klausuren', text: 'Trag in einer Klausur ein, welche Themen drankommen, und hak sie ab, sobald du sie verstanden hast. Eine ganze Liste kannst du auf einmal einfügen, ein Thema pro Zeile.' },
    { icon: 'target', title: 'Lernstand auf einen Blick', text: 'Im Kalender, unter „Als Nächstes“ und beim Fach siehst du jetzt, wie viel du für jede Klausur schon gelernt hast. Die Belastungs-Statistik ist dafür vorerst raus.' },
  ] },
  { v: '0.21.0', items: [
    { icon: 'image', title: 'Fotos im Chat', text: 'Schick Fotos direkt aus deiner Mediathek oder von der Kamera in den Chat – über den Bild-Knopf neben dem Plus. Vor dem Senden siehst du eine Vorschau, antippen öffnet ein Foto groß, dort kannst du es auch sichern.' },
    { icon: 'tasks', title: 'Aufgaben teilen', text: 'Über das Plus im Chat oder den Chat-Knopf in einer Aufgabe schickst du Hausaufgaben an Freunde. Sie übernehmen sie mit einem Tipp in ihre eigenen Aufgaben.' },
  ] },
  { v: '0.20.1', silent: true, items: [
    { icon: 'chat', title: 'Chat-Titel', text: 'Der Titel der Chat-Liste bricht auf dem iPad nicht mehr mitten im Wort um.' },
  ] },
  { v: '0.20.0', items: [
    { icon: 'edit', title: 'Notizen schreiben', text: 'Unter Dateien kannst du jetzt eigene Notizen direkt in der App schreiben, etwa Mitschriften oder Lernstoff. Sie werden wie Dateien nach Fach und Klausur sortiert, auf dem Gerät oder in der Cloud gespeichert und lassen sich teilen. Tipp dazu auf das Plus und wähle „Notiz schreiben“.' },
  ] },
  { v: '0.19.0', items: [
    { icon: 'camera', title: 'Profilbild im Chat', text: 'Wähle unter Einstellungen → Profil & Darstellung ein Foto und schneide es selbst zu. Deine Chat-Partner sehen es in der Chat-Liste, im Chat und in Gruppen neben deinen Nachrichten.' },
    { icon: 'chat', title: 'Online, abwesend, bitte nicht stören', text: 'Neben jedem Bild siehst du, wer gerade online ist. Das läuft automatisch; du kannst dich aber auch abwesend, auf „Bitte nicht stören“ oder unsichtbar stellen und eine Statusmeldung wie „In der Bibliothek“ setzen. Tipp dazu oben in der Chat-Liste auf dein Bild.' },
  ] },
  { v: '0.18.17', silent: true, items: [
    { icon: 'check', title: 'Fachwechsel rückgängig machen', text: 'Wählst du für eine Abiprüfung aus Versehen ein anderes Fach, holst du Fach und Punkte mit „Rückgängig“ zurück. Außerdem ist „Heute“ im Stundenplan sofort klickbar, sobald du weitergeblättert hast.' },
  ] },
  { v: '0.18.16', silent: true, items: [
    { icon: 'check', title: '„Heute“ immer sichtbar', text: 'Der Heute-Button neben den Pfeilen bleibt stehen und ist ausgegraut, solange du schon beim aktuellen Monat bzw. der aktuellen Woche bist.' },
  ] },
  { v: '0.18.15', silent: true, items: [
    { icon: 'check', title: 'Pfeile bleiben stehen', text: 'Beim Weiterblättern im Kalender und Stundenplan springt der Pfeil nicht mehr zur Seite, wenn „Heute“ erscheint – du kannst einfach weiterklicken.' },
  ] },
  { v: '0.18.14', silent: true, items: [
    { icon: 'check', title: 'Belastung besser lesbar', text: 'Fällige Aufgaben stehen als gut lesbare Zahl im Tag und sind in der Legende erklärt. In schmalen Spalten ordnet sich die Karte kompakter an.' },
  ] },
  { v: '0.18.13', silent: true, items: [
    { icon: 'check', title: 'Wochen flüssig durchklicken', text: 'Wer im Stundenplan schnell mehrere Wochen weiterklickt, sieht keinen harten Ruck mehr – die Bewegung läuft durch.' },
  ] },
  { v: '0.18.12', silent: true, items: [
    { icon: 'check', title: 'Kalender ohne Lücke', text: 'Auf großen Bildschirmen steht „Belastung“ jetzt links unter dem Monatskalender – so bleibt dort keine leere Fläche mehr.' },
  ] },
  { v: '0.18.11', silent: true, items: [
    { icon: 'check', title: 'Kürzere Liste „Vergangen“', text: 'Im Kalender stehen unter „Vergangen“ nur noch die letzten drei Termine – ältere klappst du bei Bedarf auf.' },
  ] },
  { v: '0.18.10', silent: true, items: [
    { icon: 'check', title: 'Test heißt jetzt Test', text: 'Im Stundenplan stand bei Tests fälschlich „Klausur“ an der Stunde. Jetzt steht dort die richtige Art.' },
  ] },
  { v: '0.18.9', silent: true, items: [
    { icon: 'check', title: 'Klausuren besser zu sehen', text: 'Klausuren stehen im Kalender jetzt kräftig in ihrer Fachfarbe mit farbigem Rahmen – Tests erkennst du am Streifen links.' },
  ] },
  { v: '0.18.8', silent: true, items: [
    { icon: 'check', title: 'Tests besser zu sehen', text: 'Tests und Referate stehen im Kalender jetzt in ihrer Fachfarbe mit einem Streifen links, statt fast im Dunkel zu verschwinden.' },
  ] },
  { v: '0.18.7', silent: true, items: [
    { icon: 'check', title: 'Kalender am Computer kompakter', text: 'Bei zwei Spalten fällt „Danach“ weg – die nächsten Prüfungen stehen ja direkt daneben in der Liste.' },
  ] },
  { v: '0.18.6', silent: true, items: [
    { icon: 'check', title: 'Kalender ohne Abschneiden', text: 'Unter „Danach“ siehst du jetzt alle nächsten Prüfungen, und die Filter passen auch am Handy ganz in eine Zeile.' },
  ] },
  { v: '0.18.5', silent: true, items: [
    { icon: 'check', title: 'Fächerauswahl aufgeräumt', text: 'BWL und VWL heißen jetzt einfach so, und der Weiter-Knopf unten hat einen ruhigen dunklen Hintergrund.' },
  ] },
  { v: '0.18.4', silent: true, items: [
    { icon: 'check', title: 'Lange Fachnamen ganz lesbar', text: 'In der Fächerauswahl stehen lange Namen wie Betriebswirtschaftslehre jetzt vollständig da, statt abgeschnitten zu werden.' },
  ] },
  { v: '0.18.3', silent: true, items: [
    { icon: 'check', title: 'Fehler behoben', text: 'Mit 5 Prüfungen zählt die Zulassung Prüfungen ab 5 Punkten jetzt richtig. „Daten aus meinem Konto“ lädt am iPhone und iPad zuverlässig. Ein neues Prüfungsfach startet ohne die Ergebnisse des alten.' },
  ] },
  { v: '0.18.2', silent: true, items: [
    { icon: 'check', title: 'Mehr Fächer zur Auswahl', text: 'Neu als Vorlage: BWL, VWL, Mediendesign, Außenhandel und Wirtschaftsrecht.' },
  ] },
  { v: '0.18.1', silent: true, items: [
    { icon: 'check', title: 'Neu starten nach „Alles löschen“', text: 'Wer angemeldet alles gelöscht hat, kann im Willkommen jetzt direkt die Fächer neu einrichten oder sich abmelden.' },
  ] },
  { v: '0.18.0', items: [
    { icon: 'sparkle', title: 'Wähle dein Farbschema', text: 'Neben Marker gibt es jetzt Apple, Koralle, Lime, Navy und Monochrom, jeweils hell und dunkel. Tippe unten eins an, um es auszuprobieren. Später findest du es unter Einstellungen → Profil & Darstellung.', preview: 'palettes' },
  ] },
  { v: '0.17.0', items: [
    { icon: 'home', title: 'Neues Design', text: 'Ruhige Listen wie in iOS, Systemschrift und Textmarker-Gelb als einzige Akzentfarbe. Die Übersicht zeigt immer Heute, Als Nächstes, deine Chats und den Abischnitt – verdeckt, bis du ihn antippst.' },
    { icon: 'device', title: 'iPhone, iPad und PC', text: 'Am iPhone die Leiste unten, am iPad dieselben Bereiche als Leiste oben mit ausklappbarer Seitenleiste, am PC die Seitenleiste links.' },
    { icon: 'tasks', title: 'Aufgaben abhaken', text: 'Nach Tagen sortiert (Heute, Morgen, Übermorgen, in 3 Tagen …), nach Fach filterbar. Zum Abhaken einfach nach rechts wischen.' },
    { icon: 'cap', title: 'Noten und Abitur', text: 'Noten als Tabelle pro Halbjahr, im Fach ein Verlauf, im Abitur-Rechner stellst du deinen Wunschschnitt mit Plus und Minus ein.' },
  ] },
  { v: '0.16.4', silent: true, items: [
    { icon: 'calendar', title: 'Stundenplan in Grau', text: 'Beim Bearbeiten des Stundenplans kannst du Design B wählen: Stunden sind grau mit Farbstreifen, so fallen Ausfälle und Änderungen aus Untis sofort auf.' },
  ] },
  { v: '0.16.0', silent: true, items: [
    { icon: 'sparkle', title: 'Komplett neues Design', text: 'Ruhigere Flächen, große Zahlen und eine neue Übersicht mit Kennzahlen, deinem Abi-Fortschritt und „Als Nächstes“ für die kommenden 7 Tage.' },
    { icon: 'target', title: 'Dein Wunschschnitt', text: 'Stell im Ziel-Rechner (Abitur) deinen Wunschschnitt ein – er erscheint als gestrichelte Linie auf der Übersicht.' },
    { icon: 'plus', title: 'Schneller eintragen', text: 'Der Plus-Knopf fragt, was du eintragen willst: Note, Hausaufgabe, Termin, Datei oder Stunde.' },
    { icon: 'device', title: 'Für jedes Gerät', text: 'Am iPhone eine Leiste mit Namen, die beim Scrollen schrumpft, am iPad eine schmale Seitenleiste, am Computer Suche mit Strg K und Tastenkürzel.' },
  ] },
  { v: '0.15.0', items: [
    { icon: 'sparkle', title: 'Neuer Look', text: 'Ruhigere Farben mit Orange als Akzent, eine neue Schrift und flache Karten – hell wie dunkel.' },
    { icon: 'home', title: 'Neue Leiste unten', text: 'Die Navigation schwebt jetzt als Leiste über der Seite, der Plus-Knopf sitzt rechts daneben.' },
    { icon: 'cap', title: 'Neues App-Icon', text: 'Damit es auf dem Home-Bildschirm erscheint, die App einmal neu zum Home-Bildschirm hinzufügen.' },
  ] },
  { v: '0.14.0', items: [
    { icon: 'chat', title: 'GIFs im Chat', text: 'Tippe neben dem Eingabefeld auf „GIF“, such dir eins aus und schick es direkt los.' },
    { icon: 'sparkle', title: 'Was ist neu', text: 'Nach einem Update siehst du einmal kurz, was sich geändert hat. Unter Einstellungen kannst du es jederzeit wieder aufrufen.' },
    { icon: 'home', title: 'Passende Begrüßung', text: 'Die Übersicht sagt dir jetzt „Guten Morgen“, „Hallo“ oder „Guten Abend“, je nach Tageszeit.' },
    { icon: 'device', title: 'iPhone-Widget', text: 'Abischnitt, Termine, Aufgaben und dein Stundenplan auf dem Home-Bildschirm, über die kostenlose App Scriptable.', link: ['Anleitung', 'https://github.com/SxmiSami/punktlandung/blob/main/widget/WIDGET-EINRICHTEN.md'] },
  ] },
  { v: '0.13.0', items: [
    { icon: 'notebook', title: 'OneNote-Seite an Hausaufgaben', text: 'Hänge einen Link zu einer OneNote-Seite an eine Hausaufgabe und öffne sie mit einem Tipp in der OneNote-App.' },
  ] },
  { v: '0.12.0', items: [
    { icon: 'calendar', title: 'Termine neu gestaltet', text: 'Nächste Prüfung mit Countdown, Monatskalender in Fachfarben und eine Liste nach Monaten.' },
  ] },
];

/* Standard-Stundenzeiten (in den Einstellungen änderbar) */
PL.DEFAULT_PERIODS = [
  { start: '07:45', end: '08:30' }, { start: '08:35', end: '09:20' },
  { start: '09:40', end: '10:25' }, { start: '10:30', end: '11:15' },
  { start: '11:30', end: '12:15' }, { start: '12:20', end: '13:05' },
  { start: '14:00', end: '14:45' }, { start: '14:45', end: '15:30' },
];

PL.COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16', '#22C55E', '#14B8A6',
  '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#D946EF', '#EC4899', '#64748B'
];

PL.PRESETS = [
  { short: 'D',  name: 'Deutsch',              color: '#EF4444' },
  { short: 'M',  name: 'Mathematik',           color: '#3B82F6' },
  { short: 'E',  name: 'Englisch',             color: '#EAB308' },
  { short: 'F',  name: 'Französisch',          color: '#6366F1' },
  { short: 'S',  name: 'Spanisch',             color: '#F59E0B' },
  { short: 'L',  name: 'Latein',               color: '#64748B' },
  { short: 'BI', name: 'Biologie',             color: '#22C55E' },
  { short: 'CH', name: 'Chemie',               color: '#14B8A6' },
  { short: 'PH', name: 'Physik',               color: '#8B5CF6' },
  { short: 'IF', name: 'Informatik',           color: '#06B6D4' },
  { short: 'EK', name: 'Erdkunde',             color: '#F97316' },
  { short: 'GE', name: 'Geschichte',           color: '#D946EF' },
  { short: 'SW', name: 'Sozialwissenschaften', color: '#84CC16' },
  { short: 'PL', name: 'Philosophie',          color: '#64748B' },
  { short: 'PA', name: 'Pädagogik',            color: '#EC4899' },
  { short: 'ER', name: 'Ev. Religion',         color: '#F59E0B' },
  { short: 'KR', name: 'Kath. Religion',       color: '#F59E0B' },
  { short: 'KU', name: 'Kunst',                color: '#EC4899' },
  { short: 'MU', name: 'Musik',                color: '#8B5CF6' },
  { short: 'LI', name: 'Literatur',            color: '#EF4444' },
  { short: 'SP', name: 'Sport',                color: '#22C55E' },
  { short: 'BWL', name: 'BWL',                  color: '#3B82F6' },
  { short: 'VWL', name: 'VWL',                  color: '#14B8A6' },
  { short: 'MD', name: 'Mediendesign',         color: '#D946EF' },
  { short: 'AH', name: 'Außenhandel',          color: '#06B6D4' },
  { short: 'WR', name: 'Wirtschaftsrecht',     color: '#64748B' },
];

/* Punkte -> Note mit Tendenz */
PL.NOTE_LABEL = ['6', '5-', '5', '5+', '4-', '4', '4+', '3-', '3', '3+', '2-', '2', '2+', '1-', '1', '1+'];

PL.EVENT_TYPES = ['Klausur', 'Test', 'Referat', 'Abiprüfung', 'Sonstiges'];

PL.MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

/* Demo-Daten zum Ausprobieren */
PL.demoState = function () {
  const mk = (short, name, color, lk, teacher) => ({ id: PL.uid(), short, name, color, lk, teacher });
  const D = mk('D', 'Deutsch', '#EF4444', true, 'Herr Albrecht');
  const IF = mk('IF', 'Informatik', '#06B6D4', true, 'Frau Lindner');
  const M = mk('M', 'Mathematik', '#3B82F6', false, 'Herr Okafor');
  const EK = mk('EK', 'Erdkunde', '#F97316', false, 'Frau Brandt');
  const E = mk('E', 'Englisch', '#EAB308', false, 'Ms. Carter');
  const GE = mk('GE', 'Geschichte', '#D946EF', false, 'Herr Yilmaz');
  const PH = mk('PH', 'Physik', '#8B5CF6', false, 'Frau Novak');
  const KR = mk('KR', 'Kath. Religion', '#F59E0B', false, 'Frau Weber');
  const KU = mk('KU', 'Kunst', '#EC4899', false, 'Herr Sommer');
  const SP = mk('SP', 'Sport', '#22C55E', false, 'Herr Krüger');
  const subjects = [D, IF, M, EK, E, GE, PH, KR, KU, SP];

  const today = new Date();
  const ago = (days) => PL.isoDate(new Date(today.getTime() - days * 864e5));
  const ahead = (days) => PL.isoDate(new Date(today.getTime() + days * 864e5));
  const g = (s, sem, cat, points, daysAgo, title) => ({ id: PL.uid(), subjectId: s.id, sem, cat, points, date: ago(daysAgo), title: title || '', weight: 1 });

  const grades = [
    g(D, 0, 'K', 13, 340, '1. Klausur'), g(D, 0, 'K', 14, 280, '2. Klausur'), g(D, 0, 'S', 14, 260, 'Mitarbeit'),
    g(IF, 0, 'K', 14, 330, '1. Klausur'), g(IF, 0, 'K', 15, 270, '2. Klausur'), g(IF, 0, 'S', 13, 255, 'Mitarbeit'),
    g(M, 0, 'K', 10, 320, '1. Klausur'), g(M, 0, 'K', 12, 265, '2. Klausur'), g(M, 0, 'S', 11, 255, 'Mitarbeit'),
    g(EK, 0, 'K', 12, 300, 'Klausur'), g(EK, 0, 'S', 12, 255, 'Mitarbeit'),
    g(E, 0, 'K', 11, 310, 'Klausur'), g(E, 0, 'S', 13, 255, 'Mitarbeit'),
    g(GE, 0, 'S', 12, 255, 'Mitarbeit'), g(PH, 0, 'S', 12, 255, 'Mitarbeit'),
    g(KR, 0, 'S', 13, 255, 'Mitarbeit'), g(KU, 0, 'S', 11, 255, 'Mitarbeit'), g(SP, 0, 'S', 14, 255, 'Praxis'),
    // Q1.2
    g(D, 1, 'K', 12, 150, '1. Klausur'), g(D, 1, 'K', 14, 95, '2. Klausur'), g(D, 1, 'S', 13, 80, 'Mitarbeit'),
    g(IF, 1, 'K', 15, 140, '1. Klausur'), g(IF, 1, 'K', 14, 90, '2. Klausur'), g(IF, 1, 'S', 14, 80, 'Projekt'),
    g(M, 1, 'K', 11, 145, '1. Klausur'), g(M, 1, 'K', 13, 92, '2. Klausur'), g(M, 1, 'S', 12, 80, 'Mitarbeit'),
    g(EK, 1, 'K', 13, 120, 'Klausur'), g(EK, 1, 'S', 12, 80, 'Referat'),
    g(E, 1, 'K', 12, 118, 'Klausur'), g(E, 1, 'S', 13, 80, 'Mitarbeit'),
    g(GE, 1, 'S', 11, 80, 'Mitarbeit'), g(PH, 1, 'S', 13, 80, 'Mitarbeit'), g(KR, 1, 'S', 12, 80, 'Mitarbeit'),
    g(SP, 1, 'S', 13, 80, 'Praxis'),
    // Q2.1 (laufend)
    g(D, 2, 'K', 14, 30, '1. Klausur'), g(IF, 2, 'K', 13, 26, '1. Klausur'), g(M, 2, 'K', 12, 24, '1. Klausur'),
    g(E, 2, 'S', 12, 12, 'Vokabeltest'), g(GE, 2, 'S', 13, 8, 'Referat Weimarer Republik'),
  ];

  const ev = (s, days, type, title, topics) => Object.assign({ id: PL.uid(), subjectId: s.id, date: ahead(days), type, title: title || '' },
    topics ? { topics: topics.map(([text, done]) => ({ id: PL.uid(), text, done: !!done })) } : {});
  const events = [
    ev(IF, 6, 'Klausur', '2. Klausur – Datenbanken', [['ER-Modell', 1], ['Relationales Modell', 1], ['SQL: SELECT und JOIN', 1], ['Normalformen'], ['Datenschutz']]),
    ev(E, 11, 'Klausur', 'Klausur – Dystopian Fiction', [['1984: Überwachung', 1], ['Brave New World', 1], ['Analysis-Vokabular', 1]]),
    ev(D, 17, 'Klausur', '2. Klausur – Lyrik'),
    ev(PH, 3, 'Test', 'Test Induktion', [['Lenzsche Regel', 1], ['Induktionsgesetz'], ['Selbstinduktion']]),
    ev(M, -2, 'Test', 'Test Stochastik'),
  ];

  const L = (s, day, from, to, room, week) => {
    const out = [];
    for (let p = from; p <= to; p++) out.push({ id: PL.uid(), subjectId: s.id, day, period: p, room, week: week || null });
    return out;
  };
  const lessons = [].concat(
    L(IF, 0, 1, 2, 'C127'), L(D, 0, 3, 4, 'D209'), L(KR, 0, 5, 5, 'D212'), L(E, 0, 6, 6, 'D108'),
    L(GE, 1, 1, 2, 'C217'), L(EK, 1, 3, 4, 'H007'), L(E, 1, 5, 6, 'D108'), L(SP, 1, 7, 8, 'Halle', 'A'), L(M, 1, 7, 8, 'D208', 'B'),
    L(IF, 2, 1, 2, 'C127'), L(D, 2, 3, 4, 'D209'), L(KU, 2, 5, 5, 'K04'), L(EK, 2, 6, 6, 'H007'), L(SP, 2, 7, 8, 'Halle'),
    L(KU, 3, 1, 2, 'K04'), L(M, 3, 3, 4, 'D208'), L(PH, 3, 5, 5, 'D208'), L(GE, 3, 6, 6, 'C217'),
    L(KR, 4, 1, 2, 'D212'), L(PH, 4, 3, 4, 'D208'), L(IF, 4, 5, 5, 'C127'), L(D, 4, 6, 6, 'D209')
  );
  const t = (s, days, title, important, done) => ({ id: PL.uid(), subjectId: s.id, title, due: ahead(days), important: !!important, done: !!done });
  const tasks = [
    t(KU, 1, 'Skizzen für die Mappe fertigstellen'),
    t(IF, 2, 'SQL-Abfragen Aufgabe 3–5'),
    t(D, 5, 'Faust I bis Szene 12 lesen'),
    t(E, 5, 'Mindmap zur Kurzgeschichte', true),
    t(M, -1, 'Stochastik-Blatt 2', false, true),
  ];

  return {
    version: 1,
    settings: Object.assign(PL.defaultSettings(), { seenVersion: PL.VERSION, name: 'Alex', currentSem: 2, abWeeks: true, abRef: PL.isoDate(PL.mondayOf(today)), demo: true, goal: 1.5 }),
    lessons,
    tasks,
    subjects,
    grades,
    overrides: {},
    exams: [
      { slot: 0, subjectId: D.id, s: null, m: null },
      { slot: 1, subjectId: IF.id, s: null, m: null },
      { slot: 2, subjectId: M.id, s: null, m: null },
      { slot: 3, subjectId: EK.id, s: null, m: null },
      { slot: 4, subjectId: null, s: null, m: null },
    ],
    events,
  };
};
