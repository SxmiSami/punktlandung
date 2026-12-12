/* Interaktive Lernzettel (.punkt)
   Eine .punkt-Datei ist JSON und enthält nur Inhalte (Text, Code, Tabellen, Aufgaben, Fragen) – nie HTML
   oder Skripte. Alles wird beim Zeichnen maskiert, deshalb sind auch Dateien von anderen ungefährlich.
   - PL.study.parse(text)   prüft und vereinheitlicht eine Datei, wirft verständliche Fehler
   - PL.study.open(doc, …)  Lernansicht mit Abfrage
   - PL.study.GUIDE         Vorlage, mit der eine KI aus einem PDF eine .punkt-Datei macht
   Lernstand: PL.state.learn = { Schlüssel: { s, n, w, t } } (s = in Folge richtig, n = beantwortet,
   w = falsch, t = zuletzt). Der Schlüssel entsteht aus der Frage selbst: Er bleibt gültig, wenn man eine
   verbesserte Fassung des Zettels hochlädt, und wird nie mit dem Zettel geteilt. */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const st = () => PL.state;
  const FORMAT = 'punktlandung-lernzettel', VERSION = 1;
  const MAX = 10 * 1024 * 1024;
  const SITZT = 2;                 // so oft in Folge richtig (in verschiedenen Runden)
  const ROUND = 10;                // Fragen pro Runde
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

  function question(q) {
    if (!isObj(q)) return null;
    const out = { frage: str(q.frage).trim(), code: lines(q.code), erklaerung: str(q.erklaerung).trim() };
    if (!out.frage) return null;
    const typ = one(q.typ).toLowerCase();
    if (typ === 'karte') {
      out.typ = 'karte';
      out.antwort = str(q.antwort).trim();
      out.antwortCode = lines(q.antwortCode);
      if (!out.antwort && !out.antwortCode) return null;
      out.key = hash([out.frage, out.code, out.antwort, out.antwortCode].join('|'));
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
      const schritte = list(b.schritte).map((s) => (isObj(s) ? { titel: one(s.titel), text: lines(s.text), code: lines(s.code) } : { titel: '', text: lines(s), code: '' })).filter((s) => s.text || s.code);
      return text || code ? { typ, titel: titel || 'Aufgabe', text, code, schritte } : null;
    }
    if (typ === 'bild') {
      const src = str(b.daten).replace(/\s+/g, '');
      return /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src) ? { typ, src, text: one(b.beschreibung) } : null;
    }
    return typ ? { typ: 'neu' } : null;   // Block aus einer neueren Fassung des Formats
  }

  /* Liefert { titel, fach, untertitel, abschnitte: [{ titel, bloecke, fragen }], fragen, skipped } */
  function parse(text) {
    text = String(text || '').replace(/^﻿/, '').trim();
    if (!text) throw fail('Die Datei ist leer.');
    if (text.length > MAX) throw fail('Der Lernzettel ist zu groß (höchstens 10 MB).');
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

  const countText = (doc) => {
    const a = doc.abschnitte.length, f = doc.fragen.length;
    return `${a} ${a === 1 ? 'Abschnitt' : 'Abschnitte'} · ${f ? `${f} ${f === 1 ? 'Frage' : 'Fragen'}` : 'keine Fragen'}`;
  };

  /* ---------- Lernstand ---------- */
  const entry = (q) => (st().learn || {})[q.key];
  const sitzt = (q) => { const e = entry(q); return !!e && e.s >= SITZT; };
  const weak = (q) => { const e = entry(q); return !!e && e.s === 0; };
  const progress = (qs) => ({ n: qs.length, ok: qs.filter(sitzt).length });
  /* Trägt eine Antwort ein und liefert den Stand davor */
  function record(q, right, from) {
    const all = st().learn = st().learn || {};
    const e = from || all[q.key] || { s: 0, n: 0, w: 0 };
    all[q.key] = { s: right ? e.s + 1 : 0, n: e.n + 1, w: e.w + (right ? 0 : 1), t: new Date().toISOString() };
    PL.save();
    return e;
  }
  /* Kurzfassung am Eintrag, damit Listen den Stand ohne die Datei zeigen können */
  function remember(note, doc) {
    if (!note) return;
    const p = progress(doc.fragen);
    if (!note.learn || note.learn.n !== p.n || note.learn.ok !== p.ok) { note.learn = p; PL.save(); }
  }
  const noteInfo = (note) => (note.learn && note.learn.n ? `Interaktiv · ${note.learn.ok} von ${note.learn.n} ${note.learn.n === 1 ? 'Frage sitzt' : 'Fragen sitzen'}` : 'Interaktiv');

  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Zuerst, was zuletzt falsch war, dann Neues, dann Unsicheres, zuletzt, was am längsten sitzt */
  function pick(qs, n) {
    const rank = (q) => { const e = entry(q); return !e ? 1 : e.s === 0 ? 0 : e.s < SITZT ? 2 : 3; };
    const time = (q) => (entry(q) || {}).t || '';
    return shuffle(qs.slice().sort((a, b) => rank(a) - rank(b) || time(a).localeCompare(time(b))).slice(0, n));
  }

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
      case 'bild': return `<figure class="sz-b sz-img"><img src="${b.src}" alt="${esc(b.text)}">${b.text ? `<figcaption>${inline(b.text)}</figcaption>` : ''}</figure>`;
      case 'neu': return '<div class="sz-b"><p class="hint">Dieser Teil braucht eine neuere Version der App.</p></div>';
      default: return `<div class="sz-b sz-box ${b.typ}"><h3>${b.typ === 'achtung' ? ic('alert', 'i-sm') : ''}${inline(b.titel)}</h3>${rich(b.text)}${b.code ? codeHtml(b.code) : ''}</div>`;
    }
  }

  /* Eingaben vergleichen: Groß/klein, Leerzeichen, Anführungszeichen, Komma/Punkt und Schlusszeichen sind egal */
  const same = (a) => String(a).normalize('NFKC').toLowerCase().replace(/[„“”«»]/g, '"').replace(/[‚‘’]/g, "'").replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, '').replace(/[;.!]+$/, '');
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = () => window.matchMedia('(pointer: coarse)').matches;

  /* ---------- Lernansicht ----------
     opts.note = eigener Zettel (für den Lernstand in der Liste und „Details“) */
  function open(doc, opts = {}) {
    const note = opts.note || null;
    const title = (note && note.title) || opts.title || doc.titel;
    const tasks = {};
    const secCount = (s) => { const p = progress(s.fragen); return p.n ? `${p.ok}/${p.n}` : ''; };
    const sections = doc.abschnitte.map((s, i) => {
      const body = s.bloecke.map((b, j) => { const id = `${i}-${j}`; if (b.typ === 'aufgabe') tasks[id] = b; return blockHtml(b, id); }).join('');
      const n = s.fragen.length;
      return `<section data-sec="${i}" tabindex="-1"><h2>${inline(s.titel)}</h2><div class="lst">
        ${body ? `<div class="sz-body">${body}</div>` : ''}
        ${n ? `<button type="button" class="lst-foot" data-quiz="${i}">${n === 1 ? 'Eine Frage' : `${n} Fragen`} dazu üben${ic('chevron-right')}</button>` : ''}</div></section>`;
    }).join('');
    const toc = doc.abschnitte.length > 1 ? `<nav class="lst sz-toc" aria-label="Inhalt">${doc.abschnitte.map((s, i) => `<button type="button" class="lrow link" data-jump="${i}"><span class="t"><b>${inline(s.titel)}</b></span><span class="r" data-toc="${i}"></span></button>`).join('')}</nav>` : '';
    const v = PL.overlay('tn-study', `
      <div class="tn-bar"><button type="button" class="btn btn-ghost" data-close>Schließen</button><span class="tn-state" data-state></span>${note ? `<button type="button" class="icon-btn" data-more aria-label="Details: Speicherort, Klausur, Teilen" title="Details">${ic('dots')}</button>` : '<span></span>'}</div>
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
    const closeBtn = $('[data-close]'), state = $('[data-state]'), more = $('[data-more]');
    let R = null;        // laufende Runde
    let readY = 0;

    const drawStand = () => {
      const p = progress(doc.fragen), w = doc.fragen.filter(weak).length, full = p.ok === p.n;
      $('[data-stand]').innerHTML = !p.n ? '' : `<div class="lst sz-stand">
        <div class="ev-learn ${full ? 'full' : ''}"><div class="ev-learn-h"><span>${full && p.n > 1 ? `Alle ${p.n} Fragen sitzen` : `${p.ok} von ${p.n} Fragen sitzen`}</span><b>${Math.round((p.ok / p.n) * 100)} %</b></div>
        <span class="tp-bar"><i style="--p:${(p.ok / p.n).toFixed(3)}"></i></span></div>
        <div class="sz-acts"><button type="button" class="btn btn-primary" data-quiz="all">${p.n > ROUND ? `${ROUND} Fragen üben` : 'Fragen üben'}</button>
        ${w && w < p.n ? `<button type="button" class="btn" data-quiz="weak">Schwächen · ${w}</button>` : ''}</div>
        <p class="hint">Eine Frage sitzt, wenn du sie in zwei Runden hintereinander richtig hast.</p></div>`;
      doc.abschnitte.forEach((s, i) => { const el = $(`[data-toc="${i}"]`); if (el) el.textContent = secCount(s); });
    };

    /* ----- Runde ----- */
    const btn = (act, label, pri) => `<button type="button" class="btn btn-lg ${pri ? 'btn-primary' : ''}" data-do="${act}">${label}</button>`;
    const footBtn = (act) => foot.querySelector(`[data-do="${act}"]`);
    const setBar = () => bar.querySelector('i').style.setProperty('--p', (R.done / R.total).toFixed(3));

    const start = (qs) => {
      if (!qs.length) return;
      if (!R) readY = scroll.scrollTop;
      R = { queue: qs.map((q) => ({ q })), total: qs.length, done: 0, wrong: [], cur: null, locked: false };
      read.hidden = true; page.hidden = foot.hidden = bar.hidden = false;
      if (more) more.style.visibility = 'hidden';
      closeBtn.textContent = 'Beenden';
      next();
    };
    const stop = () => {
      R = null;
      page.hidden = foot.hidden = bar.hidden = true; read.hidden = false;
      if (more) more.style.visibility = '';
      closeBtn.textContent = 'Schließen'; state.textContent = '';
      drawStand();
      remember(note, doc);
      scroll.scrollTop = readY;
      closeBtn.focus({ preventScroll: true });
    };

    const next = () => {
      setBar();
      R.cur = R.queue.shift();
      if (!R.cur) return result();
      R.locked = false;
      const q = R.cur.q;
      state.textContent = R.cur.again ? 'Nochmal' : `${R.total - R.queue.filter((x) => !x.again).length} von ${R.total}`;
      let h = `<h1 class="sq-q" tabindex="-1">${inline(q.frage)}</h1>${q.code ? codeHtml(q.code) : ''}`;
      if (q.typ === 'auswahl') {
        const order = q.fest ? [0, 1] : shuffle(q.optionen.map((_, i) => i));
        const multi = q.richtig.length > 1;
        h += `${multi ? '<p class="sq-hint">Mehrere Antworten sind richtig.</p>' : q.fest ? '<p class="sq-hint">Stimmt das?</p>' : ''}<div class="sq-opts">${order.map((i) => `<button type="button" class="sq-opt" data-opt="${i}" ${multi ? 'aria-pressed="false"' : ''}><span>${inline(q.optionen[i])}</span><span class="sq-mark"></span></button>`).join('')}</div>`;
        foot.innerHTML = btn('skip', 'Weiß ich nicht') + (multi ? btn('check', 'Prüfen', true) : '');
      } else if (q.typ === 'eingabe') {
        h += '<form class="sq-form"><input class="input" aria-label="Deine Antwort" placeholder="Deine Antwort" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="200"></form>';
        foot.innerHTML = btn('skip', 'Weiß ich nicht') + btn('check', 'Prüfen', true);
      } else {
        foot.innerHTML = btn('flip', 'Antwort zeigen', true);
      }
      if (footBtn('check')) footBtn('check').disabled = true;
      page.innerHTML = `<div class="sq-in">${h}<div data-fb aria-live="polite"></div></div>`;
      scroll.scrollTop = 0;
      const input = page.querySelector('.sq-form input');
      if (input) {
        input.oninput = () => { const b = footBtn('check'); if (b) b.disabled = !input.value.trim(); };
        page.querySelector('.sq-form').onsubmit = (e) => { e.preventDefault(); if (R.locked) act('next'); else if (input.value.trim()) act('check'); };
      }
      (input || page.querySelector('.sq-q')).focus({ preventScroll: true });
    };

    /* Antwort steht fest: merken, Rückmeldung zeigen (ohne html geht es gleich weiter) */
    const settle = (right, html) => {
      const { q, again } = R.cur;
      R.locked = true;
      if (!again) R.cur.before = record(q, right);   // Wiederholungen in derselben Runde zählen nicht
      if (right) R.done++;
      else { if (!again) R.wrong.push(q); R.queue.push({ q, again: true }); }
      setBar();
      if (html == null) return;
      const fb = page.querySelector('[data-fb]');
      fb.innerHTML = `<div class="sq-fb ${right ? 'ok' : 'bad'}"><b>${ic(right ? 'check' : 'x', 'i-sm')}${right ? 'Richtig' : 'Nicht richtig'}</b>${html}</div>`;
      reveal(fb);
      const input = page.querySelector('.sq-form input');
      foot.innerHTML = (input && !right && input.value.trim() ? btn('override', 'War richtig') : '') + btn('next', 'Weiter', true);
      if (!touch()) footBtn('next').focus({ preventScroll: true });
    };
    const reveal = (el) => requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(), s = scroll.getBoundingClientRect();
      if (r.bottom > s.bottom) scroll.scrollBy({ top: Math.min(r.bottom - s.bottom + 16, r.top - s.top - 16), behavior: calm() ? 'auto' : 'smooth' });
    });
    const expl = (q) => (q.erklaerung ? rich(q.erklaerung) : '');

    const act = (a) => {
      if (!R) return;
      if (a === 'weak') return start(shuffle(R.wrong));
      if (a === 'round') return start(pick(doc.fragen, ROUND));
      if (a === 'end') return stop();
      if (!R.cur) return;
      const q = R.cur.q;
      if (a === 'next') { if (R.locked) next(); return; }
      if (a === 'override') {   // Schreibweise war anders, Antwort aber richtig: Wertung zurücknehmen
        R.queue.pop(); R.done++;
        if (!R.cur.again) { R.wrong.pop(); record(q, true, R.cur.before); }
        return next();
      }
      if (R.locked) return;
      if (a === 'flip') {
        const fb = page.querySelector('[data-fb]');
        fb.innerHTML = `<div class="sq-fb">${rich(q.antwort)}${q.antwortCode ? codeHtml(q.antwortCode) : ''}${expl(q)}</div>`;
        reveal(fb);
        foot.innerHTML = btn('no', 'Wusste ich nicht') + btn('yes', 'Wusste ich', true);
        if (!touch()) footBtn('yes').focus({ preventScroll: true });
      } else if (a === 'yes' || a === 'no') {
        settle(a === 'yes');
        next();
      } else if (q.typ === 'auswahl') {
        const chosen = a === 'skip' ? [] : Array.from(page.querySelectorAll('.sq-opt.on')).map((x) => Number(x.dataset.opt));
        page.querySelectorAll('.sq-opt').forEach((o) => {
          const i = Number(o.dataset.opt), good = q.richtig.includes(i);
          o.disabled = true;
          if (!good && !chosen.includes(i)) return;
          o.classList.add(good ? 'good' : 'bad');
          const mark = o.querySelector('.sq-mark');
          mark.innerHTML = ic(good ? 'check' : 'x', 'i-sm');
          mark.setAttribute('role', 'img');
          mark.setAttribute('aria-label', good ? 'richtige Antwort' : 'falsch');
        });
        settle(chosen.length === q.richtig.length && chosen.every((i) => q.richtig.includes(i)), expl(q));
      } else if (q.typ === 'eingabe') {
        const input = page.querySelector('.sq-form input');
        if (a === 'skip') input.value = '';
        const right = !!input.value.trim() && q.antworten.some((x) => same(x) === same(input.value));
        input.readOnly = true;
        settle(right, (right ? '' : `<p>Richtig ist <code>${esc(q.antworten[0])}</code></p>`) + expl(q));
      }
    };

    const answerOf = (q) => (q.typ === 'karte' ? inline(q.antwort.split('\n')[0] || 'Siehe Code') : q.typ === 'auswahl' ? q.richtig.map((i) => inline(q.optionen[i])).join(', ') : esc(q.antworten[0]));
    const result = () => {
      const w = R.wrong.length;
      state.textContent = '';
      page.innerHTML = `<div class="sq-in"><h1 class="sq-q" tabindex="-1">${w ? `${R.total - w} von ${R.total} auf Anhieb richtig` : R.total === 1 ? 'Richtig' : `Alle ${R.total} auf Anhieb richtig`}</h1>
        <p class="sq-hint">${w ? 'Das solltest du dir noch einmal ansehen:' : 'Wiederhol sie in ein paar Tagen noch einmal, dann bleibt es hängen.'}</p>
        ${w ? `<div class="lst">${R.wrong.map((q) => `<div class="sq-w"><b>${inline(q.frage)}</b><span>${answerOf(q)}</span></div>`).join('')}</div>` : ''}</div>`;
      foot.innerHTML = (w ? btn('weak', w === 1 ? 'Diese nochmal' : `Diese ${w} nochmal`) : btn('round', 'Noch eine Runde')) + btn('end', 'Fertig', true);
      remember(note, doc);
      scroll.scrollTop = 0;
      page.querySelector('.sq-q').focus({ preventScroll: true });
    };

    /* ----- Bedienung ----- */
    const close = (then) => {
      document.removeEventListener('keydown', onKey, true);
      remember(note, doc);
      v.dismiss();
      PL.render();
      if (then) then();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (R) stop(); else close(); return; }
      if (!R || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return;
      if (/^[1-9]$/.test(e.key) && !R.locked) { const o = page.querySelectorAll('.sq-opt')[Number(e.key) - 1]; if (o) { e.preventDefault(); o.click(); } return; }
      if ((e.key === 'Enter' || e.key === ' ') && !(e.target.closest && e.target.closest('button'))) { const b = foot.querySelector('.btn-primary:not([disabled])'); if (b) { e.preventDefault(); b.click(); } }
    };
    document.addEventListener('keydown', onKey, true);
    v.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !v.contains(b)) return;
      const d = b.dataset;
      if ('close' in d) { if (R) stop(); else close(); } else if ('more' in d) close(() => PL.noteSheet(note.id));
      else if (d.jump) { const s = $(`[data-sec="${d.jump}"]`); s.focus({ preventScroll: true }); s.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }
      else if (d.quiz === 'all') start(pick(doc.fragen, ROUND));
      else if (d.quiz === 'weak') start(pick(doc.fragen.filter(weak), ROUND));
      else if (d.quiz) start(doc.abschnitte[d.quiz].fragen);
      else if (d.step) {
        const t = tasks[d.step], box = $(`[data-steps="${d.step}"]`), i = box.children.length, s = t.schritte[i];
        box.insertAdjacentHTML('beforeend', `<div class="sz-step">${s.titel ? `<h4>${inline(s.titel)}</h4>` : ''}${rich(s.text)}${s.code ? codeHtml(s.code) : ''}</div>`);
        if (i + 1 < t.schritte.length) b.innerHTML = stepLabel(t, i + 1); else b.remove();
      } else if (d.do) act(d.do);
      else if (d.opt && R && !R.locked) {
        if (R.cur.q.richtig.length > 1) {
          b.setAttribute('aria-pressed', String(b.classList.toggle('on')));
          footBtn('check').disabled = !page.querySelector('.sq-opt.on');
        } else { b.classList.add('on'); act('check'); }
      }
    });
    drawStand();
    remember(note, doc);
    closeBtn.focus({ preventScroll: true });
  }

  /* Eigenen Zettel öffnen (Liste, Klausur, Details) */
  let opening = false;
  async function openNote(id) {
    const note = PL.files.note(id);
    if (!note || opening) return;
    opening = true;
    try { open(parse(await (await PL.files.blob(note)).text()), { note }); }
    catch (e) { PL.toast(e.code === 'study' ? e.message : PL.files.err(e)); }
    finally { opening = false; }
  }
  /* Zettel von anderen und aus dem Chat */
  function show(text, title) {
    try { open(parse(text), { title }); } catch (e) { PL.toast(e.message); }
  }

  /* ---------- Vorlage für die KI ---------- */
  const GUIDE = `Erstelle aus meinem Lernmaterial (angehängt oder unten eingefügt) einen interaktiven Lernzettel für die App „Punktlandung“.

Gib nur eine einzige JSON-Datei aus (Endung .punkt), ohne Text davor oder danach. Kein HTML. Halte dich an den Stoff im Material und erfinde nichts dazu.

Aufbau:
{
  "format": "${FORMAT}",
  "version": ${VERSION},
  "titel": "höchstens 80 Zeichen",
  "fach": "z. B. Informatik",
  "untertitel": "z. B. LK Q1, 2. Klausur",
  "abschnitte": [
    { "titel": "Thema 1", "bloecke": [ … ], "fragen": [ … ] }
  ]
}

Blöcke (Reihenfolge frei):
{ "typ": "text", "titel": "optional", "text": "Absätze mit Leerzeile, Aufzählung mit - am Zeilenanfang" }
{ "typ": "merke", "titel": "optional", "text": "…" }
  ebenso "achtung" (typische Fehler) und "beispiel"; "code" ist dort zusätzlich möglich
{ "typ": "code", "titel": "optional", "code": ["Zeile 1", "Zeile 2"] }
{ "typ": "tabelle", "titel": "optional", "kopf": ["A", "B"], "zeilen": [["1", "2"]] }
{ "typ": "aufgabe", "titel": "…", "text": "Aufgabenstellung", "schritte": [ { "titel": "Tipp", "text": "…" }, { "titel": "Ansatz", "text": "…" }, { "titel": "Lösung", "text": "…", "code": ["…"] } ] }

Fragen ("erklaerung" und "code" sind überall optional):
{ "typ": "karte", "frage": "…", "antwort": "…" }
{ "typ": "auswahl", "frage": "…", "optionen": ["…", "…", "…", "…"], "richtig": "genauer Wortlaut der richtigen Option", "erklaerung": "warum" }
  mehrere richtige: "richtig": ["…", "…"]
{ "typ": "wahr", "frage": "Aussage", "richtig": true, "erklaerung": "…" }
{ "typ": "eingabe", "frage": "…", "antworten": ["erwartete Antwort", "andere Schreibweise"], "erklaerung": "…" }
  nur für kurze, eindeutige Antworten

Im Text geht **fett** und \`Code\`. Formeln mit Unicode schreiben (x², √, →, ≤), kein LaTeX.

So wird er gut:
- 4 bis 8 Abschnitte, je einer pro Thema, kurze Absätze
- pro Abschnitt 3 bis 8 Fragen, verschiedene Arten gemischt, vom Begriff bis zur Anwendung
- falsche Optionen sollen typische Denkfehler sein
- zum Schluss ein Abschnitt „Klausurtraining“ mit Aufgaben und Lösungsschritten
- Anführungszeichen und Zeilenumbrüche im JSON richtig maskieren`;

  PL.study = { FORMAT, VERSION, GUIDE, parse, open, openNote, show, progress, noteInfo, countText };
  PL.extraActions = Object.assign(PL.extraActions || {}, { 'open-study': (d) => openNote(d.id) });
})();
