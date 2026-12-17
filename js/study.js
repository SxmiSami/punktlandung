/* Interaktive Lernzettel (.punkt) mit Karteikarten-System
   Eine .punkt-Datei ist JSON und enthält nur Inhalte (Text, Code, Tabellen, Bilder, Aufgaben, Fragen) – nie HTML
   oder Skripte. Alles wird beim Zeichnen maskiert, Bilder gibt es nur als data:image (png, jpeg, webp, gif).
   - PL.study.parse(text)   prüft und vereinheitlicht eine Datei, wirft verständliche Fehler
   - PL.study.open(doc, …)  Lernansicht mit Abfrage
   - PL.study.GUIDE         Vorlage, mit der eine KI aus einem PDF eine .punkt-Datei macht

   Karteikarten (ab 0.28): Leitner-Stufen mit Lernschritten in der Sitzung. Bewertet wird in drei Stufen:
   0 = nicht gewusst, 1 = teilweise, 2 = gewusst.
   - In der Sitzung zählt die App in Karten, nicht in Tagen: Nicht gewusst kommt nach 3 Karten wieder, Teilweise
     nach 6, Gewusst rückt eine Stufe weiter. Ab Stufe 2 ist eine Karte gemeistert, eine neue Karte, die man gleich
     weiß, sofort. So lässt sich ein ganzer Zettel in einer Sitzung lernen – auch am Abend vor der Klausur.
   - Danach zählt die App in Tagen: Gemeistertes kommt nach 1, 3, 7 und 16 Tagen wieder (Stufe 2–5), aber höchstens
     bis zum Tag vor der Klausur. Teilweise hält die Stufe (halber Abstand), nicht gewusst fällt zurück auf 0.
   Lernstand: PL.state.learn = { Schlüssel: { b, d, n, w, l, t, r, s } }
     b = Stufe, d = nächste Wiederholung (ISO, ab Stufe 2), n = beantwortet, w = nicht gewusst, l = wieder vergessen,
     t = zuletzt, r = letzte Bewertung, s = in Folge gewusst (damit ältere App-Versionen den Stand lesen können).
   Der Schlüssel entsteht aus der Frage selbst: Er bleibt gültig, wenn man eine verbesserte Fassung des Zettels
   hochlädt, und wird nie mit dem Zettel geteilt. */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const st = () => PL.state;
  const FORMAT = 'punktlandung-lernzettel', VERSION = 1;
  const MAX = 20 * 1024 * 1024;     // mit Screenshots größer als reiner Text
  const SITZT = 2, TOP = 5;         // ab Stufe 2 gemeistert, höchste Stufe 5
  const DAYS = [0, 0, 1, 3, 7, 16]; // Abstand in Tagen je Stufe
  const GAP = [3, 6, 9];            // in der Sitzung: so viele Karten später wieder (je Bewertung)
  const DAY_START = 4;              // ein Lerntag beginnt um 4 Uhr
  PL.STUDY_MIME = 'application/x-punktlandung-lernzettel';
  PL.isStudyNote = (n) => !!n && (n.mime === PL.STUDY_MIME || n.ext === 'punkt');

  /* ---------- Einlesen ---------- */
  const fail = (msg) => { const e = new Error(msg); e.code = 'study'; return e; };
  const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  const list = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);
  const str = (x) => (typeof x === 'string' ? x : typeof x === 'number' || typeof x === 'boolean' ? String(x) : '').replace(/\r\n?/g, '\n');
  const one = (x) => str(x).replace(/\s+/g, ' ').trim();
  const lines = (x) => (Array.isArray(x) ? x.map(str).join('\n') : str(x)).replace(/^\n+|\s+$/g, '');   // Text oder Liste von Zeilen

  function hash(s) {   // FNV-1a, zweimal mit anderem Start: kurz und ohne spürbare Kollisionen
    let a = 0x811c9dc5, b = 0x1000193;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 2246822519); }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }

  /* Bilder: "data:image/…;base64,…" oder { "daten": "…", "beschreibung": "…" }, einzeln oder als Liste */
  const IMG = /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i;
  const images = (x) => list(x).map((m) => {
    const src = str(isObj(m) ? m.daten : m).replace(/\s+/g, '');
    return IMG.test(src) ? { src, alt: one(isObj(m) ? m.beschreibung || m.alt : '') } : null;
  }).filter(Boolean);

  function question(q) {
    if (!isObj(q)) return null;
    const out = { frage: str(q.frage).trim(), code: lines(q.code), erklaerung: str(q.erklaerung).trim(), bild: images(q.bild), antwortBild: images(q.antwortBild) };
    if (!out.frage) return null;
    // Screenshots als Antwort: ohne eigene Beschreibung steht die Textantwort als Alternativtext darin
    const alt = one(q.antwort || list(q.antworten)[0] || '').replace(/\*\*/g, '').slice(0, 300);
    out.antwortBild.forEach((m) => { if (!m.alt) m.alt = alt; });
    const typ = one(q.typ).toLowerCase();
    if (typ === 'karte') {
      out.typ = 'karte';
      out.antwort = str(q.antwort).trim();
      out.antwortCode = lines(q.antwortCode);
      if (!out.antwort && !out.antwortCode && !out.antwortBild.length) return null;
      out.key = hash([out.frage, out.code, out.antwort, out.antwortCode].join('|') + (out.antwort || out.antwortCode ? '' : hash(out.antwortBild[0].src)));
    } else if (typ === 'auswahl' || typ === 'wahr') {
      if (q.richtig == null) return null;
      out.typ = 'auswahl';
      out.fest = typ === 'wahr';   // Reihenfolge nicht mischen
      out.optionen = out.fest ? ['Stimmt', 'Stimmt nicht'] : list(q.optionen).map((o) => str(o).trim()).filter(Boolean);
      const right = new Set(out.fest ? [q.richtig === true || /^(true|wahr|richtig|ja)$/i.test(one(q.richtig)) ? 0 : 1]
        : list(q.richtig).map((r) => (typeof r === 'number' ? r : out.optionen.indexOf(str(r).trim()))));
      out.richtig = Array.from(right).filter((i) => Number.isInteger(i) && i >= 0 && i < out.optionen.length);
      if (out.optionen.length < 2 || !out.richtig.length || out.richtig.length !== right.size) return null;
      out.key = hash([out.frage, out.code, out.optionen.slice().sort().join('/')].join('|'));
    } else if (typ === 'eingabe') {
      out.typ = 'eingabe';
      out.antworten = list(q.antworten != null ? q.antworten : q.antwort).map((a) => str(a).trim()).filter(Boolean);
      if (!out.antworten.length) return null;
      out.key = hash([out.frage, out.code, out.antworten[0]].join('|'));
    } else return null;
    return out;
  }

  const BOX = { merke: 'Merke', achtung: 'Achtung', beispiel: 'Beispiel' };
  function block(b) {
    if (typeof b === 'string') b = { typ: 'text', text: b };
    if (!isObj(b)) return null;
    const typ = one(b.typ).toLowerCase(), titel = one(b.titel), text = lines(b.text), code = lines(b.code);
    if (typ === 'text') return text ? { typ, titel, text } : null;
    if (Object.prototype.hasOwnProperty.call(BOX, typ)) return text || code ? { typ, titel: titel || BOX[typ], text, code } : null;
    if (typ === 'code') return code ? { typ, titel, code } : null;
    if (typ === 'tabelle') {
      const zeilen = list(b.zeilen).filter(Array.isArray).map((z) => z.map(str));
      return zeilen.length ? { typ, titel, kopf: list(b.kopf).map(str), zeilen } : null;
    }
    if (typ === 'aufgabe') {
      const schritte = list(b.schritte).map((s) => (isObj(s) ? { titel: one(s.titel), text: lines(s.text), code: lines(s.code), bild: images(s.bild) } : { titel: '', text: lines(s), code: '', bild: [] })).filter((s) => s.text || s.code || s.bild.length);
      return text || code ? { typ, titel: titel || 'Aufgabe', text, code, schritte } : null;
    }
    if (typ === 'bild') {
      const m = images({ daten: b.daten, beschreibung: b.beschreibung })[0];
      return m ? { typ, titel, src: m.src, text: m.alt } : null;
    }
    return typ ? { typ: 'neu' } : null;   // Block aus einer neueren Fassung des Formats
  }

  /* Liefert { titel, fach, untertitel, abschnitte: [{ titel, bloecke, fragen }], fragen, skipped } */
  function parse(text) {
    text = String(text || '').replace(/^﻿/, '').trim();
    if (!text) throw fail('Die Datei ist leer.');
    if (text.length > MAX) throw fail('Der Lernzettel ist zu groß (höchstens 20 MB).');
    // KI-Antworten: Text drumherum und ```json … ``` weglassen
    const a = text.indexOf('{'), z = text.lastIndexOf('}');
    const broken = 'Der Lernzettel ist unvollständig oder beschädigt. Kommt er von einer KI, lass ihn dir noch einmal vollständig ausgeben.';
    const foreign = 'Das ist kein interaktiver Lernzettel.';
    if (a < 0 || z < a) throw fail(text.includes(FORMAT) ? broken : foreign);
    let d;
    try { d = JSON.parse(text.slice(a, z + 1)); } catch (e) { throw fail(text.includes(FORMAT) ? broken : foreign); }
    if (!isObj(d) || (d.format !== FORMAT && !Array.isArray(d.abschnitte))) throw fail(foreign);
    if (Number(d.version) > VERSION) throw fail('Dieser Lernzettel braucht eine neuere Version von Punktlandung. Lade die App neu.');
    let skipped = 0;
    const seen = new Set();
    const questions = (x) => list(x).map((q) => {
      const n = question(q);
      if (!n) { skipped++; return null; }
      if (seen.has(n.key)) return null;
      seen.add(n.key);
      return n;
    }).filter(Boolean);
    const abschnitte = list(d.abschnitte).filter(isObj).map((s, i) => ({
      titel: one(s.titel) || `Abschnitt ${i + 1}`,
      bloecke: list(s.bloecke).map((b) => { const n = block(b); if (!n) skipped++; return n; }).filter(Boolean),
      fragen: questions(s.fragen),
    }));
    const rest = questions(d.fragen);
    if (rest.length) abschnitte.push({ titel: 'Gemischte Fragen', bloecke: [], fragen: rest });
    const full = abschnitte.filter((s) => s.bloecke.length || s.fragen.length);
    if (!full.length) throw fail('In diesem Lernzettel steht nichts, was die App anzeigen kann.');
    return { titel: one(d.titel).slice(0, 80) || 'Lernzettel', fach: one(d.fach), untertitel: one(d.untertitel), abschnitte: full, fragen: full.flatMap((s) => s.fragen), skipped };
  }

  const cardWord = (n) => (n === 1 ? 'Karte' : 'Karten');
  const countText = (doc) => {
    const a = doc.abschnitte.length, f = doc.fragen.length;
    return `${a} ${a === 1 ? 'Abschnitt' : 'Abschnitte'} · ${f ? `${f} ${cardWord(f)}` : 'keine Karten'}`;
  };

  /* ---------- Lernstand ---------- */
  const nowIso = () => new Date().toISOString();
  /* Eintrag lesen; Stände bis 0.27 ({ s, n, w, t } mit s = in Folge richtig) werden umgerechnet */
  function cardOf(key) {
    const e = (st().learn || {})[key];
    if (!e) return null;
    if (typeof e.b === 'number') return e;
    const s = e.s || 0;
    return { b: s >= 2 ? SITZT : s === 1 ? 1 : 0, d: s >= 2 ? e.t || '' : '', n: e.n || 0, w: e.w || 0, l: 0, t: e.t || '', r: s > 0 ? 2 : 0, s };
  }
  const isDue = (c, now = nowIso()) => !!c && c.b >= SITZT && (!c.d || c.d <= now);
  /* Zahlen für eine Liste von Schlüsseln: gemeistert (ok), am Lernen (l), neu, davon wieder dran (due) */
  function stats(keys) {
    const now = nowIso();
    const o = { n: keys.length, ok: 0, l: 0, neu: 0, due: 0 };
    keys.forEach((k) => {
      const c = cardOf(k);
      if (!c) o.neu++;
      else if (c.b >= SITZT) { o.ok++; if (isDue(c, now)) o.due++; } else o.l++;
    });
    return o;
  }
  const keysOf = (qs) => qs.map((q) => q.key);
  const progress = (qs) => { const s = stats(keysOf(qs)); return { n: s.n, ok: s.ok }; };

  /* Beginn des Lerntags in n Tagen (ein Lerntag läuft von 4 bis 4 Uhr) */
  function dayAt(n) {
    const d = new Date();
    if (d.getHours() < DAY_START) d.setDate(d.getDate() - 1);
    d.setDate(d.getDate() + n);
    d.setHours(DAY_START, 0, 0, 0);
    return d;
  }
  /* Tage bis zur nächsten Wiederholung; vor einer Klausur spätestens am Tag davor */
  function daysFor(b, half, exam) {
    let n = DAYS[b] || 1;
    if (half) n = Math.max(1, Math.round(n / 2));
    if (exam) {
      const last = PL.daysUntil(exam) - 1;
      if (last >= 1 && n > last) n = last;
    }
    return n;
  }
  /* Eine Bewertung eintragen. early = gemeisterte Karte, die noch gar nicht dran war (alles wiederholen):
     Gewusst ändert dann nichts am Plan, nicht gewusst schon. Liefert den Eintrag davor (für „Zurück“). */
  function rate(q, g, exam, early) {
    const all = st().learn = st().learn || {};
    const before = all[q.key] ? Object.assign({}, all[q.key]) : null;
    const c = cardOf(q.key);
    const review = !!c && c.b >= SITZT;
    let b;
    if (!c) b = g === 2 ? SITZT : g === 1 ? 1 : 0;
    else if (review) b = g === 0 ? 0 : early || g === 1 ? c.b : Math.min(TOP, c.b + 1);
    else b = g === 2 ? c.b + 1 : g === 1 ? Math.max(1, c.b) : 0;
    const p = c || {};
    const e = { b, d: '', n: (p.n || 0) + 1, w: (p.w || 0) + (g === 0 ? 1 : 0), l: (p.l || 0) + (review && g === 0 ? 1 : 0), t: nowIso(), r: g, s: g === 2 ? (p.s || 0) + 1 : 0 };
    if (b >= SITZT) e.d = early && g === 2 && c.d ? c.d : dayAt(daysFor(b, g === 1, exam)).toISOString();
    all[q.key] = e;
    PL.save();
    return before;
  }
  /* Was passiert bei welcher Bewertung? Kurz unter den drei Knöpfen */
  function rateHints(q, exam, early) {
    const c = cardOf(q.key);
    const inDays = (n) => (n <= 1 ? 'ab morgen' : `in ${n} Tagen`);
    if (!c) return ['gleich nochmal', 'bald nochmal', 'gemeistert'];
    if (c.b < SITZT) return ['gleich nochmal', 'bald nochmal', c.b + 1 >= SITZT ? 'gemeistert' : 'noch einmal'];
    return ['gleich nochmal', inDays(daysFor(c.b, true, exam)), early ? 'bleibt gemeistert' : inDays(daysFor(Math.min(TOP, c.b + 1), false, exam))];
  }

  /* Reihenfolge einer Sitzung: was wieder dran ist, was gerade gelernt wird, dann Neues in der Reihenfolge des Zettels.
     kind 'all' = alles in der Reihenfolge des Zettels (auch Gemeistertes) */
  function queueFor(qs, kind) {
    if (kind === 'all') return qs.slice();
    const now = nowIso(), due = [], lern = [], neu = [];
    qs.forEach((q) => { const c = cardOf(q.key); if (!c) neu.push(q); else if (c.b < SITZT) lern.push(q); else if (isDue(c, now)) due.push(q); });
    due.sort((a, b) => (cardOf(a.key).d || '').localeCompare(cardOf(b.key).d || ''));
    lern.sort((a, b) => cardOf(a.key).b - cardOf(b.key).b || (cardOf(a.key).t || '').localeCompare(cardOf(b.key).t || ''));
    return due.concat(lern, neu);
  }
  /* Wann kommt wieder etwas? { n, when } für die frühste anstehende Wiederholung */
  function nextReview(keys) {
    const now = nowIso(), base = dayAt(0);
    const dayOf = (iso) => Math.round((new Date(iso) - base) / 864e5);   // Lerntage ab heute
    const dues = keys.map(cardOf).filter((c) => c && c.b >= SITZT && c.d && c.d > now).map((c) => c.d).sort();
    if (!dues.length) return null;
    const days = dayOf(dues[0]);
    const n = dues.filter((d) => dayOf(d) === days).length;
    return { n, when: days <= 0 ? 'heute' : days === 1 ? 'morgen' : days === 2 ? 'übermorgen' : `in ${days} Tagen` };
  }

  /* Kurzfassung am Eintrag, damit Listen den Stand ohne die Datei zeigen können: keys = Schlüssel aller Karten */
  const noteExtra = (doc) => { const s = stats(keysOf(doc.fragen)); return { learn: { n: s.n, ok: s.ok, l: s.l }, keys: keysOf(doc.fragen) }; };
  function remember(note, doc) {
    if (!note) return;
    const x = noteExtra(doc);
    const keysChanged = !Array.isArray(note.keys) || note.keys.length !== x.keys.length || note.keys.some((k, i) => k !== x.keys[i]);
    if (keysChanged || !note.learn || note.learn.n !== x.learn.n || note.learn.ok !== x.learn.ok || note.learn.l !== x.learn.l) { Object.assign(note, x); PL.save(); }
  }
  /* Stand eines eigenen Zettels, ohne die Datei zu laden (live über die Schlüssel) */
  function noteStats(note) {
    if (!note) return null;
    if (Array.isArray(note.keys) && note.keys.length) return stats(note.keys);
    const l = note.learn;
    return l && l.n ? { n: l.n, ok: l.ok || 0, l: l.l || 0, neu: Math.max(0, l.n - (l.ok || 0) - (l.l || 0)), due: 0 } : null;
  }
  const noteInfo = (note) => {
    const s = noteStats(note);
    return s && s.n ? `Karteikarten · ${s.ok} von ${s.n} gemeistert${s.due ? ` · ${s.due} wieder dran` : ''}` : 'Karteikarten';
  };

  /* Dreiteiliger Balken (gemeistert · am Lernen · neu) und Legende – auch für die Klausuren-Seite */
  function meter(s, cls = '') {
    const w = (x) => (s.n ? x / s.n : 0).toFixed(4);
    return `<span class="srs-bar ${cls} ${s.n && s.ok === s.n ? 'full' : ''}" role="img" aria-label="${s.ok} gemeistert, ${s.l} am Lernen, ${s.neu} neu"><i class="ok" style="--w:${w(s.ok)}"></i><i class="lern" style="--w:${w(s.l)}"></i></span>`;
  }
  const legend = (s) => `<div class="srs-leg"><span><i class="ok"></i><b class="num">${s.ok}</b> gemeistert</span><span><i class="lern"></i><b class="num">${s.l}</b> am Lernen</span><span><i></i><b class="num">${s.neu}</b> neu</span></div>`;

  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Zeichnen ---------- */
  // `Code` und **fett**; alles andere bleibt Text
  const inline = (t) => esc(t).split(/(`[^`\n]+`)/).map((p) => (/^`[^`]+`$/.test(p) ? `<code>${p.slice(1, -1)}</code>` : p.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>'))).join('');
  function rich(text) {
    let h = '', para = [], items = null, tag = '';
    const flush = () => {
      if (para.length) h += `<p>${para.map(inline).join('<br>')}</p>`;
      if (items) h += `<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</${tag}>`;
      para = []; items = null;
    };
    String(text || '').split('\n').forEach((l) => {
      const ul = l.match(/^\s*[-•]\s+(.*)/), ol = l.match(/^\s*\d+[.)]\s+(.*)/);
      if (ul || ol) {
        const t = ul ? 'ul' : 'ol';
        if (!items || tag !== t) { flush(); items = []; tag = t; }
        items.push((ul || ol)[1]);
      } else if (!l.trim()) flush();
      else { if (items) flush(); para.push(l.trim()); }
    });
    flush();
    return h;
  }
  const WORDS = /^(?:abstract|boolean|break|case|catch|char|class|const|continue|def|do|double|elif|else|extends|final|finally|float|for|function|if|implements|import|in|int|interface|let|long|new|null|None|package|private|protected|public|return|static|super|switch|this|throw|throws|true|false|True|False|try|var|void|while)$/;
  function codeHtml(code) {
    const body = code.split(/(\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[A-Za-z_]\w*)/).map((p, i) => {
      if (!(i % 2)) return esc(p);
      if (/^\/[/*]/.test(p)) return `<i>${esc(p)}</i>`;
      if (/^["']/.test(p)) return `<em>${esc(p)}</em>`;
      return WORDS.test(p) ? `<b>${esc(p)}</b>` : esc(p);
    }).join('');
    return `<pre class="sz-code" tabindex="0"><code>${body}</code></pre>`;
  }
  /* Bilder antippen öffnet sie groß (Screenshots sind am iPhone sonst zu klein) */
  const figs = (arr, cls = '') => arr.map((m) => `<figure class="sz-fig ${cls}"><button type="button" class="sz-zoom" data-zoom aria-label="${esc(m.alt ? 'Groß zeigen: ' + m.alt : 'Bild groß zeigen')}"><img src="${m.src}" alt="${esc(m.alt)}" draggable="false" decoding="async"></button></figure>`).join('');
  /* Screenshots sind meist doppelt so groß aufgenommen (Retina): höchstens in halber Pixelbreite zeigen,
     sonst wirken kleine Ausschnitte aufgeblasen und unscharf */
  /* Viel zu breit für den Platz (ganze A4-Breite am iPhone)? Dann zeigt die Karte die Antwort als Text,
     das Bild gibt es per Knopf groß. */
  const fitFigs = (root) => root.querySelectorAll('.sz-zoom img').forEach((img) => {
    const set = () => {
      if (!img.naturalWidth) return;
      const w = img.naturalWidth / 2, btn = img.parentElement, alt = btn.closest('.sq-alt-pic');
      btn.style.maxWidth = Math.ceil(w) + 'px';
      if (alt) alt.classList.toggle('narrow', w > alt.clientWidth * 1.5);   // Schrift fiele unter etwa 1 px pro pt
    };
    if (img.complete) set(); else img.addEventListener('load', set, { once: true });
  });
  /* Frage: erster Absatz groß, weitere Absätze als Angaben darunter */
  const qParts = (f) => { const [head, ...rest] = f.split(/\n\s*\n/); return { head: head.replace(/\n/g, ' '), rest: rest.join('\n\n') }; };
  const head3 = (t) => (t ? `<h3>${inline(t)}</h3>` : '');
  const stepLabel = (b, i) => `${esc(b.schritte[i].titel || (b.schritte.length === 1 ? 'Lösung' : `Schritt ${i + 1}`))} zeigen`;
  function tableHtml(b) {
    const head = b.kopf.length ? `<thead><tr>${b.kopf.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead>` : '';
    return `<div class="sz-tab" tabindex="0"><table>${head}<tbody>${b.zeilen.map((z) => `<tr>${z.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function blockHtml(b, id) {
    switch (b.typ) {
      case 'text': return `<div class="sz-b">${head3(b.titel)}${rich(b.text)}</div>`;
      case 'code': return `<div class="sz-b">${head3(b.titel)}${codeHtml(b.code)}</div>`;
      case 'tabelle': return `<div class="sz-b">${head3(b.titel)}${tableHtml(b)}</div>`;
      case 'aufgabe': return `<div class="sz-b">${head3(b.titel)}${rich(b.text)}${b.code ? codeHtml(b.code) : ''}
        ${b.schritte.length ? `<div class="sz-steps" data-steps="${id}" aria-live="polite"></div><button type="button" class="btn btn-sm" data-step="${id}">${stepLabel(b, 0)}</button>` : ''}</div>`;
      case 'bild': return `<div class="sz-b sz-img">${head3(b.titel)}${figs([{ src: b.src, alt: b.text }])}${b.text ? `<p class="sz-cap">${inline(b.text)}</p>` : ''}</div>`;
      case 'neu': return '<div class="sz-b"><p class="hint">Dieser Teil braucht eine neuere Version der App.</p></div>';
      default: return `<div class="sz-b sz-box ${b.typ}"><h3>${b.typ === 'achtung' ? ic('alert', 'i-sm') : ''}${inline(b.titel)}</h3>${rich(b.text)}${b.code ? codeHtml(b.code) : ''}</div>`;
    }
  }

  /* Eingaben vergleichen: Groß/klein, Leerzeichen, Anführungszeichen, Komma/Punkt und Schlusszeichen sind egal */
  const same = (a) => String(a).normalize('NFKC').toLowerCase().replace(/[„“”«»]/g, '"').replace(/[‚‘’]/g, "'").replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, '').replace(/[;.!]+$/, '');
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = () => window.matchMedia('(pointer: coarse)').matches;
  const LETTERS = 'ABCDEFGHIJ';
  const MODES = [['aufdecken', 'Aufdecken'], ['antworten', 'Antworten']];
  const modeOf = () => (st().settings.quizMode === 'antworten' ? 'antworten' : 'aufdecken');
  const RATE = [['x', 'Nicht gewusst'], ['minus', 'Teilweise'], ['check', 'Gewusst']];

  /* ---------- Lernansicht ----------
     opts.note  = eigener Zettel (Lernstand in der Liste, Klausur, „Details“)
     opts.exam  = Klausur, zu der ein fremder Zettel geöffnet wurde (für den Plan bis zur Klausur)
     opts.start = 'learn': gleich mit dem Lernen anfangen */
  function open(doc, opts = {}) {
    const note = opts.note || null;
    const title = (note && note.title) || opts.title || doc.titel;
    const examEv = opts.exam || (note && PL.files ? PL.files.exam(note) : null);
    const exam = examEv && examEv.date >= PL.today() ? examEv.date : null;
    const allKeys = keysOf(doc.fragen);
    const secOf = {};
    doc.abschnitte.forEach((s) => s.fragen.forEach((q) => { secOf[q.key] = s.titel; }));
    const tasks = {};
    const sections = doc.abschnitte.map((s, i) => {
      const body = s.bloecke.map((b, j) => { const id = `${i}-${j}`; if (b.typ === 'aufgabe') tasks[id] = b; return blockHtml(b, id); }).join('');
      return `<section data-sec="${i}" tabindex="-1"><h2>${inline(s.titel)}</h2><div class="lst">
        ${body ? `<div class="sz-body">${body}</div>` : ''}
        ${s.fragen.length ? `<button type="button" class="lst-foot" data-quiz="s${i}"><span data-secfoot="${i}"></span>${ic('chevron-right')}</button>` : ''}</div></section>`;
    }).join('');
    const toc = doc.abschnitte.length > 1 ? `<nav class="lst sz-toc" aria-label="Inhalt">${doc.abschnitte.map((s, i) => `<button type="button" class="lrow link" data-jump="${i}"><span class="t"><b>${inline(s.titel)}</b></span><span class="r num" data-toc="${i}"></span></button>`).join('')}</nav>` : '';
    const v = PL.overlay('tn-study', `
      <div class="tn-bar"><button type="button" class="btn btn-ghost" data-close>Schließen</button><span class="tn-state" data-state></span>
        <span class="tn-right"><button type="button" class="btn btn-ghost" data-undo hidden>${ic('chevron-left', 'i-sm')} Zurück</button>${note ? `<button type="button" class="icon-btn" data-more aria-label="Details: Speicherort, Klausur, Teilen" title="Details">${ic('dots')}</button>` : ''}</span></div>
      <div class="sq-bar" data-bar hidden><span class="tp-bar"><i></i></span></div>
      <div class="tn-scroll">
        <div class="sz" data-read>
          <header class="sz-head"><h1 class="tn-title">${esc(title)}</h1><p>${[doc.untertitel || doc.fach, countText(doc)].filter(Boolean).map(esc).join('<br>')}</p></header>
          <aside class="sz-side"><div data-stand></div>${toc}</aside>
          <div class="sz-main">${sections}</div>
        </div>
        <div class="sq" data-page hidden></div>
      </div>
      <div class="sq-foot" data-foot hidden></div>`);
    v.setAttribute('aria-label', title);
    const $ = (q) => v.querySelector(q);
    const scroll = $('.tn-scroll'), read = $('[data-read]'), page = $('[data-page]'), foot = $('[data-foot]'), bar = $('[data-bar]');
    const closeBtn = $('[data-close]'), state = $('[data-state]'), more = $('[data-more]'), undoBtn = $('[data-undo]');
    let R = null;        // laufende Sitzung
    let readY = 0;

    const examText = () => (examEv && exam ? `${PL.eventDayLabel ? PL.eventDayLabel(exam) : PL.fmtDate(exam)}` : '');
    const planHint = () => `Was du nicht weißt, kommt nach ein paar Karten wieder, bis es sitzt. Gemeistertes wiederholst du nach 1, 3 und 7 Tagen${exam ? ` – spätestens am Tag vor der Klausur (${esc(examText())})` : ''}.`;
    const modeHint = () => (modeOf() === 'aufdecken'
      ? 'Überleg dir die Antwort oder schreib sie auf, deck auf und sag, wie gut du sie wusstest.'
      : 'Wähl aus oder tipp ein, die App prüft. Karteikarten deckst du auf.');

    const drawStand = () => {
      const s = stats(allKeys), todo = queueFor(doc.fragen, 'learn').length, full = s.n && s.ok === s.n;
      const head = !s.n ? '' : s.due ? `${s.due} ${s.due === 1 ? 'Karte ist' : 'Karten sind'} wieder dran` : full ? (s.n > 1 ? `Alle ${s.n} Karten gemeistert` : 'Gemeistert') : `${s.ok} von ${s.n} gemeistert`;
      const nx = !todo && s.n ? nextReview(allKeys) : null;
      $('[data-stand]').innerHTML = !s.n ? '' : `<div class="lst sz-stand">
        <div class="srs ${full ? 'full' : ''}"><div class="srs-h"><span>${head}</span><b class="num">${Math.round((s.ok / s.n) * 100)} %</b></div>${meter(s)}${legend(s)}</div>
        <div class="sz-acts">${todo ? `<button type="button" class="btn btn-primary" data-quiz="learn">Lernen · ${todo} ${cardWord(todo)}</button>` : ''}
          <button type="button" class="btn ${todo ? '' : 'btn-primary'}" data-quiz="all">Alles wiederholen</button></div>
        ${nx ? `<p class="hint srs-next">${ic('clock', 'i-sm')} Nächste Wiederholung ${nx.when} · ${nx.n} ${cardWord(nx.n)}</p>` : ''}
        <div class="srs-mode"><span>Abfrage</span><div class="seg seg-block" data-qmode>${MODES.map(([k, l]) => `<button type="button" data-v="${k}" class="${modeOf() === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="hint" data-modehint>${modeHint()}</p>
        <p class="hint">${planHint()}</p></div>`;
      doc.abschnitte.forEach((sec, i) => {
        const ss = stats(keysOf(sec.fragen));
        const el = $(`[data-toc="${i}"]`); if (el) el.textContent = ss.n ? `${ss.ok}/${ss.n}` : '';
        const f = $(`[data-secfoot="${i}"]`); if (f) f.textContent = `${ss.n} ${cardWord(ss.n)} üben${ss.ok ? ` · ${ss.ok} gemeistert` : ''}`;
      });
    };

    /* ----- Sitzung ----- */
    const btn = (act, label, pri) => `<button type="button" class="btn btn-lg ${pri ? 'btn-primary' : ''}" data-do="${act}">${label}</button>`;
    const footBtn = (act) => foot.querySelector(`[data-do="${act}"]`);
    const left = () => new Set(R.queue.map((x) => x.q.key).concat(R.cur ? [R.cur.q.key] : [])).size;
    const setBar = () => {
      const rest = left();
      bar.querySelector('i').style.setProperty('--p', R.total ? ((R.total - rest) / R.total).toFixed(3) : 1);
      state.textContent = rest ? `noch ${rest}` : '';
      undoBtn.hidden = !R.hist.length;
    };

    const start = (kind, qs) => {
      const queue = queueFor(qs || doc.fragen, kind);
      if (!queue.length) return;
      if (!R) readY = scroll.scrollTop;
      R = { kind, queue: queue.map((q) => ({ q })), total: queue.length, hist: [], counts: [0, 0, 0], miss: [], cur: null, shown: false, locked: false, busy: false, t0: Date.now() };
      read.hidden = true; page.hidden = foot.hidden = bar.hidden = false;
      if (more) more.hidden = true;
      closeBtn.textContent = 'Beenden';
      next();
    };
    const stop = () => {
      R = null;
      page.hidden = foot.hidden = bar.hidden = true; read.hidden = false;
      if (more) more.hidden = false;
      undoBtn.hidden = true;
      closeBtn.textContent = 'Schließen'; state.textContent = '';
      drawStand();
      remember(note, doc);
      scroll.scrollTop = readY;
      closeBtn.focus({ preventScroll: true });
    };

    const tagOf = (item) => {
      const c = cardOf(item.q.key);
      return item.again ? ['again', 'Nochmal'] : !c ? ['new', 'Neu'] : c.b >= SITZT ? ['rev', 'Wiederholung'] : ['lern', 'Am Lernen'];
    };
    const earlyOf = (q) => { const c = cardOf(q.key); return !!c && c.b >= SITZT && !isDue(c); };

    /* Eine Karte zeigen. back = kam über „Zurück“ (gleitet von links herein) */
    const next = (back) => {
      R.cur = R.queue.shift() || null;
      setBar();
      if (!R.cur) return result();
      R.shown = false; R.locked = false;
      const q = R.cur.q, mode = modeOf();
      const interactive = mode === 'antworten' && q.typ !== 'karte';
      const [tc, tl] = tagOf(R.cur);
      const fp = qParts(q.frage);
      let h = `<article class="sq-card"><div class="sq-meta"><span class="sq-tag ${tc}">${tl}</span><span class="sq-sec">${inline(secOf[q.key] || '')}</span></div>
        <h1 class="sq-q" tabindex="-1">${inline(fp.head)}</h1>${fp.rest ? `<div class="sq-ctx">${rich(fp.rest)}</div>` : ''}${q.code ? codeHtml(q.code) : ''}${figs(q.bild)}
        <div class="sq-ans" data-ans hidden></div></article>`;
      if (q.typ === 'auswahl') {
        const order = q.fest ? [0, 1] : shuffle(q.optionen.map((_, i) => i));
        const multi = q.richtig.length > 1;
        const hint = multi ? 'Mehrere Antworten sind richtig.' : q.fest ? 'Stimmt das?' : '';
        h += `${hint ? `<p class="sq-hint">${hint}</p>` : ''}<div class="sq-opts ${interactive ? '' : 'ro'}">${order.map((i, k) => interactive
          ? `<button type="button" class="sq-opt" data-opt="${i}" ${multi ? 'aria-pressed="false"' : ''}><span class="sq-l">${LETTERS[k]}</span><span>${inline(q.optionen[i])}</span><span class="sq-mark"></span></button>`
          : `<div class="sq-opt" data-opt="${i}"><span class="sq-l">${LETTERS[k]}</span><span>${inline(q.optionen[i])}</span><span class="sq-mark"></span></div>`).join('')}</div>`;
        foot.innerHTML = interactive ? btn('skip', 'Weiß ich nicht') + (multi ? btn('check', 'Prüfen', true) : '') : btn('show', 'Antwort zeigen', true);
      } else if (q.typ === 'eingabe' && interactive) {
        h += '<form class="sq-form"><input class="input" aria-label="Deine Antwort" placeholder="Deine Antwort" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="200"></form>';
        foot.innerHTML = btn('skip', 'Weiß ich nicht') + btn('check', 'Prüfen', true);
      } else {
        foot.innerHTML = btn('show', 'Antwort zeigen', true);
      }
      if (footBtn('check')) footBtn('check').disabled = true;
      page.innerHTML = `<div class="sq-in ${back ? 'back' : ''}">${h}<div data-fb aria-live="polite"></div></div>`;
      fitFigs(page);
      scroll.scrollTop = 0;
      const input = page.querySelector('.sq-form input');
      if (input) {
        input.oninput = () => { const b = footBtn('check'); if (b) b.disabled = !input.value.trim(); };
        page.querySelector('.sq-form').onsubmit = (e) => { e.preventDefault(); if (R.locked) act('next'); else if (input.value.trim()) act('check'); };
      }
      (input || page.querySelector('.sq-q')).focus({ preventScroll: true });
    };

    /* Bewertung eintragen (ohne weiterzugehen). Nicht Gemeistertes kommt in dieser Sitzung wieder. */
    const commit = (g) => {
      const item = R.cur, q = item.q;
      R.hist.push({ item, before: st().learn && st().learn[q.key] ? Object.assign({}, st().learn[q.key]) : null, queue: R.queue.slice(), counts: R.counts.slice(), miss: R.miss.slice() });
      rate(q, g, exam, R.kind === 'all' && earlyOf(q));
      R.counts[g]++;
      if (g === 0 && !R.miss.includes(q)) R.miss.push(q);
      if (cardOf(q.key).b < SITZT) R.queue.splice(Math.min(R.queue.length, GAP[g]), 0, { q, again: true });
    };
    /* Letzte Bewertung zurücknehmen: Lernstand und Warteschlange wie davor */
    const revert = () => {
      const h = R.hist.pop();
      if (!h) return null;
      const all = st().learn = st().learn || {};
      if (h.before) all[h.item.q.key] = h.before; else delete all[h.item.q.key];
      PL.save();
      R.queue = h.queue; R.counts = h.counts; R.miss = h.miss;
      return h.item;
    };
    /* Karte gleitet hinaus, die nächste herein */
    const advance = (back) => {
      if (R.busy) return;
      const el = page.querySelector('.sq-in');
      const go = () => { R.busy = false; if (R) next(back); };
      if (!el || calm()) return go();
      R.busy = true;
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${back ? 24 : -24}px)` }], { duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }).onfinish = go;
    };
    const undo = () => {
      if (!R || R.busy) return;
      const item = revert();
      if (!item) return;
      R.queue.unshift(item);
      R.cur = null;
      advance(true);
    };

    const reveal = (el) => requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(), s = scroll.getBoundingClientRect();
      if (r.bottom > s.bottom) scroll.scrollBy({ top: Math.min(r.bottom - s.bottom + 16, r.top - s.top - 16), behavior: calm() ? 'auto' : 'smooth' });
    });
    const expl = (q) => (q.erklaerung ? `<div class="sq-ex">${rich(q.erklaerung)}</div>` : '');
    /* Richtige Antwort in der Karte (unter der Linie) */
    const answerHtml = (q) => {
      // Mit Screenshot ist das Bild die Antwort; der Text steht dann nur als Alternativtext darin
      if (q.typ === 'karte') return q.antwortBild.length ? `<div class="${q.antwort ? 'sq-alt-pic' : ''}"><div class="sq-pic">${figs(q.antwortBild)}</div>${q.antwort ? `<div class="sq-txt">${rich(q.antwort)}<button type="button" class="link-btn" data-showpic>${ic('image', 'i-sm')} Als Bild zeigen</button></div>` : ''}</div>${q.antwortCode ? codeHtml(q.antwortCode) : ''}${expl(q)}`
        : `${q.antwort ? rich(q.antwort) : ''}${q.antwortCode ? codeHtml(q.antwortCode) : ''}${expl(q)}`;
      if (q.typ === 'eingabe') return `<p class="sq-right">${esc(q.antworten[0])}</p>${q.antworten.length > 1 ? `<p class="sq-alt">Auch richtig: ${q.antworten.slice(1).map(esc).join(' · ')}</p>` : ''}${figs(q.antwortBild)}${expl(q)}`;
      return `<p class="sq-right">${q.richtig.map((i) => inline(q.optionen[i])).join(' · ')}</p>${figs(q.antwortBild)}${expl(q)}`;
    };
    const showAnswer = () => {
      const box = page.querySelector('[data-ans]');
      box.innerHTML = `<div class="sq-ans-h">Antwort</div>${answerHtml(R.cur.q)}`;
      box.hidden = false;
      fitFigs(box);
      reveal(box);
    };
    /* Antwortmöglichkeiten markieren: richtig mit Haken, falsch gewählt mit Kreuz */
    const markOpts = (q, chosen) => page.querySelectorAll('.sq-opt').forEach((o) => {
      const i = Number(o.dataset.opt), good = q.richtig.includes(i);
      if (o.tagName === 'BUTTON') o.disabled = true;
      if (!good && !chosen.includes(i)) return;
      o.classList.add(good ? 'good' : 'bad');
      const mark = o.querySelector('.sq-mark');
      mark.innerHTML = ic(good ? 'check' : 'x', 'i-sm');
      mark.setAttribute('role', 'img');
      mark.setAttribute('aria-label', good ? 'richtige Antwort' : 'falsch');
    });
    const rateButtons = () => {
      const hints = rateHints(R.cur.q, exam, R.kind === 'all' && earlyOf(R.cur.q));
      foot.innerHTML = RATE.map(([icon, label], g) => `<button type="button" class="btn btn-lg rate r${g}" data-rate="${g}"><span class="rate-l">${label}</span><small>${ic(icon, 'i-sm')}${hints[g]}</small></button>`).join('');
      foot.classList.add('rating');
      if (!touch()) foot.querySelector('[data-rate="2"]').focus({ preventScroll: true });
    };
    /* Automatisch geprüft (Antworten): Rückmeldung, dann „Weiter“ */
    const settle = (g, html) => {
      R.locked = true;
      commit(g);
      setBar();
      const fb = page.querySelector('[data-fb]');
      const right = g === 2;
      fb.innerHTML = `<div class="sq-fb ${right ? 'ok' : g === 1 ? 'part' : 'bad'}"><b>${ic(right ? 'check' : g === 1 ? 'minus' : 'x', 'i-sm')}${right ? 'Richtig' : g === 1 ? 'Teilweise richtig' : 'Nicht richtig'}</b>${html}</div>`;
      fitFigs(fb);
      reveal(fb);
      const input = page.querySelector('.sq-form input');
      foot.innerHTML = (input && !right && input.value.trim() ? btn('override', 'War richtig') : '') + btn('next', 'Weiter', true);
      if (!touch()) footBtn('next').focus({ preventScroll: true });
    };

    const act = (a) => {
      if (!R) return;
      if (a === 'end') return stop();
      if (a === 'more') return start('learn');
      if (a === 'again') return start('all');
      if (!R.cur || R.busy) return;
      const q = R.cur.q;
      if (a === 'next') { if (R.locked) advance(); return; }
      if (a === 'override') {   // andere Schreibweise, aber richtig: Wertung ersetzen
        const item = revert();
        if (item) { R.cur = item; commit(2); }
        return advance();
      }
      if (R.locked) return;
      if (a === 'show') {
        if (R.shown) return;
        R.shown = true;
        if (q.typ === 'auswahl') markOpts(q, []);
        showAnswer();
        rateButtons();
      } else if (q.typ === 'auswahl') {
        const chosen = a === 'skip' ? [] : Array.from(page.querySelectorAll('.sq-opt.on')).map((x) => Number(x.dataset.opt));
        markOpts(q, chosen);
        const hits = chosen.filter((i) => q.richtig.includes(i)).length, miss = chosen.length - hits;
        const g = hits === q.richtig.length && !miss ? 2 : hits && !miss ? 1 : 0;
        settle(g, expl(q) + figs(q.antwortBild));
      } else if (q.typ === 'eingabe') {
        const input = page.querySelector('.sq-form input');
        if (a === 'skip') input.value = '';
        const right = !!input.value.trim() && q.antworten.some((x) => same(x) === same(input.value));
        input.readOnly = true;
        settle(right ? 2 : 0, (right ? '' : `<p>Richtig ist <code>${esc(q.antworten[0])}</code></p>`) + expl(q) + figs(q.antwortBild));
      }
    };
    const rateNow = (g) => {
      if (!R || !R.cur || !R.shown || R.locked || R.busy) return;
      R.locked = true;
      commit(g);
      foot.classList.remove('rating');
      advance();
    };

    const answerOf = (q) => (q.typ === 'karte' && !q.antwort && q.antwortBild.length ? 'Siehe Bild'
      : q.typ === 'karte' ? (q.antwort ? inline(q.antwort.split('\n').find((l) => l.trim()) || '') : 'Siehe Bild') : q.typ === 'auswahl' ? q.richtig.map((i) => inline(q.optionen[i])).join(', ') : esc(q.antworten[0]));
    const result = () => {
      foot.classList.remove('rating');
      const s = stats(allKeys), todo = queueFor(doc.fragen, 'learn').length;
      const n = R.counts[0] + R.counts[1] + R.counts[2];
      const mins = Math.max(1, Math.round((Date.now() - R.t0) / 60000));
      const full = s.n && s.ok === s.n && !s.due;
      const nx = nextReview(allKeys);
      state.textContent = '';
      page.innerHTML = `<div class="sq-in sq-done">
        <span class="sq-done-ico ${full ? 'full' : ''}">${ic('check')}</span>
        <h1 class="sq-q" tabindex="-1">${full ? (s.n > 1 ? `Alle ${s.n} Karten gemeistert` : 'Gemeistert') : 'Geschafft'}</h1>
        <p class="sq-hint">${n} ${n === 1 ? 'Antwort' : 'Antworten'} in ${mins} ${mins === 1 ? 'Minute' : 'Minuten'} · ${R.counts[2]} gewusst · ${R.counts[1]} teilweise · ${R.counts[0]} nicht gewusst</p>
        <div class="lst srs-card"><div class="srs ${s.ok === s.n ? 'full' : ''}"><div class="srs-h"><span>${s.ok} von ${s.n} gemeistert</span><b class="num">${Math.round((s.ok / s.n) * 100)} %</b></div>${meter(s)}${legend(s)}</div>
          ${nx ? `<p class="hint srs-next">${ic('clock', 'i-sm')} Nächste Wiederholung ${nx.when} · ${nx.n} ${cardWord(nx.n)}${exam ? ' – vor der Klausur kommt alles noch einmal dran' : ''}</p>` : ''}</div>
        ${R.miss.length ? `<h2 class="sq-sub">Das war schwer</h2><div class="lst">${R.miss.map((q) => `<div class="sq-w"><b>${inline(qParts(q.frage).head)}</b><span>${answerOf(q)}</span></div>`).join('')}</div>` : ''}</div>`;
      foot.innerHTML = (todo ? btn('more', `Weiterlernen · ${todo}`) : btn('again', 'Alles wiederholen')) + btn('end', 'Fertig', true);
      undoBtn.hidden = !R.hist.length;
      remember(note, doc);
      scroll.scrollTop = 0;
      page.querySelector('.sq-q').focus({ preventScroll: true });
    };

    /* ----- Bedienung ----- */
    const refit = () => fitFigs(v);   // gedreht: Bild oder Text neu wählen
    window.addEventListener('resize', refit);
    const close = (then) => {
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', refit);
      remember(note, doc);
      v.dismiss();
      PL.render();
      if (then) then();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (R) stop(); else close(); return; }
      if (!R || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return;
      if (foot.classList.contains('rating') && /^[1-3]$/.test(e.key)) { e.preventDefault(); rateNow(Number(e.key) - 1); return; }
      if (/^[1-9]$/.test(e.key) && !R.locked) { const o = page.querySelectorAll('button.sq-opt')[Number(e.key) - 1]; if (o) { e.preventDefault(); o.click(); } return; }
      if ((e.key === 'Enter' || e.key === ' ') && !(e.target.closest && e.target.closest('button'))) { const b = foot.querySelector('.btn-primary:not([disabled])'); if (b) { e.preventDefault(); b.click(); } }
    };
    document.addEventListener('keydown', onKey, true);
    v.addEventListener('click', (e) => {
      const sp = e.target.closest('[data-showpic]');
      if (sp && v.contains(sp)) { const img = sp.closest('.sq-alt-pic').querySelector('.sq-pic img'); PL.imageViewer(img.src, img.alt); return; }
      const z = e.target.closest('[data-zoom]');
      if (z && v.contains(z)) { const img = z.querySelector('img'); PL.imageViewer(img.src, img.alt); return; }
      const b = e.target.closest('button');
      if (!b || !v.contains(b)) return;
      const d = b.dataset;
      if ('close' in d) { if (R) stop(); else close(); } else if ('more' in d) close(() => PL.noteSheet(note.id));
      else if ('undo' in d) undo();
      else if (d.jump) { const s = $(`[data-sec="${d.jump}"]`); s.focus({ preventScroll: true }); s.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }
      else if (d.quiz === 'learn') start('learn');
      else if (d.quiz === 'all') start('all');
      else if (d.quiz) { const qs = doc.abschnitte[d.quiz.slice(1)].fragen; start(queueFor(qs, 'learn').length ? 'learn' : 'all', qs); }
      else if (d.v && b.parentElement.matches('[data-qmode]')) {
        st().settings.quizMode = d.v; PL.save();
        b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
        $('[data-modehint]').textContent = modeHint();
      } else if (d.step) {
        const t = tasks[d.step], box = $(`[data-steps="${d.step}"]`), i = box.children.length, s = t.schritte[i];
        box.insertAdjacentHTML('beforeend', `<div class="sz-step">${s.titel ? `<h4>${inline(s.titel)}</h4>` : ''}${rich(s.text)}${s.code ? codeHtml(s.code) : ''}${figs(s.bild)}</div>`);
        fitFigs(box.lastElementChild);
        if (i + 1 < t.schritte.length) b.innerHTML = stepLabel(t, i + 1); else b.remove();
      } else if (d.rate) rateNow(Number(d.rate));
      else if (d.do) act(d.do);
      else if (d.opt && R && !R.locked && b.tagName === 'BUTTON') {
        if (R.cur.q.richtig.length > 1) {
          b.setAttribute('aria-pressed', String(b.classList.toggle('on')));
          footBtn('check').disabled = !page.querySelector('.sq-opt.on');
        } else { b.classList.add('on'); act('check'); }
      }
    });
    fitFigs(read);
    drawStand();
    remember(note, doc);
    if (opts.start === 'learn' && queueFor(doc.fragen, 'learn').length) start('learn');
    else closeBtn.focus({ preventScroll: true });
  }

  /* Eigenen Zettel öffnen (Liste, Klausur, Details). opts.start = 'learn' fängt gleich an */
  let opening = false;
  async function openNote(id, opts = {}) {
    const note = PL.files.note(id);
    if (!note || opening) return;
    opening = true;
    try { open(parse(await (await PL.files.blob(note)).text()), { note, start: opts.start }); }
    catch (e) { PL.toast(e.code === 'study' ? e.message : PL.files.err(e)); }
    finally { opening = false; }
  }
  /* Zettel von anderen und aus dem Chat */
  function show(text, title, opts = {}) {
    try { open(parse(text), { title, exam: opts.exam }); } catch (e) { PL.toast(e.message); }
  }

  /* ---------- Vorlage für die KI ----------
     PL.study.guide(o) baut die Anleitung nach Wunsch zusammen:
       o.art      'normal' (gemischt, schnell) · 'karten' (zum Aufschreiben) · 'quiz' (zum Antippen) ·
                  'vokabeln' (Wortpaare, Begriffe) · 'training' (Aufgaben wie in der Klausur)
       o.bilder   Antworten als Ausschnitte aus dem PDF (die KI muss Code ausführen und Dateien erstellen können)
       o.umfang   'kurz' · 'mittel' · 'alles'
       o.sprache  'deutsch' (Fragen auf Deutsch, Fachsprache bleibt) · 'material' (wie das Material)
       o.training Abschnitt „Klausurtraining“ am Ende
       o.wunsch   was drankommen soll (frei, vom Nutzer)
     PL.study.GUIDE ist die Anleitung mit den Standardwerten. */
  const GUIDE_ARTS = {
    normal: { titel: 'Normal', text: 'Gemischte Fragen, schnell gemacht', icon: 'layers' },
    karten: { titel: 'Zum Aufschreiben', text: 'Karteikarten mit vollständigen Antworten zum Aufdecken', icon: 'cards' },
    quiz: { titel: 'Quiz', text: 'Auswahl und Stimmt/Stimmt nicht zum schnellen Antippen', icon: 'tasks' },
    vokabeln: { titel: 'Vokabeln & Begriffe', text: 'Wortpaare und Fachbegriffe, z. B. Deutsch → Englisch', icon: 'book' },
    training: { titel: 'Klausurtraining', text: 'Aufgaben wie in der Klausur mit Tipp, Ansatz und Lösung', icon: 'exam' },
  };
  const GUIDE_DEFAULT = { art: 'normal', bilder: false, umfang: 'mittel', sprache: 'deutsch', training: true, wunsch: '' };
  function guide(o = {}) {
    o = Object.assign({}, GUIDE_DEFAULT, o);
    if (!GUIDE_ARTS[o.art]) o.art = 'normal';
    const L = [];
    const add = (...x) => L.push(...x);
    add('Erstelle aus meinem Lernmaterial (angehängt oder unten eingefügt) einen interaktiven Lernzettel für die App „Punktlandung“.', '');
    if (o.bilder) add('Erstelle die Datei mit Code (z. B. Python) und gib sie mir als Datei zum Herunterladen, Endung .punkt. Schreib den Inhalt nicht in den Chat – mit Bildern ist er dafür zu groß. Kein HTML.');
    else add('Gib nur eine einzige JSON-Datei aus (Endung .punkt), ohne Text davor oder danach. Kein HTML.');
    add('Halte dich an den Stoff im Material und erfinde nichts dazu.', '');
    add('Aufbau:', '{', `  "format": "${FORMAT}",`, `  "version": ${VERSION},`, '  "titel": "höchstens 80 Zeichen",', '  "fach": "z. B. Informatik",',
      '  "untertitel": "z. B. LK Q1, 2. Klausur",', '  "abschnitte": [', '    { "titel": "Thema 1", "bloecke": [ … ], "fragen": [ … ] }', '  ]', '}', '');
    add('Blöcke (Reihenfolge frei):',
      '{ "typ": "text", "titel": "optional", "text": "Absätze mit Leerzeile, Aufzählung mit - am Zeilenanfang" }',
      '{ "typ": "merke", "titel": "optional", "text": "…" }',
      '  ebenso "achtung" (typische Fehler) und "beispiel"; "code" ist dort zusätzlich möglich',
      '{ "typ": "code", "titel": "optional", "code": ["Zeile 1", "Zeile 2"] }',
      '{ "typ": "tabelle", "titel": "optional", "kopf": ["A", "B"], "zeilen": [["1", "2"]] }',
      '{ "typ": "aufgabe", "titel": "…", "text": "Aufgabenstellung", "schritte": [ { "titel": "Tipp", "text": "…" }, { "titel": "Ansatz", "text": "…" }, { "titel": "Lösung", "text": "…", "code": ["…"] } ] }');
    if (o.bilder) add('{ "typ": "bild", "titel": "optional", "daten": "data:image/png;base64,…", "beschreibung": "was man sieht" }');
    add('', 'Fragen ("erklaerung" und "code" sind überall optional):',
      '{ "typ": "karte", "frage": "…", "antwort": "…" }',
      '{ "typ": "auswahl", "frage": "…", "optionen": ["…", "…", "…", "…"], "richtig": "genauer Wortlaut der richtigen Option", "erklaerung": "warum" }',
      '  mehrere richtige: "richtig": ["…", "…"]',
      '{ "typ": "wahr", "frage": "Aussage", "richtig": true, "erklaerung": "…" }',
      '{ "typ": "eingabe", "frage": "…", "antworten": ["erwartete Antwort", "andere Schreibweise"], "erklaerung": "…" }',
      '  nur für kurze, eindeutige Antworten',
      'Angaben zur Frage (Quelle, Zitat, Daten) stehen nach einer Leerzeile in "frage": Der erste Absatz ist die Frage, der Rest steht klein darunter.');
    if (o.bilder) add('Bilder: "antwortBild" zeigt sich beim Aufdecken, "bild" schon bei der Frage – jeweils "data:image/png;base64,…" oder eine Liste davon. In Aufgaben-Schritten: "bild": { "daten": "data:image/png;base64,…", "beschreibung": "…" }.');
    add('', 'Im Text geht **fett** und `Code`. Formeln mit Unicode schreiben (x², √, →, ≤), kein LaTeX.', '');

    add('So sollen die Fragen sein:');
    if (o.art === 'normal') add('- verschiedene Arten gemischt, vom Begriff bis zur Anwendung', '- falsche Optionen sollen typische Denkfehler sein');
    if (o.art === 'karten') add('- fast nur "karte": Ich schreibe die Antwort auf ein Blatt, decke dann auf und vergleiche',
      '- jede Frage fragt nach etwas, das man auswendig aufschreiben kann: eine Liste, eine Definition, einen Aufbau, ein Beispiel mit Wirkung',
      '- die Antwort ist vollständig und so formuliert wie im Material, Listen als Aufzählung mit -',
      '- typische Fehler und Hinweise aus dem Material gehören in "erklaerung"',
      '- nur dort "wahr" oder "auswahl", wo es eine echte Stolperfalle gibt');
    if (o.art === 'quiz') add('- vor allem "auswahl" mit vier Optionen, dazu "wahr" und kurze "eingabe"',
      '- kurze Fragen, die man in ein paar Sekunden beantwortet',
      '- falsche Optionen sind typische Denkfehler, nie offensichtlich falsch',
      '- jede Frage mit "erklaerung": warum die Antwort stimmt und die anderen nicht');
    if (o.art === 'vokabeln') add('- jedes Wort und jeder Fachbegriff aus dem Material wird eine Frage, keine doppelt',
      '- Vokabeln als "eingabe" in eine Richtung (gefragt in meiner Sprache, Antwort in der Fremdsprache), andere richtige Schreibweisen in "antworten"',
      '- Fachbegriffe mit Erklärung als "karte"',
      '- in "erklaerung" ein Beispielsatz aus dem Material, wenn es einen gibt');
    if (o.art === 'training') add('- vor allem "aufgabe"-Blöcke wie in der Klausur, vom Leichten zum Schweren, mit den Schritten Tipp, Ansatz, Lösung',
      '- die Lösung ist vollständig: ganzer Rechenweg, ganzer Code oder ein ausformulierter Mustertext',
      '- dazu Fragen, die die typischen Fehler bei diesen Aufgaben abfragen');
    add(o.umfang === 'kurz' ? '- nur das Wichtigste: insgesamt etwa 15 bis 25 Fragen in 3 bis 5 Abschnitten'
      : o.umfang === 'alles' ? '- den ganzen Stoff abdecken: jede Liste, jede Definition, jedes Beispiel, auch wenn es 80 Fragen oder mehr werden; ein Abschnitt pro Thema'
      : '- 4 bis 8 Abschnitte, je einer pro Thema, mit 3 bis 8 Fragen');
    add(o.sprache === 'material' ? '- Fragen, Antworten und Erklärungen in der Sprache des Materials'
      : '- Fragen und Erklärungen auf Deutsch; was ich in der Klausur in einer anderen Sprache brauche (Fachbegriffe, Zitate, Formulierungen), bleibt in dieser Sprache');
    add('- Abschnitte und Fragen in der Reihenfolge des Materials (gibt es einen Spickzettel oder eine Übersicht, in deren Reihenfolge), damit sie aufeinander aufbauen',
      '- nichts doppelt abfragen: Steht etwas an zwei Stellen, kommt es nur einmal dran',
      '- kurze Absätze in den Blöcken');
    if (o.training && o.art !== 'training') add('- zum Schluss ein Abschnitt „Klausurtraining“ mit Aufgaben und Lösungsschritten');
    add('- Anführungszeichen und Zeilenumbrüche im JSON richtig maskieren');

    if (o.bilder) add('', 'So machst du die Bilder:',
      '- Schneide die passende Stelle aus meinem PDF (oder meinen Fotos) aus, nicht die ganze Seite – z. B. mit PyMuPDF: page.get_pixmap(clip=Rechteck, matrix=Matrix(3, 3)), als PNG',
      '- ein Bild höchstens etwa 270 pt breit (eine Spalte), damit es am Handy lesbar bleibt; breite Tabellen und Kästen in Teile schneiden und untereinander setzen',
      '- lange Fließtexte nicht als Bild, sondern als Text in "antwort"',
      '- steht das Gesuchte in einem größeren Ausschnitt, markier es gelb wie mit einem Textmarker',
      '- jede Karte mit Bild hat trotzdem eine kurze Textantwort in "antwort"',
      '- jedes Bild nur einmal verwenden, die ganze Datei unter 15 MB',
      '- prüf am Ende, ob die Datei gültiges JSON ist',
      '- kannst du keine PDFs lesen oder keine Dateien erstellen, sag es mir, statt Bilder zu erfinden');

    const w = String(o.wunsch || '').trim();
    if (w) add('', 'Das soll drankommen – nur das, in dieser Reihenfolge, Hinweise in Klammern beachten:', w);
    return L.join('\n');
  }
  const GUIDE = guide();

  PL.study = { FORMAT, VERSION, GUIDE, GUIDE_ARTS, GUIDE_DEFAULT, guide, parse, open, openNote, show, progress, stats, noteStats, noteInfo, noteExtra, meter, legend, countText, cardOf, keysOf };
  PL.extraActions = Object.assign(PL.extraActions || {}, {
    'open-study': (d) => openNote(d.id),
    'learn-study': (d) => openNote(d.id, { start: 'learn' }),
  });
})();
