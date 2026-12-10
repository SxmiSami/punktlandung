/* Stundenplan & Hausaufgaben */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const st = () => PL.state;
  const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];
  const DAYS_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  Object.assign(PL.ui, { planWeek: 0, planMode: 'week', taskFilter: 'open' });

  /* ================= Datum & Wochen ================= */
  PL.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  PL.mondayOf = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  /* Montag der Woche, die der Kalender als „diese Woche“ zeigt: am Wochenende schon die nächste */
  PL.planMonday = () => { const d = new Date(), m = PL.mondayOf(d); return d.getDay() === 0 || d.getDay() === 6 ? PL.addDays(m, 7) : m; };
  PL.isoWeek = (d) => {
    const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = x.getUTCDay() || 7;
    x.setUTCDate(x.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
    return Math.ceil(((x - y0) / 864e5 + 1) / 7);
  };
  PL.weekType = (d) => {
    const s = st().settings;
    if (!s.abWeeks || !s.abRef) return null;
    const diff = Math.round((PL.mondayOf(d) - PL.mondayOf(PL.parseDate(s.abRef))) / (7 * 864e5));
    return ((diff % 2) + 2) % 2 === 0 ? 'A' : 'B';
  };
  const toMin = (t) => { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + m; };
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  PL.period = (p) => st().settings.periods[p - 1] || { start: '', end: '' };

  /* Unterrichtsblöcke eines Tages (Doppelstunden zusammengefasst) */
  PL.blocksOn = function (date, opts) {
    const day = (date.getDay() + 6) % 7;
    if (day > 4) return [];
    // Ferien und Feiertage: kein Unterricht (beim Bearbeiten gilt der feste Plan trotzdem)
    if (!(opts && opts.raw) && PL.holidayOn && PL.holidayOn(date)) return [];
    const wt = PL.weekType(date);
    const ls = st().lessons
      .filter((l) => l.day === day && (!l.week || !wt || l.week === wt) && PL.subject(l.subjectId))
      .sort((a, b) => a.period - b.period);
    const blocks = [];
    ls.forEach((l) => {
      const last = blocks[blocks.length - 1];
      if (last && last.subjectId === l.subjectId && (last.room || '') === (l.room || '') && last.to === l.period - 1) {
        last.to = l.period; last.ids.push(l.id);
      } else if (!last || last.to < l.period) {
        blocks.push({ subjectId: l.subjectId, room: l.room || '', from: l.period, to: l.period, ids: [l.id], week: l.week || null });
      }
    });
    blocks.forEach((b) => { b.start = PL.period(b.from).start; b.end = PL.period(b.to).end; });
    if (PL.untis && !(opts && opts.raw)) {
      try { return PL.untis.annotate(date, blocks.map((b) => Object.assign({}, b, { ids: b.ids.slice() }))); }
      catch (e) { console.error('Untis-Anzeige', e); }
    }
    return blocks;
  };

  /* Die nächsten Unterrichtstage eines Fachs (ab morgen), je Tag der erste Block */
  PL.nextLessons = function (subjectId, count = 2) {
    const out = [];
    for (let i = 1; i <= 42 && out.length < count; i++) {
      const d = PL.addDays(new Date(), i);
      const b = PL.blocksOn(d).find((x) => x.subjectId === subjectId && !x.cancelled);
      if (b) out.push({ date: PL.isoDate(d), block: b });
    }
    return out;
  };
  PL.nextLessonDate = (subjectId) => { const n = PL.nextLessons(subjectId, 1)[0]; return n ? n.date : null; };

  /* Stunde, die gerade läuft – oder die vor höchstens 20 Minuten zu Ende ging.
     Die Nachlaufzeit endet früher, sobald die nächste eigene Stunde beginnt
     (z. B. 5 Min. Pause nach der 3. Stunde → danach gilt schon das nächste Fach). */
  PL.currentBlock = function (at) {
    const now = at != null ? at : nowMin(), blocks = PL.blocksOn(new Date());
    const live = blocks.find((b) => toMin(b.start) <= now && now <= toMin(b.end));
    if (live) return live;
    const i = blocks.map((b) => toMin(b.end) < now).lastIndexOf(true);
    if (i < 0) return null;
    const next = blocks[i + 1];
    const until = Math.min(toMin(blocks[i].end) + 20, next ? toMin(next.start) : Infinity);
    return now < until ? blocks[i] : null;
  };

  const dayLabel = (iso) => {
    const n = PL.daysUntil(iso);
    if (n === 0) return 'Heute';
    if (n === 1) return 'Morgen';
    if (n === -1) return 'Gestern';
    const d = PL.parseDate(iso);
    return DAYS_LONG[(d.getDay() + 6) % 7] + ', ' + d.getDate() + '. ' + PL.MONTHS[d.getMonth()];
  };

  /* ================= Ein Tag mit allem, was Untis weiß ================= */
  /* Liefert Stunden (aus dem Plan) und Zusätze (Klausuren, Vertretungen …),
     mit Status, Hausaufgaben und Spalte (lane), falls sich zwei überschneiden. */
  const NEUTRAL = '#64748B';
  /* Art der Prüfung in einer Stunde: aus dem eigenen Termin, sonst aus dem Untis-Namen geraten */
  PL.examLabel = (it) => it.examType || (/test|lernkontrolle|kurzarbeit/i.test(it.examName || '') && !/klausur/i.test(it.examName || '') ? 'Test' : 'Klausur');
  PL.dayItems = function (date) {
    const iso = PL.isoDate(date);
    const blocks = PL.blocksOn(date).map((b) => Object.assign({ kind: 'lesson' }, b));
    let extras = [];
    try { extras = (PL.untis ? PL.untis.extrasOn(date, blocks) : []).map((x) => Object.assign({ kind: 'extra', ids: [] }, x)); }
    catch (e) { console.error('Untis-Zusätze', e); }
    // Klausuren/Tests färben eine Stunde nur, wenn sie in Untis stehen (bzw. damit verknüpft sind).
    // Nur selbst eingetragene stehen oben beim Tag, aber in keiner Stunde – wann genau, weiß erst Untis.
    st().events.filter((e) => e.date === iso && e.subjectId && e.untisId && /Klausur|Test|Abiprüfung/.test(e.type)).forEach((e) => {
      const name = e.type + (e.title ? ': ' + e.title : '');
      // Klausuren finden meist als Zusatzstunde in einem anderen Raum statt
      const xs = extras.filter((i) => i.subjectId === e.subjectId);
      if (xs.length) { xs.forEach((i) => { i.exam = true; i.examName = i.examName || name; i.examType = i.examType || e.type; }); return; }
      // mit Uhrzeit aus Untis: die Stunde, in der sie wirklich liegt
      const r = e.untis && e.untis.start && PL.untis ? PL.untis.periodRange(e.untis.start, e.untis.end || e.untis.start, st().settings.periods || []) : null;
      const inR = (i) => !r || (i.from <= r.to && r.from <= i.to);
      const b = blocks.find((i) => i.subjectId === e.subjectId && !i.cancelled && inR(i)) || blocks.find((i) => i.subjectId === e.subjectId && inR(i))
        || (!r && (blocks.find((i) => i.subjectId === e.subjectId && !i.cancelled) || blocks.find((i) => i.subjectId === e.subjectId)));   // liegt sie außerhalb des Fachs, zeigt Untis sie als eigene Zeile
      if (b) { b.exam = true; b.cancelled = false; b.examName = b.examName || name; b.examType = b.examType || e.type; }
    });
    // Eigene Prüfung, und Untis zeigt im selben Fach an dem Tag Änderungen (anderer Raum, Zusatzstunde):
    // das ist die Prüfung aus Untis – Untis liefert sie im Stundenplan nicht immer ausdrücklich als Prüfung.
    // Ohne solche Änderung bleibt die eigene Prüfung nur oben beim Tag.
    st().events.filter((e) => e.date === iso && e.subjectId && !e.untisId && /Klausur|Test|Abiprüfung/.test(e.type)).forEach((e) => {
      const name = e.type + (e.title ? ': ' + e.title : '');
      extras.concat(blocks).filter((i) => i.subjectId === e.subjectId && !i.cancelled && (i.kind === 'extra' || i.newRoom || i.irregular))
        .forEach((i) => { i.exam = true; i.examName = i.examName || name; i.examType = i.examType || e.type; });
    });
    const items = extras.concat(blocks);
    items.forEach((it) => {
      it.start = PL.period(it.from).start; it.end = PL.period(it.to).end;
      const sub = it.subjectId && PL.subject(it.subjectId);
      it.color = sub ? sub.color : NEUTRAL;
      it.short = sub ? sub.short : it.label;
      it.name = sub ? sub.name : it.label;
      it.status = it.exam ? 'exam' : it.eva ? 'eva' : it.cancelled ? 'off' : (it.newRoom || it.irregular || (it.origTeacher && it.teacher && it.origTeacher !== it.teacher)) ? 'chg' : '';
    });
    // offene Hausaufgaben, die zu dieser Stunde fällig sind
    st().tasks.filter((t) => !t.done && t.due === iso && t.subjectId).forEach((t) => {
      const it = items.find((i) => i.subjectId === t.subjectId && i.status !== 'off') || items.find((i) => i.subjectId === t.subjectId);
      if (it) (it.tasks = it.tasks || []).push(t);
    });
    // Überschneidungen nebeneinander: Neues (Klausur) links, die ausfallende Stunde rechts
    items.sort((a, b) => a.from - b.from || (a.kind === b.kind ? 0 : a.kind === 'extra' ? -1 : 1));
    items.forEach((it, i) => {
      it.lane = 0; it.lanes = 1;
      const over = items.slice(0, i).filter((o) => o.from <= it.to && it.from <= o.to);
      if (over.length) {
        it.lanes = 2; over.forEach((o) => { o.lanes = 2; });
        it.lane = over.some((o) => o.lane === 0) ? 1 : 0;
      }
    });
    return items;
  };

  const tagFor = (it) => (it.status === 'exam' ? ' <span class="tag tag-exam">' + esc(PL.examLabel(it)).toUpperCase() + '</span>' : it.status === 'eva' ? ' <span class="tag tag-eva">EVA</span>' : it.status === 'off' ? ' <span class="tag tag-off">ENTFÄLLT</span>' : it.status === 'chg' ? ` <span class="tag tag-chg">${it.newRoom ? 'RAUM' : it.kind === 'extra' ? 'ÄNDERUNG' : 'VERTRETUNG'}</span>` : '');
  const roomHtml = (it) => (it.newRoom ? `<b class="room-new">${esc(it.newRoom)}</b>${it.room ? ` <s>${esc(it.room)}</s>` : ''}` : esc(it.room || ''));
  const teacherHtml = (it) => {
    if (it.status === 'eva' && it.origTeacher) return `<s class="tch-off">${esc(it.origTeacher)}</s>`;
    if (it.origTeacher && it.teacher && it.origTeacher !== it.teacher) return `<b class="tch-new">${esc(it.teacher)}</b> <s>${esc(it.origTeacher)}</s>`;
    return esc(it.teacher || '');
  };

  /* ================= Karten für die Übersicht ================= */
  PL.scheduleCard = function () {
    const hasPlan = st().lessons.length > 0;
    let date = new Date(), items = PL.dayItems(date), label = 'Heute';
    const over = items.length && toMin(items[items.length - 1].end) < nowMin() && items.every((i) => toMin(i.end) < nowMin());
    if (!items.length || over) {
      for (let i = 1; i <= 7; i++) {
        const d = PL.addDays(new Date(), i), b = PL.dayItems(d);
        if (b.length) { date = d; items = b; label = i === 1 ? 'Morgen' : DAYS_LONG[(d.getDay() + 6) % 7]; break; }
      }
    }
    const isToday = label === 'Heute', now = nowMin();
    const wt = PL.weekType(date);
    const iso = PL.isoDate(date);
    const hm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    const nowRow = () => `<div class="now-row" aria-label="Jetzt"><span>${hm()}</span><i></i></div>`;
    let placed = false;
    const rows = items.map((it, idx) => lesRow(it, idx, iso, isToday, now)).join('');
    return `<section class="card">
      <div class="card-head"><div><h2 class="card-title">${label === 'Heute' ? 'Heute' : esc(label)}</h2><div class="card-sub">${hasPlan ? `${PL.fmtDate(iso).replace(/ \d{4}$/, '')}${wt ? ` · ${wt}-Woche` : ''} · ${items.length} ${items.length === 1 ? 'Stunde' : 'Stunden'}` : 'Noch kein Stundenplan'}</div></div><a class="link-btn" href="#/plan">Woche ${ic('chevron-right', 'i-sm')}</a></div>
      ${!hasPlan ? `<div class="empty"><b>Kein Stundenplan</b>Trag deine Stunden einmal ein – dann siehst du hier immer, was als Nächstes kommt.<br><a class="btn btn-sm btn-primary" href="#/plan" style="margin-top:12px">${ic('plus', 'i-sm')} Stundenplan anlegen</a></div>`
        : rows ? `<div class="list">${rows}</div>` : (PL.holidayEmpty && PL.holidayEmpty()) || `<div class="empty">Diese Woche kein Unterricht mehr</div>`}
    </section>`;
  };

  /* ================= Übersicht im neuen Design: gruppierte Listen ================= */
  const lessonTag = (it, live) => (it.status === 'exam' ? `<span class="tag tag-exam">${esc(PL.examLabel(it))}</span>`
    : it.status === 'off' ? '<span class="tag tag-off">Entfällt</span>'
    : it.status === 'eva' ? '<span class="tag tag-eva">EVA</span>'
    : it.status === 'chg' ? `<span class="tag tag-chg">${it.newRoom ? 'Raum' : it.kind === 'extra' ? 'Änderung' : 'Vertretung'}</span>`
    : live ? '<span class="tag tag-live">Jetzt</span>' : '');
  const lessonSub = (it) => {
    const parts = [];
    if (it.newRoom) parts.push(`Raum ${it.room ? `<s>${esc(it.room)}</s> ` : ''}<em>${esc(it.newRoom)}</em>`);
    else if (it.room) parts.push(`Raum ${esc(it.room)}`);
    if (it.origTeacher && it.teacher && it.origTeacher !== it.teacher) parts.push(`<em>${esc(it.teacher)}</em> statt ${esc(it.origTeacher)}`);
    if (it.status === 'eva') parts.push('Arbeitsauftrag in Untis');
    else if (it.examName) parts.push(esc(it.examName));
    else if (it.info) parts.push(esc(it.info));
    if (it.tasks) parts.push(`<span class="hw${it.tasks.some((t) => t.untisId) ? ' is-untis' : ''}">${ic('task-open')}${it.tasks.length}</span>`);
    return parts.join(' · ');
  };
  const dayHead = (d, n) => (n === 0 ? 'Heute' : n === 1 ? 'Morgen' : DAYS_LONG[(d.getDay() + 6) % 7]);
  const shortDate = (iso) => PL.fmtDate(iso).replace(/ \d{4}$/, '');

  /* Heute: Stunden mit Uhrzeit, laufende Stunde auf Blauhauch mit Jetzt-Linie */
  PL.todayGroup = function () {
    const hasPlan = st().lessons.length > 0;
    const now = nowMin();
    let date = new Date(), items = PL.dayItems(date), n = 0;
    if (!items.length || items.every((i) => toMin(i.end) < now)) {
      for (let i = 1; i <= 7; i++) {
        const d = PL.addDays(new Date(), i), b = PL.dayItems(d);
        if (b.length) { date = d; items = b; n = i; break; }
      }
    }
    const iso = PL.isoDate(date), wt = PL.weekType(date), isToday = n === 0;
    const rows = items.map((it, idx) => lesRow(it, idx, iso, isToday, now)).join('');
    const fetched = PL.untis && PL.untis.lastFetch ? PL.untis.lastFetch() : '';
    const uErr = PL.untis && PL.untis.connected() && PL.untis.error;
    const foot = uErr
      ? `<a class="lst-foot ua-foot" href="#/plan"><span style="display:flex;align-items:center;gap:8px">${ic('alert')}${PL.untis.errorKind === 'auth' ? 'Untis abgemeldet' : 'Untis nicht erreichbar'}${fetched ? ` · Stand ${esc(fetched)}` : ''}</span>${ic('chevron-right')}</a>`
      : `<a class="lst-foot" href="#/plan"><span style="display:flex;align-items:center;gap:8px">${ic('clock')}${fetched ? `Untis · ${esc(fetched)}` : 'Ganze Woche'}</span>${ic('chevron-right')}</a>`;
    const head = `<div class="grp-h"><h2>${dayHead(date, n)}</h2><span class="meta">${n > 1 ? shortDate(iso) : ''}${n > 1 && wt ? ' · ' : ''}${wt ? `${wt}-Woche` : ''}</span></div>`;
    if (!hasPlan) {
      return `<section class="grp">${head}<div class="lst"><div class="empty"><b>Noch kein Stundenplan</b>Trag deine Stunden einmal ein oder lade sie aus WebUntis, dann steht hier jeden Tag, was als Nächstes kommt.<br>
        <a class="btn btn-sm btn-primary" href="#/plan" style="margin-top:12px">Stundenplan anlegen</a></div></div></section>`;
    }
    return `<section class="grp">${head}<div class="lst">${rows || (PL.holidayEmpty && PL.holidayEmpty()) || '<div class="empty">Diese Woche kein Unterricht mehr.</div>'}${foot}</div></section>`;
  };

  /* Nächster Schultag (Freitag → Montag); ohne Stundenplan einfach morgen */
  const nextSchoolDay = () => {
    if (st().lessons.length) {
      for (let i = 1; i <= 7; i++) {
        const d = PL.addDays(new Date(), i);
        if (PL.dayItems(d).length) return d;
      }
    }
    return PL.addDays(new Date(), 1);
  };

  /* Hausaufgaben bis morgen: aufgeteilt wie im Aufgaben-Tab in Überfällig und den nächsten Schultag */
  PL.hwGroup = function () {
    const today = PL.today();
    const day = nextSchoolDay(), iso = PL.isoDate(day), n = PL.daysUntil(iso);
    const wd = DAYS_LONG[(day.getDay() + 6) % 7];
    const name = n === 1 ? 'Morgen' : wd;
    const open = st().tasks.filter((t) => !t.done);
    const over = open.filter((t) => t.due && t.due < today).sort((a, b) => a.due.localeCompare(b.due) || b.important - a.important);
    const next = open.filter((t) => t.due === iso).sort((a, b) => b.important - a.important);
    const ago = (d) => { const k = -PL.daysUntil(d); return k === 1 ? 'gestern' : `${k} Tagen`; };
    const row = (t, isOver) => {
      const sub = PL.subject(t.subjectId);
      const dt = isOver ? `<span class="overdue">überfällig seit ${ago(t.due)}</span>` : '';
      return `<div class="lrow task-row" style="--inset:52px"><button class="chk${uCls(t)}" data-action="toggle-task" data-id="${t.id}" aria-label="Erledigt: ${esc(t.title)}">${ic('check')}</button>
        <button class="task-main t" data-action="open-task" data-id="${t.id}"><b>${esc(t.title)}${t.important ? `<span class="imp" aria-label="wichtig">${ic('flag')}</span>` : ''}</b>
        ${sub || dt ? `<span>${sub ? `<i class="sdot" style="--c:${sub.color}"></i>${esc(sub.name)}` : ''}${sub && dt ? ' · ' : ''}${dt}</span>` : ''}</button>${t.untisId ? UNTIS_TAG : '<span></span>'}</div>`;
    };
    const part = (label, meta, items, isOver) => `<div class="grp-sub${isOver ? ' bad' : ''}"><b>${label}</b><span>${meta}</span></div>
      <div class="lst">${items.map((t) => row(t, isOver)).join('')}</div>`;
    const body = (over.length ? part('Überfällig', over.length, over, true) : '')
      + (next.length ? part(name, `${wd}, ${shortDate(iso)}`, next, false) : '');
    const bis = n === 1 ? 'morgen' : wd;
    return `<section class="grp"><div class="grp-h"><h2>Bis ${bis}</h2><a class="link-btn" href="#/aufgaben">Aufgaben ${ic('chevron-right')}</a></div>
      ${body || `<div class="lst"><div class="empty">Keine Hausaufgaben bis ${bis}.</div></div>`}</section>`;
  };

  /* Als Nächstes: Termine und Ausfälle der nächsten Tage als Listenzeilen */
  PL.nextGroup = function () {
    const today = PL.today();
    const end = PL.isoDate(PL.addDays(new Date(), 6));
    const list = [];
    st().events.filter((e) => e.date >= today && e.date <= end).forEach((e) => list.push({ k: 'ev', d: e.date, w: 10 + (PL.LOAD_WEIGHTS[e.type] || 0), e }));
    for (let i = 1; i <= 3; i++) {   // Ausfälle der nächsten Tage (heute stehen sie schon unter „Heute“)
      const d = PL.addDays(new Date(), i), iso = PL.isoDate(d);
      PL.dayItems(d).forEach((it, idx) => { if (it.status === 'off' && it.kind === 'lesson') list.push({ k: 'off', d: iso, w: 0, it, idx }); });
    }
    if (PL.ferienBetween) {
      // Ferien, die in den nächsten zwei Wochen beginnen; Feiertage an Schultagen der nächsten Tage
      PL.ferienBetween(PL.addDays(new Date(), 1), PL.addDays(new Date(), 14)).filter((f) => f.from > today).forEach((f) => list.push({ k: 'hol', d: f.from, w: 20, h: f }));
      for (let i = 1; i <= 6; i++) {
        const d = PL.addDays(new Date(), i), h = d.getDay() % 6 && PL.feiertagOn(d);
        if (h && !PL.ferienOn(d)) list.push({ k: 'hol', d: h.from, w: 20, h });
      }
    }
    list.sort((a, b) => a.d.localeCompare(b.d) || b.w - a.w);
    const row = (x) => {
      if (x.k === 'hol') {
        const h = x.h, n = PL.daysUntil(x.d);
        return `<a class="lrow link" href="#/termine"><span class="ico-tile hol-tile">${ic('sun')}</span>
          <span class="t"><b>${esc(h.name)}</b><span>${h.kind === 'ferien' ? esc(PL.ferienRange(h)) : `${dayHead(PL.parseDate(x.d), n)}, ${shortDate(x.d)} · Feiertag`}</span></span>
          <span class="r">${PL.relDays(n)}</span></a>`;
      }
      if (x.k === 'off') {
        const it = x.it, std = it.from === it.to ? `${it.from}.` : `${it.from}.–${it.to}.`;
        return `<button class="lrow link" data-action="lesson-info" data-date="${x.d}" data-i="${x.idx}"><span class="ico-tile">${ic('clock')}</span>
          <span class="t"><b>${esc(it.name)}</b><span>${dayHead(PL.parseDate(x.d), PL.daysUntil(x.d))}, ${shortDate(x.d)} · ${std} Stunde</span></span><span class="tag tag-off">Entfällt</span></button>`;
      }
      const e = x.e, sub = PL.subject(e.subjectId), n = PL.daysUntil(e.date);
      const slot = PL.eventSlotText ? PL.eventSlotText(e) : '';
      return `<button class="lrow link" data-action="open-event" data-id="${e.id}">${sub ? `<span class="subj-code" style="--c:${sub.color}">${esc(sub.short)}</span>` : `<span class="ico-tile">${ic('calendar')}</span>`}
        <span class="t"><b>${esc(PL.eventName ? PL.eventName(e) : e.title || e.type)}</b><span>${dayHead(PL.parseDate(e.date), n)}, ${shortDate(e.date)}${slot ? ' · ' + slot : ''}</span>${PL.topicMeter ? PL.topicMeter(e, 'tp-line') : ''}</span>
        <span class="r ${n <= 2 ? 'soon' : ''}">${PL.relDays(n)}</span></button>`;
    };
    const shown = list.slice(0, 8);
    return `<section class="grp"><div class="grp-h"><h2>Als Nächstes</h2><a class="link-btn" href="#/plan">Kalender ${ic('chevron-right')}</a></div>
      <div class="lst">${shown.length ? shown.map(row).join('') : '<div class="empty">Nichts geplant in den nächsten 7 Tagen.</div>'}
      ${list.length > shown.length ? `<a class="lst-foot" href="#/plan"><span>${list.length - shown.length} weitere</span>${ic('chevron-right')}</a>` : ''}</div></section>`;
  };

  /* ---------- OneNote-Seite an einer Hausaufgabe ----------
     In OneNote die Seite rechts anklicken bzw. gedrückt halten → „Link zu Seite kopieren“.
     Die OneNote-App kopiert oft zwei Links (https://… und onenote:https://…) – beides wird erkannt. */
  ['punktlandung:ms-token', 'punktlandung:ms-auth', 'punktlandung:onenote'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* egal */ } }); // Reste der Microsoft-Anmeldung (bis 0.12)
  PL.parseOneNote = function (raw) {
    // Ein Link pro Zeile; OneNote-Links enthalten Leerzeichen (Seitentitel), daher nicht an Leerzeichen trennen
    const urls = String(raw || '').replace(/onenote:/gi, '\nonenote:').split(/[\r\n]+/)
      .map((l) => (l.match(/(onenote:)?https?:\/\/.*/i) || [''])[0].trim().replace(/ /g, '%20')).filter(Boolean);
    const web = urls.find((u) => !/^onenote:/i.test(u)) || '';
    const app = urls.find((u) => /^onenote:/i.test(u)) || '';
    if (!web && !app) return null;
    return { web, app }; // nur App-Link: der Pfad dahinter ist keine Webseite, daher kein „Im Browser“
  };
  const oneNoteApp = (x) => x.app || (/^https:\/\/[^/]*(sharepoint\.com|onedrive\.live\.com|1drv\.ms|onenote\.com)/i.test(x.web || '') ? 'onenote:' + x.web : '');
  PL.openOneNote = function (x, where) {
    if (!x) return;
    const app = oneNoteApp(x);
    if (where !== 'web' && app) location.href = app;
    else if (x.web) window.open(x.web, '_blank', 'noopener');
  };
  const oneNoteButtons = (x) => `<div class="on-actions">
      ${oneNoteApp(x) ? `<button type="button" class="btn btn-sm" data-on="app">${ic('notebook', 'i-sm')} In OneNote öffnen</button>` : ''}
      ${x.web ? `<button type="button" class="btn btn-sm" data-on="web">${ic('globe', 'i-sm')} Im Browser</button>` : ''}</div>`;

  /* Hausaufgaben aus Untis: Kennzeichen und Haken in Untis-Orange */
  const UNTIS_TAG = '<span class="tag tag-untis">Untis</span>';
  PL.untisTag = UNTIS_TAG;
  const uCls = (t) => (t.untisId ? ' is-untis' : '');

  function taskRow(t, opts = {}) {
    const sub = PL.subject(t.subjectId);
    const c = sub ? sub.color : 'var(--muted)';
    const overdue = !t.done && t.due && t.due < PL.today();
    return `<div class="task ${t.done ? 'done' : ''}" style="--c:${c}">
      <button class="task-check${uCls(t)}" data-action="toggle-task" data-id="${t.id}" aria-label="${t.done ? 'Als offen markieren' : 'Erledigt'}">${ic('check')}</button>
      <button class="task-main" data-action="open-task" data-id="${t.id}">
        <span class="task-title">${esc(t.title)}${t.important ? ` <span class="imp" aria-label="wichtig">${ic('flag')}</span>` : ''}</span>
        <span class="task-meta">${t.untisId ? UNTIS_TAG : ''}${sub ? `<span class="task-subj">${esc(sub.short)}</span>` : ''}${opts.showDue && t.due ? `<span class="${overdue ? 'overdue' : ''}">${dayLabel(t.due)}</span>` : ''}</span>
      </button>
      ${t.onenote ? `<button class="icon-btn task-on" data-action="task-onenote" data-id="${t.id}" aria-label="OneNote-Seite öffnen" title="OneNote-Seite öffnen">${ic('notebook')}</button>` : ''}
    </div>`;
  }

  PL.tasksCard = function () {
    const open = st().tasks.filter((t) => !t.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || (b.important - a.important));
    return `<section class="card">
      <div class="card-head"><div><h2 class="card-title">${ic('tasks')} Hausaufgaben</h2><div class="card-sub">${open.length ? open.length + ' offen' : 'Alles erledigt'}</div></div>
        <a class="link-btn" href="#/aufgaben">Alle ${ic('chevron-right', 'i-sm')}</a></div>
      ${open.length ? `<div class="tasks">${open.slice(0, 5).map((t) => taskRow(t, { showDue: true })).join('')}</div>` : `<div class="empty"><b>Keine offenen Aufgaben</b>Genieß die freie Zeit.</div>`}
      ${addTaskBtn()}
    </section>`;
  };

  /* „Als Nächstes“: Termine und fällige Aufgaben der nächsten 7 Tage, nach Tagen (Motion/Craft) */
  PL.agendaCard = function () {
    const today = PL.today();
    const end = PL.isoDate(PL.addDays(new Date(), 6));
    const open = st().tasks.filter((t) => !t.done);
    const over = open.filter((t) => t.due && t.due < today);
    const days = {};
    const add = (d, x) => { (days[d] = days[d] || []).push(x); };
    st().events.filter((e) => e.date >= today && e.date <= end).forEach((e) => add(e.date, { kind: 'ev', e }));
    open.filter((t) => t.due && t.due >= today && t.due <= end).forEach((t) => add(t.due, { kind: 'task', t }));
    const w = (x) => (x.kind === 'ev' ? 10 + (PL.LOAD_WEIGHTS[x.e.type] || 0) : (x.t.important ? 1 : 0));
    const taskItem = (t) => {
      const sub = PL.subject(t.subjectId);
      return `<div class="ag-item task" style="--c:${sub ? sub.color : 'var(--muted)'}">
        <button class="ag-check${uCls(t)}" data-action="toggle-task" data-id="${t.id}" aria-label="Erledigt">${ic('check')}</button>
        <button class="ag-main" data-action="open-task" data-id="${t.id}"><span class="ag-title">${esc(t.title)}${t.important ? `<span class="imp" aria-label="wichtig">${ic('flag')}</span>` : ''}</span>
          <span class="ag-sub">${sub ? `<i class="sd"></i>${esc(sub.name)} · ` : ''}Hausaufgabe${t.untisId ? ' ' + UNTIS_TAG : ''}${t.due && t.due < today ? ` · <span class="overdue">${esc(dayLabel(t.due))}</span>` : ''}</span></button>
      </div>`;
    };
    const evItem = (e) => {
      const sub = PL.subject(e.subjectId), n = PL.daysUntil(e.date);
      const slot = PL.eventSlotText ? PL.eventSlotText(e) : '';
      return `<button class="ag-item" style="--c:${sub ? sub.color : 'var(--muted)'}" data-action="open-event" data-id="${e.id}">
        <span class="ag-ic">${esc(sub ? sub.short : (e.type || '?').charAt(0))}</span>
        <span class="ag-main"><span class="ag-title">${esc(PL.eventName ? PL.eventName(e) : e.title || e.type)}</span><span class="ag-sub">${esc(e.type)}${slot ? ' · ' + slot : ''}</span></span>
        <span class="countdown ${n <= 0 ? 'today' : n <= 3 ? 'soon' : ''}">${PL.relDays(n)}</span></button>`;
    };
    let h = '', count = 0;
    if (over.length) {
      h += `<div class="ag-day"><div class="ag-head over"><b>Überfällig</b><span>${over.length}</span></div>${over.slice(0, 4).map(taskItem).join('')}</div>`;
      count += Math.min(4, over.length);
    }
    Object.keys(days).sort().forEach((d) => {
      if (count >= 12) return;
      const list = days[d].sort((a, b) => w(b) - w(a)).slice(0, 12 - count);
      count += list.length;
      const n = PL.daysUntil(d), dt = PL.parseDate(d);
      const head = n === 0 ? 'Heute' : n === 1 ? 'Morgen' : DAYS_LONG[(dt.getDay() + 6) % 7];
      h += `<div class="ag-day"><div class="ag-head"><b>${head}</b><span>${dt.getDate()}. ${PL.MONTHS[dt.getMonth()]}</span></div>
        ${list.map((x) => (x.kind === 'ev' ? evItem(x.e) : taskItem(x.t))).join('')}</div>`;
    });
    return `<section class="card">
      <div class="card-head"><div><h2 class="card-title">Als Nächstes</h2><div class="card-sub">Termine und Aufgaben der nächsten 7 Tage</div></div><a class="link-btn" href="#/aufgaben">Alle ${ic('chevron-right', 'i-sm')}</a></div>
      <div class="agenda">${h || `<div class="ag-empty">Nichts geplant in den nächsten 7 Tagen.</div>`}</div>
      ${addTaskBtn()}
    </section>`;
  };

  /* Großer Knopf zum Eintragen – nennt das Fach der aktuellen Stunde */
  function addTaskBtn(cls = '') {
    const cur = PL.currentBlock(), sub = cur && PL.subject(cur.subjectId);
    return `<button class="add-task-btn ${cls}" data-action="add-task" ${sub ? `style="--c:${sub.color}"` : ''}>
      <span class="atb-plus">${ic('plus')}</span>
      <span class="atb-text"><b>Hausaufgabe eintragen</b><small>${sub ? `für ${esc(sub.name)} – aktuelle Stunde` : 'Fach und Fälligkeit werden vorgeschlagen'}</small></span>
    </button>`;
  }

  /* ================= Kalender im neuen Design ================= */
  /* Eine Stunde als Listenzeile (Übersicht „Heute“ und Tagesansicht am iPhone) */
  function lesRow(it, idx, iso, isToday, now) {
    const s0 = toMin(it.start), s1 = toMin(it.end);
    const live = isToday && it.status !== 'off' && s0 <= now && now <= s1;
    const past = isToday && !live && s1 < now;
    const std = it.from === it.to ? `${it.from}.` : `${it.from}.–${it.to}.`;
    const prog = live ? Math.min(1, (now - s0) / Math.max(1, s1 - s0)).toFixed(3) : 0;
    return `<button class="les ${live ? 'now' : ''} ${past ? 'past' : ''} ${it.status === 'off' ? 'off' : ''}" data-action="lesson-info" data-date="${iso}" data-i="${idx}">
      <span class="tm"><b>${esc(it.start)}</b>${std}</span><span class="subj-code" style="--c:${it.color}">${esc(it.short || '')}</span>
      <span class="t"><b>${esc(it.name)}</b><span>${lessonSub(it) || '&nbsp;'}</span></span>${lessonTag(it, live)}
      ${live ? `<span class="nowbar" aria-hidden="true"><i style="transform:scaleX(${prog})"></i></span>` : ''}</button>`;
  }
  PL.lesRow = lesRow;

  /* iPhone: Tagesleiste der gezeigten Woche und die Stunden des gewählten Tages */
  function phoneDay(monday) {
    const today = PL.today(), now = nowMin();
    const ti = DAYS.findIndex((_, i) => PL.isoDate(PL.addDays(monday, i)) === today);
    if (PL.ui.planDay == null) PL.ui.planDay = ti >= 0 ? ti : 0;
    const di = Math.min(4, PL.ui.planDay);
    const date = PL.addDays(monday, di), iso = PL.isoDate(date);
    const strip = `<div class="days" role="group" aria-label="Tag">${DAYS.map((d, i) => {
      const dt = PL.addDays(monday, i), items = PL.dayItems(dt);
      const has = items.some((x) => x.status && x.status !== 'ok') || st().events.some((e) => e.date === PL.isoDate(dt));
      const hol = PL.holidayOn && PL.holidayOn(dt);
      return `<button class="day ${PL.isoDate(dt) === today ? 'today' : ''} ${has ? 'has' : ''} ${hol ? 'hol' : ''}" data-action="plan-day" data-v="${i}" aria-pressed="${i === di}"><span>${d}</span><b>${dt.getDate()}</b><i></i></button>`;
    }).join('')}</div>`;
    const items = PL.dayItems(date);
    const evs = st().events.filter((e) => e.date === iso);
    const evRows = evs.map((e) => { const sub = PL.subject(e.subjectId); return `<button class="lrow link" data-action="open-event" data-id="${e.id}">${sub ? `<span class="subj-code" style="--c:${sub.color}">${esc(sub.short)}</span>` : `<span class="ico-tile">${ic('calendar')}</span>`}<span class="t"><b>${esc(PL.eventName ? PL.eventName(e) : e.title || e.type)}</b><span>${esc(e.type)}${PL.eventSlotText && PL.eventSlotText(e) ? ' · ' + PL.eventSlotText(e) : ''}</span></span><span class="tag ${/Klausur|Abiprüfung/.test(e.type) ? 'tag-exam' : ''}">${esc(e.type)}</span></button>`; }).join('');
    const rows = items.map((it, idx) => lesRow(it, idx, iso, iso === today, now)).join('');
    const hol = PL.holidayOn && PL.holidayOn(date);
    const holRow = hol ? `<div class="lrow hol-row"><span class="ico-tile hol-tile">${ic('sun')}</span><span class="t"><b>${esc(hol.name)}</b><span>${hol.kind === 'ferien' ? esc(PL.ferienRange(hol)) + ' · kein Unterricht' : 'Feiertag · kein Unterricht'}</span></span></div>` : '';
    return `${strip}<div class="lst" data-swipe-week>${holRow}${evRows}${rows || (evRows || hol ? '' : `<div class="empty">${st().lessons.length ? 'Kein Unterricht an diesem Tag' : 'Noch kein Stundenplan. Tippe oben auf Bearbeiten, um Stunden einzutragen.'}</div>`)}</div>`;
  }

  /* Seitenspalte: Klausuren und Tests mit Countdown und Lernstand */
  function examsGroup() {
    const today = PL.today();
    const up = st().events.filter((e) => e.date >= today && PL.LOAD_WEIGHTS[e.type]).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6);
    return `<section class="grp"><div class="grp-h"><h2>Klausuren und Tests</h2><button class="link-btn" data-action="plan-mode" data-v="events">Alle Termine ${ic('chevron-right')}</button></div><div class="lst">${up.length ? up.map((e) => {
      const sub = PL.subject(e.subjectId), n = PL.daysUntil(e.date);
      return `<button class="lrow link" data-action="open-event" data-id="${e.id}">${sub ? `<span class="subj-code" style="--c:${sub.color}">${esc(sub.short)}</span>` : `<span class="ico-tile">${ic('calendar')}</span>`}
        <span class="t"><b>${esc(PL.eventName ? PL.eventName(e) : e.title || e.type)}${e.untisId ? ' ' + UNTIS_TAG : ''}</b><span>${shortDate(e.date)}${PL.eventSlotText && PL.eventSlotText(e) ? ' · ' + PL.eventSlotText(e) : ''}</span>${PL.topicMeter ? PL.topicMeter(e, 'tp-line') : ''}</span><span class="r ${n <= 2 ? 'soon' : ''}">${PL.relDays(n)}</span></button>`;
    }).join('') : '<div class="empty">Keine Klausuren oder Tests geplant</div>'}</div></section>`;
  }
  /* Belastung der nächsten Wochen: Balken in einer neutralen Farbe, Höhe = Klausuren, Tests und Aufgaben */
  PL.loadBars = function (weeks = 6) {
    const W = PL.workload(weeks);
    const max = Math.max(4, ...W.map((w) => w.exams + w.tasks));
    const bars = W.map((w, i) => {
      const n = w.exams + w.tasks, h = n ? Math.max(6, (n / max) * 100) : 0;
      const d = PL.parseDate(w.start);
      const tip = `<b>KW ${w.kw}</b> · ${w.exams} ${w.exams === 1 ? 'Termin' : 'Termine'}, ${w.tasks} ${w.tasks === 1 ? 'Aufgabe' : 'Aufgaben'} · ${PL.LOAD_LABELS[w.level]}`;
      return `<div class="lb-col ${i === 0 ? 'cur' : ''}" data-tip="${esc(tip)}" tabindex="0"><span class="lb-v">${n}</span><span class="lb-bar" style="height:${h}%"></span><span class="lb-k">${i === 0 ? 'Diese' : `${d.getDate()}. ${PL.MONTHS[d.getMonth()]}`}</span></div>`;
    }).join('');
    return `<div class="lbars" role="img" aria-label="Belastung pro Woche: ${W.map((w) => `KW ${w.kw} ${w.exams + w.tasks}`).join(', ')}">${bars}</div>`;
  };

  /* ================= Kalender: Woche & Termine ================= */
  PL.ui.planEdit = false;
  PL.views.plan = function (mode) {
    if (mode) PL.ui.planMode = mode;
    const m = PL.ui.planMode;
    const seg = `<div class="seg"><button class="${m === 'week' ? 'on' : ''}" data-action="plan-mode" data-v="week">Stundenplan</button><button class="${m === 'events' ? 'on' : ''}" data-action="plan-mode" data-v="events">Termine</button></div>`;
    if (m === 'events') return PL.views.events(seg);

    const s = st().settings;
    const edit = PL.ui.planEdit || !st().lessons.length;
    const monday = PL.addDays(PL.planMonday(), PL.ui.planWeek * 7);
    const friday = PL.addDays(monday, 4);
    const wt = PL.weekType(monday);
    const n = s.periods.length;
    const today = PL.today();
    // Ansicht: fünf Wochen als durchgehender Streifen (zwei davor, zwei danach), damit man
    // beim Wischen die Nachbarwoche schon sieht. Bearbeiten: nur die eine Woche.
    const NW = edit ? 1 : 5, C = edit ? 0 : 2;
    const mondays = Array.from({ length: NW }, (_, k) => PL.addDays(monday, (k - C) * 7));
    if (PL.untis && !edit) { PL.untis.ensureWeek(monday); PL.untis.ensureWeek(mondays[C + 1]); PL.untis.ensureWeek(mondays[C - 1]); }
    // Spalten im Streifen: 10 pro Woche (2 pro Tag, für halbe Stunden)
    const col = (k, d, lane) => lane == null ? `${1 + 10 * k + 2 * d} / span 2` : `${1 + 10 * k + 2 * d + lane} / span 1`;
    // Termine (Klausuren, Tests, Referate …) als eigene Zeile über den Stunden
    const evCells = mondays.map((m) => edit || !PL.weekEventCell ? [] : DAYS.map((_, i) => PL.weekEventCell(PL.isoDate(PL.addDays(m, i)))));
    const ev = evCells.some((w) => w.some(Boolean)) ? 1 : 0;
    const nowM = nowMin();
    const rangeOf = (m) => { const f = PL.addDays(m, 4); return `${m.getDate()}. ${PL.MONTHS[m.getMonth()]} – ${f.getDate()}. ${PL.MONTHS[f.getMonth()]}`; };

    // Feste Spalte links: Ecke, Termin-Symbol, Uhrzeiten – bleibt beim Wischen stehen
    let fixed = `<div class="tt-corner">${wt ? `<span class="ab-badge">${wt}</span>` : ''}</div>`;
    if (ev) fixed += `<div class="tt-evs-lbl" style="grid-row:2">${ic('calendar', 'i-sm')}</div>`;
    for (let p = 1; p <= n; p++) {
      const per = s.periods[p - 1];
      fixed += `<div class="tt-time" style="grid-row:${p + 1 + ev}"><b>${p}</b><span>${esc(per.start)}</span><span class="tt-end">${esc(per.end)}</span></div>`;
    }

    let cells = '';
    mondays.forEach((mon, k) => {
      DAYS.forEach((d, i) => {
        const date = PL.addDays(mon, i);
        const isT = PL.isoDate(date) === today;
        const hol = !edit && PL.holidayOn && PL.holidayOn(date);
        cells += `<div class="tt-day ${isT ? 'today' : ''} ${hol ? 'hol' : ''}" style="grid-column:${col(k, i)}"><span>${d}</span><b>${date.getDate()}</b></div>`;
        if (hol) cells += `<div class="tt-hol" style="grid-row:${2 + ev} / span ${n};grid-column:${col(k, i)}" title="${esc(hol.name)}"><span>${esc(hol.name)}</span></div>`;
        if (ev && evCells[k][i]) cells += `<div class="tt-evs" style="grid-row:2;grid-column:${col(k, i)}">${evCells[k][i]}</div>`;
      });
      for (let p = 1; p <= n; p++) {
        for (let d = 0; d < 5; d++) {
          cells += edit
            ? `<button class="tt-slot" style="grid-row:${p + 1 + ev};grid-column:${col(k, d)}" data-action="add-lesson" data-day="${d}" data-period="${p}" aria-label="${DAYS[d]} ${p}. Stunde hinzufügen">${ic('plus', 'i-sm')}</button>`
            : `<div class="tt-cell" style="grid-row:${p + 1 + ev};grid-column:${col(k, d)}"></div>`;
        }
      }
      for (let d = 0; d < 5; d++) {
        const date = PL.addDays(mon, d), iso = PL.isoDate(date);
        if (edit) {
          // Bearbeiten: nur der feste Plan, ohne Untis-Änderungen
          PL.blocksOn(date, { raw: true }).forEach((b) => {
            if (b.from > n) return;
            const sub = PL.subject(b.subjectId);
            cells += `<button class="tt-block editing" style="--c:${sub.color};grid-column:${col(k, d)};grid-row:${b.from + 1} / span ${Math.min(b.to, n) - b.from + 1}" data-action="edit-lesson" data-ids="${b.ids.join(',')}">
              <b>${esc(sub.short)}</b>${b.room ? `<span>${esc(b.room)}</span>` : ''}${b.week ? `<i class="wk">${b.week}</i>` : ''}<i class="ed">${ic('edit', 'i-sm')}</i></button>`;
          });
          continue;
        }
        PL.dayItems(date).forEach((it, idx) => {
          if (it.from > n) return;
          const live = iso === today && it.status !== 'off' && toMin(it.start) <= nowM && nowM <= toMin(it.end);
          const gc = it.lanes === 2 ? col(k, d, it.lane) : col(k, d);
          const tch = teacherHtml(it);
          const label = it.status === 'exam' ? esc(PL.examLabel(it)) : it.status === 'eva' ? 'EVA' : it.status === 'off' ? 'Entfällt' : it.status === 'chg' ? (it.newRoom ? 'Raum' : it.kind === 'extra' ? 'Änderung' : 'Vertretung') : '';
          cells += `<button class="tt-block st-${it.status || 'ok'} ${live ? 'live' : ''} ${it.lanes === 2 ? 'half' : ''}" style="--c:${it.color};grid-column:${gc};grid-row:${it.from + 1 + ev} / span ${Math.min(it.to, n) - it.from + 1}" data-action="lesson-info" data-date="${iso}" data-i="${idx}"${k !== C ? ' tabindex="-1"' : ''}>
            <b>${esc(it.short)}</b>${label ? `<em>${label}</em>` : ''}${it.room || it.newRoom ? `<span class="rm">${roomHtml(it)}</span>` : ''}${tch ? `<span class="tch">${tch}</span>` : ''}${it.week ? `<i class="wk">${it.week}</i>` : ''}${it.tasks ? `<i class="hw${it.tasks.some((t) => t.untisId) ? ' is-untis' : ''}" title="Hausaufgabe fällig">${ic('task-open', 'i-sm')}${it.tasks.length > 1 ? it.tasks.length : ''}</i>` : ''}
          </button>`;
        });
      }
      // Jetzt-Linie in der heutigen Spalte (wie im Kalender von Motion)
      const ti = DAYS.findIndex((_, i) => PL.isoDate(PL.addDays(mon, i)) === today);
      if (!edit && ti >= 0) {
        for (let p = 1; p <= n; p++) {
          const a = toMin(s.periods[p - 1].start), b = toMin(s.periods[p - 1].end);
          const prevEnd = p > 1 ? toMin(s.periods[p - 2].end) : a;
          let f = null;
          if (nowM >= a && nowM <= b) f = (nowM - a) / Math.max(1, b - a);
          else if (nowM > prevEnd && nowM < a) f = 0;  // Pause: Linie an den Anfang der nächsten Stunde
          if (f != null) { cells += `<div class="tt-now" style="grid-row:${p + 1 + ev};grid-column:${col(k, ti)}" aria-hidden="true"><i style="top:${(f * 100).toFixed(1)}%"></i></div>`; break; }
        }
      }
    });
    // Kopfzeile oben (KW, Datum, A/B) beim Wischen mitführen
    const weeksData = mondays.map((m) => { const w = PL.weekType(m); return { kw: PL.isoWeek(m), wt: w || '', range: rangeOf(m) }; });

    const range = rangeOf(monday);
    const legend = PL.untis && PL.untis.connected() && !edit
      ? `<div class="tt-legend"><span class="lg off">Entfall</span><span class="lg moved">Raum-/Lehreränderung</span><span class="lg eva">EVA</span><span class="lg exam">Klausur/Test</span>${ev ? `<span class="lg ev">${ic('calendar', 'i-sm')} Termine der Woche</span>` : ''}<span class="lg hw">${ic('task-open', 'i-sm')} Hausaufgabe</span></div>` : '';
    const hint = edit
      ? `Tippe auf ein leeres Feld, um eine Stunde einzutragen, oder auf eine Stunde, um sie zu ändern. Doppelstunden werden automatisch zusammengefasst.${s.abWeeks ? '' : ' A/B-Wochen kannst du in den Einstellungen einschalten.'}`
      : `Tippe auf eine Stunde für Details, wische für die nächste Woche.${PL.untis && PL.untis.connected() ? (PL.untis.error ? '' : ' Änderungen kommen live aus Untis.') : ' Mit Untis (Einstellungen) siehst du hier auch Ausfälle und Klausuren.'}`;
    const untisAlert = !edit && PL.untis && PL.untis.alertHtml ? PL.untis.alertHtml() : '';
    return `<div class="page view">
      ${PL.pageHead(seg, 'Kalender')}
      <div class="week-nav">
        <button class="icon-btn" data-action="plan-week" data-v="-1" aria-label="Vorherige Woche">${ic('chevron-left')}</button>
        <div class="week-label"><b>KW ${PL.isoWeek(monday)}${wt ? ` · ${wt}-Woche` : ''}</b><span>${range}</span></div>
        <button class="icon-btn" data-action="plan-week" data-v="1" aria-label="Nächste Woche">${ic('chevron-right')}</button>
        <button class="btn btn-sm" data-action="plan-week" data-v="0"${PL.ui.planWeek !== 0 ? '' : ' disabled'}>Heute</button>
        ${!edit && PL.untis && PL.untis.elsewhere() ? `<button class="icon-btn untis-sync" data-action="untis-connect" aria-label="Untis auf diesem Gerät verbinden" title="Untis auf diesem Gerät verbinden">${ic('refresh')}</button>` : ''}
        ${!edit && PL.untis && PL.untis.connected() ? (() => { const busy = PL.untis.syncing || PL.untis.busy, at = PL.untis.lastFetch(); return `<button class="icon-btn untis-sync ${busy ? 'spin' : ''}" data-action="untis-sync" ${busy ? 'disabled aria-busy="true"' : ''} aria-label="Untis aktualisieren${at ? ' (Stand ' + esc(at) + ')' : ''}" title="Untis aktualisieren${at ? ' · Stand ' + esc(at) : ''}">${ic('refresh')}</button>`; })() : ''}
        ${st().lessons.length ? `<button class="btn btn-sm ${edit ? 'btn-primary' : ''} plan-edit-btn" data-action="plan-edit" title="${edit ? 'Fertig' : 'Stundenplan bearbeiten'}" aria-label="${edit ? 'Fertig' : 'Stundenplan bearbeiten'}">${edit ? `${ic('check', 'i-sm')} Fertig` : `${ic('edit', 'i-sm')}<span class="hide-phone">Bearbeiten</span>`}</button>` : ''}
      </div>
      ${untisAlert}
      ${edit && st().lessons.length ? `<div class="edit-banner">${ic('edit', 'i-sm')} Bearbeiten – Änderungen gelten jede Woche</div>
        <div class="tt-design"><span>Design</span><div class="seg"><button class="${s.ttDesign !== 'b' ? 'on' : ''}" data-action="tt-design" data-v="a" title="Fächer in ihrer Farbe">A · Farbig</button><button class="${s.ttDesign === 'b' ? 'on' : ''}" data-action="tt-design" data-v="b" title="Fächer grau mit Farbstreifen – Untis-Änderungen fallen mehr auf">B · Grau</button></div></div>` : ''}
      <div class="cal2"><div class="cal-main">
      ${edit ? '' : `<div class="only-narrow">${phoneDay(monday)}</div>`}
      <div class="${edit ? '' : 'only-wide'}"><div>
      <section class="card tt-card ${s.ttDesign === 'b' ? 'tt-b' : ''} ${edit ? 'is-edit' : ''}">
        <div class="tt" style="grid-template-rows:auto${ev ? ' auto' : ''} repeat(${n}, var(--tt-row))">${fixed}
          <div class="tt-vp" ${edit ? '' : `data-strip data-week="${PL.ui.planWeek}" data-weeks="${esc(JSON.stringify(weeksData))}"`}><div class="tt-track ${edit ? '' : 'strip'}">${cells}</div></div>
        </div>
      </section>
      ${legend}
      <p class="foot-note">${hint}</p></div></div></div>
      ${edit ? '' : `<div class="cal-side">${examsGroup()}</div>`}</div>
    </div>`;
  };

  /* Details einer Stunde (Ansichtsmodus) */
  PL.lessonInfoSheet = function (iso, idx) {
    const date = PL.parseDate(iso);
    const it = PL.dayItems(date)[Number(idx)];
    if (!it) return;
    const rows = [];
    const row = (cls, t, d) => rows.push(`<div class="info-row ${cls}"><b>${t}</b><span>${d}</span></div>`);
    if (it.status === 'exam') row('exam', esc(PL.examLabel(it)), esc(it.examName || 'In Untis als Prüfung eingetragen'));
    if (it.status === 'eva') row('eva', 'EVA', 'Eigenverantwortliches Arbeiten – ohne Lehrkraft');
    if (it.status === 'off') row('off', 'Entfällt', 'Die Stunde findet nicht statt');
    if (it.newRoom) row('moved', 'Raumänderung', `${esc(it.newRoom)}${it.room ? ` statt ${esc(it.room)}` : ''}`);
    if (it.origTeacher && it.teacher && it.origTeacher !== it.teacher) row('moved', 'Vertretung', `${esc(it.teacher)} statt ${esc(it.origTeacher)}`);
    if (it.info && it.info !== it.examName) row('', 'Hinweis', esc(it.info));
    const sub = it.subjectId && PL.subject(it.subjectId);
    const tasks = (it.tasks || []);
    PL.openSheet(`
      ${PL.sheetHead(esc(it.name), `${DAYS_LONG[(date.getDay() + 6) % 7]}, ${PL.fmtDate(iso)} · ${it.from === it.to ? it.from + '.' : it.from + '.–' + it.to + '.'} Std. · ${esc(it.start)}–${esc(it.end)} Uhr`)}
      <div class="info-grid">
        ${it.room || it.newRoom ? `<div><span class="hint">Raum</span><b>${roomHtml(it)}</b></div>` : ''}
        ${it.teacher || it.origTeacher ? `<div><span class="hint">Lehrkraft</span><b>${teacherHtml(it)}</b></div>` : sub && sub.teacher ? `<div><span class="hint">Lehrkraft</span><b>${esc(sub.teacher)}</b></div>` : ''}
        ${it.week ? `<div><span class="hint">Rhythmus</span><b>Nur ${it.week}-Woche</b></div>` : ''}
      </div>
      ${rows.join('')}
      ${tasks.length ? `<div class="field-label" style="margin-top:14px">Bis zu dieser Stunde fällig</div>
        <div class="tasks card" style="padding:6px">${tasks.map((t) => `<button class="task-main" data-action="open-task" data-id="${t.id}" style="padding:10px"><span class="task-title">${esc(t.title)}${t.untisId ? ' ' + UNTIS_TAG : ''}</span></button>`).join('')}</div>` : ''}
      <div class="sheet-foot" style="margin-top:16px">
        ${it.kind === 'lesson' ? `<button type="button" class="btn" data-action="edit-lesson" data-ids="${(it.allIds || it.ids).join(',')}" style="flex:0 0 auto">${ic('edit', 'i-sm')} Stunde ändern</button>` : ''}
        ${sub ? `<button type="button" class="btn btn-primary" data-action="add-task" data-subject="${sub.id}">${ic('plus', 'i-sm')} Hausaufgabe</button>` : `<button type="button" class="btn btn-primary" data-action="close-sheet">OK</button>`}
      </div>`);
  };

  /* Woche wechseln: wischen (Handy/iPad) oder Pfeiltasten (PC) */
  /* iPad/PC: der Wochenstreifen. Folgt dem Finger 1:1, nimmt beim Loslassen den Schwung mit
     und rastet mit einer Feder (ohne Nachschwingen) auf dem nächsten Montag ein. Greift man
     während der Bewegung wieder zu, geht es von der aktuellen Stelle aus weiter. */
  const strip = (function weekStrip() {
    const C = 2;                      // Index der gezeigten Woche im Streifen (0..4)
    const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    let s = null;                     // { vp, track, stride, weeks, shown }
    let x = 0;                        // Versatz in px, positiv = nach rechts gezogen (frühere Woche)
    let drag = null, anim = null, wheel = null, pending = false, idle = 0;

    // Während Ziehen/Einrasten nicht neu zeichnen (z. B. wenn Untis-Daten ankommen) – danach nachholen
    // (Ein Finger, der nie losgelassen gemeldet wird, darf nichts dauerhaft blockieren.)
    PL.renderHold = () => {
      const dragging = drag && drag.h && performance.now() - drag.last < 4000;
      if (dragging || anim || wheel) { pending = true; return true; }
      return false;
    };

    function find(from) {
      const vp = from ? from.closest('.tt-vp[data-strip]') : document.querySelector('.tt-vp[data-strip]');
      if (!vp || !vp.offsetWidth) return null;
      const track = vp.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      let weeks = [];
      try { weeks = JSON.parse(vp.dataset.weeks || '[]'); } catch (e) { /* leer lassen */ }
      return { vp, track, stride: vp.clientWidth + gap, weeks, shown: C, week: Number(vp.dataset.week) || 0 };
    }
    // Streifen übernehmen; nach dem Neuzeichnen steht er wieder in der Mitte
    function bind(vp) {
      if (s && s.vp === vp && vp.isConnected) {
        const st = vp.clientWidth + (parseFloat(getComputedStyle(s.track).columnGap) || 0);
        if (st && st !== s.stride) { x = (x / s.stride) * st; s.stride = st; }   // Fenstergröße geändert
        return s;
      }
      s = find(vp); x = 0;
      return s;
    }
    // Neu aufbauen erst in einer Ruhepause: der Streifen hat schon alles, was man sieht.
    // So kostet das Einrasten keinen Ruckler, und man kann gleich weiterwischen.
    function later() {
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (drag || anim || wheel) { later(); return; }
        if (!s || !s.vp.isConnected) return;
        if (x === 0 && !pending) return;
        pending = false; PL.render();
      }, 1200);
    }
    const max = () => C * s.stride;
    // Am Rand des Streifens weich bremsen statt hart anschlagen
    function rubber(v) {
      const m = max(), o = Math.abs(v) - m;
      if (o <= 0) return v;
      const d = s.stride, k = 0.55;
      return Math.sign(v) * (m + (o * d * k) / (d + k * o));
    }
    function apply() {
      s.track.style.transform = `translate3d(${(-C * s.stride + x).toFixed(2)}px, 0, 0)`;
      // KW-Anzeige wechselt, sobald die Nachbarwoche mehr als halb zu sehen ist
      const idx = Math.max(0, Math.min(4, C - Math.round(x / s.stride)));
      if (idx === s.shown || !s.weeks[idx]) return;
      s.shown = idx;
      const w = s.weeks[idx], page = s.vp.closest('.page') || document;
      const lab = page.querySelector('.week-label');
      if (lab) { lab.querySelector('b').textContent = `KW ${w.kw}${w.wt ? ` · ${w.wt}-Woche` : ''}`; lab.querySelector('span').textContent = w.range; }
      const badge = s.vp.parentElement.querySelector('.tt-corner');
      if (badge) badge.innerHTML = w.wt ? `<span class="ab-badge">${w.wt}</span>` : '';
      // „Heute“ gleich mitschalten, nicht erst beim Neuzeichnen nach der Ruhepause
      const today = page.querySelector('[data-action="plan-week"][data-v="0"]');
      if (today) today.disabled = s.week + idx - C === 0;
    }
    // Woche, bei der der Streifen gerade ankommt (auch mitten im Einrasten)
    function target() {
      const vp = document.querySelector('.tt-vp[data-strip]');
      if (!s || s.vp !== vp || !vp.isConnected) return PL.ui.planWeek;
      return s.week + Math.round(-(anim ? anim.target : x) / s.stride);
    }
    // Wohin der Schwung den Streifen tragen würde (Apples Formel für Scroll-Abbremsung)
    const project = (v) => (v / 1000) * 0.998 / (1 - 0.998);

    function settle(target, v0, done) {
      if (anim) cancelAnimationFrame(anim.raf);
      // Feder nach Apple: Dämpfung 1 (kein Nachschwingen), Ansprechzeit 0,38 s
      const w = (2 * Math.PI) / 0.38, K = w * w, D = 2 * w;
      let v = v0, last = performance.now();
      anim = { target, v, raf: 0, done };
      const step = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
        for (let i = 0; i < n; i++) { v += (-K * (x - target) - D * v) * h; x += v * h; }
        anim.v = v;
        if (Math.abs(x - target) < 0.4 && Math.abs(v) < 12) { x = target; apply(); anim = null; done(); return; }
        apply();
        anim.raf = requestAnimationFrame(step);
      };
      anim.raf = requestAnimationFrame(step);
    }
    // k = Wochen ab der Woche, mit der der Streifen gezeichnet wurde
    function commit(k) {
      anim = null; drag = null; wheel = null;
      const prev = PL.ui.planWeek;
      PL.ui.planWeek = s.week + k;
      if (PL.ui.planWeek !== prev) PL.ui.planDay = PL.ui.planWeek > prev ? 0 : 4;
      if (reduce()) {
        // Weniger Bewegung: sofort neu zeichnen und nur überblenden
        x = 0;
        if (k || pending) { pending = false; PL.render(); }
        if (k) { const t = document.querySelector('.tt-vp[data-strip] .tt-track'); if (t) t.classList.add('fade-in'); }
        return;
      }
      if (k || pending) later();
    }
    // Ziel wählen: dahin, wo der Schwung hinführt – höchstens eine Woche weiter als gerade sichtbar
    function release(v) {
      const cur = Math.round(-x / s.stride);
      let k = Math.round(-(x + project(v)) / s.stride);
      k = Math.max(cur - 1, Math.min(cur + 1, Math.max(-C, Math.min(C, k))));
      if (reduce()) { commit(k); return; }
      settle(-k * s.stride, v, () => commit(k));
    }
    // Pfeile, Tastatur, „Heute“
    function go(step) {
      const vp = document.querySelector('.tt-vp[data-strip]');
      if (!vp || !bind(vp) || drag || reduce()) return false;
      const from = Math.round(-(anim ? anim.target : x) / s.stride);
      const k = from + step;
      if (Math.abs(k) > C) {
        // Rand des Streifens erreicht: um die Zielwoche neu zeichnen und die Bewegung an derselben
        // sichtbaren Stelle mit gleichem Schwung fortsetzen (vorher Abbruch + harter Sprung)
        const off = x + from * s.stride, v = anim ? anim.v : 0;
        if (anim) { cancelAnimationFrame(anim.raf); anim = null; }
        clearTimeout(idle); x = 0; PL.ui.planWeek = s.week + from; pending = false;
        PL.render();
        const nv = document.querySelector('.tt-vp[data-strip]');
        if (!nv || !bind(nv)) return false;
        x = off; apply();
        settle(-step * s.stride, v, () => commit(step));
        return true;
      }
      clearTimeout(idle);
      settle(-k * s.stride, anim ? anim.v : 0, () => commit(k));
      return true;
    }

    // Finger, Stift und Maus
    document.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      const f = e.target.closest && e.target.closest('.tt-vp[data-strip]');
      if (!f || !bind(f)) return;
      clearTimeout(idle);
      const caught = !!anim;
      if (anim) { cancelAnimationFrame(anim.raf); anim = null; }   // mitten in der Bewegung greifen
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, base: x, raw: x, h: caught, moved: caught, last: performance.now(), hist: [{ x, t: performance.now() }] };
      if (caught) s.vp.classList.add('dragging');
    });
    document.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.h) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }  // scrollt senkrecht
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
        drag.h = true; drag.moved = true;
        drag.sx += Math.sign(dx) * 10;   // kein Sprung um die Schwelle
        s.vp.classList.add('dragging');
        try { s.vp.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      }
      drag.raw = drag.base + (e.clientX - drag.sx);
      x = rubber(drag.raw);
      const t = performance.now();
      drag.last = t;
      drag.hist.push({ x: drag.raw, t });
      while (drag.hist.length > 2 && t - drag.hist[0].t > 90) drag.hist.shift();
      apply();
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      s.vp.classList.remove('dragging');
      if (d.moved) s.suppress = performance.now();
      if (!d.h) { if (d.moved) release(0); return; }
      const h = d.hist, a = h[0], b = h[h.length - 1];
      // Finger stand vor dem Loslassen still → kein Schwung mehr
      const still = performance.now() - b.t > 60;
      const v = e.type === 'pointercancel' || still || b.t - a.t < 8 ? 0 : ((b.x - a.x) / (b.t - a.t)) * 1000;
      release(Math.max(-6000, Math.min(6000, v)));
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    // Nach dem Ziehen keine Stunde öffnen
    document.addEventListener('click', (e) => {
      if (s && s.suppress && performance.now() - s.suppress < 400 && e.target.closest && e.target.closest('.tt-vp')) { e.stopPropagation(); e.preventDefault(); }
      if (s) s.suppress = 0;
    }, true);

    // Trackpad (waagerecht wischen am Mac/PC): gleiches Verhalten, rastet ein, wenn die Bewegung endet
    document.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) && !wheel) return;
      const f = e.target.closest && e.target.closest('.tt-vp[data-strip]');
      if (!f || drag) return;
      e.preventDefault();
      if (!wheel && !bind(f)) return;
      clearTimeout(idle);
      if (anim) { cancelAnimationFrame(anim.raf); anim = null; }
      const t = performance.now();
      if (!wheel) wheel = { raw: x, hist: [], timer: 0 };
      wheel.raw -= e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      x = rubber(wheel.raw);
      wheel.hist.push({ x: wheel.raw, t });
      while (wheel.hist.length > 2 && t - wheel.hist[0].t > 90) wheel.hist.shift();
      apply();
      clearTimeout(wheel.timer);
      wheel.timer = setTimeout(() => {
        const h = wheel.hist, a = h[0], b = h[h.length - 1];
        const v = b.t - a.t > 8 && performance.now() - b.t < 60 ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;
        wheel = null;
        release(Math.max(-3000, Math.min(3000, v)));
      }, 90);
    }, { passive: false });

    return { go, target };
  })();
  // „Heute“: von der Woche aus, die gerade zu sehen ist bzw. angesteuert wird
  PL.weekToday = function () {
    const t = strip.target();
    if (t) PL.changeWeek(-t);
  };

  PL.changeWeek = function (step) {
    if (step && strip.go(step)) return;
    PL.ui.planWeek += step;
    PL.ui.planDay = step > 0 ? 0 : 4;
    PL.render();
  };
  (function swipeWeeks() {
    let x0 = null, y0 = 0, t0 = 0, horizontal = false, target = null, step = null;
    document.addEventListener('touchstart', (e) => {
      const card = e.target.closest('[data-swipe-week], [data-swipe-month]');
      if (!card || e.touches.length !== 1) { x0 = null; return; }
      target = card.matches('[data-swipe-month]') ? card : card.querySelector('.tt');
      step = card.matches('[data-swipe-month]') ? PL.changeMonth : PL.changeWeek;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); horizontal = false;
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (x0 == null) return;
      const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
      if (!horizontal && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { x0 = null; return; }  // scrollt senkrecht
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.3) horizontal = true;
      const card = target;
      if (horizontal && card) { card.style.transition = 'none'; card.style.transform = `translateX(${dx * 0.35}px)`; card.style.opacity = String(1 - Math.min(0.4, Math.abs(dx) / 600)); }
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      const fast = Date.now() - t0 < 700;
      x0 = null;
      const card = target;
      const reset = () => { if (card) { card.style.transition = 'transform .18s ease, opacity .18s ease'; card.style.transform = ''; card.style.opacity = ''; } };
      if (horizontal && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3 && (fast || Math.abs(dx) > 120)) {
        // nach links wischen = nächste Woche
        step(dx < 0 ? 1 : -1);
      } else reset();
    });
    document.addEventListener('keydown', (e) => {
      const go = document.querySelector('[data-swipe-week], .tt-vp') ? PL.changeWeek : document.querySelector('[data-swipe-month]') ? PL.changeMonth : null;
      if (!go || !document.getElementById('sheetLayer').hidden) return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
  })();

  PL.extraActions = Object.assign(PL.extraActions || {}, {
    'lesson-info': (d) => PL.lessonInfoSheet(d.date, d.i),
    'plan-day': (d) => { PL.ui.planDay = Number(d.v); PL.render(); },
    'toggle-task': (d, el) => toggleWithFeedback(d.id, el),
    'task-subj': (d) => { PL.ui.taskSubj = d.v; PL.render(); },
    'tt-design': (d) => { st().settings.ttDesign = d.v === 'b' ? 'b' : 'a'; PL.save(); PL.render(); },
    'plan-edit': () => { PL.ui.planEdit = !(PL.ui.planEdit || !st().lessons.length); PL.render(); },
    'task-onenote': (d) => { const t = st().tasks.find((x) => x.id === d.id); if (t) PL.openOneNote(t.onenote); },
  });

  function pageHeadPlan(title, seg) {
    return `<header class="page-head"><div><div class="eyebrow">${seg}</div><h1 class="page-title">${title}</h1></div></header>`;
  }

  /* ================= Hausaufgaben ================= */
  /* Nach Fälligkeit gruppiert, Filter nach Fach, Abhaken per Tippen oder Wischen nach rechts */
  PL.views.tasks = function () {
    const f = PL.ui.taskFilter;
    const sf = PL.ui.taskSubj || 'all';
    const today = PL.today();
    let list = st().tasks.slice();
    if (f === 'open') list = list.filter((t) => !t.done);
    if (f === 'done') list = list.filter((t) => t.done);
    const subjIds = [...new Set(st().tasks.filter((t) => t.subjectId && (f !== 'open' || !t.done)).map((t) => t.subjectId))].filter((id) => PL.subject(id));
    if (sf !== 'all') list = list.filter((t) => t.subjectId === sf);
    list.sort((a, b) => (f === 'done' ? (b.due || '').localeCompare(a.due || '') : (a.due || '9').localeCompare(b.due || '9')) || (b.important - a.important));
    /* Gruppen nach Tagen bis zur Abgabe: Heute, Morgen, Übermorgen, In 3 Tagen, In 4 Tagen … */
    const dayName = (n) => (n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n === 2 ? 'Übermorgen' : `In ${n} Tagen`);
    const weekday = (iso) => `${DAYS_LONG[(PL.parseDate(iso).getDay() + 6) % 7]}, ${shortDate(iso)}`;
    const keyOf = (t) => (t.done ? 'done' : !t.due ? 'none' : t.due < today ? 'over' : '#' + PL.daysUntil(t.due));
    const ago = (iso) => { const n = -PL.daysUntil(iso); return n === 1 ? 'gestern' : `${n} Tagen`; };
    // nur dort ein Datum in der Zeile, wo die Überschrift es nicht schon sagt
    const dueText = (t, k) => {
      if (!t.due || k[0] === '#') return '';
      if (k === 'over') return `<span class="overdue">überfällig seit ${ago(t.due)}</span>`;
      const n = PL.daysUntil(t.due);
      return `<span>bis ${n >= 0 && n <= 2 ? dayName(n).toLowerCase() : weekday(t.due)}</span>`;
    };
    const row = (t) => {
      const sub = PL.subject(t.subjectId);
      const dt = dueText(t, keyOf(t));
      const extra = t.onenote ? `<button class="on-btn" data-action="task-onenote" data-id="${t.id}" aria-label="In OneNote öffnen">${ic('notebook')}OneNote</button>` : t.untisId ? UNTIS_TAG : '';
      return `<div class="swipe"><div class="under ${t.done ? 'undo' : ''}" aria-hidden="true">${ic('check')}<span>${t.done ? 'Wieder offen' : 'Erledigt'}</span></div>
        <div class="lrow task-row ${t.done ? 'done' : ''}" data-swipe-task="${t.id}" style="--inset:52px">
          <button class="chk${uCls(t)}" data-action="toggle-task" data-id="${t.id}" aria-label="${t.done ? 'Wieder offen' : 'Erledigt'}: ${esc(t.title)}">${ic('check')}</button>
          <button class="task-main t" data-action="open-task" data-id="${t.id}"><b>${esc(t.title)}${t.important ? `<span class="imp" aria-label="wichtig">${ic('flag')}</span>` : ''}</b>
            ${sub || dt ? `<span>${sub ? `<i class="sdot" style="--c:${sub.color}"></i>${esc(sub.name)}` : ''}${sub && dt ? ' · ' : ''}${dt}</span>` : ''}</button>
          ${extra || '<span></span>'}</div></div>`;
    };
    // Reihenfolge: Überfällig, dann jeder Tag einzeln aufsteigend, Ohne Datum, Erledigt
    const keys = [...new Set(list.map(keyOf))].sort((a, b) => {
      const w = (k) => (k === 'over' ? -1 : k === 'none' ? 1e6 : k === 'done' ? 2e6 : Number(k.slice(1)));
      return w(a) - w(b);
    });
    const body = keys.map((k) => {
      const items = list.filter((t) => keyOf(t) === k);
      const day = k[0] === '#' ? Number(k.slice(1)) : null;
      const label = day !== null ? dayName(day) : k === 'over' ? 'Überfällig' : k === 'none' ? 'Ohne Datum' : 'Erledigt';
      const meta = day !== null ? weekday(items[0].due) : String(items.length);
      return `<section class="grp"><div class="grp-h"><h2 class="${k === 'over' ? 'bad' : ''}">${label}</h2><span class="meta">${meta}</span></div><div class="lst">${items.map(row).join('')}</div></section>`;
    }).join('');
    const segBtn = (v, l) => `<button class="${f === v ? 'on' : ''}" data-action="task-filter" data-v="${v}">${l}</button>`;
    const chip = (id, label, c) => `<button class="chip ${c ? 'chip-subj' : ''} ${sf === id ? 'on' : ''}" data-action="task-subj" data-v="${id}" ${c ? `style="--c:${c}"` : ''}>${c ? '<span class="sw"></span>' : ''}${esc(label)}</button>`;
    const openCount = st().tasks.filter((t) => !t.done).length;
    const overCount = st().tasks.filter((t) => !t.done && t.due && t.due < today).length;
    return `<div class="page view page-narrow">
      ${PL.pageHead(`${openCount} offen${overCount ? ` · <span style="color:var(--danger-ink)">${overCount} überfällig</span>` : ''}`, 'Aufgaben')}
      <div class="seg" style="margin-bottom:12px">${segBtn('open', 'Offen')}${segBtn('done', 'Erledigt')}${segBtn('all', 'Alle')}</div>
      ${subjIds.length > 1 ? `<div class="chips slide" style="margin-bottom:16px">${chip('all', 'Alle')}${subjIds.map((id) => { const s = PL.subject(id); return chip(id, s.name, s.color); }).join('')}</div>` : ''}
      ${body || `<div class="empty"><b>${f === 'done' ? 'Noch nichts erledigt' : 'Keine offenen Aufgaben'}</b>${f === 'done' ? '' : 'Neue Hausaufgaben trägst du mit dem Plus oben rechts ein.'}</div>`}
      <p class="foot-note hide-pc" style="padding-top:16px">Zum Abhaken nach rechts wischen.</p>
    </div>`;
  };

  /* Abhaken: der Haken zeichnet sich erst sichtbar, dann wandert die Aufgabe in ihre Gruppe */
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Liste neu zeichnen, die übrigen Zeilen gleiten an ihren neuen Platz (FLIP), statt zu springen */
  function toggleAndReflow(id) {
    const before = new Map();
    document.querySelectorAll('[data-swipe-task], .lrow.task-row [data-action="toggle-task"]').forEach((x) => {
      const key = x.dataset.swipeTask || x.dataset.id;
      if (key && !before.has(key)) before.set(key, x.getBoundingClientRect().top);
    });
    PL.toggleTask(id);
    if (calm()) return;
    document.querySelectorAll('[data-swipe-task], .lrow.task-row [data-action="toggle-task"]').forEach((x) => {
      const key = x.dataset.swipeTask || x.dataset.id;
      const row = x.closest('.swipe') || x.closest('.lrow');
      if (!key || key === id || !before.has(key) || !row || row._flip) return;
      const dy = before.get(key) - x.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      row._flip = true;
      row.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    });
  }
  /* Abhaken: der Haken zeichnet sich (240 ms), eine Zeile, die den Filter verlässt, blendet aus, dann wird umsortiert */
  function toggleWithFeedback(id, el) {
    const row = el && el.closest('.lrow');
    if (!row || calm()) return toggleAndReflow(id);
    if (row.dataset.pending) return;   // Doppeltippen: nur einmal umschalten
    row.dataset.pending = '1';
    const willBeDone = !row.classList.contains('done');
    row.classList.toggle('done', willBeDone);
    const f = PL.ui.taskFilter;
    const leaves = location.hash.startsWith('#/aufgaben') ? (f === 'open' && willBeDone) || (f === 'done' && !willBeDone) : willBeDone;
    const box = row.closest('.swipe') || row;
    if (leaves) setTimeout(() => box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }), 120);
    setTimeout(() => toggleAndReflow(id), 280);
  }

  /* Wischen nach rechts zum Abhaken: folgt dem Finger, Gummiband nach links, Entscheidung aus Weg und Schwung */
  (function swipeTasks() {
    let row = null, wrap = null, x0 = 0, y0 = 0, dx = 0, mode = null, id = null, hist = [];
    document.addEventListener('pointerdown', (e) => {
      const r = e.target.closest && e.target.closest('[data-swipe-task]');
      if (!r || e.pointerType === 'mouse' || e.target.closest('.on-btn')) return;
      row = r; wrap = r.parentElement; x0 = e.clientX; y0 = e.clientY; dx = 0; mode = null; id = e.pointerId; hist = [{ x: e.clientX, t: performance.now() }];
      row.classList.remove('settle');
    });
    document.addEventListener('pointermove', (e) => {
      if (!row || e.pointerId !== id) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!mode) { if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my)) { mode = 'x'; try { row.setPointerCapture(id); } catch (err) { /* egal */ } } else if (Math.abs(my) > 10) { mode = 'y'; row = null; return; } }
      if (mode !== 'x') return;
      hist.push({ x: e.clientX, t: performance.now() }); if (hist.length > 6) hist.shift();
      const wd = row.offsetWidth, w2 = wd * 0.6;
      dx = mx > 0 ? (mx < w2 ? mx : w2 + (mx - w2) * 0.25) : (mx * 0.55 * 60) / (60 + Math.abs(mx));
      const a = hist[0], b = hist[hist.length - 1], v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;
      wrap.classList.add('active');
      wrap.classList.toggle('armed', dx + v * 200 > wd * 0.3 && v > -0.1);
      row.style.transform = `translateX(${dx}px)`;
    });
    const end = () => {
      if (!row) return;
      const r = row, w = wrap; row = null;
      if (mode !== 'x') return;
      const a = hist[0], b = hist[hist.length - 1], v = b && a && b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;
      const go = dx + v * 200 > r.offsetWidth * 0.3 && v > -0.1;
      w.classList.remove('armed');
      r.dataset.swiped = '1';
      r.classList.add('settle');
      if (!go) {   // zurückfedern
        r.style.transform = '';
        setTimeout(() => { delete r.dataset.swiped; w.classList.remove('active'); }, 340);
        return;
      }
      // Commit: die Zeile gleitet in Wischrichtung hinaus, erst danach wird umgeschaltet
      r.style.transform = `translateX(${r.offsetWidth}px)`;
      let fired = false;
      const commit = () => { if (fired) return; fired = true; toggleAndReflow(r.dataset.swipeTask); };
      r.addEventListener('transitionend', (ev) => { if (ev.target === r && ev.propertyName === 'transform') commit(); }, { once: true });
      setTimeout(commit, 360);
    };
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    // Nach einem Wisch kein versehentliches Öffnen der Aufgabe
    document.addEventListener('click', (e) => { const r = e.target.closest && e.target.closest('[data-swipe-task]'); if (r && r.dataset.swiped) { e.stopPropagation(); e.preventDefault(); } }, true);
  })();

  PL.toggleTask = function (id) {
    const t = st().tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    PL.save();
    if (t.done) PL.toast('Erledigt', () => { t.done = false; PL.save(); });
  };

  /* ================= Sheets ================= */
  const segHtml = (opts, val) => opts.map(([v, l]) => `<button type="button" class="${String(v) === String(val) ? 'on' : ''}" data-v="${v}">${l}</button>`).join('');
  function bindSeg(root, onPick) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b || !root.contains(b)) return;
      root.querySelectorAll('button[data-v]').forEach((x) => x.classList.toggle('on', x === b));
      onPick(b.dataset.v);
    });
  }
  const subjChips = (subs, sel) => `<div class="chips" data-subjects>${subs.map((s) => `<button type="button" class="chip chip-subj ${s.id === sel ? 'on' : ''}" style="--c:${s.color}" data-id="${s.id}"><span class="sw"></span>${esc(s.short)} · ${esc(s.name)}</button>`).join('')}</div>`;
  function bindChips(sh, onPick) {
    const box = sh.querySelector('[data-subjects]');
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-id]'); if (!b) return;
      box.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b));
      onPick(b.dataset.id);
    });
    const on = box.querySelector('.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  /* Stunde(n) anlegen / bearbeiten */
  PL.lessonSheet = function (opts = {}) {
    const subs = PL.sortedSubjects();
    if (!subs.length) { PL.toast('Lege zuerst deine Fächer an'); return; }
    const s = st().settings, n = s.periods.length;
    const ids = opts.ids ? opts.ids.split(',') : [];
    const existing = ids.map((id) => st().lessons.find((l) => l.id === id)).filter(Boolean);
    const first = existing[0];
    const f = first
      ? { subjectId: first.subjectId, day: first.day, from: Math.min(...existing.map((l) => l.period)), to: Math.max(...existing.map((l) => l.period)), room: first.room || '', week: first.week || '' }
      : { subjectId: subs[0].id, day: Number(opts.day || 0), from: Number(opts.period || 1), to: Number(opts.period || 1), room: '', week: '' };
    if (!first) {
      // Doppelstunde vorschlagen, wenn die nächste Stunde frei ist
      const free = (p) => !st().lessons.some((l) => l.day === f.day && l.period === p);
      if (f.from % 2 === 1 && f.from + 1 <= n && free(f.from + 1)) f.to = f.from + 1;
    }
    const perOpts = (sel) => s.periods.map((p, i) => `<option value="${i + 1}" ${i + 1 === sel ? 'selected' : ''}>${i + 1}. Stunde (${esc(p.start)})</option>`).join('');
    PL.openSheet(`
      ${PL.sheetHead(first ? 'Stunde bearbeiten' : 'Stunde eintragen')}
      <div class="field"><span class="field-label">Fach</span>${subjChips(subs, f.subjectId)}</div>
      <div class="field"><span class="field-label">Tag</span><div class="seg seg-block" data-seg="day">${segHtml(DAYS.map((d, i) => [i, d]), f.day)}</div></div>
      <div class="field-row">
        <div class="field"><label for="lFrom">Von</label><select id="lFrom" class="select">${perOpts(f.from)}</select></div>
        <div class="field"><label for="lTo">Bis</label><select id="lTo" class="select">${perOpts(f.to)}</select></div>
      </div>
      <div class="field"><label for="lRoom">Raum</label><input id="lRoom" class="input" value="${esc(f.room)}" maxlength="20" placeholder="z. B. C127"></div>
      ${s.abWeeks ? `<div class="field"><span class="field-label">Rhythmus</span><div class="seg seg-block" data-seg="week">${segHtml([['', 'Jede Woche'], ['A', 'Nur A-Woche'], ['B', 'Nur B-Woche']], f.week)}</div></div>` : ''}
      <div class="sheet-foot">
        ${first ? `<button type="button" class="btn btn-danger" data-del style="flex:0 0 auto">${ic('trash', 'i-sm')}</button>` : ''}
        <button type="button" class="btn btn-primary" data-save>${ic('check', 'i-sm')} Speichern</button>
      </div>`, {
      onMount(sh) {
        bindChips(sh, (id) => { f.subjectId = id; });
        bindSeg(sh.querySelector('[data-seg="day"]'), (v) => { f.day = Number(v); });
        const wk = sh.querySelector('[data-seg="week"]');
        if (wk) bindSeg(wk, (v) => { f.week = v; });
        sh.querySelector('[data-save]').onclick = () => {
          let from = Number(sh.querySelector('#lFrom').value), to = Number(sh.querySelector('#lTo').value);
          if (to < from) [from, to] = [to, from];
          const room = sh.querySelector('#lRoom').value.trim();
          const week = f.week || null;
          // alte Einträge des Blocks entfernen, kollidierende Stunden ersetzen
          st().lessons = st().lessons.filter((l) => !ids.includes(l.id) &&
            !(l.day === f.day && l.period >= from && l.period <= to && (!week || !l.week || l.week === week)));
          for (let p = from; p <= to; p++) st().lessons.push({ id: PL.uid(), subjectId: f.subjectId, day: f.day, period: p, room, week });
          PL.save();
          PL.closeSheet();
          PL.toast(first ? 'Stunde aktualisiert' : 'Stunde eingetragen');
        };
        const del = sh.querySelector('[data-del]');
        if (del) del.onclick = () => {
          const removed = st().lessons.filter((l) => ids.includes(l.id));
          st().lessons = st().lessons.filter((l) => !ids.includes(l.id));
          PL.save(); PL.closeSheet();
          PL.toast('Stunde entfernt', () => { st().lessons.push(...removed); PL.save(); });
        };
      },
    });
  };

  /* Hausaufgabe anlegen / bearbeiten */
  PL.taskSheet = function (opts = {}) {
    const subs = PL.sortedSubjects();
    const ex = opts.id ? st().tasks.find((t) => t.id === opts.id) : null;
    const cur = PL.currentBlock();
    const startSubj = opts.subjectId || (cur && cur.subjectId) || (subs[0] && subs[0].id) || null;
    const f = ex ? Object.assign({}, ex) : { subjectId: startSubj, title: '', due: '', important: false, done: false };
    let next = f.subjectId ? PL.nextLessons(f.subjectId, 2) : [];
    if (!f.due) f.due = next[0] ? next[0].date : PL.isoDate(PL.addDays(new Date(), 1));
    const quickHtml = () => next.map((n, i) => `<button type="button" class="chip ${f.due === n.date ? 'on' : ''}" data-due="${n.date}">${i ? 'Übernächste Stunde' : 'Nächste Stunde'}</button>`).join('');
    // kleine Zeile unter der Auswahl: wann genau ist das?
    const dueHint = () => {
      if (!f.due) return '';
      const n = next.find((x) => x.date === f.due);
      const lbl = dayLabel(f.due);
      const date = /^(Heute|Morgen|Gestern)$/.test(lbl) ? `${lbl}, ${PL.fmtDate(f.due).replace(/ \d{4}$/, '')}` : lbl;
      if (n) { const b = n.block; return `${ic('clock', 'i-sm')} ${date} · ${b.from === b.to ? b.from + '.' : b.from + '.–' + b.to + '.'} Std. · ${esc(b.start)} Uhr${b.room ? ' · ' + esc(b.room) : ''}`; }
      if (!st().lessons.length) return `${date} · Trag deinen Stundenplan ein, dann wird die nächste Stunde automatisch gewählt.`;
      return date;
    };
    const subjName = (id) => { const s = PL.subject(id); return s ? s.name : ''; };
    // Am Computer zwei Spalten: links was und bis wann, rechts die Eigenschaften (wie bei Motion)
    PL.openSheet(`
      ${PL.sheetHead(ex ? 'Aufgabe bearbeiten' : 'Neue Hausaufgabe', !ex && cur && cur.subjectId === f.subjectId && !opts.subjectId ? `Aus deiner aktuellen Stunde: ${esc(subjName(cur.subjectId))}` : '')}
      <div class="ss">
        <div class="ss-main">
          <div class="field" style="order:2"><label for="tTitle" class="sr-only">Was ist zu tun?</label><textarea id="tTitle" class="big-input" rows="2" maxlength="200" placeholder="Was ist zu tun?" autofocus>${esc(f.title)}</textarea></div>
          <div class="field" style="order:3"><span class="prop-label">${ic('clock')} Bis wann?</span>
            <div class="chips due-chips" data-quick ${next.length ? '' : 'hidden'}>${quickHtml()}</div>
            <input id="tDue" class="input" type="date" value="${esc(f.due)}">
            <div class="due-hint" data-due-hint>${dueHint()}</div></div>
        </div>
        <aside class="ss-side">
          ${subs.length ? `<div class="field" style="order:1"><span class="prop-label">${ic('layers')} Fach</span>${subjChips(subs, f.subjectId)}</div>` : ''}
          <div class="opt-row" style="order:4;border-top:0"><div><div class="t">${ic('flag')}Wichtig</div><div class="d">Wird mit einer Fahne markiert und steht oben</div></div><label class="switch"><input type="checkbox" id="tImp" ${f.important ? 'checked' : ''}><span></span></label></div>
          <div class="field" style="order:5;margin-top:6px"><label for="tOn" class="prop-label">${ic('notebook')} OneNote-Seite <span style="font-weight:400">(optional)</span></label>
            <input id="tOn" class="input" value="${esc(f.onenote ? f.onenote.web || f.onenote.app : '')}" placeholder="Link zur Seite einfügen" autocomplete="off" inputmode="url">
            <div class="due-hint">In OneNote die Seite rechts anklicken bzw. gedrückt halten → „Link zu Seite kopieren“</div>
            ${f.onenote ? oneNoteButtons(f.onenote) : ''}</div>
        </aside>
      </div>
      <div class="sheet-foot">
        ${ex ? `<button type="button" class="btn btn-danger" data-del style="flex:0 0 auto" aria-label="Löschen" title="Löschen">${ic('trash', 'i-sm')}</button>` : ''}
        ${ex && PL.chat && PL.chat.available() ? `<button type="button" class="btn" data-chat style="flex:0 0 auto" title="An einen Chat senden" aria-label="An einen Chat senden">${ic('chat', 'i-sm')}</button>` : ''}
        <button type="button" class="btn btn-primary" data-save>${ic('check', 'i-sm')} Speichern</button>
      </div>`, {
      split: true,
      onMount(sh) {
        const due = sh.querySelector('#tDue'), qBox = sh.querySelector('[data-quick]');
        const hint = sh.querySelector('[data-due-hint]');
        // Textfeld wächst mit dem Text, damit lange Aufgaben ganz sichtbar sind
        const title = sh.querySelector('#tTitle');
        const fit = () => { title.style.height = 'auto'; title.style.height = title.scrollHeight + 'px'; };
        title.addEventListener('input', fit);
        requestAnimationFrame(fit);
        const refreshQuick = () => { qBox.innerHTML = quickHtml(); qBox.hidden = !next.length; hint.innerHTML = dueHint(); };
        if (subs.length) bindChips(sh, (id) => {
          // war "Übernächste" gewählt, bleibt es dabei – sonst nächste Stunde
          const idx = Math.max(0, next.findIndex((n) => n.date === f.due));
          f.subjectId = id; next = PL.nextLessons(id, 2);
          if (!ex && next.length) { f.due = (next[idx] || next[0]).date; due.value = f.due; }
          refreshQuick();
        });
        qBox.addEventListener('click', (e) => { const b = e.target.closest('[data-due]'); if (!b) return; f.due = b.dataset.due; due.value = f.due; refreshQuick(); });
        due.onchange = () => { f.due = due.value; refreshQuick(); };
        sh.querySelectorAll('[data-on]').forEach((b) => { b.onclick = () => PL.openOneNote(f.onenote, b.dataset.on); });
        sh.querySelector('[data-save]').onclick = () => {
          f.title = sh.querySelector('#tTitle').value.trim();
          f.important = sh.querySelector('#tImp').checked;
          f.due = due.value;
          if (!f.title) { PL.toast('Was ist zu tun?'); return; }
          const rawOn = sh.querySelector('#tOn').value.trim();
          const on = rawOn ? PL.parseOneNote(rawOn) : null;
          if (rawOn && !on) { PL.toast('Bitte füge den Link zur OneNote-Seite ein (beginnt mit https://)'); return; }
          // unveränderten Link (mit App-Link) behalten
          if (on && f.onenote && on.web && on.web === f.onenote.web && !on.app) on.app = f.onenote.app;
          if (on) f.onenote = on; else delete f.onenote;
          PL.upsertTask(f);
          PL.closeSheet();
          PL.toast(ex ? 'Aufgabe aktualisiert' : 'Aufgabe gespeichert');
        };
        const del = sh.querySelector('[data-del]');
        if (del) del.onclick = () => { const t = PL.deleteTask(ex.id); PL.closeSheet(); PL.toast('Aufgabe gelöscht', () => PL.upsertTask(t)); };
        // Gesendet wird der gespeicherte Stand; Änderungen im Formular vorher speichern
        const toChat = sh.querySelector('[data-chat]');
        if (toChat) toChat.onclick = () => PL.chatPickSheet('Aufgabe senden', `${ex.title}${ex.due ? ' · bis ' + PL.fmtDate(ex.due) : ''}`, (cid) => PL.chat.sendTask(cid, ex));
      },
    });
  };

  /* Stundenzeiten bearbeiten */
  PL.periodsSheet = function () {
    let ps = st().settings.periods.map((p) => Object.assign({}, p));
    const rows = () => ps.map((p, i) => `<div class="period-row" data-i="${i}"><b>${i + 1}.</b>
        <input class="input" type="time" value="${esc(p.start)}" data-k="start" aria-label="Beginn ${i + 1}. Stunde">
        <span class="muted">–</span>
        <input class="input" type="time" value="${esc(p.end)}" data-k="end" aria-label="Ende ${i + 1}. Stunde">
        <button type="button" class="icon-btn" data-rm="${i}" aria-label="Entfernen">${ic('x', 'i-sm')}</button></div>`).join('');
    PL.openSheet(`${PL.sheetHead('Stundenzeiten', 'Beginn und Ende jeder Unterrichtsstunde')}
      <div data-rows>${rows()}</div>
      <button type="button" class="btn btn-sm" data-add style="margin:6px 0 14px">${ic('plus', 'i-sm')} Stunde hinzufügen</button>
      <div class="sheet-foot"><button type="button" class="btn btn-primary" data-save>${ic('check', 'i-sm')} Speichern</button></div>`, {
      onMount(sh) {
        const box = sh.querySelector('[data-rows]');
        box.addEventListener('input', (e) => { const r = e.target.closest('[data-i]'); if (r && e.target.dataset.k) ps[Number(r.dataset.i)][e.target.dataset.k] = e.target.value; });
        box.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; ps.splice(Number(b.dataset.rm), 1); box.innerHTML = rows(); });
        sh.querySelector('[data-add]').onclick = () => {
          const last = ps[ps.length - 1];
          const add = (t, m) => { const x = toMin(t) + m; return String(Math.floor(x / 60) % 24).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
          ps.push(last ? { start: add(last.end, 5), end: add(last.end, 50) } : { start: '08:00', end: '08:45' });
          box.innerHTML = rows();
        };
        sh.querySelector('[data-save]').onclick = () => {
          if (!ps.length) { PL.toast('Mindestens eine Stunde nötig'); return; }
          st().settings.periods = ps;
          PL.save(); PL.closeSheet(); PL.toast('Stundenzeiten gespeichert');
        };
      },
    });
  };
})();
