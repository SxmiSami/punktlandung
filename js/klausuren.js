/* Klausuren (ab 0.28): alle Klausuren, Tests und Abiprüfungen an einem Ort
   - Übersicht (#/klausuren): die nächste groß mit Countdown, Lernstand und „Karteikarten lernen“, darunter die
     übrigen, ein kleiner Monatskalender, Karteikarten ohne Klausur und eingeklappt das Vergangene
   - Klausur (#/klausuren/<id>): Karteikarten mit Lernstand, Dateien (PDFs, Fotos, Notizen), Dateien von anderen
     fürs selbe Fach (übernehmen = Kopie in die eigenen Dateien, zur Klausur), Themen zum Abhaken
   Der Lernstand der Karteikarten kommt live aus PL.state.learn über die Schlüssel am Zettel (note.keys). */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const st = () => PL.state;
  const F = () => PL.files;
  Object.assign(PL.ui, { klMonth: 0, klSlide: null, klPast: false });
  const MONTHS_LONG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const WD_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  const exams = () => st().events.filter(PL.isExamEvent).slice().sort((a, b) => a.date.localeCompare(b.date) || (a.title || '').localeCompare(b.title || ''));
  const longDay = (iso) => { const d = PL.parseDate(iso); return `${WD_LONG[d.getDay()]}, ${d.getDate()}. ${MONTHS_LONG[d.getMonth()]}`; };
  const shortDay = (iso) => (PL.eventDayLabel ? PL.eventDayLabel(iso) : PL.fmtDate(iso));
  const nameOf = (e) => (PL.eventName ? PL.eventName(e) : e.title || e.type);
  const slotOf = (e) => (PL.eventSlotText ? PL.eventSlotText(e) : '');
  const relLower = (n) => (n === 0 ? 'heute' : n === 1 ? 'morgen' : n > 1 ? `in ${n} Tagen` : PL.relDays(n).toLowerCase());
  const subjTile = (e) => { const s = PL.subject(e.subjectId); return s ? `<span class="subj-code" style="--c:${s.color}">${esc(s.short)}</span>` : `<span class="ico-tile">${ic('exam')}</span>`; };
  const typeOfNote = (n) => PL.fileType(n.mime, PL.isTextNote && PL.isTextNote(n) ? '' : n.ext ? 'x.' + n.ext : n.title);
  const tile = (t) => `<span class="note-tile" style="--c:${t.color}" title="${esc(t.name)}">${ic(t.icon)}<b>${esc(t.label)}</b></span>`;
  const cardWord = (n) => (n === 1 ? 'Karte' : 'Karten');

  /* Karteikarten einer Klausur: alle eigenen interaktiven Zettel, Stand über ihre Schlüssel */
  function cardsOf(e) {
    const notes = F().notesForExam(e.id).filter(PL.isStudyNote);
    const keys = new Set();
    notes.forEach((n) => { if (Array.isArray(n.keys)) n.keys.forEach((k) => keys.add(k)); });
    let s = keys.size ? PL.study.stats([...keys]) : null;
    if (!s) {   // ältere Zettel ohne Schlüssel: Kurzfassung vom letzten Öffnen
      const sums = notes.map(PL.study.noteStats).filter(Boolean);
      if (sums.length) s = sums.reduce((a, b) => ({ n: a.n + b.n, ok: a.ok + b.ok, l: a.l + b.l, neu: a.neu + b.neu, due: a.due + b.due }));
    }
    return { notes, s, todo: s ? s.due + s.l + s.neu : 0 };
  }
  const pct = (s) => Math.round((s.ok / s.n) * 100);

  /* Kleine Balken in der Zeile: Karteikarten und Themen */
  function rowMeters(e, c) {
    const tp = PL.topicProgress(e);
    const m = [];
    if (c.s && c.s.n) m.push(`<span class="kl-m" title="Karteikarten: ${c.s.ok} von ${c.s.n} gemeistert">${ic('cards', 'i-sm')}${PL.study.meter(c.s, 'sm')}<span class="num">${c.s.ok}/${c.s.n}</span></span>`);
    if (tp) m.push(`<span class="kl-m ${tp.done === tp.total ? 'full' : ''}" title="${esc(PL.topicText(tp))}">${ic('check', 'i-sm')}<span class="tp-bar"><i style="--p:${tp.p.toFixed(3)}"></i></span><span class="num">${tp.done}/${tp.total}</span></span>`);
    return m.length ? `<span class="kl-ms">${m.join('')}</span>` : '';
  }
  function row(e) {
    const n = PL.daysUntil(e.date), c = cardsOf(e);
    const slot = slotOf(e);
    return `<a class="lrow link kl-row" href="#/klausuren/${e.id}">${subjTile(e)}
      <span class="t"><b>${esc(nameOf(e))}</b><span>${esc(e.type)} · ${esc(shortDay(e.date))}${slot ? ' · ' + esc(slot) : ''}</span>${rowMeters(e, c)}</span>
      <span class="r ${n >= 0 && n <= 2 ? 'soon' : ''}">${n >= 0 ? PL.relDays(n) : ''}${ic('chevron-right', 'chev')}</span></a>`;
  }

  /* Lernstand groß: Karteikarten (drei Teile) und Themen */
  function learnBlock(e, c) {
    const tp = PL.topicProgress(e);
    let h = '';
    if (c.s && c.s.n) h += `<div class="srs ${c.s.ok === c.s.n ? 'full' : ''}"><div class="srs-h"><span>Karteikarten · ${c.s.ok} von ${c.s.n} gemeistert</span><b class="num">${pct(c.s)} %</b></div>${PL.study.meter(c.s)}${PL.study.legend(c.s)}</div>`;
    if (tp) h += `<div class="kl-tp ${tp.done === tp.total ? 'full' : ''}"><div class="srs-h"><span>${esc(PL.topicText(tp))}</span><b class="num">${Math.round(tp.p * 100)} %</b></div><span class="tp-bar"><i style="--p:${tp.p.toFixed(3)}"></i></span></div>`;
    return h;
  }
  /* Knopf „Karteikarten lernen“: ein Satz → gleich lernen, mehrere → zur Klausur, keiner → hinzufügen */
  function cardsBtn(e, c, pri) {
    if (!c.notes.length) return `<button type="button" class="btn ${pri ? 'btn-primary' : ''}" data-action="add-study" data-exam="${e.id}" data-subject="${e.subjectId || ''}">${ic('cards', 'i-sm')} Karteikarten hinzufügen</button>`;
    if (c.notes.length > 1) return `<a class="btn ${pri ? 'btn-primary' : ''}" href="#/klausuren/${e.id}">${ic('cards', 'i-sm')} ${c.notes.length} Kartensätze</a>`;
    return `<button type="button" class="btn ${pri ? 'btn-primary' : ''}" data-action="learn-study" data-id="${c.notes[0].id}">${ic('cards', 'i-sm')} ${c.todo ? `Lernen · ${c.todo} ${cardWord(c.todo)}` : 'Karteikarten öffnen'}</button>`;
  }

  /* Die nächste Klausur groß */
  function hero(e) {
    const n = PL.daysUntil(e.date), c = cardsOf(e), sub = PL.subject(e.subjectId);
    const files = F().notesForExam(e.id).filter((x) => !PL.isStudyNote(x));
    const big = n === 0 ? 'Heute' : n === 1 ? 'Morgen' : String(n);
    const slot = slotOf(e);
    const learn = learnBlock(e, c);
    return `<section class="grp kl-o-hero"><div class="grp-h"><h2>Als Nächstes</h2></div>
      <div class="lst kl-hero" ${sub ? `style="--c:${sub.color}"` : ''}>
        <a class="kl-hero-main" href="#/klausuren/${e.id}">
          ${subjTile(e)}
          <span class="kl-hero-txt"><b>${esc(nameOf(e))}</b><span>${esc(e.type)} · ${esc(longDay(e.date))}${slot ? ' · ' + esc(slot) : ''}</span></span>
          <span class="kl-count ${n <= 2 ? 'soon' : ''} ${n <= 1 ? 'word' : ''}"><b class="num">${big}</b>${n > 1 ? '<span>Tage</span>' : ''}</span>
        </a>
        ${learn ? `<div class="kl-learn">${learn}</div>` : `<p class="hint kl-nolearn">Noch kein Lernstand: Füg Karteikarten hinzu oder trag Themen ein, die drankommen.</p>`}
        <div class="kl-acts">${cardsBtn(e, c, true)}<a class="btn" href="#/klausuren/${e.id}">${ic('file', 'i-sm')} ${files.length ? `${files.length} ${files.length === 1 ? 'Datei' : 'Dateien'}` : 'Dateien & Themen'}</a></div>
      </div></section>`;
  }

  /* Kleiner Monatskalender: Klausurtage mit Punkt in der Fachfarbe, antippen öffnet die Klausur */
  function calendar(all) {
    const base = new Date(); base.setDate(1); base.setHours(0, 0, 0, 0);
    base.setMonth(base.getMonth() + PL.ui.klMonth);
    const y = base.getFullYear(), m = base.getMonth();
    const first = PL.mondayOf(base), last = new Date(y, m + 1, 0);
    const weeks = Math.round((PL.addDays(PL.mondayOf(last), 7) - first) / (7 * 864e5));
    const byDay = {};
    all.forEach((e) => { (byDay[e.date] = byDay[e.date] || []).push(e); });
    const today = PL.today();
    const slide = PL.ui.klSlide; PL.ui.klSlide = null;
    let cells = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => `<span class="kc-wd">${d}</span>`).join('');
    for (let i = 0; i < weeks * 7; i++) {
      const d = PL.addDays(first, i), iso = PL.isoDate(d), evs = byDay[iso] || [];
      const cls = ['kc-d', d.getMonth() !== m && 'out', iso === today && 'today', iso < today && 'past', evs.length && 'has', i % 7 > 4 && 'we'].filter(Boolean).join(' ');
      if (!evs.length) { cells += `<span class="${cls}"><span class="n">${d.getDate()}</span></span>`; continue; }
      const dots = evs.slice(0, 3).map((e) => { const s = PL.subject(e.subjectId); return `<i style="--c:${s ? s.color : 'var(--text-2)'}"></i>`; }).join('');
      const label = `${longDay(iso)}: ${evs.map((e) => `${e.type} ${nameOf(e)}`).join(', ')}`;
      cells += `<a class="${cls}" href="#/klausuren/${evs[0].id}" aria-label="${esc(label)}" title="${esc(label)}"><span class="n">${d.getDate()}</span><span class="kc-dots">${dots}</span></a>`;
    }
    const nowY = new Date().getFullYear();
    return `<section class="grp kl-o-cal"><div class="grp-h"><h2>${MONTHS_LONG[m]}${y !== nowY ? ' ' + y : ''}</h2>
      <span class="kc-nav">${PL.ui.klMonth ? `<button type="button" class="btn btn-ghost btn-sm" data-action="kl-month" data-d="0">Heute</button>` : ''}<button type="button" class="icon-btn" data-action="kl-month" data-d="-1" aria-label="Voriger Monat">${ic('chevron-left')}</button><button type="button" class="icon-btn" data-action="kl-month" data-d="1" aria-label="Nächster Monat">${ic('chevron-right')}</button></span></div>
      <div class="lst kc"><div class="kc-grid ${slide ? 'in-' + slide : ''}">${cells}</div></div></section>`;
  }

  /* Karteikarten ohne anstehende Klausur, damit man auch an sie direkt kommt */
  function looseCards(today) {
    const list = st().notes.filter((n) => { if (!PL.isStudyNote(n)) return false; const e = F().exam(n); return !e || e.date < today; })
      .sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    if (!list.length) return '';
    return `<section class="grp kl-o-loose"><div class="grp-h"><h2>Weitere Karteikarten</h2><span class="meta">${list.length}</span></div>
      <div class="lst">${list.map(studyRow).join('')}</div></section>`;
  }
  function studyRow(n) {
    const s = PL.study.noteStats(n), sub = PL.subject(n.subjectId);
    const todo = s ? s.due + s.l + s.neu : 0;
    return `<div class="lrow kl-card-row">
      <button type="button" class="kl-card-main" data-action="open-study" data-id="${n.id}"><span class="ico-tile">${ic('cards')}</span>
        <span class="t"><b>${esc(n.title)}</b><span>${sub ? esc(sub.short) + ' · ' : ''}${s && s.n ? `${s.ok} von ${s.n} gemeistert${s.due ? ` · ${s.due} wieder dran` : ''}` : 'Karteikarten'}</span>${s && s.n ? `<span class="kl-ms"><span class="kl-m">${PL.study.meter(s, 'sm')}</span></span>` : ''}</span></button>
      <button type="button" class="btn btn-sm" data-action="learn-study" data-id="${n.id}">${todo ? 'Lernen' : 'Öffnen'}</button></div>`;
  }

  PL.views.exams = function (arg) {
    if (arg) return detail(arg);
    const all = exams(), today = PL.today();
    const up = all.filter((e) => e.date >= today), past = all.filter((e) => e.date < today).reverse();
    const nx = up[0];
    const sub = nx ? `${up.length} anstehend · ${PL.daysUntil(nx.date) === 0 ? 'heute ist es so weit' : `nächste ${relLower(PL.daysUntil(nx.date))}`}` : 'Nichts angesetzt';
    const pastShown = PL.ui.klPast ? past : past.slice(0, 3);
    const empty = `<section class="grp kl-o-hero"><div class="lst"><div class="empty"><b>Keine anstehenden Klausuren</b>Trag deine Klausuren ein – hier siehst du dann Countdown, Lernstand, Karteikarten und Dateien auf einen Blick.${PL.state.settings.untisExams !== false ? ' Klausuren aus Untis kommen von selbst.' : ''}<br><button type="button" class="btn btn-primary btn-sm" data-action="add-event">${ic('plus', 'i-sm')} Klausur eintragen</button></div></div></section>`;
    return `<div class="page view">
      <header class="page-head"><div><h1 class="page-title">Klausuren</h1><div class="eyebrow">${esc(sub)}</div></div><div class="head-actions"></div></header>
      <div class="two kl-two">
        <div>
          ${nx ? hero(nx) : empty}
          ${up.length > 1 ? `<section class="grp kl-o-up"><div class="grp-h"><h2>Danach</h2><span class="meta">${up.length - 1}</span></div><div class="lst">${up.slice(1).map(row).join('')}</div></section>` : ''}
          ${past.length ? `<section class="grp kl-o-past"><div class="grp-h"><h2>Vergangen</h2><span class="meta">${past.length}</span></div><div class="lst">${pastShown.map(row).join('')}
            ${past.length > 3 ? `<button type="button" class="lst-foot" data-action="kl-past"><span>${PL.ui.klPast ? 'Weniger zeigen' : `Alle ${past.length} zeigen`}</span>${ic(PL.ui.klPast ? 'chevron-down' : 'chevron-right')}</button>` : ''}</div></section>` : ''}
        </div>
        <div>
          ${calendar(all)}
          ${looseCards(today)}
        </div>
      </div>
    </div>`;
  };

  /* ---------- Eine Klausur ---------- */
  /* Dateien anderer fürs selbe Fach; die zum selben Termin zuerst */
  function othersFor(e) {
    const sub = PL.subject(e.subjectId);
    if (!sub || !F().sharedList) return [];
    const nm = sub.name.trim().toLowerCase(), sh = (sub.short || '').trim().toLowerCase();
    return F().sharedList().filter((x) => !x.gone && ((x.share.subject || '').trim().toLowerCase() === nm || (sh && (x.share.subject_short || '').trim().toLowerCase() === sh)))
      .sort((a, b) => (b.share.exam_date === e.date) - (a.share.exam_date === e.date) || String(b.share.created_at || '').localeCompare(String(a.share.created_at || '')));
  }
  const adopted = (e, key) => st().notes.some((n) => n.from === key && n.examId === e.id);

  function fileRow(n) {
    const t = typeOfNote(n), text = PL.isTextNote && PL.isTextNote(n);
    const info = text ? 'Notiz' : `${t.name} · ${PL.fmtBytes(n.size)}`;
    return `<div class="lrow kl-file">
      <button type="button" class="kl-card-main" data-action="${text ? 'edit-text-note' : 'kl-view'}" data-id="${n.id}">${tile(t)}<span class="t"><b>${esc(n.title)}</b><span>${esc(info)}${n.from ? ' · übernommen' : ''}</span></span></button>
      <button type="button" class="icon-btn" data-action="open-note" data-id="${n.id}" aria-label="Details zu ${esc(n.title)}" title="Details">${ic('dots')}</button></div>`;
  }
  function otherRow(e, x) {
    const s = x.share, t = PL.fileType(s.mime, s.title), from = s.owner_name || s.owner_email || 'Freund';
    const study = PL.fileKind(s.mime, s.title) === 'study';
    const same = s.exam_date && s.exam_date === e.date;
    const done = adopted(e, x.key);
    return `<div class="lrow kl-file">
      <button type="button" class="kl-card-main" data-action="${study ? 'kl-shared-study' : 'open-shared'}" data-key="${esc(x.key)}" data-exam="${e.id}">${tile(t)}<span class="t"><b>${esc(s.title || 'Datei')}</b><span>von ${esc(from)}${same ? ' · zu diesem Termin' : s.exam_title ? ' · ' + esc(s.exam_title) : ''}</span></span></button>
      <button type="button" class="btn btn-sm" data-action="kl-adopt" data-key="${esc(x.key)}" data-exam="${e.id}" ${done ? 'disabled' : ''}>${done ? `${ic('check', 'i-sm')} Übernommen` : 'Übernehmen'}</button></div>`;
  }
  const topicRow = (e, t) => `<div class="lrow kl-topic ${t.done ? 'done' : ''}"><button type="button" class="chk ${t.done ? 'on' : ''}" data-action="kl-topic" data-id="${e.id}" data-tid="${t.id}" aria-pressed="${t.done}" aria-label="Verstanden: ${esc(t.text)}">${ic('check')}</button><span class="t"><b>${esc(t.text)}</b></span></div>`;

  function detail(id) {
    const e = st().events.find((x) => x.id === id && PL.isExamEvent(x));
    if (!e) return `<div class="page view"><a class="back-link" href="#/klausuren">${ic('chevron-left')}Klausuren</a><div class="empty"><b>Klausur nicht gefunden</b>Sie wurde vielleicht gelöscht.</div></div>`;
    const n = PL.daysUntil(e.date), c = cardsOf(e), sub = PL.subject(e.subjectId);
    const files = F().notesForExam(e.id).filter((x) => !PL.isStudyNote(x)).sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    const others = othersFor(e);
    const topics = Array.isArray(e.topics) ? e.topics : [];
    const slot = slotOf(e);
    const big = n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n > 1 ? String(n) : '';
    const learn = learnBlock(e, c);
    // Was liegt bereit? Karteikarten, Themen, Dateien
    const stock = [c.s && c.s.n ? `${c.s.n} ${cardWord(c.s.n)}` : 'Noch keine Karteikarten', topics.length ? `${topics.length} ${topics.length === 1 ? 'Thema' : 'Themen'}` : '', files.length ? `${files.length} ${files.length === 1 ? 'Datei' : 'Dateien'}` : ''].filter(Boolean).join(' · ');
    const addRow =(act, label) => `<button type="button" class="lrow link kl-add" data-action="${act}" data-exam="${e.id}" data-subject="${e.subjectId || ''}"><span class="add-ic">${ic('plus')}</span><span class="t"><b class="acc">${label}</b></span></button>`;
    const cardsSec = `<section class="grp"><div class="grp-h"><h2>Karteikarten</h2>${c.s && c.s.n ? `<span class="meta">${c.s.n} ${cardWord(c.s.n)}</span>` : ''}</div>
      <div class="lst">${c.notes.map(studyRow).join('')}${addRow('add-study', c.notes.length ? 'Weitere Karteikarten' : 'Karteikarten hinzufügen')}</div>
      ${c.notes.length ? '' : '<p class="hint kl-hint">Karteikarten sind interaktive Lernzettel (.punkt). Die App fragt dich ab und merkt sich, was sitzt.</p>'}</section>`;
    const filesSec = `<section class="grp"><div class="grp-h"><h2>Dateien</h2>${files.length ? `<span class="meta">${files.length}</span>` : ''}</div>
      <div class="lst">${files.map(fileRow).join('')}${addRow('kl-add-file', 'PDF, Foto oder Notiz hinzufügen')}</div></section>`;
    const othersSec = others.length ? `<section class="grp"><div class="grp-h"><h2>Von anderen</h2><span class="meta">${others.length}</span></div>
      <div class="lst">${others.map((x) => otherRow(e, x)).join('')}</div>
      <p class="hint kl-hint">Übernehmen legt eine Kopie bei deinen Dateien zu dieser Klausur ab – Karteikarten zählen dann zu deinem Lernstand.</p></section>` : '';
    const topicsSec = `<section class="grp"><div class="grp-h"><h2>Themen</h2>${topics.length ? `<span class="meta">${topics.filter((t) => t.done).length} von ${topics.length}</span>` : ''}</div>
      <div class="lst">${topics.map((t) => topicRow(e, t)).join('')}<button type="button" class="lrow link kl-add" data-action="open-event" data-id="${e.id}"><span class="add-ic">${ic(topics.length ? 'edit' : 'plus')}</span><span class="t"><b class="acc">${topics.length ? 'Themen bearbeiten' : 'Themen eintragen'}</b></span></button></div></section>`;
    return `<div class="page view">
      <a class="back-link" href="#/klausuren">${ic('chevron-left')}Klausuren</a>
      <header class="page-head"><div><h1 class="page-title">${esc(nameOf(e))}</h1><div class="eyebrow">${esc(e.type)} · ${esc(longDay(e.date))}${slot ? ' · ' + esc(slot) : ''}</div></div>
        <div class="head-actions"><button class="icon-btn" data-action="open-event" data-id="${e.id}" aria-label="Termin bearbeiten" title="Termin bearbeiten">${ic('edit')}</button></div></header>
      <div class="two kl-two">
        <div>
          <section class="grp"><div class="lst kl-hero" ${sub ? `style="--c:${sub.color}"` : ''}>
            <div class="kl-hero-main">${subjTile(e)}<span class="kl-hero-txt"><b>${n < 0 ? esc(PL.relDays(n)) : n <= 1 ? `${esc(e.type)} ${relLower(n)}` : `Bis ${e.type === 'Test' ? 'zum Test' : 'zur ' + esc(e.type)}`}</b><span>${esc(stock)}</span></span>
              ${big ? `<span class="kl-count ${n <= 2 ? 'soon' : ''} ${n <= 1 ? 'word' : ''}"><b class="num">${big}</b>${n > 1 ? '<span>Tage</span>' : ''}</span>` : ''}</div>
            ${learn ? `<div class="kl-learn">${learn}</div>` : ''}
            ${c.notes.length === 1 ? `<div class="kl-acts">${cardsBtn(e, c, true)}</div>` : ''}
          </div></section>
          ${cardsSec}
          ${topicsSec}
        </div>
        <div>
          ${filesSec}
          ${othersSec}
        </div>
      </div>
    </div>`;
  }

  /* ---------- Aktionen ---------- */
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function viewNote(id, btn) {
    const note = F().note(id);
    if (!note) return;
    const win = F().prepWindow(note.mime);
    if (btn) btn.disabled = true;
    try { F().show(await F().blob(note), note.title, win, note.mime); }
    catch (err) { if (win) win.close(); PL.toast(F().err(err)); }
    finally { if (btn) btn.disabled = false; }
  }
  /* Fremde Datei als eigene Kopie zur Klausur ablegen (Karteikarten mit Schlüsseln für den Lernstand) */
  async function adopt(key, examId, btn) {
    const item = F().sharedItem(key), e = st().events.find((x) => x.id === examId);
    if (!item || !e) return;
    const s = item.share;
    if (btn) { btn.disabled = true; btn.textContent = 'Lädt …'; }
    try {
      const blob = await F().sharedBlob(item);
      const study = PL.fileKind(s.mime, s.title) === 'study';
      const extra = { from: key };
      if (study) Object.assign(extra, PL.study.noteExtra(PL.study.parse(await blob.text())));
      const file = new File([blob], F().fileName(s.title || 'Datei', s.mime || blob.type), { type: s.mime || blob.type });
      const r = await F().add([file], { title: s.title || 'Datei', subjectId: e.subjectId || null, examId: e.id, mode: F().canCloud() ? st().settings.noteMode || 'both' : 'local', compress: false, extra });
      if (r.warnings && r.warnings.length) PL.infoSheet(r.ok ? 'Übernommen' : 'Nicht übernommen', r.warnings);
      else PL.toast(study ? 'Karteikarten übernommen' : 'Datei übernommen');
    } catch (err) {
      PL.toast(err && err.code === 'study' ? err.message : F().err(err));
    }
    PL.render();
  }
  async function sharedStudy(key, examId) {
    const item = F().sharedItem(key), e = st().events.find((x) => x.id === examId);
    if (!item) return;
    if (PL.feed && PL.feed.isNewShare && PL.feed.isNewShare(key)) PL.feed.markRead('share:' + key);
    try { PL.study.show(await (await F().sharedBlob(item)).text(), item.share.title, { exam: e }); }
    catch (err) { PL.toast(F().err(err)); }
  }

  PL.extraActions = Object.assign(PL.extraActions || {}, {
    'kl-month': (d) => {
      const v = Number(d.d);
      PL.ui.klSlide = v > 0 ? 'r' : v < 0 ? 'l' : (PL.ui.klMonth > 0 ? 'l' : 'r');
      PL.ui.klMonth = v ? PL.ui.klMonth + v : 0;
      if (reduce()) PL.ui.klSlide = null;
      PL.render();
    },
    'kl-past': () => { PL.ui.klPast = !PL.ui.klPast; PL.render(); },
    'kl-view': (d, el) => viewNote(d.id, el),
    'kl-adopt': (d, el) => adopt(d.key, d.exam, el),
    'kl-shared-study': (d) => sharedStudy(d.key, d.exam),
    'kl-add-file': (d) => PL.filesAddSheet({ subjectId: d.subject || null, examId: d.exam || null }),
    // Plus im Seitenkopf einer Klausur
    'kl-add': () => {
      const id = (location.hash.replace(/^#\/?/, '').split('/')[1]) || '';
      const e = st().events.find((x) => x.id === id);
      PL.filesAddSheet({ subjectId: e ? e.subjectId : null, examId: e ? e.id : null });
    },
    'kl-topic': (d, el) => {
      const e = st().events.find((x) => x.id === d.id);
      const t = e && (e.topics || []).find((x) => x.id === d.tid);
      if (!t) return;
      t.done = !t.done;
      PL.save();
      // Haken zeichnen, dann neu zeichnen (wie bei Aufgaben)
      if (el) { el.classList.toggle('on', t.done); el.setAttribute('aria-pressed', String(t.done)); el.closest('.lrow').classList.toggle('done', t.done); }
      setTimeout(() => PL.render(), reduce() ? 0 : 260);
    },
  });
})();
