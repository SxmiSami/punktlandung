# Synchronisierung einrichten (einmalig, ca. 5 Minuten)

Damit deine Noten auf allen Geräten gleich sind, braucht die App einen Online-Speicher. Dafür nutzen wir **Supabase** (kostenlos).

## 1. Projekt anlegen

1. Auf **https://supabase.com** gehen und auf **„Start your project“** klicken. Du kannst dich direkt mit deinem GitHub-Konto anmelden.
2. **„New project“** wählen:
   - **Name:** `punktlandung`
   - **Database Password:** irgendein sicheres Passwort (brauchst du für die App nicht, aber gut aufheben)
   - **Region:** `Central EU (Frankfurt)`
3. **„Create new project“** klicken und ca. 1–2 Minuten warten.

## 2. Tabelle anlegen

1. Links auf **„SQL Editor“** klicken.
2. Den kompletten Inhalt der Datei [`supabase/schema.sql`](supabase/schema.sql) einfügen.
3. Auf **„Run“** klicken. Es sollte „Success. No rows returned“ erscheinen.

## 3. Adresse der App eintragen

Damit die Bestätigungs-Mails zurück zur App führen:

1. Links auf **„Authentication“** → **„URL Configuration“**.
2. **Site URL:** `https://sxmisami.github.io/punktlandung/`
3. Unter **Redirect URLs** auf „Add URL“ und dieselbe Adresse noch einmal eintragen.
4. Speichern.

### Bestätigungs-Mail mit Code statt Link

Beim Registrieren gibt man in der App einen 6-stelligen Code aus der E-Mail ein. Ein Link würde sich auf dem iPhone in Safari statt in der Homescreen-App öffnen, und manche Mail-Anbieter „verbrauchen“ Links beim Virenscan. Dafür muss die Mail den Code enthalten:

1. **Authentication → Emails → Templates → „Confirm signup“**.
2. **Subject:** `Dein Code für Punktlandung`
3. **Body** komplett ersetzen durch:
   ```html
   <h2>Willkommen bei Punktlandung</h2>
   <p>Gib diesen Code in der App ein, um dein Konto zu bestätigen:</p>
   <p style="font-size:28px;font-weight:700;letter-spacing:6px">{{ .Token }}</p>
   <p>Der Code ist eine Stunde gültig. Wenn du dich nicht registriert hast, kannst du diese Mail ignorieren.</p>
   ```
   Keinen Link (`{{ .ConfirmationURL }}`) mit hineinnehmen: Ruft ein Virenscanner den Link auf, ist auch der Code verbraucht.
4. Speichern.

### Eigener Mail-Versand (empfohlen, sobald mehrere Leute die App nutzen)

Ohne eigenen Mail-Versand schickt Supabase nur **etwa 2 Mails pro Stunde für das ganze Projekt**. Danach heißt es beim Registrieren „Gerade wurden zu viele E-Mails verschickt“. Abhilfe: einen kostenlosen Mail-Dienst (z. B. Resend oder Brevo) unter **Authentication → Emails → SMTP Settings** eintragen und danach unter **Authentication → Rate Limits** die Grenze für E-Mails hochsetzen.

## 4. Schlüssel in die App eintragen

1. Links unten auf **„Project Settings“** → **„API“** (bzw. „Data API“ / „API Keys“).
2. Kopiere die **Project URL** (z. B. `https://abcdefgh.supabase.co`) und den **`anon` `public`** Key.
3. Trag beides in [`js/config.js`](js/config.js) ein, oder schick es Claude, dann wird es eingetragen und veröffentlicht.

> Der `anon public`-Key darf öffentlich sein, er ist genau dafür gedacht. Deine Daten schützt die Regel aus Schritt 2: Jeder kann nur seine eigenen Noten lesen.
> **Niemals** den `service_role`-Key eintragen oder weitergeben!

## 5. Lernzettel-Speicher einrichten

Damit Lernzettel online gespeichert und geteilt werden können:

1. Links auf **„SQL Editor“** klicken, **„New query“**.
2. Den kompletten Inhalt der Datei [`supabase/lernzettel.sql`](supabase/lernzettel.sql) einfügen.
3. Auf **„Run“** klicken. Es sollte „Success. No rows returned“ erscheinen.

Das legt den privaten Speicher „lernzettel“ an, begrenzt ihn auf **65 MB pro Person**, **900 MB für alle zusammen** und **25 MB pro Datei** und erlaubt das Teilen mit Freunden per E-Mail-Adresse.
Der kostenlose Plan hat **1 GB für alle zusammen**. Die Grenzen sind auf 10 Personen ausgelegt und lassen etwas Puffer; auch mit mehr Konten wird das 1 GB nicht überschritten, weil Uploads ab 875 MB insgesamt abgelehnt werden. Außerdem dürfen höchstens **10 Konten** Dateien in die Cloud laden: beim ersten Ausführen werden die 10 ältesten Konten freigeschaltet, danach schaltest du das im Admin-Bereich (Einstellungen → Admin → Konten & Cloud-Zugriff) pro Konto ein oder aus. Danach auch `supabase/admin.sql` noch einmal ausführen. Wer mehr braucht, kann einzelne Zettel „nur lokal“ speichern.

## 6. Chat einrichten

Damit ihr euch in der App schreiben könnt (einzeln oder in Gruppen):

