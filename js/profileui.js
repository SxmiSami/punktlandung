/* Profilbild und Status – Ansichten und Dialoge (Daten in profile.js) */
(function () {
  const P = PL.profile;
  const C = PL.chat;
  if (!P || !C) return;
  const esc = PL.esc, ic = PL.icon;
  const S = () => PL.sync;
  const me = () => (S() && S().user ? S().user.id : null);
  const usable = () => !!(C.available() && me());

  /* ---------- Bausteine ---------- */
  /* Eigenes Bild oben in der Chat-Liste: öffnet „Dein Status“ */
  P.meBtn = function () {
    if (!usable() || !P.ready) return '';
    const st = P.presence(me());
    return `<button type="button" class="icon-btn me-btn" data-action="status-sheet" aria-label="Dein Status: ${esc(P.LABEL[st] || 'Online')}" title="Dein Status">${P.av(me(), { cls: 'xs', label: C.myName(), sr: false })}</button>`;
  };

  /* Großes Bild mit Name, Anwesenheit und Statusmeldung (Profil einer Person) */
  P.personTop = function (uid, name) {
    if (!P.ready) return '';
    const st = P.presence(uid);
    const text = P.statusText(uid);
    return `<div class="person-top">
      ${P.av(uid, { cls: 'xl', label: name, sr: false })}
      <b>${esc(name)}</b>
      <span class="person-pres">${esc(P.LABEL[st] || '')}</span>
      ${text ? `<p class="person-status">${esc(text)}</p>` : ''}
    </div>`;
  };

  /* Profil einer anderen Person (aus einer Gruppe oder den Kontakten heraus) */
  P.personSheet = function (uid, chatId) {
    if (uid === me()) { P.statusSheet(); return; }
    const contact = PL.state.contacts.find((c) => c.id === uid);
    const m = (C.members[chatId] || []).find((x) => x.user_id === uid)
      || Object.values(C.members).flat().find((x) => x.user_id === uid)
      || (contact && { user_id: uid, email: contact.email, name: contact.name });
    if (!m) return;
    const name = contact ? C.contactName(contact) : (m.name || '').trim() || String(m.email || '').split('@')[0] || 'Freund';
    const direct = C.directWith(uid);
    PL.openSheet(`${PL.sheetHead('Profil')}
      ${P.ready ? P.personTop(uid, name) : `<div class="person-top"><b>${esc(name)}</b></div>`}
      <div class="cd-kv person-kv"><span>E-Mail</span><b>${esc(m.email || '–')}</b></div>
      <div class="auth-msg" data-msg hidden></div>
      <div class="sheet-foot">
        ${contact ? `<button type="button" class="btn btn-danger" data-uncontact>Aus Kontakten entfernen</button>`
          : `<button type="button" class="btn" data-contact>${ic('plus', 'i-sm')} Als Kontakt speichern</button>`}
        <button type="button" class="btn btn-primary" data-dm>${ic('chat', 'i-sm')} ${direct ? 'Zum Einzelchat' : 'Nachricht schreiben'}</button>
      </div>`, {
      onMount(sh) {
        const b = sh.querySelector('[data-dm]');
        b.onclick = async () => {
          b.disabled = true;
          try { const id = await C.openDirect(uid, m.email); PL.closeSheet(); location.hash = '#/chat/' + id; }
          catch (e) { const msg = sh.querySelector('[data-msg]'); msg.hidden = false; msg.textContent = C.err(e); b.disabled = false; }
        };
        const add = sh.querySelector('[data-contact]');
        if (add) add.onclick = () => { C.addContact(uid, m.email, m.name); PL.closeSheet(); PL.toast(`${name} ist jetzt in deinen Kontakten`); PL.render(); };
        const rm = sh.querySelector('[data-uncontact]');
        if (rm) rm.onclick = () => {
          PL.confirmSheet(`${name} entfernen?`,
            `${name} verschwindet aus deinen Kontakten und wird nicht wieder automatisch hinzugefügt. In gemeinsamen Gruppen und Chats siehst du ${name} weiterhin.`,
            'Entfernen', () => { C.removeContact(uid); PL.toast('Aus Kontakten entfernt'); PL.render(); });
        };
      },
    });
  };

  /* ---------- Dein Status ---------- */
  const SUGGEST = ['Lerne für eine Klausur', 'In der Bibliothek', 'Mache Hausaufgaben', 'Krank', 'Im Urlaub'];
  const HOURS = (h) => new Date(Date.now() + h * 3600e3).toISOString();
  const tonight = () => { const d = new Date(); d.setHours(23, 59, 59, 0); return d.toISOString(); };
  const timeOf = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

  P.statusSheet = function () {
    if (!usable()) { PL.authSheet('login'); return; }
    if (P.error === 'setup') { PL.toast(P.err(new Error('profiles'))); return; }
    const cur = P.mine();
    const f = { mode: cur.mode || 'auto', text: P.statusText(me()), until: 'never' };
    const keep = f.text && cur.status_until ? cur.status_until : null;
    if (keep) f.until = 'keep';
    const UNTIL = [['never', 'Nie'], ['1h', '1 Std.'], ['4h', '4 Std.'], ['today', 'Heute']];
    PL.openSheet(`${PL.sheetHead('Dein Status', 'Sehen alle, mit denen du einen Chat hast')}
      <div class="pres-list" role="radiogroup" aria-label="Anwesenheit">${P.MODES.map((x) => `
        <button type="button" class="pres-opt" role="radio" data-mode="${x.v}">
          <span class="pres-ic">${P.dot(x.p, 'inl')}</span>
          <span class="pres-txt"><b>${x.t}</b><span>${x.d}</span></span>
          ${ic('check', 'pres-check')}
        </button>`).join('')}</div>
      <div class="field" style="margin-top:18px"><label for="stText">Statusmeldung</label>
        <div class="status-in"><input id="stText" class="input" maxlength="60" placeholder="Was machst du gerade?" autocomplete="off" value="${esc(f.text)}">
        <button type="button" class="icon-btn" data-clear aria-label="Statusmeldung leeren">${ic('x', 'i-sm')}</button></div></div>
      <div class="chips" data-suggest style="flex-wrap:wrap;overflow:visible;margin:-4px 0 14px">${SUGGEST.map((t) => `<button type="button" class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="opt-row status-until" data-until-row><div><div class="t">Meldung löschen</div><div class="d" data-until-d></div></div>
        <div class="seg" data-until>${UNTIL.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="auth-msg" data-msg hidden></div>
      <div class="sheet-foot"><button type="button" class="btn btn-primary" data-save>Speichern</button></div>`, {
      onMount(sh) {
        const input = sh.querySelector('#stText');
        const msg = sh.querySelector('[data-msg]');
        const draw = () => {
          sh.querySelectorAll('[data-mode]').forEach((b) => { const on = b.dataset.mode === f.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
          sh.querySelectorAll('[data-until] button').forEach((b) => b.classList.toggle('on', b.dataset.v === f.until));
          const has = !!input.value.trim();
          sh.querySelector('[data-clear]').hidden = !has;
          const row = sh.querySelector('[data-until-row]');
          row.classList.toggle('off', !has); row.inert = !has;
          sh.querySelector('[data-until-d]').textContent = f.until === 'keep' ? `Läuft um ${timeOf(keep)} ab` : 'Danach steht nur noch deine Anwesenheit da';
          sh.querySelectorAll('[data-suggest] .chip').forEach((b) => b.classList.toggle('on', b.dataset.t === input.value.trim()));
        };
        const list = sh.querySelector('.pres-list');
        list.addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) { f.mode = b.dataset.mode; draw(); } });
        // Pfeiltasten wie bei Radio-Knöpfen
        list.addEventListener('keydown', (e) => {
          if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
          e.preventDefault();
          const i = P.MODES.findIndex((x) => x.v === f.mode);
          const n = (i + (/Up|Left/.test(e.key) ? -1 : 1) + P.MODES.length) % P.MODES.length;
          f.mode = P.MODES[n].v; draw();
          list.querySelector(`[data-mode="${f.mode}"]`).focus();
        });
        input.addEventListener('input', draw);
        sh.querySelector('[data-clear]').onclick = () => { input.value = ''; draw(); input.focus(); };
        sh.querySelector('[data-suggest]').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) { input.value = b.dataset.t; draw(); } });
        sh.querySelector('[data-until]').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { f.until = b.dataset.v; draw(); } });
        const save = sh.querySelector('[data-save]');
        save.onclick = async () => {
          const text = input.value.trim();
          const until = !text ? null : f.until === '1h' ? HOURS(1) : f.until === '4h' ? HOURS(4) : f.until === 'today' ? tonight() : f.until === 'keep' ? keep : null;
          save.disabled = true; save.textContent = 'Wird gespeichert …'; msg.hidden = true;
          try { await P.saveStatus(f.mode, text, until); PL.closeSheet(); PL.toast('Status gespeichert'); }
          catch (e) { msg.hidden = false; msg.textContent = P.err(e); save.disabled = false; save.textContent = 'Speichern'; }
        };
        draw();
      },
    });
  };

  /* ---------- Profilbild wählen und zuschneiden ---------- */
  P.pickAvatar = function () {
    if (!usable()) { PL.authSheet('login'); return; }
    if (P.error === 'setup') { PL.toast(P.err(new Error('profiles'))); return; }
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => { const file = inp.files && inp.files[0]; if (file) P.cropSheet(file); };
    inp.click();
  };

  /* Bild laden, Ausrichtung übernehmen (EXIF) und auf höchstens 1600 px verkleinern */
  async function loadImage(file) {
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      src = await new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = () => rej(new Error('img'));
        img.src = URL.createObjectURL(file);
      });
    }
    const w = src.width || src.naturalWidth, h = src.height || src.naturalHeight;
    if (!w || !h) throw new Error('img');
    const k = Math.min(1, 1600 / Math.max(w, h));
    const cv = document.createElement('canvas');
    cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
    if (src.close) src.close();
    return cv;
  }

  P.cropSheet = async function (file) {
    if (!/^image\//.test(file.type || 'image/')) { PL.toast('Das ist kein Bild.'); return; }
    let cv;
    try { cv = await loadImage(file); }
    catch (e) { PL.toast('Dieses Bild kann dein Browser nicht öffnen. Versuch ein JPEG oder PNG.'); return; }
    PL.openSheet(`${PL.sheetHead('Profilbild')}
      <div class="crop" data-noswipe>
        <div class="crop-stage" data-stage tabindex="0" role="group" aria-label="Bildausschnitt. Ziehen zum Verschieben, Plus und Minus zum Zoomen."></div>
      </div>
      <label class="crop-zoom">${ic('image', 'i-sm')}<input type="range" min="1" max="4" step="0.01" value="1" data-zoom aria-label="Zoom">${ic('image')}</label>
      <p class="hint crop-hint">Ziehen zum Verschieben, mit zwei Fingern oder dem Regler zoomen. Sehen nur Leute, mit denen du einen Chat hast.</p>
      <div class="auth-msg" data-msg hidden></div>
      <div class="sheet-foot"><button type="button" class="btn btn-primary" data-save>Als Profilbild speichern</button></div>`, {
      onMount(sh) {
        const stage = sh.querySelector('[data-stage]');
        const zoomIn = sh.querySelector('[data-zoom]');
        const msg = sh.querySelector('[data-msg]');
        stage.appendChild(cv);
        const W = cv.width, H = cv.height;
        let size = stage.clientWidth || 280;
        let z = 1, x = 0, y = 0;   // Zoom (1 = Kreis gerade gefüllt), Verschiebung der Bildmitte in px
        const base = () => size / Math.min(W, H);
        const lim = (zz) => ({ x: Math.max(0, (W * base() * zz - size) / 2), y: Math.max(0, (H * base() * zz - size) / 2) });
        // Über den Rand hinaus nur gedämpft (Gummiband), beim Loslassen zurück
        const band = (v, m) => (Math.abs(v) <= m ? v : Math.sign(v) * (m + (Math.abs(v) - m) * 0.25));
        const clampAll = () => { const l = lim(z); x = Math.max(-l.x, Math.min(l.x, x)); y = Math.max(-l.y, Math.min(l.y, y)); };
        const draw = (soft) => {
          const l = lim(z), s = base() * z;
          cv.style.transition = soft ? 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)' : 'none';
          cv.style.width = W + 'px'; cv.style.height = H + 'px';
          cv.style.transform = `translate(-50%, -50%) translate(${band(x, l.x)}px, ${band(y, l.y)}px) scale(${s})`;
          zoomIn.value = String(z);
        };
        const setZoom = (nz, cx = 0, cy = 0) => {
          nz = Math.max(1, Math.min(4, nz));
          // um den Punkt (cx, cy) relativ zur Mitte zoomen
          x = cx - (cx - x) * (nz / z); y = cy - (cy - y) * (nz / z);
          z = nz;
        };
        draw();
        const ro = new ResizeObserver(() => {
          if (!stage.isConnected) { ro.disconnect(); return; }
          const n = stage.clientWidth; if (n && n !== size) { x *= n / size; y *= n / size; size = n; clampAll(); draw(); }
        });
        ro.observe(stage);

        const pts = new Map();
        let last = null;
        const centerOf = () => { const r = stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
        const snap = () => { const a = [...pts.values()]; if (!a.length) return null; const mx = a.reduce((s, p) => s + p.x, 0) / a.length, my = a.reduce((s, p) => s + p.y, 0) / a.length; return { mx, my, d: a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0, n: a.length }; };
        stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = snap(); stage.classList.add('grab'); });
        stage.addEventListener('pointermove', (e) => {
          if (!pts.has(e.pointerId)) return;
          pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const cur = snap();
          if (!last || cur.n !== last.n) { last = cur; return; }
          x += cur.mx - last.mx; y += cur.my - last.my;
          if (cur.n > 1 && last.d) { const c = centerOf(); setZoom(z * (cur.d / last.d), cur.mx - c.x, cur.my - c.y); }
          last = cur;
          draw();
        });
        const up = (e) => { pts.delete(e.pointerId); last = snap(); if (!pts.size) { stage.classList.remove('grab'); clampAll(); draw(true); } };
        stage.addEventListener('pointerup', up);
        stage.addEventListener('pointercancel', up);
        stage.addEventListener('wheel', (e) => {
          e.preventDefault();
          const c = centerOf();
          setZoom(z * Math.exp(-e.deltaY * 0.0015), e.clientX - c.x, e.clientY - c.y);
          clampAll(); draw();
        }, { passive: false });
        stage.addEventListener('keydown', (e) => {
          const step = e.shiftKey ? 40 : 10;
          const k = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
          if (k) { x += k[0]; y += k[1]; }
          else if (e.key === '+' || e.key === '=') setZoom(z * 1.15);
          else if (e.key === '-') setZoom(z / 1.15);
          else return;
          e.preventDefault(); clampAll(); draw(true);
        });
        zoomIn.addEventListener('input', () => { setZoom(Number(zoomIn.value)); clampAll(); draw(); });

        const save = sh.querySelector('[data-save]');
        save.onclick = async () => {
          clampAll();
          const s = base() * z, side = size / s;
          const sx = W / 2 - x / s - side / 2, sy = H / 2 - y / s - side / 2;
          const out = document.createElement('canvas');
          out.width = out.height = 256;
          const g = out.getContext('2d');
          g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);   // durchsichtige PNGs nicht schwarz
          g.imageSmoothingQuality = 'high';
          g.drawImage(cv, sx, sy, side, side, 0, 0, 256, 256);
          let data = out.toDataURL('image/jpeg', 0.86);
          if (data.length > 75000) data = out.toDataURL('image/jpeg', 0.7);
          save.disabled = true; save.textContent = 'Wird gespeichert …'; msg.hidden = true;
          try { await P.saveAvatar(data); PL.closeSheet(); PL.toast('Profilbild gespeichert'); }
          catch (e) { msg.hidden = false; msg.textContent = P.err(e); save.disabled = false; save.textContent = 'Als Profilbild speichern'; }
        };
      },
    });
  };

  P.removeAvatar = function () {
    PL.confirmSheet('Profilbild entfernen?', 'Statt des Bildes steht wieder dein Anfangsbuchstabe.', 'Entfernen', async () => {
      try { await P.saveAvatar(''); PL.toast('Profilbild entfernt'); } catch (e) { PL.toast(P.err(e)); }
    });
  };

  /* ---------- Einstellungen → Profil & Darstellung ---------- */
  PL.profileCard = function () {
    if (!C.available()) return '';
    if (!me()) {
      return `<section class="card"><div class="opt-row"><div><div class="t">Profilbild und Status</div><div class="d">Mit einem Konto sehen deine Chat-Partner dein Bild und ob du gerade online bist.</div></div><button class="btn btn-sm" data-action="login">Anmelden</button></div></section>`;
    }
    if (P.error === 'setup') {
      return `<div class="note-warn">${ic('alert', 'i-sm')}<div><b>Profilbilder sind noch nicht eingerichtet.</b> Einmal <code>supabase/profile.sql</code> in Supabase im SQL Editor ausführen (siehe SYNC-EINRICHTEN.md, Schritt 6). Danach die App neu laden.</div></div>`;
    }
    if (!P.ready) return `<section class="card"><p class="hint" style="margin:0">Profil wird geladen …</p></section>`;
    const has = !!P.src(me());
    const st = P.presence(me());
    const mode = P.MODES.find((x) => x.v === P.myMode()) || P.MODES[0];
    const text = P.statusText(me());
    const until = text && P.mine().status_until ? ` · bis ${timeOf(P.mine().status_until)}` : '';
    return `<section class="card prof-card">
      <div class="prof-top">
        <button type="button" class="prof-av" data-action="avatar-pick" aria-label="${has ? 'Profilbild ändern' : 'Profilbild wählen'}">${P.av(me(), { cls: 'xl', label: C.myName(), dot: false })}<span class="prof-cam">${ic('camera', 'i-sm')}</span></button>
        <div class="prof-txt">
          <b>${esc(C.myName())}</b>
          <span>${esc((S().user || {}).email || '')}</span>
          <div class="prof-btns"><button type="button" class="btn btn-sm" data-action="avatar-pick">${has ? 'Bild ändern' : 'Bild wählen'}</button>${has ? `<button type="button" class="btn btn-sm btn-ghost" data-action="avatar-remove">Entfernen</button>` : ''}</div>
        </div>
      </div>
      <button type="button" class="opt-row prof-status" data-action="status-sheet">
        <span class="pres-ic">${P.dot(st, 'inl')}</span>
        <div><div class="t">${esc(mode.t === 'Automatisch' ? 'Online · automatisch' : mode.t)}</div><div class="d">${text ? esc(text + until) : 'Keine Statusmeldung'}</div></div>
        ${ic('chevron-right', 'i-sm')}
      </button>
      <p class="hint" style="margin:10px 0 0">Bild, Anwesenheit und Statusmeldung sehen nur Leute, mit denen du einen Chat hast.</p>
    </section>`;
  };

  /* ---------- Aktionen (werden in app.js übernommen) ---------- */
  PL.extraActions = Object.assign(PL.extraActions || {}, {
    'status-sheet': () => P.statusSheet(),
    'avatar-pick': () => P.pickAvatar(),
    'avatar-remove': () => P.removeAvatar(),
    'person': (d) => P.personSheet(d.uid, d.chat),
  });
})();
