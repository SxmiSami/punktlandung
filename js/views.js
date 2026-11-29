/* Ansichten (Views) – geben HTML-Strings zurück */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const st = () => PL.state;
  PL.ui = { subjFilter: 'all', detailSem: null, goal: 1.5, setup: null };

  PL.NAV = [
    { id: '', label: 'Übersicht', icon: 'home' },
    { id: 'neu', label: 'Neuigkeiten', icon: 'bell', noTab: true },
    { id: 'faecher', label: 'Noten', icon: 'bars' },
    { id: 'plan', label: 'Kalender', icon: 'calendar' },
    { id: 'aufgaben', label: 'Aufgaben', icon: 'tasks' },
    { id: 'dateien', label: 'Dateien', icon: 'file' },
    { id: 'chat', label: 'Chat', icon: 'chat' },
    { id: 'abitur', label: 'Abitur', icon: 'cap' },
  ];

  const semPill = () => `<button class="hero-pill sem-switch" data-action="cycle-sem" title="Aktuelles Halbjahr wechseln">${esc(PL.semName(st().settings.currentSem))} ${ic('chevron-down', 'i-sm')}</button>`;

  function pageHead(sub, title, actions = '') {
    return `<header class="page-head"><div><h1 class="page-title">${title}</h1>${sub ? `<div class="eyebrow">${sub}</div>` : ''}</div><div class="head-actions">${actions}</div></header>`;
  }
  PL.pageHead = pageHead;
  // Am Handy: Glocke und Einstellungen im Seitenkopf (am Computer stehen sie in der Kopfzeile bzw. Seitenleiste)
  const settingsBtnHtml = () => `<a class="icon-btn hide-desk" href="#/einstellungen" aria-label="Einstellungen">${ic('settings')}${PL.syncDot()}</a>`;
  const bellHtml = () => (PL.feedBell ? PL.feedBell().replace('class="icon-btn"', 'class="icon-btn hide-pc"') : '');

  /* Punkte, die man für eine Abinote braucht (KMK-Tabelle) */
  PL.pointsForNote = (note) => Math.max(300, Math.min(900, 1020 - 18 * (Math.round(note * 10) + 1) + 1));
  /* Wunschschnitt (im Ziel-Rechner gewählt) */
  const goalNote = () => { const g = Number(st().settings.goal); return g >= 1 && g <= 4 ? g : null; };

  /* ================= Willkommen ================= */
  PL.views = {};
  PL.views.welcome = () => `
    <div class="onb view">
      <div class="onb-brand"><span class="brand-mark" aria-hidden="true"></span><span class="brand-name">Punktlandung</span></div>
      <h1 class="onb-title">Dein Abi.<br>Auf den Punkt.</h1>
      <p class="onb-sub">Trag deine Noten ein, behalte Q1 und Q2 im Blick und sieh live, auf welchen Abischnitt du zusteuerst.</p>
      <div class="onb-art" aria-hidden="true">
        <div class="onb-card onb-card-back">
          <span class="subj-code" style="--c:#3B82F6">M</span>
          <div><b>Mathe</b><small>Klausur · Q1.1</small></div>
          <span class="gb" data-tier="1">13</span>
        </div>
        <div class="onb-card onb-card-third">
          <small>Nächste Klausur</small>
          <b>Mo, 1. Dez</b>
          <span>Deutsch · in 4 Tagen</span>
        </div>
        <div class="onb-card onb-card-front">
          <small>Abiturschnitt</small>
          <b>1,8</b>
          <span class="bar"><i style="width:72%"></i></span>
        </div>
      </div>
      <div class="onb-actions">
        ${PL.sync.loading ? `<button class="btn btn-primary btn-lg" disabled>Deine Daten werden geladen …</button>` : `
        <button class="btn btn-primary btn-lg" data-action="setup">Fächer einrichten</button>
        <button class="btn btn-lg" data-action="demo">Mit Beispieldaten ausprobieren</button>`}
        <div class="onb-links" ${PL.sync.loading ? 'style="display:none"' : ''}>
          <button class="onb-link" data-action="import">Datei importieren</button>
          ${PL.sync.enabled && !PL.sync.user ? `<button class="onb-link" data-action="login">Schon ein Konto? Anmelden</button>` : ''}
        </div>
        <div class="hint onb-version">Version ${PL.VERSION}</div>
      </div>
    </div>`;

  /* ================= Einrichtung ================= */
  PL.startSetup = function () {
    const existing = st().subjects.map((s) => Object.assign({}, s, { picked: true }));
    const presets = PL.PRESETS.filter((p) => !existing.some((e) => e.short === p.short && e.name === p.name))
      .map((p) => ({ id: PL.uid(), short: p.short, name: p.name, color: p.color, lk: false, teacher: '', picked: false, isNew: true }));
    const exams = st().exams.map((e) => e.subjectId);
    PL.ui.setup = { step: 1, list: existing.concat(presets), exams, examCount: st().settings.examCount };
    location.hash = '#/setup';
  };

  PL.views.setup = function () {
    // Direkt aufgerufen (z. B. nach Neuladen): Auswahl neu anlegen und gleich zeichnen
    if (!PL.ui.setup) PL.startSetup();
    const S = PL.ui.setup;
    const picked = S.list.filter((s) => s.picked);
    const steps = `<div class="steps">${[1, 2, 3].map((n) => `<i class="${n <= S.step ? 'on' : ''}"></i>`).join('')}</div>`;
    // Kopf wie im Onboarding: Zurück-Pfeil, großer Titel, grauer Untertitel
    const backAttr = S.step > 1 ? 'data-action="setup-back"' : st().subjects.length ? 'data-action="setup-cancel"' : '';
    const head = (title, sub) => `<div class="onb-head">
        ${backAttr ? `<button class="onb-back" ${backAttr} aria-label="${S.step > 1 ? 'Zurück' : 'Abbrechen'}">${ic('chevron-left')}</button>` : `<a class="onb-back" href="#/" aria-label="Zurück">${ic('chevron-left')}</a>`}
        ${steps}
        <h1 class="onb-title">${title}</h1>
        <p class="onb-sub">${sub}</p>
      </div>`;
    let body = '', info = '', next = '';
    if (S.step === 1) {
      body = `
        ${head('Welche Fächer hast du?', 'Tipp alle Fächer an, die du in der Oberstufe belegst. Eigene Fächer kannst du unten hinzufügen.')}
        <div class="pick-grid">${S.list.map((s, i) => `
          <button class="pick ${s.picked ? 'on' : ''}" style="--c:${s.color}" data-action="setup-toggle" data-i="${i}">
            <span class="subj-code" style="--c:${s.color}">${esc(s.short)}</span><span class="nm">${esc(s.name)}</span>
            <span class="ck">${ic('check')}</span>
          </button>`).join('')}
          <button class="pick" data-action="setup-custom" style="--c:var(--accent)"><span class="subj-code" style="--c:var(--card-3);color:var(--text);opacity:1">${ic('plus', 'i-sm')}</span><span class="nm">Eigenes Fach</span></button>
        </div>`;
      info = `${picked.length} Fächer gewählt`;
      next = `<button class="btn btn-primary btn-lg" data-action="setup-next" ${picked.length ? '' : 'disabled'}>Weiter</button>`;
    } else if (S.step === 2) {
      const lks = picked.filter((s) => s.lk).length;
      body = `
        ${head('Deine Leistungskurse', 'Leistungskurse zählen in Block I doppelt. Meist wählst du zwei.')}
        <div class="pick-grid">${picked.map((s) => `
          <button class="pick ${s.lk ? 'on' : ''}" style="--c:${s.color}" data-action="setup-lk" data-id="${s.id}">
            <span class="subj-code" style="--c:${s.color}">${esc(s.short)}</span><span class="nm">${esc(s.name)}</span>
            <span class="ck">${ic('check')}</span>
          </button>`).join('')}
        </div>`;
      info = `${lks} Leistungskurs${lks === 1 ? '' : 'e'}`;
      next = `<button class="btn btn-primary btn-lg" data-action="setup-next">Weiter</button>`;
    } else {
      const opts = (sel) => `<option value="">– wählen –</option>` + picked.map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.short)} · ${esc(s.name)}${s.lk ? ' (LK)' : ''}</option>`).join('');
      body = `
        ${head('Deine Abiturfächer', 'P1 und P2 sind meist deine Leistungskurse. Du kannst das später jederzeit ändern.')}
        <div class="card">
          <div class="field-label" style="margin-bottom:8px">Anzahl Prüfungen</div>
          <div class="seg seg-block" style="margin-bottom:12px">
            <button class="${S.examCount === 4 ? 'on' : ''}" data-action="setup-examcount" data-v="4">4 Prüfungen (×5)</button>
            <button class="${S.examCount === 5 ? 'on' : ''}" data-action="setup-examcount" data-v="5">5 Prüfungen (×4)</button>
          </div>
          ${Array.from({ length: S.examCount }, (_, i) => `
            <div class="assign-row"><span class="slot">P${i + 1}</span>
              <select class="select" data-setup-exam="${i}">${opts(S.exams[i])}</select></div>`).join('')}
        </div>`;
      info = '';
      next = `<button class="btn btn-primary btn-lg" data-action="setup-finish">Fertig</button>`;
    }
    return `<div class="page view onb-page">${body}<div class="setup-bar">${info ? `<span class="info">${info}</span>` : ''}${next}</div></div>`;
  };

  /* ================= Übersicht ================= */
  /* Abiturschnitt: große Zahl, Fortschritt bis 900 Punkte, Ziel als gestrichelte Linie */
  function heroCard(opts = {}) {
    const T = PL.total();
    const b1 = T.b1, b2 = T.b2;
    const pts = T.points;
    const goal = goalNote();
    const need = goal ? PL.pointsForNote(goal) : null;
    const status = pts == null ? '<span class="pill">Noch keine Noten</span>'
      : T.hasProg ? '<span class="pill">Prognose</span>' : '<span class="pill ok">Endergebnis</span>';
    let goalLine = '';
    if (goal && pts != null) goalLine = need > pts ? `Ziel ${PL.fmt(goal, 1)}: noch <b class="num">${need - pts}</b> Punkte` : `Ziel ${PL.fmt(goal, 1)} erreicht`;
    else if (!goal) goalLine = `<a href="#/abitur" data-goto-goal style="color:var(--accent-2)">Wunschschnitt festlegen ›</a>`;
    return `
      <section class="card abi-hero ${opts.cls || ''}">
        <div class="ah-top"><span class="ah-lbl">Abiturschnitt</span>${status}</div>
        <div class="ah-main">
          <div class="ah-grade">${T.note != null ? PL.fmt(T.note, 1) : '–'}</div>
          <div class="ah-meta"><b class="num">${pts != null ? pts : 0}</b> von 900 Punkten${pts != null && !T.passed ? ' · <span class="bad">noch nicht bestanden</span>' : ''}${goalLine ? '<br>' + goalLine : ''}</div>
        </div>
        <div class="ah-track">
          <div class="ah-bar"><i style="width:${(pts || 0) / 9}%"></i></div>
          ${need ? `<span class="ah-goal" style="left:${need / 9}%" title="${need} Punkte für ${PL.fmt(goal, 1)}"><em>${PL.fmt(goal, 1)}</em></span>` : ''}
          <div class="ah-scale"><span>0</span><span>900</span></div>
        </div>
        <div class="ah-blocks">
          <div class="ah-block"><span>Block I · Halbjahre</span><b class="num">${b1.points != null ? b1.points : '–'} <small>/ 600</small></b><span class="mini-bar"><i style="width:${(b1.points || 0) / 6}%"></i></span></div>
          <div class="ah-block"><span>Block II · Prüfungen</span><b class="num">${b2.points != null ? b2.points : '–'} <small>/ ${b2.max}</small></b><span class="mini-bar"><i style="width:${(b2.points || 0) / b2.max * 100}%"></i></span></div>
        </div>
        ${opts.link ? `<a class="ah-note" href="#/abitur">${ic('info')} ${T.hasProg ? 'Fehlende Noten werden aus deinem bisherigen Schnitt hochgerechnet' : 'So wird gerechnet'} ${ic('chevron-right')}</a>` : ''}
      </section>`;
  }
  PL.heroCard = heroCard;

  /* Kennzahlen oben (wie die Leiste bei Shopify) */
  function kpis() {
    const s = st().settings;
    const T = PL.total();
    const avg = PL.overallAvg();
    const today = PL.today();
    const open = st().tasks.filter((t) => !t.done);
    const over = open.filter((t) => t.due && t.due < today).length;
    const dueToday = open.filter((t) => t.due === today).length;
    const exam = st().events.filter((e) => e.date >= today && PL.LOAD_WEIGHTS[e.type]).sort((a, b) => a.date.localeCompare(b.date))[0];
    // Veränderung: aktuelles Halbjahr gegenüber dem letzten mit Noten
    const cur = s.currentSem, vals = [0, 1, 2, 3].map((i) => PL.overallAvg(i));
    let prev = -1;
    for (let i = cur - 1; i >= 0; i--) if (vals[i] != null) { prev = i; break; }
    const delta = vals[cur] != null && prev >= 0 ? vals[cur] - vals[prev] : null;
    const line = PL.timeline().slice(-14).map((p) => p.avg);
    const n = exam ? PL.daysUntil(exam.date) : null;
    const sub = exam && PL.subject(exam.subjectId);
    return `<div class="dash-kpis">
      <a class="kpi" href="#/abitur">
        <span class="kpi-lbl">${ic('cap')} Abiturschnitt</span>
        <div class="kpi-row"><span class="kpi-val">${T.note != null ? PL.fmt(T.note, 1) : '–'}</span></div>
        <span class="kpi-sub">${T.points != null ? `<b class="num">${T.points}</b> / 900 Punkte` : 'Noch keine Noten'}</span>
      </a>
      <a class="kpi" href="#/faecher">
        <span class="kpi-lbl">${ic('trend')} Notenschnitt</span>
        <div class="kpi-row"><span class="kpi-val">${avg != null ? PL.fmt(avg, 1) : '–'}<small>P.</small></span>${PL.spark(line)}</div>
        <span class="kpi-sub">${delta != null ? PL.delta(delta, 'ggü. ' + esc(PL.semName(prev))) : avg != null ? `≈ Note ${PL.fmt(PL.toNote(avg), 1)}` : 'LK doppelt gewichtet'}</span>
      </a>
      <a class="kpi ${over ? 'warn' : ''}" href="#/aufgaben">
        <span class="kpi-lbl">${ic('tasks')} Offene Aufgaben</span>
        <div class="kpi-row"><span class="kpi-val">${open.length}</span></div>
        <span class="kpi-sub">${over ? `<b style="color:var(--danger-ink)">${over} überfällig</b>` : dueToday ? `<b>${dueToday}</b> heute fällig` : open.length ? 'Nichts für heute' : 'Alles erledigt'}</span>
      </a>
      ${exam ? `<button class="kpi" data-action="open-event" data-id="${exam.id}">
        <span class="kpi-lbl">${ic('calendar')} Nächste${exam.type === 'Test' ? 'r' : exam.type === 'Referat' ? 's' : ''} ${esc(exam.type)}</span>
        <div class="kpi-row"><span class="kpi-val">${n === 0 ? 'Heute' : n === 1 ? 'Morgen' : `${n}<small>Tage</small>`}</span></div>
        <span class="kpi-sub">${sub ? esc(sub.name) : esc(exam.title || exam.type)}</span>
      </button>` : `<a class="kpi" href="#/termine">
        <span class="kpi-lbl">${ic('calendar')} Nächste Klausur</span>
        <div class="kpi-row"><span class="kpi-val">–</span></div>
        <span class="kpi-sub">Keine geplant</span>
      </a>`}
    </div>`;
  }

  /* Notenschnitt pro Halbjahr */
  function semCard() {
    const s = st().settings;
    const avg = PL.overallAvg();
    const vals = [0, 1, 2, 3].map((i) => PL.overallAvg(i));
    const cur = s.currentSem;
    let prev = -1;
    for (let i = cur - 1; i >= 0; i--) if (vals[i] != null) { prev = i; break; }
    const delta = vals[cur] != null && prev >= 0 ? vals[cur] - vals[prev] : null;
    const goal = goalNote();
    return `<section class="card">
      <div class="card-head"><div><h2 class="card-title">Notenschnitt</h2><div class="card-sub">Punkte pro Halbjahr · LK doppelt</div></div><a class="link-btn" href="#/faecher">Fächer ${ic('chevron-right')}</a></div>
      <div class="sc">
        <div class="sc-left">
          <div class="sc-val">${avg != null ? PL.fmt(avg, 2) : '–'}<small>P.</small></div>
          ${delta != null ? PL.delta(delta, 'ggü. ' + esc(PL.semName(prev))) : ''}
          <span class="kpi-sub">${avg != null ? `≈ Note ${PL.fmt(PL.toNote(avg), 1)}` : ''}</span>
        </div>
        ${PL.semChart(vals, cur, goal ? 17 - 3 * goal : null)}
      </div>
    </section>`;
  }

  /* Einrichtung als Zeitleiste – verschwindet, wenn alles erledigt oder ausgeblendet ist */
  function setupCard() {
    const s = st().settings;
    if (s.demo || s.setupDone) return '';
    const subs = st().subjects, lks = subs.filter((x) => x.lk).length;
    const items = [{ done: true, t: 'Fächer einrichten', d: `${subs.length} Fächer · ${lks} LK` }];
    const ex = st().exams.slice(0, s.examCount);
    const examsOk = ex.every((e) => e.subjectId);
    items.push({ done: examsOk, t: 'Prüfungsfächer wählen', d: examsOk ? `P1–P${s.examCount} gewählt` : 'Damit die Abi-Prognose stimmt', act: `<button class="btn btn-sm btn-primary" data-action="setup">Prüfungsfächer wählen</button>` });
    const plan = st().lessons.length > 0;
    items.push({ done: plan, t: 'Stundenplan eintragen', d: plan ? `${st().lessons.length} Stunden eingetragen` : 'Selbst eintragen oder aus WebUntis laden', act: `<a class="btn btn-sm btn-primary" href="#/plan">Stundenplan</a>${PL.untis ? `<button class="btn btn-sm" data-action="untis-connect">Aus Untis laden</button>` : ''}` });
    const grade = st().grades.length > 0;
    items.push({ done: grade, t: 'Erste Note eintragen', d: grade ? `${st().grades.length} Noten eingetragen` : 'Danach rechnet die App deinen Schnitt', act: `<button class="btn btn-sm btn-primary" data-action="add-grade">Note eintragen</button>` });
    if (PL.sync.enabled) {
      const acc = !!PL.sync.user;
      items.push({ done: acc, t: 'Konto anlegen', d: acc ? 'Auf allen Geräten synchronisiert' : 'Gleiche Noten auf Handy, iPad und PC', act: `<button class="btn btn-sm btn-primary" data-action="signup">Konto erstellen</button><button class="btn btn-sm" data-action="login">Anmelden</button>` });
    }
    const done = items.filter((x) => x.done).length;
    if (done === items.length) return '';
    const first = items.findIndex((x) => !x.done);
    return `<section class="card setup-card">
      <div class="card-head"><div><div class="setup-count">${PL.progRing(done / items.length)} ${done} von ${items.length} erledigt</div><h2 class="card-title">Richte Punktlandung fertig ein</h2></div>
        <button class="btn btn-sm btn-ghost" data-action="setup-hide">Ausblenden</button></div>
      ${PL.stepsHtml(items.map((x, i) => ({ s: x.done ? 'done' : i === first ? 'cur' : '', t: x.t, d: x.d, html: i === first ? `<div class="st-acts">${x.act}</div>` : '' })))}
    </section>`;
  }

  function quickBar() {
    const chip = (act, icon, c, t) => `<button type="button" data-action="${act}" style="--c:${c}">${ic(icon)} ${t}</button>`;
    return `<div class="quick">
      <button type="button" class="quick-main" data-action="new-entry"><span class="plus">${ic('plus')}</span>Was möchtest du eintragen?</button>
      <div class="quick-chips">${chip('add-grade', 'target', '#FF5B1F', 'Note')}${chip('add-task', 'tasks', '#3B82F6', 'Hausaufgabe')}${chip('add-event', 'calendar', '#F59E0B', 'Termin')}${chip('add-note', 'upload', '#8B5CF6', 'Datei')}</div>
    </div>`;
  }

  function recentCard() {
    const recent = st().grades.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
    return `<section class="card">
      <div class="card-head"><h2 class="card-title">Letzte Noten</h2><button class="link-btn" data-action="add-grade">${ic('plus')} Note</button></div>
      ${recent.length ? `<div class="list">${recent.map((g) => gradeRow(g)).join('')}</div>` : `<div class="empty"><b>Noch keine Noten</b>Tippe auf „+“, um deine erste Note einzutragen.</div>`}
    </section>`;
  }

  /* Letzte Noten: Fach, Art und Datum, Punkte rechtsbündig */
  function recentGroup() {
    const recent = st().grades.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 4);
    const row = (g) => {
      const sub = PL.subject(g.subjectId);
      const title = g.title || (g.cat === 'K' ? 'Klausur' : 'Sonstige Mitarbeit');
      return `<button class="lrow link" data-action="open-grade" data-id="${g.id}">${sub ? `<span class="subj-code" style="--c:${sub.color}">${esc(sub.short)}</span>` : '<span class="ico-tile"></span>'}
        <span class="t"><b>${esc(sub ? sub.name + (sub.lk ? ' LK' : '') : title)}</b><span>${esc(title)} · ${esc(PL.fmtDate(g.date).replace(/ \d{4}$/, ''))}</span></span><span class="pts">${g.points}</span></button>`;
    };
    return `<section class="grp"><div class="grp-h"><h2>Letzte Noten</h2><a class="link-btn" href="#/faecher">Alle ${ic('chevron-right')}</a></div>
      <div class="lst">${recent.length ? recent.map(row).join('') : '<div class="empty"><b>Noch keine Noten</b>Tippe auf Plus, um deine erste Note einzutragen.</div>'}</div></section>`;
  }

  /* Abiturschnitt verdeckt: drei Punkte und Auge, Tippen deckt ihn für die Sitzung auf */
  const ABI_KEY = 'punktlandung:abi-shown';
  const abiShown = () => { try { return sessionStorage.getItem(ABI_KEY) === '1'; } catch (e) { return false; } };
  const abiInner = (shown) => {
    const T = PL.total();
    return shown ? `<span class="v">${T.note != null ? PL.fmt(T.note, 1) : '–'}</span>${ic('eye-off')}` : `<span class="mask" aria-hidden="true"><i></i><i></i><i></i></span>${ic('eye')}`;
  };
  function abiGroup() {
    const T = PL.total(), shown = abiShown();
    const sub = T.points == null ? 'Noch keine Noten' : T.hasProg ? 'Prognose aus allen Noten' : 'Aus allen Noten';
    return `<section class="grp"><div class="lst"><div class="abi-row"><span class="ico-tile">${ic('cap')}</span>
        <span class="t"><b>Abiturschnitt</b><span>${sub}</span></span>
        <button class="reveal" data-action="abi-reveal" aria-pressed="${shown}" aria-label="${shown ? 'Abiturschnitt verbergen' : 'Abiturschnitt anzeigen'}">${abiInner(shown)}</button></div>
      <a class="lst-foot" href="#/abitur"><span>Zum Abitur-Rechner</span>${ic('chevron-right')}</a></div></section>`;
  }
  PL.abiReveal = function (btn) {
    const shown = !abiShown();
    try { sessionStorage.setItem(ABI_KEY, shown ? '1' : '0'); } catch (e) { /* egal */ }
    if (!btn) return;
    btn.innerHTML = abiInner(shown);
    btn.setAttribute('aria-pressed', String(shown));
    btn.setAttribute('aria-label', shown ? 'Abiturschnitt verbergen' : 'Abiturschnitt anzeigen');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    [...btn.children].forEach((c) => c.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: calm ? 160 : 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }));
  };

  /* Übersicht: immer gleich aufgebaut (Heute, Als Nächstes, Letzte Noten, verdeckter Abischnitt).
     Kennzahlen, Verlauf und Verteilung stehen auf den Seiten Noten und Abitur. */
  PL.views.dashboard = function () {
    const s = st().settings;
    const now = new Date();
    const dateLine = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
    const top = (s.demo ? `<div class="demo-banner">${ic('info')}<div><b>Beispieldaten</b><span>Alles hier ist erfunden.</span></div><button class="btn btn-sm" data-action="demo-exit">Eigene Daten</button></div>` : '') + setupCard();
    return `<div class="page view">
      ${pageHead(`<span>${dateLine}</span>${semPill()}`, 'Übersicht', bellHtml())}
      <div class="dash-top">${top}</div>
      <div class="dash2">
        <div class="col"><div class="o1">${PL.todayGroup()}</div><div class="o3">${recentGroup()}</div></div>
        <div class="col"><div class="o2">${PL.nextGroup()}</div><div class="o4">${abiGroup()}</div></div>
      </div>
    </div>`;
  };

  /* Bisherige Übersicht (Kennzahlen, Diagramme), bleibt für die Seiten Noten und Abitur verfügbar */
  PL.views.dashboardOld = function () {
    const s = st().settings;
    // Begrüßung nach Tageszeit als Überschrift, darüber das Datum
    const now = new Date(), hour = now.getHours();
    const greet = hour < 5 ? 'Noch wach' : hour < 11 ? 'Guten Morgen' : hour < 18 ? 'Hallo' : hour < 23 ? 'Guten Abend' : 'Gute Nacht';
    const first = (s.name || '').trim().split(/\s+/)[0];
    const name = first ? `${greet}, ${esc(first)}${hour < 5 ? '?' : ''}` : `${greet}${hour < 5 ? '?' : ''}`;
    const dateLine = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
    const subs = PL.sortedSubjects();
    const agenda = PL.agendaCard ? PL.agendaCard() : '';
    const feed = PL.feedCard ? PL.feedCard() : '';

    return `<div class="page view">
      ${pageHead(`<span>${dateLine}</span>${semPill()}`, name, bellHtml() + settingsBtnHtml())}
      <div class="dash">
        ${s.demo ? `<div class="demo-banner">${ic('sparkle')}<div><b>Beispieldaten</b><span>Alles hier ist erfunden.</span></div><button class="btn btn-sm" data-action="demo-exit">Eigene Daten</button></div>` : ''}
        ${quickBar()}
        ${setupCard()}
        ${kpis()}
        <div class="dash-cols">
          <div class="dash-main">
            ${heroCard({ link: true })}
            <div class="dash-solo">${agenda}</div>
            <div class="dash-pair">${semCard()}${PL.scheduleCard()}</div>
            ${feed ? `<div class="dash-solo">${feed}</div>` : ''}
            ${PL.workloadCard(6, { link: true })}
            <section class="card">
              <div class="card-head"><h2 class="card-title">Deine Fächer</h2><a class="link-btn" href="#/faecher">Alle ${ic('chevron-right')}</a></div>
              <div class="mini-subjs">${subs.map((sub) => {
                const a = PL.subjectAvg(sub.id);
                return `<a class="mini-subj" style="--c:${sub.color}" href="#/fach/${sub.id}">
                  <div class="top"><span class="subj-code" style="--c:${sub.color}">${esc(sub.short)}</span>${PL.badge(a, { dec: 1 })}</div>
                  <div class="nm">${esc(sub.name)}</div></a>`;
              }).join('')}</div>
            </section>
            <div class="dash-solo">${recentCard()}</div>
            <div class="dash-pair">
              <section class="card">
                <div class="card-head"><div><h2 class="card-title">Verlauf</h2><div class="card-sub">Durchschnitt über alle Noten</div></div></div>
                ${PL.trendChart(PL.timeline())}
              </section>
              <section class="card">
                <div class="card-head"><div><h2 class="card-title">Punkteverteilung</h2><div class="card-sub">${st().grades.length} Noten insgesamt</div></div></div>
                ${PL.histogram(PL.distribution())}
              </section>
            </div>
          </div>
          <aside class="dash-side" aria-label="Als Nächstes">
            ${agenda}
            ${feed}
            ${recentCard()}
          </aside>
        </div>
      </div>
    </div>`;
  };

  function gradeRow(g, opts = {}) {
    const sub = PL.subject(g.subjectId);
    const title = g.title || (g.cat === 'K' ? 'Klausur' : 'Sonstige Mitarbeit');
    return `<button class="row row-click" data-action="open-grade" data-id="${g.id}" style="padding:9px 8px">
      <span class="grade-pill num" data-tier="${PL.tier(g.points)}">${g.points}</span>
      <span class="row-main"><span class="row-title" style="display:block">${esc(title)}</span>
      <span class="row-sub" style="display:block">${opts.noSubject ? '' : (sub ? esc(sub.name) + ' · ' : '')}${esc(PL.semName(g.sem))} · ${PL.fmtDate(g.date)}${g.weight && g.weight !== 1 ? ` · ${PL.fmtPts(g.weight)}×` : ''}</span></span>
      <span class="muted" style="font-size:12.5px;font-weight:500;font-family:var(--mono)">Note ${PL.NOTE_LABEL[g.points]}</span>
    </button>`;
  }
  PL.gradeRow = gradeRow;

  /* ================= Noten (Fächer) ================= */
  const nextEventOf = (subjectId) => st().events.filter((e) => e.subjectId === subjectId && e.date >= PL.today() && PL.LOAD_WEIGHTS[e.type]).sort((a, b) => a.date.localeCompare(b.date))[0];
  /* „heute“, „morgen“, „in 6 Tagen“ (mitten im Satz klein, Substantive bleiben groß) */
  const relLower = (iso) => { const t = PL.relDays(PL.daysUntil(iso)); return /^(Heute|Morgen|Gestern)$/.test(t) ? t.toLowerCase() : t; };
  const shortDate = (iso) => PL.fmtDate(iso).replace(/ \d{4}$/, '');
  const code = (sub) => (sub ? `<span class="subj-code" style="--c:${sub.color}">${esc(sub.short)}</span>` : '<span class="ico-tile"></span>');
  const chev = () => ic('chevron-right', 'chev');
  /* Umschalter Fächer | Abitur (am PC steht Abitur in der Seitenleiste) */
  const notenTabs = (on) => `<div class="hide-pc" style="margin:0 0 16px"><div class="seg"><button class="${on === 'f' ? 'on' : ''}" ${on === 'f' ? '' : 'data-goto="#/faecher"'}>Fächer</button><button class="${on === 'a' ? 'on' : ''}" ${on === 'a' ? '' : 'data-goto="#/abitur"'}>Abitur</button></div></div>`;
  /* Letzte Einzelnote eines Fachs als Untertitel: „Klausur · 19. Nov“ */
  const lastGradeText = (subId, sem) => {
    const g = PL.gradesOf(subId, sem).sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
    return g ? `${g.title || (g.cat === 'K' ? 'Klausur' : 'Mitarbeit')} · ${shortDate(g.date)}` : 'Noch keine Noten';
  };

  PL.views.subjects = function () {
    const s = st().settings, cur = s.currentSem;
    if (PL.ui.notenSem == null) PL.ui.notenSem = cur;
    const hj = PL.ui.notenSem;
    const subs = PL.sortedSubjects();
    const lk = subs.filter((x) => x.lk), gk = subs.filter((x) => !x.lk);
    const tagP = (sub) => { const slot = PL.examSlotOf(sub.id); return slot >= 0 ? `<span class="tag">P${slot + 1}</span>` : ''; };

    /* Hochformat: Halbjahr wählen, Leistungs- und Grundkurse als Listen */
    const row = (sub) => {
      const c = PL.semesterCell(sub.id, hj);
      const sub2 = c.kind === 'real' ? (hj === cur ? lastGradeText(sub.id, hj) : c.source === 'override' ? 'Zeugnisnote' : 'Abgeschlossen') : c.kind === 'prog' ? 'Prognose' : 'Noch keine Noten';
      return `<a class="lrow link" href="#/fach/${sub.id}">${code(sub)}<span class="t"><b>${esc(sub.name)}</b><span>${esc(sub2)}</span></span>
        <span style="display:flex;align-items:center;gap:8px">${tagP(sub)}<span class="pts ${c.kind === 'real' ? '' : 'est'}">${c.points != null ? (c.kind === 'prog' ? '≈' : '') + c.points : '–'}</span>${chev()}</span></a>`;
    };
    const avg = PL.overallAvg(hj);
    const narrow = `<div class="only-narrow">
      <div class="seg seg-block" style="margin-bottom:12px">${[0, 1, 2, 3].map((i) => `<button class="${i === hj ? 'on' : ''}" data-action="noten-sem" data-v="${i}">${esc(PL.semName(i))}</button>`).join('')}</div>
      <div class="n-sum">Schnitt ${esc(PL.semName(hj))} <b>${avg != null ? PL.fmt(avg, 1) : '–'}</b> Punkte${hj > cur ? ' · Prognose' : ''}</div>
      ${lk.length ? `<section class="grp"><div class="grp-h"><h2>Leistungskurse</h2><span class="meta">zählen ${s.lkWeight}-fach</span></div><div class="lst">${lk.map(row).join('')}</div></section>` : ''}
      <section class="grp"><div class="grp-h"><h2>${lk.length ? 'Grundkurse' : 'Fächer'}</h2></div><div class="lst">${gk.map(row).join('')}
        <button class="lrow link" data-action="add-subject"><span class="ico-tile">${ic('plus')}</span><span class="t"><b>Fach hinzufügen</b></span><span></span></button></div></section>
    </div>`;

    /* Querformat: Tabelle Fach × Halbjahr, daneben letzte Noten und Auswertung */
    const th = [0, 1, 2, 3].map((i) => `<th class="${i === cur ? 'cur' : ''}">${esc(PL.semName(i))}</th>`).join('');
    const tr = (sub) => `<tr class="link" data-goto="#/fach/${sub.id}" tabindex="0"><td><span class="nm">${code(sub)}<span>${esc(sub.name)}</span>${sub.lk ? '<span class="lk-mark">LK</span>' : ''}${tagP(sub)}</span></td>
      ${[0, 1, 2, 3].map((i) => { const c = PL.semesterCell(sub.id, i); return `<td class="${i === cur ? 'cur' : ''} ${c.kind === 'real' ? '' : 'prog'} ${c.out ? 'out' : ''}">${c.points != null ? (c.kind === 'prog' ? '≈' : '') + c.points : '–'}</td>`; }).join('')}
      <td class="avg">${(() => { const a = PL.subjectAvg(sub.id); return a != null ? PL.fmt(a, 1) : '–'; })()}</td></tr>`;
    const vals = [0, 1, 2, 3].map((i) => PL.overallAvg(i));
    const goal = (() => { const g = Number(s.goal); return g >= 1 && g <= 4 ? 17 - 3 * g : null; })();
    const recent = st().grades.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 4);
    const wide = `<div class="only-wide n-wide">
      <div><div class="lst"><table class="matrix">
        <thead><tr><th>Fach</th>${th}<th>Ø</th></tr></thead>
        <tbody>${subs.map(tr).join('')}</tbody>
        <tfoot><tr><td>Schnitt <span class="muted" style="font-weight:400">· LK ${s.lkWeight}-fach</span></td>${vals.map((v, i) => `<td class="${i === cur ? 'cur' : ''}">${v != null ? PL.fmt(v, 1) : '–'}</td>`).join('')}<td class="avg">${(() => { const a = PL.overallAvg(); return a != null ? PL.fmt(a, 1) : '–'; })()}</td></tr></tfoot>
      </table>
      <button class="lst-foot" data-action="add-subject" style="width:100%"><span style="display:flex;align-items:center;gap:8px">${ic('plus')}Fach hinzufügen</span></button></div></div>
      <div class="n-side">
        <section class="grp"><div class="grp-h"><h2>Letzte Noten</h2></div><div class="lst">${recent.length ? recent.map((g) => { const sub = PL.subject(g.subjectId); return `<button class="lrow link" data-action="open-grade" data-id="${g.id}">${code(sub)}<span class="t"><b>${esc(sub ? sub.name : '')}</b><span>${esc(g.title || (g.cat === 'K' ? 'Klausur' : 'Mitarbeit'))} · ${shortDate(g.date)}</span></span><span class="pts">${g.points}</span></button>`; }).join('') : '<div class="empty">Noch keine Noten</div>'}</div></section>
        <section class="grp"><div class="lst"><a class="lrow link" href="#/abitur"><span class="ico-tile">${ic('cap')}</span><span class="t"><b>Abitur-Rechner</b><span>Block I, Block II, Ziel-Rechner, Zulassung</span></span>${chev()}</a></div></section>
        <section class="grp"><div class="grp-h"><h2>Schnitt pro Halbjahr</h2><span class="meta">LK ${s.lkWeight}-fach</span></div><div class="lst pad">${PL.semChart(vals, cur, goal)}</div></section>
        <section class="grp"><div class="grp-h"><h2>Punkteverteilung</h2><span class="meta">${st().grades.length} Noten</span></div><div class="lst pad">${PL.histogram(PL.distribution())}</div></section>
      </div>
    </div>`;
    return `<div class="page view">
      ${pageHead(`${esc(PL.semName(cur))} läuft · ${subs.length} Fächer`, 'Noten')}
      ${notenTabs('f')}${narrow}${wide}
    </div>`;
  };

  /* ================= Fach-Detail ================= */
  /* Verlauf: eine Reihe in Akzentfarbe, offene Halbjahre gestrichelt mit hohlen Punkten, Werte beim Antippen */
  function semLine(sub) {
    const cells = [0, 1, 2, 3].map((i) => PL.semesterCell(sub.id, i));
    const vals = cells.map((c) => (c.points != null ? c.points : null));
    if (!vals.some((v) => v != null)) return '<div class="empty">Noch keine Halbjahresnoten</div>';
    const W = 320, H = 136, pl = 28, pr = 16, pt = 20, pb = 24;
    const have = vals.filter((v) => v != null);
    const lo = Math.max(0, Math.min(...have) - 3 - (Math.min(...have) - 3) % 3), hi = 15;
    const x = (i) => pl + (i * (W - pl - pr)) / 3;
    const y = (v) => pt + ((hi - v) * (H - pt - pb)) / (hi - lo);
    const grid = [];
    for (let v = hi; v >= lo; v -= 3) grid.push(v);
    const real = cells.map((c) => c.kind === 'real');
    let solid = '', dash = '';
    for (let i = 1; i < 4; i++) {
      if (vals[i - 1] == null || vals[i] == null) continue;
      const seg = `M${x(i - 1).toFixed(1)} ${y(vals[i - 1]).toFixed(1)} L${x(i).toFixed(1)} ${y(vals[i]).toFixed(1)} `;
      if (real[i - 1] && real[i]) solid += seg; else dash += seg;
    }
    const cur = st().settings.currentSem;
    const lastReal = real.lastIndexOf(true);
    const lab = lastReal >= 0 ? lastReal : cur;
    return `<svg class="semline" viewBox="0 0 ${W} ${H}" role="img" aria-label="Punkte pro Halbjahr: ${vals.map((v, i) => `${PL.semName(i)} ${v != null ? v : 'keine'}${real[i] ? '' : ' (Prognose)'}`).join(', ')}">
      <g class="gl">${grid.map((v) => `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>
      ${solid ? `<path class="ln" d="${solid}"/>` : ''}${dash ? `<path class="ln proj" d="${dash}"/>` : ''}
      ${vals.map((v, i) => (v != null ? `<circle class="pt ${real[i] ? '' : 'proj'}" cx="${x(i)}" cy="${y(v)}" r="4.5"/>` : '')).join('')}
      ${vals[lab] != null ? `<text class="val" x="${x(lab)}" y="${y(vals[lab]) - 10}" text-anchor="middle">${vals[lab]}</text>` : ''}
      ${[0, 1, 2, 3].map((i) => `<text class="ax" x="${x(i)}" y="${H - 4}" text-anchor="middle">${esc(PL.semName(i))}</text>`).join('')}
      ${vals.map((v, i) => `<rect class="hit" x="${x(i) - 26}" y="0" width="52" height="${H}" tabindex="0" data-tip="<b>${esc(PL.semName(i))}</b> · ${v != null ? v + ' Punkte' : 'keine Note'}${real[i] || v == null ? '' : ' (Prognose)'}"/>`).join('')}
    </svg>`;
  }

  PL.views.subject = function (id) {
    const sub = PL.subject(id);
    if (!sub) return `<div class="page view"><a class="back-link" href="#/faecher">${ic('chevron-left')} Noten</a><div class="empty"><b>Fach nicht gefunden</b></div></div>`;
    const s = st().settings;
    if (PL.ui.detailSem == null) PL.ui.detailSem = s.currentSem;
    const sem = PL.ui.detailSem;
    const a = PL.subjectAvg(sub.id);
    const act = PL.semesterActual(sub.id, sem);
    const calc = PL.semesterCalc(sub.id, sem);
    const ov = PL.getOverride(sub.id, sem);
    const slot = PL.examSlotOf(sub.id);
    const gs = PL.gradesOf(sub.id, sem).sort((x, y) => (y.date || '').localeCompare(x.date || ''));
    const ks = gs.filter((g) => g.cat === 'K'), os = gs.filter((g) => g.cat !== 'K');
    const nx = nextEventOf(sub.id);
    const gRow = (g) => `<button class="lrow link" data-action="open-grade" data-id="${g.id}" style="--inset:16px;grid-template-columns:minmax(0,1fr) auto">
      <span class="t"><b>${esc(g.title || (g.cat === 'K' ? 'Klausur' : 'Sonstige Mitarbeit'))}</b><span>${esc(PL.fmtDate(g.date))}${g.weight && g.weight !== 1 ? ` · zählt ${PL.fmtPts(g.weight)}-fach` : ''}</span></span><span class="pts">${g.points}</span></button>`;
    const share = s.klausurShare;
    const list = (arr, cat, label, meta) => `<section class="grp"><div class="grp-h"><h2>${label}</h2><span class="meta">${meta}</span></div>
      <div class="lst">${arr.map(gRow).join('')}
        <button class="lrow link" data-action="add-grade" data-subject="${sub.id}" data-sem="${sem}" data-cat="${cat}" style="--inset:16px;grid-template-columns:auto minmax(0,1fr)"><span class="add-ic">${ic('plus')}</span><span class="t"><b class="acc">${cat === 'K' ? 'Klausur eintragen' : 'Note eintragen'}</b></span></button></div></section>`;
    const meta = [sub.lk ? `Leistungskurs · zählt ${s.lkWeight}-fach` : 'Grundkurs', slot >= 0 ? `Abi P${slot + 1}` : '', sub.teacher || ''].filter(Boolean).join(' · ');
    const hero = `<div class="lst"><div class="f-hero">
        <div><div class="lbl">Schnitt über alle Halbjahre</div><div class="big">${a != null ? PL.fmt(a, 1) : '–'}<small>Punkte</small></div></div>
        <div class="f-note"><div class="lbl">Note</div><b>${a != null ? PL.fmt(PL.toNote(a), 1) : '–'}</b></div></div>
      <button class="kv link" data-action="open-cell" data-subject="${sub.id}" data-sem="${sem}"><span>Halbjahresnote ${esc(PL.semName(sem))}</span>
        <b>${act ? act.points + ' Punkte' : '–'}${ov.out ? ' · nicht eingebracht' : ''}</b>${chev()}</button>
      <div class="kv-sub">${ov.points != null ? `Zeugnisnote eingetragen${calc != null ? `, rechnerisch ${PL.fmt(calc, 2)}` : ''}` : calc != null ? `Rechnerisch ${PL.fmt(calc, 2)}${ks.length && os.length ? `, Klausuren zählen ${share} %` : ''}` : 'Noch keine Noten in diesem Halbjahr'}</div></div>`;
    const semTabs = `<div class="seg seg-block">${[0, 1, 2, 3].map((i) => `<button class="${i === sem ? 'on' : ''}" data-action="detail-sem" data-sem="${i}">${esc(PL.semName(i))}</button>`).join('')}</div>`;
    const nextEx = nx ? `<section class="grp"><div class="grp-h"><h2>Nächste${nx.type === 'Klausur' || nx.type === 'Abiprüfung' ? '' : 'r'} ${esc(nx.type)}</h2></div><div class="lst">
      <button class="lrow link" data-action="open-event" data-id="${nx.id}"><span class="ico-tile">${ic('calendar')}</span><span class="t"><b>${esc(PL.eventName ? PL.eventName(nx) : nx.title || nx.type)}</b><span>${shortDate(nx.date)}${PL.eventSlotText ? ' · ' + PL.eventSlotText(nx) : ''}</span></span><span class="r ${PL.daysUntil(nx.date) <= 2 ? 'soon' : ''}">${relLower(nx.date)}</span></button></div></section>` : '';
    return `<div class="page view">
      <a class="back-link" href="#/faecher">${ic('chevron-left')}Noten</a>
      ${pageHead(esc(meta), esc(sub.name), `<button class="icon-btn" data-action="edit-subject" data-id="${sub.id}" aria-label="Fach bearbeiten" title="Fach bearbeiten">${ic('edit')}</button>`)}
      <div class="two">
        <div>${hero}${semTabs}
          ${list(ks, 'K', 'Klausuren', ks.length && os.length ? `zählen ${share} %` : '')}
          ${list(os, 'S', 'Sonstige Mitarbeit', ks.length && os.length ? `zählt ${100 - share} %` : '')}</div>
        <div><section class="grp"><div class="grp-h"><h2>Verlauf</h2><span class="meta">Punkte pro Halbjahr</span></div><div class="lst pad">${semLine(sub)}</div></section>
          ${nextEx}${PL.subjectNotesCard(sub)}</div>
      </div>
    </div>`;
  };

  /* ================= Abitur ================= */
  PL.views.abitur = function () {
    const s = st().settings;
    const T = PL.total();
    const b1 = T.b1, b2 = T.b2;
    const subs = PL.sortedSubjects();
    const goal = goalNote(), need = goal ? PL.pointsForNote(goal) : null;
    const meter = (val, max, min, est, label) => `<div class="abm" role="img" aria-label="${label}: ${val != null ? val : 'keine'} von ${max} Punkten, mindestens ${min}">
      <span class="f ${est ? 'est' : ''}" style="width:${((val || 0) / max) * 100}%"></span><span class="min" style="left:${(min / max) * 100}%"></span></div>`;
    const hero = `<div class="lst"><div class="abi-hero2">
        <div class="lbl">Abiturschnitt${T.hasProg ? ' · Prognose' : ''}</div>
        <div class="big">${T.note != null ? PL.fmt(T.note, 1) : '–'}</div>
        <div class="meta">${T.points != null ? `${T.points} von 900 Punkten` : 'Noch keine Noten'}${T.hasProg ? ' · offene Halbjahre und Prüfungen geschätzt' : ''}${T.points != null && !T.passed ? ' · <span class="bad">noch nicht bestanden</span>' : ''}</div>
        ${need && T.points != null ? `<div class="meta">Ziel ${PL.fmt(goal, 1)}: ${need > T.points ? `noch <b>${need - T.points}</b> Punkte` : 'erreicht'}</div>` : ''}
      </div>
      <div class="blk"><div class="h"><span>Block I · Halbjahre${b1.prog ? ' <span class="muted">· teils geschätzt</span>' : ''}</span><b>${b1.points != null ? b1.points : '–'} <small>/ 600</small></b></div>${meter(b1.points, 600, 200, b1.prog > 0, 'Block I')}
        <div class="foot"><span>mind. 200</span><span>${b1.inCount} Kurse eingebracht</span></div></div>
      <div class="blk"><div class="h"><span>Block II · Prüfungen${b2.prog ? ' <span class="muted">· geschätzt</span>' : ''}</span><b>${b2.points != null ? b2.points : '–'} <small>/ ${b2.max}</small></b></div>${meter(b2.points, b2.max, 100, b2.prog > 0, 'Block II')}
        <div class="foot"><span>mind. 100</span><span>${s.examCount} Prüfungen · je ${s.examFactor}-fach</span></div></div></div>`;

    /* Block I als Tabelle zum Bearbeiten: Tippen auf eine Zelle öffnet die Halbjahresnote */
    const th = [0, 1, 2, 3].map((i) => `<th class="${i === s.currentSem ? 'cur' : ''}">${esc(PL.semName(i))}</th>`).join('');
    const rows = subs.map((sub) => {
      const slot = PL.examSlotOf(sub.id);
      const cells = [0, 1, 2, 3].map((i) => {
        const c = PL.semesterCell(sub.id, i);
        const ov = PL.getOverride(sub.id, i);
        const real = c.kind === 'real';
        return `<td><button class="cell ${real ? 'real' : 'open-cell'} ${c.out ? 'out' : ''}" data-action="open-cell" data-subject="${sub.id}" data-sem="${i}" aria-label="${esc(sub.name)} ${esc(PL.semName(i))}${real ? `: ${c.points} Punkte` : ' – noch keine Note'}">${real ? c.points : c.points != null ? `<span class="est">${c.points}</span>` : ''}${ov.points != null ? '<span class="ov" title="Zeugnisnote"></span>' : ''}</button></td>`;
      }).join('');
      return `<tr><td class="sub-cell"><a href="#/fach/${sub.id}">${code(sub)}<span class="nm">${esc(sub.name)}</span>${sub.lk ? '<span class="lk-mark">LK</span>' : ''}${slot >= 0 ? `<span class="tag">P${slot + 1}</span>` : ''}</a></td>${cells}</tr>`;
    }).join('');
    const block1 = `<section class="grp"><div class="grp-h"><h2>Halbjahre</h2><span class="meta">Tippen zum Bearbeiten</span></div>
      <div class="lst">${subs.length ? `<div class="table-wrap"><table class="abi-table"><thead><tr><th class="sub-cell">Fach</th>${th}</tr></thead><tbody>${rows}</tbody></table></div>
        <div class="legend"><span><i class="l-real"></i>Eingetragen</span><span><i class="l-prog"></i>Geschätzt</span><span><i class="l-out"></i>Nicht eingebracht</span><span><i class="l-ov"></i>Zeugnisnote</span></div>` : '<div class="empty">Noch keine Fächer angelegt</div>'}</div></section>`;

    const exams = `<section class="grp"><div class="grp-h"><h2>Prüfungen</h2><span class="meta">je ${s.examFactor}-fach</span></div><div class="lst">${b2.rows.map((r, i) => {
      const e = st().exams[i];
      const res = r.value != null ? Math.round(r.value * s.examFactor) : null;
      const detail = !r.sub ? 'Fach wählen' : [e.s != null ? `schriftlich ${e.s}` : '', e.m != null ? `mündlich ${e.m}` : '', r.kind === 'prog' ? 'geschätzt' : ''].filter(Boolean).join(' · ') || 'Noch keine Note';
      return `<button class="lrow link" data-action="open-exam" data-slot="${i}"><span class="ico-tile slot">P${i + 1}</span>
        <span class="t"><b>${r.sub ? esc(r.sub.name) : 'Nicht gewählt'}</b><span>${esc(detail)}</span></span>
        <span style="display:flex;align-items:center;gap:8px"><span class="pts ${r.kind === 'prog' ? 'est' : ''}">${res != null ? (r.kind === 'prog' ? '≈' : '') + res : '–'}</span>${chev()}</span></button>`;
    }).join('')}</div></section>`;

    const req = PL.requirements();
    const reqIc = (st2) => (st2 === 'ok' ? `<span class="req-ic ok">${ic('check')}</span>` : st2 === 'bad' ? `<span class="req-ic bad">${ic('x')}</span>` : '<span class="req-ic na"></span>');
    const zul = `<section class="grp"><div class="grp-h"><h2>Zulassung</h2><span class="meta">${req.filter((r) => r.s === 'ok').length} von ${req.length} erfüllt</span></div>
      <div class="lst">${req.map((r) => `<div class="lrow" style="--inset:52px">${reqIc(r.s)}<span class="t"><b style="white-space:normal">${esc(r.t)}</b><span style="white-space:normal">${esc(r.d)}</span></span><span></span></div>`).join('')}</div>
      <p class="foot-note">Vereinfachte Prüfung nach den Regeln der KMK und APO-GOSt. Maßgeblich ist immer deine Schule.</p></section>`;
    const how = `<section class="grp"><div class="lst">
      <details class="how"><summary>Block I · Halbjahre ${ic('chevron-right')}</summary><p>Alle eingebrachten Halbjahresnoten werden addiert, Leistungskurse zählen ${s.lkWeight}-fach: Summe der Punkte geteilt durch die Summe der Gewichte, mal 40. Höchstens 600 Punkte.</p></details>
      <details class="how"><summary>Block II · Prüfungen ${ic('chevron-right')}</summary><p>Jede Prüfung zählt ${s.examFactor}-fach, höchstens ${b2.max} Punkte. Mit zusätzlicher mündlicher Prüfung zählt die schriftliche doppelt: (2 · S + M) ÷ 3.</p></details>
      <details class="how"><summary>Prognose ${ic('chevron-right')}</summary><p>Für Halbjahre und Prüfungen ohne Noten nimmt die App deinen bisherigen Schnitt im Fach an. Ohne Noten im Fach gilt dein Gesamtschnitt.</p></details>
      <details class="how"><summary>Von Punkten zur Abinote ${ic('chevron-right')}</summary><p>Die Gesamtpunktzahl (300 bis 900) wird nach der KMK-Tabelle umgerechnet: Note = 17/3 − Punkte/180, auf eine Stelle abgeschnitten. Ab 823 Punkten gibt es die 1,0.</p></details>
    </div></section>`;
    return `<div class="page view">
      ${pageHead(`<span>Prognose nach deinen Abitur-Regeln</span>${semPill()}`, 'Abitur', `<a class="icon-btn" href="#/einstellungen/abitur" aria-label="Abitur-Regeln" title="Abitur-Regeln">${ic('settings')}</a>`)}
      ${notenTabs('a')}
      <div class="two">
        <div>${hero}<section class="grp" id="goalCard"><div class="grp-h"><h2>Ziel-Rechner</h2></div><div class="lst">${goalHtml()}</div></section>${block1}</div>
        <div>${exams}${zul}${how}</div>
      </div>
    </div>`;
  };

  /* Ziel-Rechner: Wunschschnitt in Zehnteln per Stepper, Ergebnis darunter */
  function goalHtml() {
    const t = PL.ui.goalLive != null ? PL.ui.goalLive : (goalNote() || PL.ui.goal);
    return `<div class="goalcalc"><div class="top"><span class="muted">Wunschschnitt</span>
        <span class="stepper"><button data-action="goal-step" data-d="-1" aria-label="Besser (0,1 weniger)" ${t <= 1 ? 'disabled' : ''}>${ic('minus')}</button>
        <span class="v num" id="goalVal" aria-live="polite">${PL.fmt(t, 1)}</span>
        <button data-action="goal-step" data-d="1" aria-label="Schlechter (0,1 mehr)" ${t >= 4 ? 'disabled' : ''}>${ic('plus')}</button></span></div>
      <div class="res" id="goalOut">${goalResult(t)}</div></div>`;
  }
  function goalResult(t) {
    const r = PL.goal(t);
    if (!r.open) return r.reached ? `Geschafft: Du hast <b>${r.current}</b> Punkte, nötig sind <b>${r.need}</b>.` : `Nicht mehr erreichbar: nötig wären <b>${r.need}</b> Punkte.`;
    if (r.impossible) return `Selbst mit 15 Punkten überall nicht mehr erreichbar. Nötig sind <b>${r.need}</b> Punkte.`;
    if (r.secured) return `Schon sicher, egal was in den <b>${r.open}</b> offenen Halbjahren und Prüfungen passiert.`;
    return `Für die <b>${PL.fmt(t, 1)}</b> brauchst du <b>${r.need}</b> Punkte. Das sind im Schnitt <b class="acc">${PL.fmt(r.x, 1)}</b> Punkte in den <b>${r.open}</b> offenen Halbjahren und Prüfungen, etwa Note ${PL.fmt(PL.toNote(r.x), 1)}.`;
  }
  PL.updateGoal = function (v) {
    PL.ui.goalLive = Number(v);
    const val = document.getElementById('goalVal'), out = document.getElementById('goalOut');
    if (val) val.textContent = PL.fmt(PL.ui.goalLive, 1);
    if (out) out.innerHTML = goalResult(PL.ui.goalLive);
  };
  /* Stepper: Wert sofort zeigen, als Wunschschnitt speichern */
  PL.goalStep = function (d) {
    const cur = PL.ui.goalLive != null ? PL.ui.goalLive : (goalNote() || PL.ui.goal);
    const v = Math.min(4, Math.max(1, Math.round((cur + 0.1 * d) * 10) / 10));
    st().settings.goal = v;
    PL.ui.goalLive = null;
    PL.save();
  };
  /* Alter Regler (falls noch irgendwo): beim Loslassen als Wunschschnitt merken */
  document.addEventListener('change', (e) => {
    if (e.target.dataset && e.target.dataset.input === 'goal') {
      st().settings.goal = Math.round(Number(e.target.value) * 10) / 10;
      PL.ui.goalLive = null;
      PL.save();
    }
  });

  /* Hinweis an Diagrammpunkten: beim Darüberfahren oder Antippen */
  const tip = document.createElement('div');
  tip.className = 'chart-tip'; tip.setAttribute('role', 'tooltip');
  const showTip = (h) => {
    if (!tip.isConnected) document.body.appendChild(tip);
    tip.innerHTML = h.dataset.tip;
    const r = h.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2))}px`;
    tip.style.top = `${Math.max(8, r.top - tip.offsetHeight + 8)}px`;
    tip.classList.add('on');
  };
  document.addEventListener('pointerover', (e) => { const h = e.target.closest && e.target.closest('[data-tip]'); if (h) showTip(h); });
  document.addEventListener('pointerout', (e) => { if (e.pointerType !== 'touch' && e.target.closest && e.target.closest('[data-tip]')) tip.classList.remove('on'); });
  document.addEventListener('focusin', (e) => { if (e.target.dataset && e.target.dataset.tip) showTip(e.target); });
  document.addEventListener('focusout', (e) => { if (e.target.dataset && e.target.dataset.tip) tip.classList.remove('on'); });
  document.addEventListener('pointerdown', (e) => { if (!(e.target.closest && e.target.closest('[data-tip]'))) tip.classList.remove('on'); });

  /* Termine: siehe termine.js */

  /* ================= Konto ================= */
  function accountCard() {
    const S = PL.sync;
    const head = `<div class="card-head"><div><h2 class="card-title">Konto & Synchronisierung</h2><div class="card-sub">Deine Noten auf Handy, Tablet und PC</div></div></div>`;
    if (!S.enabled) {
      return `<section class="card">${head}<p class="hint" style="margin:0">Der Online-Speicher ist noch nicht verbunden. Die Anleitung steht in der Datei <b>SYNC-EINRICHTEN.md</b> im Projekt.</p></section>`;
    }
    if (!S.user) {
      return `<section class="card">${head}
        <p style="margin:0 0 14px;color:var(--text-2);font-size:14px">Melde dich an, dann sind deine Noten auf jedem Gerät automatisch auf dem gleichen Stand.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" data-action="login">Anmelden</button>
          <button class="btn" data-action="signup">Konto erstellen</button>
        </div></section>`;
    }
    return `<section class="card">${head}
      <div class="account-row">
        <span class="avatar">${esc((S.user.email || '?').charAt(0).toUpperCase())}</span>
        <div style="min-width:0;flex:1"><div class="row-title">${esc(S.user.email || '')}</div>
          <div class="row-sub" style="display:flex;align-items:center;gap:7px"><span class="sync-dot static" data-sync-dot data-s="${S.status}"></span><span data-sync-label>${esc(PL.syncLabel())}</span></div></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
        <button class="btn btn-sm" data-action="sync-now">${ic('refresh', 'i-sm')} Jetzt synchronisieren</button>
        <button class="btn btn-sm" data-action="change-password">${ic('lock', 'i-sm')} Passwort ändern</button>
        <button class="btn btn-sm btn-ghost" data-action="logout">${ic('logout', 'i-sm')} Abmelden</button>
      </div></section>`;
  }

  /* ================= Einstellungen ================= */
  /* Übersicht wie bei Cal.com (am Handy als Liste), jeder Bereich als eigene Seite */
  const SECTIONS = [
    { id: 'profil', g: 'Persönlich', icon: 'users', c: '#FF5B1F', t: 'Profil & Darstellung', d: 'Name, Design, Halbjahr, Inkognito-Modus', k: 'name design theme dunkel hell farbe halbjahr inkognito privat chat' },
    { id: 'konto', g: 'Persönlich', icon: 'cloud', c: '#16A34A', t: 'Konto', d: 'Anmelden, synchronisieren, Passwort ändern', k: 'sync synchronisieren anmelden abmelden passwort admin e-mail' },
    { id: 'abitur', g: 'Schule', icon: 'cap', c: '#8B5CF6', t: 'Abitur-Regeln', d: 'Prüfungen, LK-Gewichtung, Klausuranteil, Prognose', k: 'nrw prüfungen leistungskurs gewichtung klausur anteil prognose fächer einrichten' },
    { id: 'stundenplan', g: 'Schule', icon: 'clock', c: '#3B82F6', t: 'Stundenplan & Untis', d: 'A/B-Wochen, Stundenzeiten, WebUntis', k: 'untis webuntis ab-wochen a/b zeiten stunden hausaufgaben klausuren' },
    { id: 'dateien', g: 'Daten', icon: 'file', c: '#0EA5E9', t: 'Dateien & Speicher', d: 'Cloud-Speicher und Dateien auf diesem Gerät', k: 'speicher cloud lernzettel gerät' },
    { id: 'daten', g: 'Daten', icon: 'download', c: '#64748B', t: 'Daten & Backup', d: 'Exportieren, importieren, Beispieldaten, löschen', k: 'backup export import löschen beispieldaten demo zurücksetzen' },
    { id: 'app', g: 'App', icon: 'info', c: '#78716C', t: 'App & Infos', d: 'Installieren, Version, Was ist neu', k: 'installieren home-bildschirm version neu update' },
  ];
  PL.SETTINGS_SECTIONS = SECTIONS;

  function sectionBody(id) {
    const s = st().settings;
    const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${String(s[key]) === String(v) ? 'on' : ''}" data-action="setting" data-key="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
    switch (id) {
      case 'profil': return `<section class="card">
          <div class="field"><label for="setName">Dein Name</label><input id="setName" class="input" data-setting="name" value="${esc(s.name)}" placeholder="Optional" maxlength="30"><div class="hint">Erscheint in der Begrüßung und im Chat · höchstens 3 Änderungen pro Tag</div></div>
          <div class="opt-row"><div><div class="t">Design</div><div class="d">Hell, dunkel oder wie dein Gerät</div></div>${seg('theme', [['auto', 'Auto'], ['light', 'Hell'], ['dark', 'Dunkel']])}</div>
          <div class="opt-row"><div><div class="t">Aktuelles Halbjahr</div><div class="d">Neue Noten landen standardmäßig hier</div></div>${seg('currentSem', s.semesters.map((n, i) => [i, esc(n)]))}</div>
        </section>
        <section class="card">
          <div class="opt-row"><div><div class="t">Inkognito-Modus</div><div class="d">Andere finden dich beim Erstellen eines Chats nicht über deinen Namen, nur mit deiner vollständigen E-Mail-Adresse. Ausschalten, damit man dich per Namen findet.</div></div>
            <label class="switch"><input type="checkbox" data-setting="chatIncognito" ${s.chatIncognito !== false ? 'checked' : ''}><span></span></label></div>
        </section>`;
      case 'abitur': return `<section class="card">
          <div class="card-head"><div><h2 class="card-title">Rechenregeln</h2><div class="card-sub">Standard: Regeln wie in NRW (4 Prüfungen, LK doppelt)</div></div></div>
          <div class="opt-row"><div><div class="t">Prüfungen</div><div class="d">Anzahl × Gewichtung = max. 300 Punkte</div></div>${seg('examCount', [[4, '4 × 5'], [5, '5 × 4']])}</div>
          <div class="opt-row"><div><div class="t">LK-Gewichtung</div><div class="d">Faktor der Leistungskurse in Block I</div></div>${seg('lkWeight', [[1, '1×'], [2, '2×']])}</div>
          <div class="opt-row"><div><div class="t">Anteil Klausuren</div><div class="d">an der rechnerischen Halbjahresnote</div></div>${seg('klausurShare', [[40, '40 %'], [50, '50 %'], [60, '60 %']])}</div>
          <div class="opt-row"><div><div class="t">Notenprognose</div><div class="d">Fehlende Noten aus deinem Schnitt hochrechnen</div></div>
            <label class="switch"><input type="checkbox" data-setting="prognosis" ${s.prognosis ? 'checked' : ''}><span></span></label></div>
        </section>
        <section class="card"><div class="opt-row"><div><div class="t">Fächer neu einrichten</div><div class="d">Fächer, Leistungskurse und Prüfungsfächer wählen</div></div><button class="btn btn-sm" data-action="setup">Einrichten</button></div></section>`;
      case 'stundenplan': return `<section class="card">
          <div class="card-head"><div><h2 class="card-title">Stundenplan</h2><div class="card-sub">${st().lessons.length} Stunden eingetragen</div></div><a class="link-btn" href="#/plan">Öffnen ${ic('chevron-right')}</a></div>
          <div class="opt-row"><div><div class="t">A/B-Wochen</div><div class="d">Für Stunden, die nur jede zweite Woche stattfinden</div></div>
            <label class="switch"><input type="checkbox" data-setting="abWeeks" ${s.abWeeks ? 'checked' : ''}><span></span></label></div>
          ${s.abWeeks ? `<div class="opt-row"><div><div class="t">Diese Woche ist eine …</div><div class="d">KW ${PL.isoWeek(new Date())}</div></div>
            <div class="seg"><button class="${PL.weekType(new Date()) === 'A' ? 'on' : ''}" data-action="set-ab" data-v="A">A-Woche</button><button class="${PL.weekType(new Date()) === 'B' ? 'on' : ''}" data-action="set-ab" data-v="B">B-Woche</button></div></div>` : ''}
          <div class="opt-row"><div><div class="t">Stundenzeiten</div><div class="d">${s.periods.length} Stunden · ${esc(s.periods[0].start)} bis ${esc(s.periods[s.periods.length - 1].end)}</div></div><button class="btn btn-sm" data-action="edit-periods">${ic('edit', 'i-sm')} Bearbeiten</button></div>
        </section>
        ${PL.untis ? `<section class="card"><div class="card-head"><div><h2 class="card-title">WebUntis</h2><div class="card-sub">Ausfälle, Raumänderungen, Klausuren und Hausaufgaben live</div></div></div>${PL.untis.settingsRow()}</section>` : ''}`;
      case 'konto': return `${accountCard()}${PL.admin ? PL.admin.card() : ''}`;
      case 'dateien': return PL.notesStorageRow();
      case 'daten': return `<section class="card">
          <div class="card-head"><div><h2 class="card-title">Daten</h2><div class="card-sub">${PL.sync.user ? 'Gespeichert auf diesem Gerät und in deinem Konto' : 'Ohne Konto nur auf diesem Gerät gespeichert'}</div></div></div>
          <div class="opt-row"><div><div class="t">Backup exportieren</div><div class="d">Als Datei sichern oder aufs Handy übertragen</div></div><button class="btn btn-sm" data-action="export">${ic('download', 'i-sm')} Export</button></div>
          <div class="opt-row"><div><div class="t">Backup importieren</div><div class="d">Ersetzt die aktuellen Daten</div></div><button class="btn btn-sm" data-action="import">${ic('upload', 'i-sm')} Import</button></div>
          <div class="opt-row"><div><div class="t">Beispieldaten laden</div><div class="d">Ersetzt deine Daten durch eine Demo</div></div><button class="btn btn-sm" data-action="demo">Laden</button></div>
        </section>
        <section class="card"><div class="opt-row"><div><div class="t" style="color:var(--danger-ink)">Alles löschen</div><div class="d">Noten, Fächer, Termine und Dateien entfernen</div></div><button class="btn btn-sm btn-danger" data-action="reset">${ic('trash', 'i-sm')} Löschen</button></div></section>`;
      case 'app': return `<section class="card">
          <div class="card-head"><h2 class="card-title">Als App installieren</h2></div>
          <p style="margin:0;color:var(--text-2);font-size:14px;line-height:1.6"><b>iPhone/iPad:</b> In Safari auf „Teilen“ → „Zum Home-Bildschirm“.<br><b>Android:</b> Im Chrome-Menü „App installieren“.<br><b>PC:</b> In Chrome/Edge auf das Installieren-Symbol in der Adressleiste.</p>
        </section>
        <section class="card">
          <div class="card-head"><h2 class="card-title">Tastenkürzel</h2><span class="card-sub">am Computer</span></div>
          <div class="opt-row"><div class="t">Suchen</div><span><kbd>${document.documentElement.classList.contains('mac') ? '⌘' : 'Strg'}</kbd> <kbd>K</kbd></span></div>
          <div class="opt-row"><div class="t">Note eintragen</div><kbd>N</kbd></div>
          <div class="opt-row"><div class="t">Hausaufgabe eintragen</div><kbd>H</kbd></div>
          <div class="opt-row"><div class="t">Termin anlegen</div><kbd>T</kbd></div>
          <div class="opt-row"><div class="t">Datei hochladen</div><kbd>D</kbd></div>
          <div class="opt-row"><div class="t">Im Fenster speichern</div><span><kbd>${document.documentElement.classList.contains('mac') ? '⌘' : 'Strg'}</kbd> <kbd>↵</kbd></span></div>
        </section>
        <div class="about"><span class="brand-mark" aria-hidden="true"></span><div><b>Punktlandung</b><span>Version ${PL.VERSION}</span></div>
          ${PL.whatsNewSheet ? `<button class="btn btn-sm" data-action="whats-new">Was ist neu</button>` : ''}</div>`;
      default: return '';
    }
  }

  const setItem = (x) => `<a class="set-item" href="#/einstellungen/${x.id}" style="--c:${x.c}" data-k="${esc((x.t + ' ' + x.d + ' ' + x.k).toLowerCase())}">
      <span class="set-ic">${ic(x.icon)}</span><span class="set-txt"><b>${x.t}</b><span>${x.d}</span></span>${ic('chevron-right', 'i-sm')}</a>`;
  const groups = () => SECTIONS.reduce((a, x) => { (a[x.g] = a[x.g] || []).push(x); return a; }, {});

  PL.views.settings = function (arg) {
    const sec = SECTIONS.find((x) => x.id === arg);
    if (!sec) {
      const g = groups();
      return `<div class="page view">
        ${pageHead(`Punktlandung · Version ${PL.VERSION}`, 'Einstellungen')}
        <label class="set-search">${ic('search', 'i-sm')}<input type="search" data-input="set-search" placeholder="Einstellungen durchsuchen" aria-label="Einstellungen durchsuchen" autocomplete="off"></label>
        <div data-set-list>${Object.keys(g).map((name) => `<div class="set-group" data-set-group>${name}</div><div class="set-grid">${g[name].map(setItem).join('')}</div>`).join('')}</div>
        <p class="hint" data-set-none hidden style="margin:14px 12px">Nichts gefunden.</p>
      </div>`;
    }
    const g = groups();
    const nav = Object.keys(g).map((name) => `<div class="set-group">${name}</div>${g[name].map((x) => `<a href="#/einstellungen/${x.id}" class="${x.id === sec.id ? 'on' : ''}" style="--c:${x.c}">${ic(x.icon)}${x.t}</a>`).join('')}`).join('');
    return `<div class="page view">
      <a class="back-link set-back" href="#/einstellungen">${ic('chevron-left', 'i-sm')} Einstellungen</a>
      <div class="set-layout">
        <nav class="set-nav" aria-label="Bereiche">${nav}</nav>
        <div>
          <div class="set-sec-head" style="--c:${sec.c}"><span class="set-ic">${ic(sec.icon)}</span><div><h2>${sec.t}</h2><p>${sec.d}</p></div></div>
          <div class="set-body">${sectionBody(sec.id)}</div>
        </div>
      </div>
    </div>`;
  };
  /* Suche in der Übersicht der Einstellungen (ohne neu zu zeichnen) */
  const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  document.addEventListener('input', (e) => {
    if (!e.target.dataset || e.target.dataset.input !== 'set-search') return;
    const q = norm(e.target.value.trim());
    const box = document.querySelector('[data-set-list]');
    if (!box) return;
    let any = false;
    box.querySelectorAll('.set-grid').forEach((grid) => {
      let n = 0;
      grid.querySelectorAll('.set-item').forEach((it) => { const ok = !q || q.split(/\s+/).every((w) => norm(it.dataset.k).includes(w)); it.hidden = !ok; if (ok) n++; });
      grid.hidden = !n;
      const head = grid.previousElementSibling;
      if (head && head.matches('[data-set-group]')) head.hidden = !n;
      if (n) any = true;
    });
    const none = document.querySelector('[data-set-none]');
    if (none) none.hidden = any;
  });

  PL.extraActions = Object.assign(PL.extraActions || {}, {
    'abi-reveal': (d, el) => PL.abiReveal(el),
    'noten-sem': (d) => { PL.ui.notenSem = Number(d.v); PL.render(); },
    'goal-step': (d) => PL.goalStep(Number(d.d)),
    'setup-hide': () => { st().settings.setupDone = true; PL.save(); PL.toast('Ausgeblendet – Einrichtung findest du unter Einstellungen'); },
  });
  document.addEventListener('click', (e) => {
    const g = e.target.closest && e.target.closest('[data-goto]');
    if (!g || e.target.closest('[data-action]') || e.target.closest('a[href]')) return;
    location.hash = g.dataset.goto;
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.goto && e.target.tagName === 'TR') { e.preventDefault(); location.hash = e.target.dataset.goto; }
  });
})();