1. Links auf **„SQL Editor“** klicken, **„New query“**.
2. Den kompletten Inhalt der Datei [`supabase/chat.sql`](supabase/chat.sql) einfügen.
3. Auf **„Run“** klicken. Es sollte „Success. No rows returned“ erscheinen.

Das legt die Tabellen für Chats und Nachrichten an. Nachrichten sieht nur, wer im Chat ist. Beim Anlegen eines neuen Chats stehen die Leute, mit denen man schon einen Chat hat. Andere findet man per Namenssuche – aber nur, wer in den Einstellungen den Inkognito-Modus ausgeschaltet hat. Inkognito ist für alle Konten standardmäßig an; wer inkognito ist, lässt sich nur mit der vollständigen E-Mail-Adresse hinzufügen. Wer `chat.sql` schon früher ausgeführt hat, führt die Datei einfach noch einmal aus (das entfernt die alte Liste aller Konten und richtet die Namenssuche und die Emoji-Reaktionen ein). Lernzettel, die in einen Chat geschickt werden, dürfen alle im Chat öffnen. Neue Nachrichten kommen sofort an (Supabase Realtime); falls Realtime nicht geht, holt die App sie alle 20 Sekunden.

### Profilbild und Status

Danach im SQL Editor genauso den Inhalt von [`supabase/profile.sql`](supabase/profile.sql) ausführen. Das legt Profilbild, Anwesenheit (Online, Abwesend, Bitte nicht stören, Unsichtbar) und Statusmeldung an. Sehen kann das nur, wer mit einem in mindestens einem Chat ist. Die App meldet jede Minute, ob sie offen ist; wer sich gut zwei Minuten nicht gemeldet hat, gilt als offline. Unsichtbar speichert die Datenbank gar keine Meldungen. Ohne diese Datei läuft der Chat wie bisher, in den Einstellungen steht dann ein Hinweis.

### GIFs im Chat (optional)

Für die GIF-Suche im Chat braucht die App einen kostenlosen Schlüssel von GIPHY:

1. Auf [developers.giphy.com](https://developers.giphy.com/dashboard/) ein Konto anlegen und **„Create an API Key“** wählen.
2. **„API“** (nicht „SDK“) auswählen, einen Namen wie „Punktlandung“ eingeben und bestätigen.
3. Den angezeigten Schlüssel in [`js/config.js`](js/config.js) bei `giphyKey: '…'` einfügen.

In der Datenbank muss dafür nichts geändert werden: Ein GIF wird als normale Nachricht mit dem Link zum GIF gespeichert. Ältere App-Versionen zeigen deshalb den Link. Der GIPHY-Schlüssel ist (wie der Supabase-Schlüssel) öffentlich im Code sichtbar. Der kostenlose „Beta“-Schlüssel erlaubt nur eine begrenzte Zahl Suchen pro Stunde, für eine Schulklasse reicht das. Gesucht wird direkt bei GIPHY, die Suchbegriffe gehen also an GIPHY.

## 7. Untis einrichten (optional)

Damit die App deinen Stundenplan aus WebUntis holen und Ausfälle anzeigen kann, braucht Supabase einen kleinen Vermittler (eine „Edge Function“). WebUntis lässt Abfragen direkt aus dem Browser nämlich nicht zu.

1. Links auf **„Edge Functions“** klicken → **„Deploy a new function“** → **„Via Editor“**.
2. Als Namen genau **`untis`** eintragen.
3. Den kompletten Inhalt der Datei [`supabase/functions/untis/index.ts`](supabase/functions/untis/index.ts) in den Editor einfügen (den Beispielcode vorher löschen).
4. Auf **„Deploy function“** klicken.
5. Danach bei der Funktion auf **„Details“** bzw. **„Settings“** gehen und **„Verify JWT with legacy secret“** (bzw. „Enforce JWT verification“) **ausschalten**, dann speichern. Sonst lässt Supabase die Anfragen der App nicht durch.

Alternativ mit dem Terminal: `npx supabase functions deploy untis --no-verify-jwt --project-ref <deine-Projekt-ID>`

In der App dann unter **Einstellungen → Stundenplan → Untis** auf **„Verbinden“** tippen. Am einfachsten geht das mit dem Link aus WebUntis: **Profil → Freigaben → Zugriff über Untis Mobile → Anzeigen**.

**Nach einem App-Update, das die Funktion ändert** (steht dann im CHANGELOG): In Supabase unter **Edge Functions → untis → Code** den Inhalt wieder durch die aktuelle [`supabase/functions/untis/index.ts`](supabase/functions/untis/index.ts) ersetzen und **„Deploy“** klicken. „Verify JWT“ bleibt aus.

> Die Untis-Zugangsdaten bleiben nur auf deinem Gerät. Die Funktion bekommt sie bei jedem Abruf mitgeschickt, gibt sie an WebUntis weiter und speichert sie nicht. Sie spricht nur mit Adressen, die auf `.webuntis.com` enden – und beim Herunterladen von Dateien aus Untis mit dem Datei-Speicher, auf den Untis selbst verweist.

## Danach

In der App unter **Einstellungen → Konto & Synchronisierung** ein Konto erstellen. Auf jedem weiteren Gerät einfach mit derselben E-Mail anmelden.

**Hinweis:** Kostenlose Supabase-Projekte werden nach einer Woche ohne Nutzung pausiert. In dem Fall bekommst du eine Mail und kannst es mit einem Klick im Supabase-Dashboard wieder starten. Deine Noten auf dem Gerät bleiben in der Zeit erhalten.
