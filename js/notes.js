/* Dateien – Ansichten und Dialoge */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const st = () => PL.state;
  const F = PL.files;
  Object.assign(PL.ui, { notesTab: 'mine' });

  const typeOfNote = (n) => PL.fileType(n.mime, PL.isTextNote(n) ? '' : n.ext ? 'x.' + n.ext : n.title);
  const typeOfShare = (s) => PL.fileType(s.mime, s.title);
  const dateOf = (iso) => (iso ? PL.fmtDate(String(iso).slice(0, 10)) : '');

  function tile(t) {
    return `<span class="note-tile" style="--c:${t.color}" title="${esc(t.name)}">${ic(t.icon)}<b>${esc(t.label)}</b></span>`;
  }

  /* Wo liegt die Datei? Kleine Symbole rechts in der Zeile */
  function where(note) {
    const here = F.isHere(note.id);
    const others = note.devices.filter((d) => d !== F.device.id).length;
    const shares = F.sharesOf(note).length;
    const pub = F.isPublic(note);
    return `<span class="note-where">
      <span class="nw ${note.cloud ? 'on' : ''}" title="${note.cloud ? 'In der Cloud' : 'Nicht in der Cloud'}">${ic('cloud', 'i-sm')}</span>
      <span class="nw ${here ? 'on' : ''}" title="${here ? 'Auf diesem Gerät' : 'Nicht auf diesem Gerät'}">${ic('device', 'i-sm')}${others ? `<small>+${others}</small>` : ''}</span>
      ${pub ? `<span class="nw on share" title="Für alle geteilt">${ic('globe', 'i-sm')}</span>` : ''}
      ${shares ? `<span class="nw on share" title="Mit ${shares} geteilt">${ic('users', 'i-sm')}<small>${shares}</small></span>` : ''}
    </span>`;
  }
  /* Klausur als kleines Schild */
  function examTag(label, date) {
    if (!label) return '';
    const past = date && date < PL.today();
    return `<span class="note-exam ${past ? 'past' : ''}">${ic('calendar', 'i-sm')}${esc(label)}</span>`;
  }
  const noteExamTag = (note) => { const e = F.exam(note); return e ? examTag(F.examLabel(e), e.date) : ''; };
  const shareExamTag = (s) => (s.exam_title ? examTag(`${s.exam_title}${s.exam_date ? ' · ' + PL.fmtDate(s.exam_date) : ''}`, s.exam_date) : '');

  function noteRow(note, opts = {}) {
    const sub = PL.subject(note.subjectId);
    const kind = PL.fileKind(note.mime, note.title);
    const lost = !note.cloud && !note.devices.length && !F.isHere(note.id);
    const text = PL.isTextNote(note);
    const study = PL.isStudyNote(note);
    const info = study ? PL.study.noteInfo(note) : text ? `Notiz · ${dateOf(note.edited || note.created)}` : `${typeOfNote(note).name} · ${PL.fmtBytes(note.size)} · ${dateOf(note.created)}`;
    return `<button class="row row-click note-row" data-action="${study ? 'open-study' : text ? 'edit-text-note' : 'open-note'}" data-id="${note.id}">
      ${tile(typeOfNote(note))}
      <span class="row-main"><span class="row-title" style="display:block">${esc(note.title)}</span>
      <span class="row-sub" style="display:block">${!opts.noSubject && sub ? esc(sub.short) + ' · ' : ''}${info}${lost ? ' · <b style="color:var(--danger)">nirgends gespeichert</b>' : ''}</span>${noteExamTag(note)}</span>
      ${where(note)}
    </button>`;
  }

  function sharedRow(item) {
    const s = item.share;
    const kind = PL.fileKind(s.mime, s.title);
    const from = s.owner_name || s.owner_email || 'Freund';
    return `<button class="row row-click note-row" data-action="open-shared" data-key="${esc(item.key)}">
      ${tile(typeOfShare(s))}
      <span class="row-main"><span class="row-title" style="display:block">${esc(s.title || 'Datei')}</span>
      <span class="row-sub" style="display:block">von ${esc(from)}${s.subject_short ? ' · ' + esc(s.subject_short) : ''} · ${PL.fmtBytes(s.size)}${item.gone ? ' · nicht mehr geteilt' : ''}</span>${shareExamTag(s)}</span>
      <span class="note-where">${PL.feed && PL.feed.isNewShare(item.key) && !item.gone ? '<i class="feed-dot" aria-label="neu" title="Neu"></i>' : ''}<span class="nw on share" title="${item.isPublic ? 'Für alle geteilt' : 'Mit dir geteilt'}">${ic(item.isPublic ? 'globe' : 'users', 'i-sm')}</span><span class="nw ${item.here ? 'on' : ''}">${ic('device', 'i-sm')}</span></span>
    </button>`;
  }

  /* ---------- Speicheranzeige (kompakt: Wolke mit Prozent, Details per Tippen) ---------- */
  const pctOf = (used, max) => (max ? Math.min(100, (used / max) * 100) : 0);
  const fmtPct = (p) => (p > 0 && p < 1 ? '< 1 %' : Math.round(p) + ' %');
  const lvlOf = (p) => (p >= 95 ? 'full' : p >= 80 ? 'warn' : '');

  /* Was zeigt die Wolke? */
  function storageState() {
    const S = PL.sync;
    if (!S.enabled || !S.user) return { kind: 'local' };
    if (F.remoteError === 'setup') return { kind: 'setup' };
    return { kind: 'cloud', pct: pctOf(F.usedMine(), F.quota) };
  }

  PL.storagePill = function () {
    F.refreshRemote();
    const s = storageState();
    const body = s.kind === 'cloud'
      ? `${ic('cloud', 'i-sm')}<b class="num">${fmtPct(s.pct)}</b><span class="pill-bar"><i style="width:${Math.max(4, s.pct)}%"></i></span>`
      : s.kind === 'setup' ? `${ic('cloud', 'i-sm')}<b>!</b>`
      : `${ic('device', 'i-sm')}<b>Lokal</b>`;
    return `<button class="store-pill ${s.kind === 'cloud' ? lvlOf(s.pct) : s.kind === 'setup' ? 'warn' : ''}" data-action="storage-info" title="Speicher anzeigen" aria-label="Speicher anzeigen">${body}</button>`;
  };

  function meter(pct, label, sub) {
    return `<div class="meter ${lvlOf(pct)}">
      <div class="meter-top"><span class="t">${label}</span><span class="v num"><b>${fmtPct(pct)}</b></span></div>
      <div class="meter-bar"><i style="width:${pct}%"></i></div>
      ${sub ? `<div class="hint">${sub}</div>` : ''}
    </div>`;
  }
  function storageDetails() {
    const S = PL.sync;
    let cloud = '';
    if (!S.enabled) cloud = `<p class="hint" style="margin:0 0 12px">Ohne Online-Speicher liegen Dateien nur auf diesem Gerät.</p>`;
    else if (!S.user) cloud = `<p class="hint" style="margin:0 0 12px">Melde dich an, um Dateien in der Cloud zu speichern und mit anderen zu teilen. <button class="link-btn" data-action="login">Anmelden</button></p>`;
    else if (F.remoteError === 'setup') cloud = `<div class="note-warn">${ic('alert', 'i-sm')}<div><b>Online-Speicher noch nicht eingerichtet.</b> Einmal <code>supabase/lernzettel.sql</code> in Supabase ausführen. Bis dahin werden Dateien nur auf dem Gerät gespeichert.</div></div>`;
    else {
      cloud = (F.access === false ? `<div class="note-warn">${ic('alert', 'i-sm')}<div><b>Cloud-Speicher für dein Konto ausgeschaltet.</b> Neue Dateien werden nur auf dem Gerät gespeichert. Was schon in der Cloud liegt, bleibt erhalten.</div></div>` : '')
        + meter(pctOf(F.usedMine(), F.quota), `${ic('cloud', 'i-sm')} Deine Cloud`, `${PL.fmtBytes(F.usedMine())} von ${F.cfg.quotaMB} MB · max. ${F.cfg.maxFileMB} MB pro Datei`)
        + (F.usage.total != null ? meter(pctOf(F.usage.total, F.total), `${ic('users', 'i-sm')} Alle zusammen`, `${PL.fmtBytes(F.usage.total)} von ${PL.fmtBytes(F.total)} · wird mit deinen Freunden geteilt`) : '');
    }
    const est = F.estimate;
    const localN = Array.from(F.local.values()).filter((m) => (m.user || null) === (S.user ? S.user.id : null)).length;
    const local = F.unavailable
      ? `<p class="hint">Dieser Browser erlaubt keinen lokalen Speicher (privates Fenster?).</p>`
      : meter(est && est.quota ? pctOf(F.localBytes(), est.quota) : 0, `${ic('device', 'i-sm')} ${esc(F.device.name)} · dieses Gerät`, `${localN} Dateien · ${PL.fmtBytes(F.localBytes())} · zählt nicht zur Cloud, geht auch offline`);
    return cloud + local + `<p class="hint" style="margin:10px 0 0;display:flex;gap:12px;flex-wrap:wrap"><span>${ic('cloud', 'i-sm')} Cloud</span><span>${ic('device', 'i-sm')} Dieses Gerät (+ weitere)</span><span>${ic('users', 'i-sm')} Geteilt</span></p>`;
  }
  PL.storageSheet = function () {
    F.refreshRemote(true).then(() => { const box = document.querySelector('#sheet [data-storage]'); if (box) box.innerHTML = storageDetails(); });
    PL.openSheet(`${PL.sheetHead('Speicher', 'Dateien online und auf deinen Geräten')}
      <div data-storage>${storageDetails()}</div>
      <div class="sheet-foot" style="margin-top:14px"><button type="button" class="btn btn-primary" data-action="close-sheet">Fertig</button></div>`);
  };
  /* Kurzfassung für die Einstellungen */
  PL.notesStorageRow = function () {
    const s = storageState();
    const d = s.kind === 'cloud' ? `${fmtPct(s.pct)} deiner Cloud belegt · ${st().notes.length} Dateien`
      : s.kind === 'setup' ? 'Online-Speicher noch nicht eingerichtet' : `Nur auf diesem Gerät · ${st().notes.length} Dateien`;
    return `<section class="card"><div class="opt-row" style="padding:0"><div><div class="t">${ic('file', 'i-sm')} Dateien</div><div class="d">${d}</div></div>
      <div style="display:flex;gap:8px;align-items:center"><button class="btn btn-sm" data-action="storage-info">Details</button><a class="btn btn-sm" href="#/dateien">Öffnen</a></div></div></section>`;
  };

  function orphanCards() {
    let h = '';
    const lo = F.localOrphans();
    if (lo.length) h += `<div class="note-warn">${ic('info', 'i-sm')}<div style="flex:1"><b>${lo.length} Datei${lo.length === 1 ? '' : 'en'} auf diesem Gerät ohne Eintrag</b> (${PL.fmtBytes(lo.reduce((n, m) => n + (m.size || 0), 0))}) – z. B. nach dem Laden anderer Daten.</div><button class="btn btn-sm" data-action="notes-restore-local">Wiederherstellen</button></div>`;
    const co = F.cloudOrphans;
    if (co.length) h += `<div class="note-warn">${ic('info', 'i-sm')}<div style="flex:1"><b>${co.length} Datei${co.length === 1 ? '' : 'en'} in deiner Cloud ohne Eintrag</b> (${PL.fmtBytes(co.reduce((n, o) => n + ((o.metadata || {}).size || 0), 0))}). Sie belegen Platz.</div><button class="btn btn-sm" data-action="notes-restore-cloud">Wiederherstellen</button><button class="btn btn-sm btn-ghost" data-action="notes-delete-cloud">Löschen</button></div>`;
    return h;
  }

  /* ---------- Seite „Dateien“ ---------- */
  const groupHead = (name, color, n) => `<div class="sec-title">${name ? `<span style="display:flex;align-items:center;gap:8px"><span class="dot-c" style="--c:${color || 'var(--muted)'}"></span>${esc(name)}</span>` : 'Ohne Fach'}<span>${n}</span></div>`;
  const groupCard = (rows) => `<section class="card" style="padding:8px 10px;margin-bottom:16px"><div class="list">${rows}</div></section>`;

  /* Rechte Spalte am Computer: Übersicht, Speicher, Hochladen */
  function filesSide(notes, shared) {
    const s = storageState();
    const total = notes.reduce((n, x) => n + (x.size || 0), 0);
    const exam = notes.filter((n) => !!F.exam(n)).length;
    const pub = notes.filter((n) => F.isPublic(n) || F.sharesOf(n).length).length;
    const row = (icon, l, v) => `<div class="fs-row">${ic(icon, 'i-sm')}<span>${l}</span><b class="num">${v}</b></div>`;
    const store = s.kind === 'cloud'
      ? `<div class="fs-store"><div class="fs-row"><span>Cloud</span><b class="num">${PL.fmtBytes(F.usedMine())} <small>/ ${F.cfg.quotaMB} MB</small></b></div><div class="meter-bar ${lvlOf(s.pct)}"><i style="width:${Math.max(2, s.pct)}%"></i></div></div>`
      : s.kind === 'setup' ? `<div class="note-warn" style="margin:0">${ic('alert', 'i-sm')}<div>Online-Speicher noch nicht eingerichtet.</div></div>`
      : `<p class="hint" style="margin:0">Ohne Konto liegen Dateien nur auf diesem Gerät.</p>`;
    return `<aside class="files-side">
      <h2 class="card-title">Übersicht</h2>
      <section class="card fs-card">
        ${row('file', 'Meine Dateien', notes.length)}
        ${row('edit', 'Davon Notizen', notes.filter(PL.isTextNote).length)}
        ${row('download', 'Zusammen', PL.fmtBytes(total))}
        ${row('calendar', 'Zu Klausuren', exam)}
        ${PL.sync.user ? row('users', 'Geteilt', pub) + row('globe', 'Von anderen', shared.length) : ''}
      </section>
      <section class="card fs-card">
        ${store}
        <button class="btn btn-primary btn-block" data-action="add-note">${ic('upload', 'i-sm')} Hochladen</button>
        <button class="btn btn-block" data-action="new-text-note">${ic('edit', 'i-sm')} Notiz schreiben</button>
        <button class="link-btn fs-link" data-action="storage-info">Speicher im Detail ${ic('chevron-right', 'i-sm')}</button>
      </section>
    </aside>`;
  }

  /* Dateien auf die Ablagefläche ziehen öffnet gleich das Hochladen-Fenster */
  if (!PL._pageDrop) {
    PL._pageDrop = true;
    const zone = (e) => e.target.closest && e.target.closest('[data-page-drop]');
    document.addEventListener('dragover', (e) => { const z = zone(e); if (z) { e.preventDefault(); z.classList.add('over'); } });
    document.addEventListener('dragleave', (e) => { const z = zone(e); if (z && !z.contains(e.relatedTarget)) z.classList.remove('over'); });
    document.addEventListener('drop', (e) => {
      const z = zone(e); if (!z) return;
      e.preventDefault(); z.classList.remove('over');
      if (e.dataTransfer && e.dataTransfer.files.length) PL.addNotesSheet({ files: Array.from(e.dataTransfer.files) });
    });
  }

  PL.views.notes = function () {
    const tab = PL.ui.notesTab === 'shared' ? 'shared' : 'mine';
    const filter = PL.ui.notesFilter || 'all';
    const notes = st().notes.slice().sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    const shared = F.sharedList();
    const fresh = PL.feed && PL.feed.newShares ? PL.feed.newShares() : 0;
    const segBtn = (v, l, n, nNew) => `<button class="${tab === v ? 'on' : ''}" data-action="notes-tab" data-v="${v}">${l}${nNew ? ` <i class="seg-badge" aria-label="${nNew} neu">${nNew > 99 ? '99+' : nNew}</i>` : n ? ` <span class="muted">${n}</span>` : ''}</button>`;
    const chip = (v, l) => `<button type="button" class="chip ${filter === v ? 'on' : ''}" data-action="notes-filter" data-v="${v}">${l}</button>`;
    let body;
    if (tab === 'shared') {
      const list = shared.filter((x) => filter !== 'exam' || x.share.exam_title);
      const groups = new Map();
      list.forEach((x) => {
        const k = (x.share.subject || '').trim().toLowerCase();
        if (!groups.has(k)) groups.set(k, { name: x.share.subject || '', color: x.share.subject_color, items: [] });
        groups.get(k).items.push(x);
      });
      const arr = Array.from(groups.values()).sort((a, b) => (!a.name) - (!b.name) || a.name.localeCompare(b.name, 'de'));
      body = arr.length ? arr.map((g) => groupHead(g.name, g.color, g.items.length) + groupCard(g.items.map(sharedRow).join(''))).join('')
        : `<div class="empty"><b>${filter === 'exam' ? 'Keine Dateien zu Klausuren' : 'Noch nichts von anderen'}</b>Dateien, die andere für alle teilen oder dir direkt schicken, tauchen hier auf.</div>`;
    } else {
      const list = notes.filter((n) => filter === 'exam' ? !!F.exam(n) : filter === 'public' ? F.isPublic(n) || F.sharesOf(n).length : filter === 'text' ? PL.isTextNote(n) : filter === 'study' ? PL.isStudyNote(n) : true);
      const groups = [];
      PL.sortedSubjects().forEach((sub) => {
        const items = list.filter((n) => n.subjectId === sub.id);
        if (items.length) groups.push({ sub, items });
      });
      const rest = list.filter((n) => !PL.subject(n.subjectId));
      if (rest.length) groups.push({ sub: null, items: rest });
      body = groups.length ? groups.map((g) => groupHead(g.sub && g.sub.name, g.sub && g.sub.color, g.items.length) + groupCard(g.items.map((n) => noteRow(n, { noSubject: true })).join(''))).join('')
        : filter === 'text' ? `<div class="empty"><b>Noch keine Notizen</b>Schreib Mitschriften oder Lernstoff direkt hier – sortiert nach Fach, gespeichert und geteilt wie jede Datei.<br><button class="btn btn-primary btn-sm" data-action="new-text-note">${ic('edit', 'i-sm')} Notiz schreiben</button></div>`
        : filter !== 'all' ? `<div class="empty"><b>Keine passenden Dateien</b>${filter === 'exam' ? 'Ordne Dateien in ihren Details einer Klausur zu.' : filter === 'study' ? 'Interaktive Lernzettel fügst du über „Hochladen“ hinzu.' : 'Teile Dateien in ihren Details für alle oder mit einzelnen Personen.'}</div>`
        : `<div class="empty"><b>Noch keine Dateien</b>Lade Fotos, PDFs oder andere Dateien hoch oder schreib eine Notiz – sortiert nach Fach und Klausur, auf Wunsch online und für alle geteilt.<br><span class="empty-acts"><button class="btn btn-primary btn-sm" data-action="add-note">${ic('upload', 'i-sm')} Datei hochladen</button><button class="btn btn-sm" data-action="new-text-note">${ic('edit', 'i-sm')} Notiz schreiben</button></span></div>`;
    }
    const chips = tab === 'shared' ? chip('all', 'Alle') + chip('exam', 'Zu Klausuren')
      : chip('all', 'Alle') + (notes.some(PL.isStudyNote) || filter === 'study' ? chip('study', 'Interaktiv') : '') + chip('text', 'Notizen') + chip('exam', 'Zu Klausuren') + (PL.sync.user ? chip('public', 'Geteilt') : '');
    return `<div class="page view">
      <header class="page-head"><div><h1 class="page-title">Dateien</h1><div class="eyebrow">${notes.length} Datei${notes.length === 1 ? '' : 'en'}${shared.length ? ` · ${shared.length} von anderen` : ''}</div>
        <p class="page-sub hide-mobile">Fotos, PDFs, andere Dateien und eigene Notizen – nach Fach sortiert, auf Wunsch online und mit anderen geteilt.</p></div>
        <div class="head-actions"><span class="files-pill">${PL.storagePill()}</span><button class="btn btn-primary hide-mobile files-head-btn" data-action="add-note">${ic('upload', 'i-sm')} Hochladen</button></div></header>
      <div class="files-layout">
        <div class="files-main">
          ${orphanCards()}
          ${F.publicError === 'setup' && PL.sync.user && F.remoteError !== 'setup' ? `<div class="note-warn">${ic('info', 'i-sm')}<div>Zum <b>Teilen für alle</b> einmal <code>supabase/lernzettel.sql</code> in Supabase neu ausführen.</div></div>` : ''}
          <button type="button" class="file-drop hide-mobile" data-action="add-note" data-page-drop>
            <span class="fd-ico">${ic('upload')}</span>
            <b>Dateien hierher ziehen oder klicken</b>
            <span>Fotos, PDFs, Word, PowerPoint … bis ${F.cfg.maxFileMB} MB pro Datei</span>
          </button>
          <div class="files-bar">
            ${PL.sync.user ? `<div class="seg">${segBtn('mine', 'Meine', notes.length)}${segBtn('shared', 'Von anderen', shared.length, fresh)}</div>` : ''}
            <div class="chips slide">${chips}</div>
          </div>
          ${body}
        </div>
        ${filesSide(notes, shared)}
      </div>
    </div>`;
  };

  /* ---------- Karte im Fach ---------- */
  PL.subjectNotesCard = function (sub) {
    const own = st().notes.filter((n) => n.subjectId === sub.id).sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    const nm = sub.name.trim().toLowerCase();
    const shared = F.sharedList().filter((x) => (x.share.subject || '').trim().toLowerCase() === nm);
    const rows = own.map((n) => noteRow(n, { noSubject: true })).join('') + shared.map(sharedRow).join('');
    return `<section class="card" style="margin-top:14px">
      <div class="card-head"><div><h2 class="card-title" style="font-size:16px">${ic('file')} Dateien</h2>${shared.length ? `<div class="card-sub">${shared.length} von anderen</div>` : ''}</div>
        <button class="btn btn-sm" data-action="files-add" data-subject="${sub.id}">${ic('plus', 'i-sm')} Hinzufügen</button></div>
      ${rows ? `<div class="list">${rows}</div>` : `<div class="empty" style="padding:18px">Noch keine Dateien für ${esc(sub.name)}.</div>`}
    </section>`;
  };

  /* ---------- Hochladen ---------- */
  const segHtml = (opts, val) => opts.map(([v, l, dis]) => `<button type="button" class="${String(v) === String(val) ? 'on' : ''}" data-v="${v}" ${dis ? 'disabled' : ''}>${l}</button>`).join('');

  /* Auswahl der Klausur (passend zum Fach) */
  function examOptionsHtml(subjectId, examId) {
    const list = F.examOptions(subjectId);
    const today = PL.today();
    const opt = (e) => { const s = !subjectId && PL.subject(e.subjectId); return `<option value="${e.id}" ${e.id === examId ? 'selected' : ''}>${s ? esc(s.short) + ' · ' : ''}${esc(F.examLabel(e))}${e.date < today ? ' (vorbei)' : ''}</option>`; };
    return `<option value="">Keine Klausur</option>${list.map(opt).join('')}`;
  }
  PL.publicAvailable = () => F.canCloud() && F.remoteError !== 'setup' && F.publicError !== 'setup';

  /* ---------- Anleitung für die KI: nach Wunsch zusammenstellen ----------
     Art, Bilder aus dem PDF, Umfang, Sprache und Klausurtraining merkt sich die App (settings.studyGuide),
     den freien Wunsch nur für diese Sitzung. Der Text selbst entsteht in PL.study.guide. */
  const UMFANG = { kurz: 'Nur das Wichtigste, etwa 15 bis 25 Karten', mittel: 'Ein Abschnitt pro Thema mit 3 bis 8 Karten', alles: 'Der ganze Stoff, auch 80 Karten und mehr' };
  const guideOpts = () => Object.assign({}, PL.study.GUIDE_DEFAULT, st().settings.studyGuide || {}, { wunsch: PL.ui.guideWish || '' });
  const guideSteps = (g) => (g.bilder
    ? 'Kopier die Anleitung und schick sie mit deinem PDF an die KI. Lade die fertige .punkt-Datei herunter und füg sie oben mit „Datei wählen“ hinzu.'
    : 'Kopier die Anleitung und schick sie mit deinem PDF an die KI. Kopier ihre ganze Antwort und füg sie oben mit „Text einfügen“ ein.');
  function guidePanelHtml() {
    const g = guideOpts();
    const arts = Object.entries(PL.study.GUIDE_ARTS).map(([k, a]) => `<button type="button" class="lrow link gp-art" role="radio" aria-checked="${g.art === k}" data-art="${k}">
      <span class="ico-tile">${ic(a.icon)}</span><span class="t"><b>${esc(a.titel)}</b><span>${esc(a.text)}</span></span><span class="gp-on">${ic('check')}</span></button>`).join('');
    const sw = (k, on) => `<label class="switch"><input type="checkbox" data-g="${k}" ${on ? 'checked' : ''}><span></span></label>`;
    return `<div class="lst up-guide">
      <button type="button" class="lrow link" data-guide-toggle aria-expanded="false" aria-controls="upGuide"><span class="ico-tile">${ic('chat')}</span><span class="t"><b>Anleitung für die KI</b><span>Mit deinem PDF an Claude oder ChatGPT</span></span>${ic('chevron-down', 'chev gp-chev')}</button>
      <div class="gp" id="upGuide" data-guide-panel hidden>
        <div class="gp-h" id="gpArtH">Wie sollen deine Karteikarten sein?</div>
        <div class="gp-arts" role="radiogroup" aria-labelledby="gpArtH">${arts}</div>
        <div class="gp-body">
          <div class="opt-row"><div><div class="t">${ic('image', 'i-sm')} Antworten als Bilder aus dem PDF</div><div class="d">Ausschnitte aus deinem Material, um deine Antwort zu vergleichen. Die KI muss dafür Code ausführen und Dateien erstellen können, z. B. Claude oder ChatGPT.</div></div>${sw('bilder', g.bilder)}</div>
          <div class="field"><span class="field-label">Umfang</span><div class="seg seg-block" data-gseg="umfang">${segHtml([['kurz', 'Kurz'], ['mittel', 'Mittel'], ['alles', 'Ausführlich']], g.umfang)}</div><span class="hint" data-umfang-hint>${UMFANG[g.umfang]}</span></div>
          <div class="field"><span class="field-label">Fragen auf</span><div class="seg seg-block" data-gseg="sprache">${segHtml([['deutsch', 'Deutsch'], ['material', 'Sprache des Materials']], g.sprache)}</div></div>
          <div class="opt-row" data-g-training ${g.art === 'training' ? 'hidden' : ''}><div><div class="t">Klausurtraining am Ende</div><div class="d">Ein Abschnitt mit Aufgaben, Tipp, Ansatz und Lösung</div></div>${sw('training', g.training)}</div>
          <div class="field"><label for="gWish">Was soll drankommen? <span class="muted">optional</span></label>
            <textarea id="gWish" class="input gp-wish" rows="3" placeholder="z. B. Analysis: Said in class, Devices, analytical verbs · Letter: Format, PEEL" autocomplete="off">${esc(g.wunsch)}</textarea></div>
          <div class="gp-acts"><button type="button" class="btn" data-guide-copy>${ic('chat', 'i-sm')} Anleitung kopieren</button><button type="button" class="btn btn-ghost" data-guide-show aria-expanded="false">Ansehen</button></div>
          <textarea class="input gp-text" data-guide-text readonly hidden rows="10" aria-label="Anleitung für die KI"></textarea>
          <p class="hint gp-steps" data-guide-steps>${guideSteps(g)}</p>
        </div>
      </div></div>`;
  }
  function bindGuidePanel(sh) {
    const box = sh.querySelector('.up-guide');
    if (!box) return;
    const g = guideOpts();
    const panel = box.querySelector('[data-guide-panel]'), toggle = box.querySelector('[data-guide-toggle]');
    const text = box.querySelector('[data-guide-text]'), copyBtn = box.querySelector('[data-guide-copy]'), showBtn = box.querySelector('[data-guide-show]');
    const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const remember = () => {
      st().settings.studyGuide = { art: g.art, bilder: g.bilder, umfang: g.umfang, sprache: g.sprache, training: g.training };
      PL.save();
    };
    const refresh = () => {
      box.querySelector('[data-guide-steps]').textContent = guideSteps(g);
      box.querySelector('[data-umfang-hint]').textContent = UMFANG[g.umfang] || '';
      box.querySelector('[data-g-training]').hidden = g.art === 'training';
      if (!text.hidden) text.value = PL.study.guide(g);
      copyBtn.innerHTML = `${ic('chat', 'i-sm')} Anleitung kopieren`;
    };
    toggle.onclick = () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) requestAnimationFrame(() => toggle.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }));
    };
    box.querySelector('.gp-arts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-art]'); if (!b) return;
      g.art = b.dataset.art;
      box.querySelectorAll('[data-art]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      remember(); refresh();
    });
    box.querySelectorAll('[data-g]').forEach((inp) => { inp.onchange = () => { g[inp.dataset.g] = inp.checked; remember(); refresh(); }; });
    box.querySelectorAll('[data-gseg]').forEach((seg) => seg.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      g[seg.dataset.gseg] = b.dataset.v;
      seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      remember(); refresh();
    }));
    box.querySelector('#gWish').oninput = (e) => { g.wunsch = PL.ui.guideWish = e.target.value; refresh(); };
    const showText = (select) => {
      text.value = PL.study.guide(g); text.hidden = false;
      showBtn.textContent = 'Ausblenden'; showBtn.setAttribute('aria-expanded', 'true');
      if (select) { text.focus(); text.select(); }
    };
    showBtn.onclick = () => {
      if (text.hidden) showText(false);
      else { text.hidden = true; showBtn.textContent = 'Ansehen'; showBtn.setAttribute('aria-expanded', 'false'); }
    };
    copyBtn.onclick = () => {
      const t = PL.study.guide(g);
      const done = () => { copyBtn.innerHTML = `${ic('check', 'i-sm')} Kopiert`; };
      const manual = () => { showText(true); copyBtn.textContent = 'Markiert – jetzt kopieren'; };   // Zwischenablage gesperrt
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, manual); else manual();
    };
  }

  PL.addNotesSheet = function (opts = {}) {
    const subs = PL.sortedSubjects();
    const cloudOk = F.canUpload() && F.remoteError !== 'setup';
    const s = st().settings;
    const preExam = opts.examId ? st().events.find((e) => e.id === opts.examId) : null;
    const f = { kind: opts.kind === 'study' ? 'study' : 'file', files: [], subjectId: opts.subjectId || (preExam && preExam.subjectId) || null, examId: preExam ? preExam.id : null, public: false, mode: cloudOk ? (s.noteMode || 'both') : 'local', compress: s.compressPhotos !== false };
    const modeOpts = [['both', `${ic('cloud', 'i-sm')} + ${ic('device', 'i-sm')} Beides`, !cloudOk], ['cloud', `${ic('cloud', 'i-sm')} Nur Cloud`, !cloudOk], ['local', `${ic('device', 'i-sm')} Nur hier`]];
    const html = `
      ${PL.sheetHead('Hinzufügen')}
      <div class="seg seg-block up-kind" data-seg="kind">${segHtml([['file', 'Normal'], ['study', 'Interaktiv']], f.kind)}</div>
      <div data-for="study">
        <p class="hint up-hint">Ein Lernzettel, der dich abfragt und sich merkt, was sitzt. Als .punkt-Datei oder als Text aus der KI.</p>
        <div class="drop" data-drop>
          <button type="button" class="btn" data-pick="study">${ic('upload', 'i-sm')} Datei wählen</button>
          <button type="button" class="btn" data-paste>${ic('edit', 'i-sm')} Text einfügen</button>
          <span class="hint hide-touch">oder .punkt-Datei hierher ziehen</span>
          <input type="file" multiple data-in="study" hidden>
        </div>
        <div class="field" data-paste-field hidden><label for="nPaste">Antwort der KI</label>
          <textarea id="nPaste" class="input up-paste" rows="4" placeholder="Ganzen Text hier einfügen" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></div>
        ${guidePanelHtml()}
      </div>
      <div class="drop" data-drop data-for="file">
        <button type="button" class="btn" data-pick="camera">${ic('camera', 'i-sm')} Foto aufnehmen</button>
        <button type="button" class="btn" data-pick="files">${ic('upload', 'i-sm')} Dateien wählen</button>
        <button type="button" class="btn" data-write>${ic('edit', 'i-sm')} Notiz schreiben</button>
        <span class="hint hide-touch">oder Dateien hierher ziehen</span>
        <input type="file" accept="image/*" capture="environment" data-in="camera" hidden>
        <input type="file" multiple data-in="files" hidden>
      </div>
      <div class="list picked" data-picked></div>
      <div class="field" data-title-field hidden><label for="nTitle">Titel</label><input id="nTitle" class="input" maxlength="80" placeholder="z. B. Analysis – Ableitungen"></div>
      <div class="field"><span class="field-label">Fach</span>
        <div class="chips" data-subjects>
          ${subs.map((x) => `<button type="button" class="chip chip-subj ${x.id === f.subjectId ? 'on' : ''}" style="--c:${x.color}" data-id="${x.id}"><span class="sw"></span>${esc(x.short)} · ${esc(x.name)}</button>`).join('')}
          <button type="button" class="chip ${!f.subjectId ? 'on' : ''}" data-id="">Ohne Fach</button>
        </div></div>
      <div class="field"><label for="nExam">Klausur</label><select id="nExam" class="select">${examOptionsHtml(f.subjectId, f.examId)}</select></div>
      <div class="field"><span class="field-label">Speichern</span>
        <div class="seg seg-block" data-seg="mode">${segHtml(modeOpts, f.mode)}</div>
        <span class="hint" data-mode-hint></span></div>
      <div class="opt-row" style="padding-top:4px" data-for="file"><div><div class="t">Fotos verkleinern</div><div class="d">Spart meist 80–90 % Platz, Text bleibt gut lesbar</div></div>
        <label class="switch"><input type="checkbox" data-compress ${f.compress ? 'checked' : ''}><span></span></label></div>
      ${PL.sync.enabled ? `<div class="opt-row" data-pub-row><div><div class="t">${ic('globe', 'i-sm')} Für alle teilen</div><div class="d" data-pub-hint></div></div>
        <label class="switch"><input type="checkbox" data-public><span></span></label></div>` : ''}
      <div class="auth-msg" data-msg hidden></div>
      <div class="sheet-foot"><button type="button" class="btn btn-primary" data-save disabled>${ic('upload', 'i-sm')} Hochladen</button></div>`;
    PL.openSheet(html, {
      onMount(sh) {
        const picked = sh.querySelector('[data-picked]');
        const save = sh.querySelector('[data-save]');
        const titleField = sh.querySelector('[data-title-field]');
        const modeHint = sh.querySelector('[data-mode-hint]');
        const msg = sh.querySelector('[data-msg]');
        const hintFor = () => {
          if (!F.canCloud()) return PL.sync.enabled ? 'Ohne Anmeldung nur auf diesem Gerät. Melde dich an für Cloud und Teilen.' : 'Nur auf diesem Gerät.';
          if (F.remoteError === 'setup') return 'Der Online-Speicher ist noch nicht eingerichtet – nur auf diesem Gerät.';
          if (!F.canUpload()) return 'Für dein Konto ist der Cloud-Speicher ausgeschaltet – nur auf diesem Gerät.';
          return f.mode === 'local' ? 'Nur auf diesem Gerät – zählt nicht zu deinen Cloud-MB.'
            : `Cloud: noch ${PL.fmtBytes(F.freeMine())} von ${F.cfg.quotaMB} MB frei.` + (f.mode === 'cloud' ? ' Auf anderen Geräten kannst du ihn jederzeit lokal speichern.' : '');
        };
        const draw = () => {
          picked.innerHTML = f.files.map((file, i) => `<div class="row" style="padding:8px 4px">${tile(PL.fileType(file.type, file.name))}
            <span class="row-main"><span class="row-title" style="display:block">${esc(file.name)}</span><span class="row-sub" style="display:block">${file._doc ? PL.study.countText(file._doc) : PL.fmtBytes(file.size)}${file._doc && file._doc.skipped ? ` · <b style="color:var(--warn)">${file._doc.skipped} ${file._doc.skipped === 1 ? 'Teil' : 'Teile'} nicht lesbar</b>` : ''}${file.size > F.maxFile && f.mode !== 'local' ? ' · <b style="color:var(--warn)">zu groß für die Cloud</b>' : ''}</span></span>
            <button type="button" class="icon-btn" data-rm="${i}" aria-label="Entfernen">${ic('x', 'i-sm')}</button></div>`).join('');
          titleField.hidden = f.files.length !== 1;
          if (f.files.length === 1 && !sh.querySelector('#nTitle').value) sh.querySelector('#nTitle').value = f.files[0].name.replace(/\.[a-z0-9]{1,10}$/i, '');
          save.disabled = !f.files.length;
          save.innerHTML = `${ic('upload', 'i-sm')} ${f.files.length > 1 ? `${f.files.length} ${f.kind === 'study' ? 'Lernzettel' : 'Dateien'} hochladen` : 'Hochladen'}`;
          sh.querySelectorAll('[data-for]').forEach((x) => { x.hidden = x.dataset.for !== f.kind; });
          modeHint.textContent = hintFor();
          const pub = sh.querySelector('[data-public]');
          if (pub) {
            const ok = PL.publicAvailable() && f.mode !== 'local';
            pub.disabled = !ok;
            if (!ok) { pub.checked = false; f.public = false; }
            sh.querySelector('[data-pub-hint]').textContent = !F.canCloud() ? 'Melde dich dafür an'
              : F.remoteError === 'setup' || F.publicError === 'setup' ? 'Noch nicht eingerichtet (supabase/lernzettel.sql neu ausführen)'
              : f.mode === 'local' ? 'Geht nur, wenn die Datei auch in der Cloud liegt'
              : 'Alle mit einem Konto in Punktlandung sehen die Datei und können sie laden';
          }
        };
        const examSel = sh.querySelector('#nExam');
        const fillExams = () => { examSel.innerHTML = examOptionsHtml(f.subjectId, f.examId); f.examId = examSel.value || null; };
        examSel.onchange = () => {
          f.examId = examSel.value || null;
          const ev = f.examId && st().events.find((e) => e.id === f.examId);
          if (ev && ev.subjectId && !f.subjectId) {
            f.subjectId = ev.subjectId;
            sh.querySelectorAll('[data-subjects] .chip').forEach((x) => x.classList.toggle('on', x.dataset.id === f.subjectId));
            fillExams();
          }
        };
        const pubIn = sh.querySelector('[data-public]');
        if (pubIn) pubIn.onchange = () => { f.public = pubIn.checked; };
        const showMsg = (t) => { msg.hidden = !t; msg.textContent = t || ''; };
        const setKind = (k) => {
          if (k === f.kind) return;
          f.kind = k; f.files = []; sh.querySelector('#nTitle').value = ''; showMsg('');
          sh.querySelectorAll('[data-seg="kind"] button').forEach((x) => x.classList.toggle('on', x.dataset.v === k));
          draw();
        };
        sh.querySelector('[data-seg="kind"]').addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) setKind(b.dataset.v); });
        /* Interaktiv: erst lesen und prüfen, dann als .punkt-Datei vormerken */
        const addStudy = (text) => {
          const doc = PL.study.parse(text);
          const file = new File([text], doc.titel.replace(/[\\/:*?"<>|]+/g, '-') + '.punkt', { type: PL.STUDY_MIME });
          file._doc = doc;
          f.files.push(file);
          // Fach aus dem Lernzettel übernehmen, wenn noch keins gewählt ist
          const sub = !f.subjectId && doc.fach && subs.find((x) => [x.name, x.short].some((n) => n.trim().toLowerCase() === doc.fach.toLowerCase()));
          if (sub) sh.querySelector(`[data-subjects] [data-id="${sub.id}"]`).click();
        };
        const addFiles = async (list) => {
          const all = Array.from(list || []);
          if (!all.length) return;
          showMsg('');
          if (f.kind === 'file' && all.every((x) => /\.punkt$/i.test(x.name))) setKind('study');
          if (f.kind === 'file') { all.forEach((x) => f.files.push(x)); draw(); return; }
          for (const x of all) {
            try {
              if (/^(image|video|audio)\/|pdf/.test(x.type)) throw new Error('Das ist kein interaktiver Lernzettel. Fotos und PDFs lädst du unter „Normal“ hoch.');
              addStudy(await x.text());
            } catch (e) { showMsg(`„${x.name}“: ${e.message}`); }
          }
          draw();
        };
        const pasteBox = sh.querySelector('#nPaste');
        sh.querySelector('[data-paste]').onclick = () => { sh.querySelector('[data-paste-field]').hidden = false; pasteBox.focus(); };
        pasteBox.oninput = () => {
          if (!pasteBox.value.trim()) { showMsg(''); return; }
          try { addStudy(pasteBox.value); pasteBox.value = ''; sh.querySelector('[data-paste-field]').hidden = true; showMsg(''); draw(); }
          catch (e) { showMsg(e.message); }
        };
        bindGuidePanel(sh);
        sh.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => sh.querySelector(`[data-in="${b.dataset.pick}"]`).click(); });
        sh.querySelector('[data-write]').onclick = () => { PL.closeSheet(); PL.textEditor({ subjectId: f.subjectId, examId: f.examId }); };
        sh.querySelectorAll('input[type=file]').forEach((inp) => { inp.onchange = () => { addFiles(inp.files); inp.value = ''; }; });
        sh.querySelectorAll('[data-drop]').forEach((drop) => {
        drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
        drop.addEventListener('dragleave', () => drop.classList.remove('over'));
        drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); addFiles(e.dataTransfer.files); });
        });
        if (opts.files && opts.files.length) addFiles(opts.files);
        picked.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; f.files.splice(Number(b.dataset.rm), 1); draw(); });
        sh.querySelector('[data-subjects]').addEventListener('click', (e) => {
          const b = e.target.closest('[data-id]'); if (!b) return;
          f.subjectId = b.dataset.id || null;
          sh.querySelectorAll('[data-subjects] .chip').forEach((x) => x.classList.toggle('on', x === b));
          fillExams();
        });
        const sel = sh.querySelector('[data-subjects] .on');
        if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
        sh.querySelector('[data-seg="mode"]').addEventListener('click', (e) => {
          const b = e.target.closest('button[data-v]'); if (!b || b.disabled) return;
          f.mode = b.dataset.v;
          sh.querySelectorAll('[data-seg="mode"] button').forEach((x) => x.classList.toggle('on', x === b));
          draw();
        });
        sh.querySelector('[data-compress]').onchange = (e) => { f.compress = e.target.checked; };
        draw();
        save.onclick = async () => {
          if (!f.files.length) return;
          save.disabled = true; msg.hidden = true;
          sh.querySelectorAll('button, input, textarea').forEach((x) => { if (x !== save && !x.closest('.sheet-head')) x.disabled = true; });
          if (cloudOk) st().settings.noteMode = f.mode;
          st().settings.compressPhotos = f.compress;
          try {
            const title = sh.querySelector('#nTitle').value.trim();
            const meta = { subjectId: f.subjectId, examId: f.examId, public: f.public, mode: f.mode, compress: f.compress };
            const busyText = (i, n) => { save.textContent = n > 1 ? `Wird gespeichert … ${i} von ${n}` : 'Wird gespeichert …'; };
            let r;
            if (f.kind === 'study') {
              r = { ok: 0, warnings: [], ids: [] };
              for (const [i, file] of f.files.entries()) {
                busyText(i + 1, f.files.length);
                const x = await F.add([file], Object.assign({}, meta, { title: (f.files.length === 1 && title) || file._doc.titel, extra: PL.study.noteExtra(file._doc) }));
                r.ok += x.ok; r.warnings.push(...x.warnings); r.ids.push(...(x.ids || []));
              }
            } else r = await F.add(f.files, Object.assign({ title }, meta), busyText);
            if (r.warnings.length) {
              PL.infoSheet(r.ok ? `${r.ok} Datei${r.ok === 1 ? '' : 'en'} gespeichert` : 'Nicht gespeichert', r.warnings);
            } else {
              PL.closeSheet();
              if (f.kind === 'study' && r.ids.length === 1) { PL.study.openNote(r.ids[0]); return; }
              PL.toast((r.ok === 1 ? 'Datei gespeichert' : `${r.ok} Dateien gespeichert`) + (f.public ? ' und für alle geteilt' : ''));
            }
          } catch (e) {
            msg.hidden = false; msg.textContent = F.err(e);
            save.disabled = false; save.textContent = 'Nochmal versuchen';
            sh.querySelectorAll('button, input, textarea').forEach((x) => { x.disabled = false; });
          }
        };
      },
    });
  };

  PL.infoSheet = function (title, lines) {
    PL.openSheet(`${PL.sheetHead(esc(title))}
      <ul class="info-list">${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      <div class="sheet-foot"><button type="button" class="btn btn-primary" data-action="close-sheet">OK</button></div>`);
  };

  /* ---------- Vorschau ---------- */
  function previewHtml(kind, t) {
    return `<div class="note-preview" data-preview data-kind="${kind}">${kind === 'img' || kind === 'text' ? '<div class="hint">Vorschau wird geladen …</div>' : `${tile(t)}`}</div>`;
  }
  function loadPreview(sh, getBlob, title) {
    const box = sh.querySelector('[data-preview]');
    if (box && box.dataset.kind === 'text') {
      getBlob().then((b) => b.text()).then((t) => {
        box.innerHTML = t.trim() ? `<p class="note-excerpt">${esc(t.slice(0, 600))}</p>` : '<div class="hint">Noch leer</div>';
      }).catch((e) => { box.innerHTML = `<div class="hint">${esc(F.err(e))}</div>`; });
      return;
    }
    if (!box || box.dataset.kind !== 'img') return;
    getBlob().then((b) => {
      const url = URL.createObjectURL(b);
      box.innerHTML = `<img src="${url}" alt="${esc(title)}">`;
      box.querySelector('img').onclick = () => PL.imageViewer(url, title);
    }).catch((e) => { box.innerHTML = `<div class="hint">${esc(F.err(e))}</div>`; });
  }
  async function openWith(getBlob, mime, title, btn) {
    const win = F.prepWindow(mime);
    const old = btn && btn.innerHTML;
    if (btn) { btn.disabled = true; btn.textContent = 'Lädt …'; }
    try { F.show(await getBlob(), title, win, mime); }
    catch (e) { if (win) win.close(); PL.toast(F.err(e)); }
    finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
  }
  async function saveWith(getBlob, title, btn) {
    const old = btn && btn.innerHTML;
    if (btn) { btn.disabled = true; btn.textContent = 'Lädt …'; }
    try { await F.save(await getBlob(), title); }
    catch (e) { PL.toast(F.err(e)); }
    finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
  }

  /* opts.save: Funktion für „Sichern“ (z. B. Fotos aus dem Chat) */
  PL.imageViewer = function (url, title, opts = {}) {
    const v = document.createElement('div');
    v.className = 'viewer';
    v.innerHTML = `<div class="viewer-bar"><span>${esc(title || '')}</span><span class="viewer-acts">${opts.save ? `<button class="icon-btn" data-save aria-label="Sichern" title="Sichern">${ic('download')}</button>` : ''}<button class="icon-btn" data-close aria-label="Schließen">${ic('x')}</button></span></div>
      <div class="viewer-body"><img src="${url}" alt="${esc(title || '')}"></div>`;
    // Geht, wie es kam: kurz ausblenden (schneller als das Einblenden), dann entfernen
    const close = () => { document.removeEventListener('keydown', onKey, true); if (v._out) return; v._out = true; v.style.pointerEvents = 'none'; v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }).onfinish = () => v.remove(); setTimeout(() => v.remove(), 400); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    v.querySelector('[data-close]').onclick = close;
    const sv = v.querySelector('[data-save]');
    if (sv) sv.onclick = async () => { sv.disabled = true; try { await opts.save(); } catch (e) { PL.toast(F.err(e)); } finally { sv.disabled = false; } };
    v.querySelector('.viewer-body').onclick = (e) => { if (e.target.tagName === 'IMG') v.classList.toggle('zoom'); else close(); };
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(v);
  };

  /* ---------- Eigene Datei ---------- */
  PL.noteSheet = function (id) {
    const note = F.note(id);
    if (!note) { PL.closeSheet(); return; }
    const sub = PL.subject(note.subjectId);
    const kind = PL.fileKind(note.mime, note.title);
    const here = F.isHere(note.id);
    const others = note.devices.filter((d) => d !== F.device.id);
    const cloudOk = F.canCloud() && F.remoteError !== 'setup';
    const shares = F.sharesOf(note);
    const reachable = here || note.cloud;
    const pub = F.isPublic(note);
    const pubOk = PL.publicAvailable() && (note.cloud || here);
    const pubHint = !F.canCloud() ? 'Melde dich dafür an'
      : F.remoteError === 'setup' || F.publicError === 'setup' ? 'Noch nicht eingerichtet (supabase/lernzettel.sql neu ausführen)'
      : pub ? 'Alle mit einem Konto in Punktlandung sehen die Datei'
      : note.cloud ? 'Alle mit einem Konto in Punktlandung können sie sehen und laden'
      : here ? `Wird dafür in die Cloud geladen (${PL.fmtBytes(note.size)})` : 'Nicht verfügbar – die Datei liegt nicht hier';
    const ex = F.exam(note);
    const html = `
      ${PL.sheetHead(esc(note.title), `${sub ? esc(sub.name) + ' · ' : ''}${ex ? esc(F.examLabel(ex)) + ' · ' : ''}${typeOfNote(note).name} · ${PL.fmtBytes(note.size)}${note.origSize ? ` (verkleinert von ${PL.fmtBytes(note.origSize)})` : ''}`)}
      ${previewHtml(kind, typeOfNote(note))}
      <div class="note-actions">
        ${PL.isTextNote(note) ? `<button type="button" class="btn" data-action="edit-text-note" data-id="${note.id}" ${reachable ? '' : 'disabled'}>${ic('edit', 'i-sm')} Bearbeiten</button>`
          : PL.isStudyNote(note) ? `<button type="button" class="btn" data-action="open-study" data-id="${note.id}" ${reachable ? '' : 'disabled'}>${ic('cards', 'i-sm')} Lernen</button>`
          : `<button type="button" class="btn" data-open ${reachable ? '' : 'disabled'}>${ic('eye', 'i-sm')} Öffnen</button>`}
        <button type="button" class="btn" data-dl ${reachable ? '' : 'disabled'}>${ic('download', 'i-sm')} ${PL.isTextNote(note) ? 'Exportieren' : 'Sichern'}</button>
        ${PL.sync.enabled ? `<button type="button" class="btn" data-share>${ic('users', 'i-sm')} An Personen${shares.length ? ` · ${shares.length}` : ''}</button>` : ''}
      </div>
      <div class="sec-title" style="margin-top:6px">Zuordnung</div>
      <div class="field-row">
        <div class="field"><label for="ntSub">Fach</label><select id="ntSub" class="select"><option value="">Ohne Fach</option>${PL.sortedSubjects().map((x) => `<option value="${x.id}" ${x.id === note.subjectId ? 'selected' : ''}>${esc(x.short)} · ${esc(x.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="ntExam">Klausur</label><select id="ntExam" class="select">${examOptionsHtml(note.subjectId, ex ? ex.id : null)}</select></div>
      </div>
      ${PL.sync.enabled ? `<div class="opt-row"><div><div class="t">${ic('globe', 'i-sm')} Für alle teilen</div><div class="d">${pubHint}</div></div>
        <label class="switch"><input type="checkbox" data-public ${pub ? 'checked' : ''} ${pubOk || pub ? '' : 'disabled'}><span></span></label></div>` : ''}
      <div class="sec-title" style="margin-top:6px">Gespeichert</div>
      <div class="opt-row"><div><div class="t">${ic('cloud', 'i-sm')} In der Cloud</div><div class="d">${!F.canCloud() ? 'Melde dich an, um online zu speichern' : F.remoteError === 'setup' ? 'Online-Speicher noch nicht eingerichtet' : !note.cloud && !F.canUpload() ? 'Cloud-Speicher für dein Konto ausgeschaltet' : note.cloud ? `Auf allen Geräten abrufbar · zählt ${PL.fmtBytes(note.size)} von deinen ${F.cfg.quotaMB} MB` : `Noch ${PL.fmtBytes(F.freeMine())} frei`}</div></div>
        <label class="switch"><input type="checkbox" data-loc="cloud" ${note.cloud ? 'checked' : ''} ${cloudOk && (note.cloud || (here && F.canUpload())) ? '' : 'disabled'}><span></span></label></div>
      <div class="opt-row"><div><div class="t">${ic('device', 'i-sm')} Auf diesem Gerät</div><div class="d">${esc(F.device.name)} · ${here ? 'auch offline verfügbar' : note.cloud ? 'aus der Cloud herunterladen' : 'nicht verfügbar'}</div></div>
        <label class="switch"><input type="checkbox" data-loc="here" ${here ? 'checked' : ''} ${here || note.cloud ? '' : 'disabled'}><span></span></label></div>
      ${others.length ? `<div class="opt-row"><div><div class="t">Auch lokal auf</div><div class="d">${others.map((d) => esc(F.deviceName(d))).join(', ')}</div></div></div>` : ''}
      <div class="auth-msg" data-msg hidden></div>
      <div class="sec-title" style="margin-top:10px">Details</div>
      <div class="field"><label for="ntTitle">Titel</label><input id="ntTitle" class="input" value="${esc(note.title)}" maxlength="80"></div>
      <div class="sheet-foot">
        <button type="button" class="btn btn-danger" data-del style="flex:0 0 auto">${ic('trash', 'i-sm')}</button>
        <button type="button" class="btn btn-primary" data-action="close-sheet">Fertig</button>
      </div>`;
    PL.openSheet(html, {
      onMount(sh) {
        const getBlob = () => F.blob(note);
        loadPreview(sh, getBlob, note.title);
        const openBtn = sh.querySelector('[data-open]');
        if (openBtn) openBtn.onclick = (e) => openWith(getBlob, note.mime, note.title, e.currentTarget);
        sh.querySelector('[data-dl]').onclick = (e) => saveWith(getBlob, note.title, e.currentTarget);
        const shareBtn = sh.querySelector('[data-share]');
        if (shareBtn) shareBtn.onclick = () => PL.shareSheet(note.id);
        const msg = sh.querySelector('[data-msg]');
        const busy = (on, text) => {
          sh.querySelectorAll('[data-loc]').forEach((x) => { x.disabled = on || x.disabled; });
          msg.hidden = !text; msg.textContent = text || ''; msg.classList.add('ok');
        };
        const doIt = async (fn, text, done) => {
          busy(true, text);
          try { await fn(); PL.noteSheet(note.id); if (done) PL.toast(done); }
          catch (e) { PL.noteSheet(note.id); setTimeout(() => { const s2 = document.querySelector('#sheet [data-msg]'); if (s2) { s2.hidden = false; s2.classList.remove('ok'); s2.textContent = F.err(e); } }, 0); }
        };
        const askDelete = () => PL.confirmSheet('Datei löschen?', `„${note.title}“ ist dann nirgends mehr gespeichert und wird endgültig gelöscht.`, 'Löschen', async () => {
          try { await F.remove(note); PL.toast('Datei gelöscht'); } catch (e) { PL.toast(F.err(e)); }
        });
        const pubIn = sh.querySelector('[data-public]');
        if (pubIn) pubIn.onchange = () => {
          const on = pubIn.checked;
          pubIn.checked = !on;
          if (!on) return doIt(() => F.unpublish(note), 'Wird beendet …', 'Nicht mehr für alle geteilt');
          doIt(async () => { if (!note.cloud) await F.setCloud(note, true); await F.publish(note); }, note.cloud ? 'Wird geteilt …' : 'Wird hochgeladen und geteilt …', 'Für alle geteilt');
        };
        sh.querySelectorAll('[data-loc]').forEach((inp) => {
          inp.onchange = () => {
            const on = inp.checked;
            inp.checked = !on;  // erst nach Erfolg umschalten
            if (inp.dataset.loc === 'here') {
              if (on) return doIt(() => F.setLocal(note, true), 'Wird heruntergeladen …', 'Auf diesem Gerät gespeichert');
              if (!note.cloud && !others.length) return askDelete();
              return doIt(() => F.setLocal(note, false), 'Wird entfernt …', 'Von diesem Gerät entfernt');
            }
            if (on) return doIt(() => F.setCloud(note, true), 'Wird hochgeladen …', 'In der Cloud gespeichert');
            const keep = here ? 'auf diesem Gerät' : others.length ? `auf ${others.map(F.deviceName).join(', ')}` : 'auf diesem Gerät (wird jetzt heruntergeladen)';
            const text = `Die Datei wird aus der Cloud gelöscht und bleibt nur ${keep} gespeichert. Das macht ${PL.fmtBytes(note.size)} frei.` + (shares.length ? ` Die Freigabe für ${shares.length} Person${shares.length === 1 ? '' : 'en'} endet.` : '') + (pub ? ' Sie ist dann auch nicht mehr für alle geteilt.' : '');
            PL.confirmSheet('Aus der Cloud nehmen?', text, 'Aus der Cloud nehmen', () => {
              PL.noteSheet(note.id);
              doIt(() => F.setCloud(note, false), 'Wird aus der Cloud genommen …', 'Nur noch lokal gespeichert');
            });
          };
        });
        sh.querySelector('#ntTitle').onchange = (e) => { const v = e.target.value.trim(); if (v && v !== note.title) { F.update(note, { title: v }); sh.querySelector('.sheet-title').textContent = v; } };
        const examSel = sh.querySelector('#ntExam');
        sh.querySelector('#ntSub').onchange = (e) => {
          const subjectId = e.target.value || null;
          const cur = F.exam(note);
          const patch = { subjectId };
          if (cur && subjectId && cur.subjectId !== subjectId) patch.examId = null;
          F.update(note, patch);
          examSel.innerHTML = examOptionsHtml(subjectId, note.examId);
        };
        examSel.onchange = () => {
          const examId = examSel.value || null;
          const ev = examId && st().events.find((x) => x.id === examId);
          const patch = { examId };
          if (ev && ev.subjectId && !note.subjectId) patch.subjectId = ev.subjectId;
          F.update(note, patch);
          if (patch.subjectId) { sh.querySelector('#ntSub').value = patch.subjectId; examSel.innerHTML = examOptionsHtml(patch.subjectId, examId); }
        };
        sh.querySelector('[data-del]').onclick = () => PL.confirmSheet('Datei löschen?', `„${note.title}“ wird ${note.cloud ? 'aus der Cloud und ' : ''}von diesem Gerät gelöscht${others.length ? ' – auf den anderen Geräten beim nächsten Abgleich' : ''}.${shares.length || pub ? ' Andere sehen sie dann auch nicht mehr.' : ''}`, 'Löschen', async () => {
          try { await F.remove(note); PL.toast('Datei gelöscht'); } catch (e) { PL.toast(F.err(e)); }
        });
      },
    });
  };

  /* ---------- Teilen ---------- */
  PL.shareSheet = function (id) {
    const note = F.note(id);
    if (!note) return;
    const S = PL.sync;
    let body;
    if (!S.user) {
      body = `<p style="margin:0 0 16px;color:var(--text-2)">Zum Teilen brauchst du ein Konto. Deine Freunde brauchen auch eins.</p>
        <div class="sheet-foot"><button type="button" class="btn btn-primary" data-action="login">Anmelden</button></div>`;
    } else if (!note.cloud) {
      body = `<p style="margin:0 0 16px;color:var(--text-2)">Geteilte Dateien laden deine Freunde aus der Cloud. Dafür muss die Datei dort gespeichert sein (${PL.fmtBytes(note.size)}, noch ${PL.fmtBytes(F.freeMine())} frei).</p>
        <div class="auth-msg" data-msg hidden></div>
        <div class="sheet-foot"><button type="button" class="btn" data-back>Zurück</button><button type="button" class="btn btn-primary" data-up ${F.isHere(note.id) ? '' : 'disabled'}>${ic('cloud', 'i-sm')} In die Cloud laden</button></div>`;
    } else {
      const shares = F.sharesOf(note);
      const friends = F.friends().filter((e) => !shares.some((s) => (s.recipient_email || '').toLowerCase() === e.toLowerCase()));
      body = `
        ${shares.length ? `<div class="sec-title">Geteilt mit</div><div class="list" style="margin-bottom:14px">${shares.map((s) => `
          <div class="row" style="padding:8px 4px"><span class="avatar">${esc((s.recipient_email || '?').charAt(0).toUpperCase())}</span>
          <span class="row-main"><span class="row-title" style="display:block">${esc(s.recipient_email)}</span><span class="row-sub" style="display:block">seit ${dateOf(s.created_at)}</span></span>
          <button type="button" class="btn btn-sm btn-ghost" data-unshare="${s.id}">Beenden</button></div>`).join('')}</div>` : ''}
        <form data-form class="field"><label for="shEmail">E-Mail deines Freundes</label>
          <div style="display:flex;gap:8px"><input id="shEmail" class="input" type="email" inputmode="email" autocomplete="off" placeholder="name@beispiel.de" style="flex:1" autofocus>
          <button type="submit" class="btn btn-primary" data-go>Teilen</button></div></form>
        ${friends.length ? `<div class="chips" style="margin:-6px 0 14px;flex-wrap:wrap">${friends.map((e) => `<button type="button" class="chip" data-friend="${esc(e)}">${ic('plus', 'i-sm')} ${esc(e)}</button>`).join('')}</div>` : ''}
        ${PL.chat && PL.chat.chats.length ? `<div class="field-label" style="margin:0 0 8px">Oder in einen Chat schicken</div>
        <div class="chips" style="flex-wrap:wrap;overflow:visible;margin-bottom:14px">${PL.chat.chats.map((c) => `<button type="button" class="chip" data-chat-to="${c.id}">${ic('chat', 'i-sm')} ${esc(PL.chat.title(c))}</button>`).join('')}</div>` : ''}
        <div class="auth-msg" data-msg hidden></div>
        <p class="hint" style="margin:0 0 14px">Deine Freunde brauchen ein Konto in Punktlandung. Geteilte Dateien zählen nur bei dir zum Speicher – sie können sie ansehen und auf ihrem Gerät speichern. Für alle teilen kannst du in den Details der Datei.</p>
        <div class="sheet-foot"><button type="button" class="btn" data-back>Fertig</button></div>`;
    }
    PL.openSheet(`${PL.sheetHead('Mit Personen teilen', esc(note.title))}${body}`, {
      onMount(sh) {
        const msg = sh.querySelector('[data-msg]');
        const show = (t, ok) => { if (!msg) return; msg.hidden = !t; msg.textContent = t || ''; msg.classList.toggle('ok', !!ok); };
        const back = sh.querySelector('[data-back]');
        if (back) back.onclick = () => PL.noteSheet(note.id);
        const up = sh.querySelector('[data-up]');
        if (up) up.onclick = async () => {
          up.disabled = true; up.textContent = 'Wird hochgeladen …';
          try { await F.setCloud(note, true); PL.shareSheet(note.id); }
          catch (e) { show(F.err(e)); up.disabled = false; up.innerHTML = `${ic('cloud', 'i-sm')} In die Cloud laden`; }
        };
        const send = async (email) => {
          const go = sh.querySelector('[data-go]');
          go.disabled = true; show('');
          try { await F.share(note, email); PL.shareSheet(note.id); PL.toast(`Mit ${email} geteilt`); }
          catch (e) { show(F.err(e)); go.disabled = false; }
        };
        const form = sh.querySelector('[data-form]');
        if (form) form.onsubmit = (e) => { e.preventDefault(); send(sh.querySelector('#shEmail').value); };
        sh.querySelectorAll('[data-friend]').forEach((b) => { b.onclick = () => send(b.dataset.friend); });
        sh.querySelectorAll('[data-chat-to]').forEach((b) => {
          b.onclick = async () => {
            b.disabled = true; show('');
            const c = PL.chat.chat(b.dataset.chatTo);
            try { await PL.chat.sendNote(b.dataset.chatTo, note); PL.toast(`An ${c ? PL.chat.title(c) : 'den Chat'} gesendet`); b.innerHTML = `${ic('check', 'i-sm')} ${esc(c ? PL.chat.title(c) : 'Chat')}`; }
            catch (e) { show(PL.chat.err(e)); b.disabled = false; }
          };
        });
        sh.querySelectorAll('[data-unshare]').forEach((b) => {
          b.onclick = async () => {
            b.disabled = true;
            try { await F.unshare(b.dataset.unshare); PL.shareSheet(note.id); PL.toast('Freigabe beendet'); }
            catch (e) { show(F.err(e)); b.disabled = false; }
          };
        });
      },
    });
  };

  /* ---------- Mit mir geteilt ---------- */
  PL.sharedSheet = function (key) {
    const item = F.sharedItem(key);
    if (!item) { PL.closeSheet(); return; }
    if (PL.feed && PL.feed.isNewShare(key)) { PL.feed.markRead('share:' + key); setTimeout(() => PL.render && PL.render(), 0); }
    const s = item.share;
    const kind = PL.fileKind(s.mime, s.title);
    const from = s.owner_name ? `${s.owner_name}${s.owner_email ? ' (' + s.owner_email + ')' : ''}` : s.owner_email || 'Freund';
    const html = `
      ${PL.sheetHead(esc(s.title || 'Datei'), `von ${esc(from)}${s.subject ? ' · ' + esc(s.subject) : ''} · ${PL.fmtBytes(s.size)}${item.isPublic ? ' · für alle geteilt' : ''}`)}
      ${s.exam_title ? `<div style="margin:-4px 0 12px">${shareExamTag(s)}</div>` : ''}
      ${previewHtml(kind, typeOfShare(s))}
      <div class="note-actions">
        <button type="button" class="btn" data-open>${ic('eye', 'i-sm')} Öffnen</button>
        <button type="button" class="btn" data-dl>${ic('download', 'i-sm')} Sichern</button>
      </div>
      ${item.isPublic && s.id && PL.admin && PL.admin.is() ? `<div class="opt-row"><div><div class="t">${ic('lock', 'i-sm')} Admin</div><div class="d">Für niemanden mehr unter „Für alle“ zeigen</div></div><button type="button" class="btn btn-sm btn-danger" data-admin-del>${ic('trash', 'i-sm')} Für alle löschen</button></div>` : ''}
      ${item.gone ? `<div class="note-warn">${ic('info', 'i-sm')}<div>Diese Datei wird nicht mehr geteilt. Du hast noch die Kopie auf diesem Gerät.</div></div>` : ''}
      <div class="opt-row"><div><div class="t">${ic('device', 'i-sm')} Auf diesem Gerät speichern</div><div class="d">Auch offline verfügbar · zählt nicht zu deinem Cloud-Speicher</div></div>
        <label class="switch"><input type="checkbox" data-here ${item.here ? 'checked' : ''} ${item.gone ? 'disabled' : ''}><span></span></label></div>
      <div class="auth-msg" data-msg hidden></div>
      <div class="sheet-foot">
        <button type="button" class="btn btn-danger" data-leave style="flex:0 0 auto" title="Aus meiner Liste entfernen">${ic('trash', 'i-sm')}</button>
        <button type="button" class="btn btn-primary" data-action="close-sheet">Fertig</button>
      </div>`;
    PL.openSheet(html, {
      onMount(sh) {
        const getBlob = () => F.sharedBlob(item);
        loadPreview(sh, getBlob, s.title);
        sh.querySelector('[data-open]').onclick = (e) => openWith(getBlob, s.mime, s.title, e.currentTarget);
        sh.querySelector('[data-dl]').onclick = (e) => saveWith(getBlob, s.title, e.currentTarget);
        sh.querySelector('[data-here]').onchange = async (e) => {
          const on = e.target.checked;
          e.target.disabled = true;
          try { await F.setSharedLocal(item, on); PL.toast(on ? 'Auf diesem Gerät gespeichert' : 'Von diesem Gerät entfernt'); PL.sharedSheet(key); }
          catch (err) { e.target.checked = !on; e.target.disabled = false; const m = sh.querySelector('[data-msg]'); m.hidden = false; m.textContent = F.err(err); }
        };
        const adminDel = sh.querySelector('[data-admin-del]');
        if (adminDel) adminDel.onclick = () => PL.admin.confirmRemove(s);
        sh.querySelector('[data-leave]').onclick =() => PL.confirmSheet('Aus deiner Liste entfernen?', `„${s.title}“ verschwindet aus „Von anderen“${item.here ? ' und von diesem Gerät' : ''}. Bei der Person, die sie geteilt hat, bleibt sie erhalten.`, 'Entfernen', async () => {
          try { await F.leaveShared(item); PL.toast('Entfernt'); } catch (err) { PL.toast(F.err(err)); }
        });
      },
    });
  };

  /* ---------- Notiz schreiben ----------
     Ganze Fläche wie ein Blatt: oben Fertig, Speicherstand und Details, darunter Fach, Titel und Text.
     Gespeichert wird von selbst kurz nach dem Tippen. Eine neue Notiz entsteht erst, wenn etwas drinsteht. */
  const fmtEdited = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    return String(iso).slice(0, 10) === PL.today() ? `heute ${time}` : `${PL.fmtDate(String(iso).slice(0, 10))}, ${time}`;
  };
  const firstLine = (t) => (String(t).split('\n').find((l) => l.trim()) || '').trim().replace(/^#+\s*/, '').slice(0, 60);
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const overlay = PL.overlay = function (cls, html) {
    const v = document.createElement('div');
    v.className = 'tn ' + cls;
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.innerHTML = html;
    document.body.appendChild(v);
    document.body.style.overflow = 'hidden';
    const back = document.activeElement;
    // Fokus bleibt im Blatt: App und Sheets dahinter sind solange nicht erreichbar
    const behind = [document.getElementById('app'), document.getElementById('sheetLayer')].filter((x) => x && !x.inert);
    behind.forEach((x) => { x.inert = true; });
    v.animate(reduceMotion() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    const scroller = v.querySelector('.tn-scroll');
    scroller.addEventListener('scroll', () => v.classList.toggle('scrolled', scroller.scrollTop > 4), { passive: true });
    v.dismiss = () => {
      if (v._out) return; v._out = true;
      v.style.pointerEvents = 'none';
      if (document.getElementById('sheetLayer').hidden) document.body.style.overflow = '';
      v.classList.add('tn-out');
      behind.forEach((x) => { x.inert = false; });
      v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }).onfinish = () => v.remove();
      setTimeout(() => v.remove(), 400);
      if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
    };
    return v;
  };

  /* Nur lesen: Notizen von anderen, aus dem Chat und Textdateien */
  PL.textViewer = function (text, title) {
    const v = overlay('tn-read', `
      <div class="tn-bar"><button type="button" class="btn btn-ghost" data-close>Schließen</button><span></span><span></span></div>
      <div class="tn-scroll"><article class="tn-page">
        <h1 class="tn-title">${esc(title || 'Notiz')}</h1>
        <div class="tn-body tn-text">${text.trim() ? esc(text) : '<span class="tn-empty">Diese Notiz ist leer.</span>'}</div>
      </article></div>`);
    v.setAttribute('aria-label', title || 'Notiz');
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const close = () => { document.removeEventListener('keydown', onKey, true); v.dismiss(); };
    v.querySelector('[data-close]').onclick = close;
    document.addEventListener('keydown', onKey, true);
    v.querySelector('[data-close]').focus({ preventScroll: true });
  };

  PL.textEditor = function (opts = {}) {
    let note = opts.id ? F.note(opts.id) : null;
    if (opts.id && !note) return;
    const s = st().settings;
    const draft = { subjectId: note ? note.subjectId : opts.subjectId || null, examId: note ? note.examId : opts.examId || null };
    const subOpts = () => `<option value="">Ohne Fach</option>${PL.sortedSubjects().map((x) => `<option value="${x.id}" ${x.id === draft.subjectId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}`;
    const subColor = () => { const x = PL.subject(draft.subjectId); return x ? x.color : 'var(--faint)'; };
    const v = overlay('tn-edit', `
      <div class="tn-bar">
        <button type="button" class="btn btn-ghost" data-close>Fertig</button>
        <span class="tn-state" data-state aria-live="polite"></span>
        <button type="button" class="icon-btn" data-more aria-label="Details: Speicherort, Klausur, Teilen" title="Details">${ic('dots')}</button>
      </div>
      <div class="tn-scroll"><div class="tn-page">
        <div class="tn-meta">
          <label class="tn-sub" style="--c:${subColor()}"><span class="dot-c"></span><select data-sub aria-label="Fach">${subOpts()}</select>${ic('chevron-down', 'i-sm')}</label>
          <span data-edited></span>
        </div>
        <div class="tn-exam" data-exam></div>
        <textarea class="tn-title" data-title rows="1" maxlength="80" placeholder="Titel" aria-label="Titel" enterkeyhint="next">${note && !note.autoTitle ? esc(note.title) : ''}</textarea>
        <textarea class="tn-body" data-body placeholder="${note ? 'Lädt …' : 'Schreib los …'}" aria-label="Text" ${note ? 'readonly' : ''}></textarea>
      </div></div>`);
    v.setAttribute('aria-label', 'Notiz');
    const $ = (q) => v.querySelector(q);
    const titleIn = $('[data-title]'), body = $('[data-body]'), state = $('[data-state]'), more = $('[data-more]'), subSel = $('[data-sub]');
    let savedText = null, savedTitle = note ? note.title : '', loaded = !note, timer = null, chain = Promise.resolve(), closed = false;

    const grow = () => { body.style.height = 'auto'; body.style.height = body.scrollHeight + 'px'; };
    const growTitle = () => { titleIn.style.height = 'auto'; titleIn.style.height = titleIn.scrollHeight + 'px'; };
    const showExam = () => { const ex = note && F.exam(note); $('[data-exam]').innerHTML = ex ? `<span class="note-exam ${ex.date < PL.today() ? 'past' : ''}">${ic('calendar', 'i-sm')}${esc(F.examLabel(ex))}</span>` : ''; };
    let lastWarn = null;
    const showState = (t, warn) => { state.textContent = t || ''; state.classList.toggle('warn', !!warn); lastWarn = warn ? t : null; };
    const showEdited = () => { $('[data-edited]').textContent = note ? 'Bearbeitet ' + fmtEdited(note.edited || note.created) : 'Neue Notiz'; };
    more.disabled = !note;
    showEdited();
    showExam();
    requestAnimationFrame(growTitle);

    if (note) {
      F.blob(note).then((b) => b.text()).then((t) => {
        if (closed) return;
        body.value = t; savedText = t; loaded = true;
        body.readOnly = false; body.placeholder = 'Schreib los …';
        grow();
      }).catch((e) => { body.placeholder = ''; showState(F.err(e), true); });
    } else {
      setTimeout(() => titleIn.focus({ preventScroll: true }), 60);
    }

    const save = () => {
      clearTimeout(timer);
      chain = chain.then(async () => {
        if (!loaded) return;
        const text = body.value;
        const title = titleIn.value.trim();
        if (!note) {
          if (!text.trim() && !title) return;
          showState('Wird gespeichert …');
          const cloudOk = F.canUpload() && F.remoteError !== 'setup';
          const r = await F.createText(text, { title: title || firstLine(text) || 'Notiz', subjectId: draft.subjectId, examId: draft.examId, mode: cloudOk ? (s.noteMode || 'both') : 'local' });
          if (r.note && !title) F.update(r.note, { autoTitle: true });
          if (!r.note) { showState(r.warnings[0] || 'Nicht gespeichert', true); return; }
          note = r.note; savedText = text; savedTitle = note.title;
          more.disabled = false;
          showEdited();
          showExam();
          showState(r.warnings.length ? 'Nur auf diesem Gerät gespeichert' : 'Gespeichert', !!r.warnings.length);
          return;
        }
        // Ohne eigenen Titel heißt die Notiz wie ihre erste Zeile (das Titelfeld bleibt dann leer)
        const newTitle = title || firstLine(text) || 'Notiz';
        if (newTitle !== note.title || !!note.autoTitle !== !title) { F.update(note, { title: newTitle, autoTitle: !title }); savedTitle = newTitle; }
        if (text !== savedText) {
          showState('Wird gespeichert …');
          const r = await F.write(note, text);
          savedText = text;
          showEdited();
          showState(r.warn ? r.warn : 'Gespeichert', !!r.warn);
        } else if (state.textContent === 'Wird gespeichert …') showState('Gespeichert');
      }).catch((e) => showState(F.err(e), true));
      return chain;
    };
    const later = () => { clearTimeout(timer); timer = setTimeout(save, 700); };

    body.addEventListener('input', () => { grow(); later(); });
    titleIn.addEventListener('input', () => { growTitle(); later(); });
    titleIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); body.focus(); body.setSelectionRange(0, 0); } });
    subSel.onchange = () => {
      draft.subjectId = subSel.value || null;
      $('.tn-sub').style.setProperty('--c', subColor());
      if (note) {
        const patch = { subjectId: draft.subjectId };
        const ex = F.exam(note);
        if (ex && draft.subjectId && ex.subjectId !== draft.subjectId) patch.examId = draft.examId = null;
        F.update(note, patch);
        showExam();
      } else if (draft.examId) {
        const ev = st().events.find((e) => e.id === draft.examId);
        if (ev && draft.subjectId && ev.subjectId !== draft.subjectId) draft.examId = null;
      }
    };

    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    };
    const close = async (then) => {
      if (closed) return;
      closed = true;
      // Neue Notiz: erst speichern; klappt das nicht, bleibt das Blatt offen, damit nichts verloren geht
      if (!note && (body.value.trim() || titleIn.value.trim())) {
        await save();
        if (!note) { closed = false; return; }
      }
      document.removeEventListener('keydown', onKey, true);
      v.dismiss();
      await save();
      PL.render();
      if (lastWarn) PL.toast(lastWarn);
      if (typeof then === 'function') then();
    };
    $('[data-close]').onclick = () => close();
    more.onclick = () => close(() => note && PL.noteSheet(note.id));
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('pagehide', () => { if (!closed) save(); }, { once: true });
  };

  /* Datei oder Notiz? (Plus auf der Dateien-Seite, Karte im Fach) */
  PL.filesAddSheet = function (opts = {}) {
    const row = (act, icon, t, d) => `<button type="button" class="lrow link" data-action="${act}" data-subject="${opts.subjectId || ''}" data-exam="${opts.examId || ''}">
      <span class="ico-tile">${ic(icon)}</span><span class="t"><b>${t}</b><span>${d}</span></span>${ic('chevron-right', 'chev')}</button>`;
    PL.openSheet(`${PL.sheetHead('Hinzufügen')}
      <div class="lst">${row('new-text-note', 'edit', 'Notiz schreiben', 'Mitschrift oder Lernstoff, direkt hier')}${row('add-note', 'upload', 'Datei hochladen', 'Foto, PDF oder andere Datei')}${row('add-study', 'cards', 'Interaktiver Lernzettel', 'Zum Lernen und Abfragen, als .punkt-Datei')}</div>`);
  };

  /* ---------- Aktionen (werden in app.js übernommen) ---------- */
  PL.extraActions = Object.assign(PL.extraActions || {}, {
    'add-note': (d) => PL.addNotesSheet({ examId: d.exam || null, subjectId: d.subject || (location.hash.startsWith('#/fach/') ? location.hash.split('/')[2] : null) }),
    'add-study': (d) => PL.addNotesSheet({ kind: 'study', examId: d.exam || null, subjectId: d.subject || null }),
    'open-note': (d) => PL.noteSheet(d.id),
    'open-shared': (d) => PL.sharedSheet(d.key),
    'storage-info': () => PL.storageSheet(),
    'notes-tab': (d) => { PL.ui.notesTab = d.v; if (d.v === 'shared' && ['public', 'text', 'study'].includes(PL.ui.notesFilter)) PL.ui.notesFilter = 'all'; PL.render(); },
    'new-text-note': (d) => { PL.closeSheet(); PL.textEditor({ subjectId: d.subject || (location.hash.startsWith('#/fach/') ? location.hash.split('/')[2] : null), examId: d.exam || null }); },
    'files-add': (d) => PL.filesAddSheet({ subjectId: d.subject || (location.hash.startsWith('#/fach/') ? location.hash.split('/')[2] : null), examId: d.exam || null }),
    'edit-text-note': (d) => { PL.closeSheet(); PL.textEditor({ id: d.id }); },
    'notes-filter': (d) => { PL.ui.notesFilter = d.v; PL.render(); },
    'notes-restore-local': () => { const n = F.restoreLocal(); PL.toast(`${n} Datei${n === 1 ? '' : 'en'} wiederhergestellt`); },
    'notes-restore-cloud': () => { const n = F.restoreCloud(); PL.toast(`${n} Datei${n === 1 ? '' : 'en'} wiederhergestellt`); },
    'notes-delete-cloud': () => PL.confirmSheet('Dateien löschen?', `${F.cloudOrphans.length} Datei(en) ohne Eintrag werden endgültig aus deiner Cloud gelöscht.`, 'Löschen', async () => {
      try { await F.deleteCloudOrphans(); PL.toast('Gelöscht'); } catch (e) { PL.toast(F.err(e)); }
    }),
  });
})();
