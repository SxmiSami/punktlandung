/* Profilbild und Status im Chat (Anwesenheit wie bei Discord)
   - Tabellen profiles und profile_avatars (supabase/profile.sql)
   - Sichtbar nur für Leute, mit denen man einen Chat teilt (prüft die Datenbank)
   - Anwesenheit: Die App meldet jede Minute „aktiv“ oder „abwesend“, beim Schließen „weg“.
     Ohne Meldung seit gut 2 Minuten gilt man als offline.
   - Bilder werden nach Versionsnummer zwischengespeichert und nur bei Änderung neu geladen. */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const C = PL.chat;
  if (!C) return;
  const S = () => PL.sync;
  const me = () => (S() && S().user ? S().user.id : null);
  const db = () => S().client;
  const changed = () => { if (PL.render) PL.render(); };

  const ONLINE_MS = 150e3;      // so lange gilt eine Meldung
  const PING_MS = 60e3;         // so oft melden
  const IDLE_MS = 10 * 60e3;    // so lange nichts getan → abwesend
  const IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const CACHE_KEY = 'pl-avatars';

  const P = PL.profile = {
    map: {},          // uid -> { mode, seen, last_seen, status_text, status_until, avatar_ver }
    img: {},          // uid -> { v, data }
    ready: false,     // Tabellen vorhanden und geladen
    error: null,      // 'setup' | null
    skew: 0,          // Serverzeit minus Gerätezeit (ms)
  };

  P.LABEL = { online: 'Online', idle: 'Abwesend', dnd: 'Bitte nicht stören', offline: 'Offline', invisible: 'Unsichtbar' };
  P.MODES = [
    { v: 'auto', p: 'online', t: 'Automatisch', d: 'Online, solange die App offen ist. Nach 10 Minuten ohne Benutzung abwesend.' },
    { v: 'idle', p: 'idle', t: 'Abwesend', d: 'Zeigt dich als abwesend, auch wenn die App offen ist.' },
    { v: 'dnd', p: 'dnd', t: 'Bitte nicht stören', d: 'Keine Hinweise auf neue Nachrichten, solange die App offen ist.' },
    { v: 'invisible', p: 'invisible', t: 'Unsichtbar', d: 'Du wirkst für alle offline, kannst aber ganz normal schreiben.' },
  ];

  /* ---------- Zwischenspeicher für Bilder ---------- */
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    Object.keys(c).forEach((k) => { if (c[k] && IMG.test(c[k].data || '')) P.img[k] = c[k]; });
  } catch (e) { /* egal */ }
  let saveT = 0;
  function saveCache() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(P.img)); }
      catch (e) { try { localStorage.removeItem(CACHE_KEY); } catch (x) { /* voll */ } }
    }, 300);
  }

  /* ---------- Abfragen ---------- */
  const now = () => Date.now() + P.skew;
  P.mine = () => P.map[me()] || { mode: 'auto', status_text: '', status_until: null, avatar_ver: 0 };
  P.myMode = () => (me() ? P.mine().mode || 'auto' : 'auto');
  P.src = function (uid) {
    const p = P.map[uid], c = P.img[uid];
    if (!c) return '';
    if (p && (!p.avatar_ver || p.avatar_ver !== c.v)) return p.avatar_ver ? c.data : '';   // neues Bild lädt noch: altes zeigen
    return c.data;
  };
  P.presence = function (uid) {
    const p = P.map[uid];
    if (!p) return null;
    if (uid === me()) {
      const m = P.myMode();
      return m === 'auto' ? 'online' : m === 'invisible' ? 'invisible' : m;
    }
    const fresh = p.seen !== 'off' && p.last_seen && now() - Date.parse(p.last_seen) < ONLINE_MS;
    if (!fresh) return 'offline';
    if (p.mode === 'dnd') return 'dnd';
    if (p.mode === 'idle' || p.seen === 'idle') return 'idle';
    return 'online';
  };
  P.statusText = function (uid) {
    const p = P.map[uid];
    if (!p || !p.status_text) return '';
    if (p.status_until && Date.parse(p.status_until) <= now()) return '';
    return p.status_text;
  };
  /* „Online · Lerne für Mathe“ */
  P.line = function (uid) {
    const st = P.presence(uid);
    if (!st) return '';
    const t = P.statusText(uid);
    return t ? `${P.LABEL[st]} · ${t}` : P.LABEL[st];
  };

  /* Rundes Bild mit Anwesenheitspunkt. opt: cls, label (für den Anfangsbuchstaben), dot (false = ohne) */
  P.dot = (st, extra = '') => (st && st !== 'offline' ? `<i class="pres pres-${st} ${extra}" aria-hidden="true"></i>` : '');
  P.av = function (uid, opt = {}) {
    const src = P.src(uid);
    const label = String(opt.label || '?');
    const st = opt.dot === false ? null : P.presence(uid);
    const dot = st === 'invisible' && uid !== me() ? '' : P.dot(st);
    const sr = st && opt.sr !== false ? `<span class="sr-only">${P.LABEL[st]}</span>` : '';
    return `<span class="chat-av ${opt.cls || ''} ${src ? 'has-img' : ''}" style="--c:${C.memberColor(uid)}">${src ? `<img src="${src}" alt="" decoding="async">` : esc(label.charAt(0).toUpperCase())}${dot}${sr}</span>`;
  };

  /* ---------- Laden ---------- */
  const setupMissing = (m) => /profiles|profile_avatars|pl_profile_|could not find the function|schema cache|does not exist/i.test(m || '');
  let busy = null, again = false, setupAt = 0;
  P.refresh = function () {
    if (!me() || !navigator.onLine) return Promise.resolve();
    // Noch nicht eingerichtet: nur alle 5 Minuten nachsehen statt bei jedem Chat-Abgleich
    if (P.error === 'setup' && Date.now() - setupAt < 5 * 60e3) return Promise.resolve();
    if (busy) { again = true; return busy; }
    const uid = me();
    busy = (async () => {
      const before = key();
      try {
        const { data, error } = await db().from('profiles').select('user_id, mode, seen, last_seen, status_text, status_until, avatar_ver');
        if (error) { if (setupMissing(error.message)) { P.error = 'setup'; P.ready = false; setupAt = Date.now(); } return; }
        if (uid !== me()) return;
        P.error = null;
        const next = {};
        (data || []).forEach((r) => { next[r.user_id] = r; });
        // Mein Eintrag fehlt noch (erste Nutzung): Standard
        if (!next[uid]) next[uid] = { user_id: uid, mode: 'auto', seen: 'off', last_seen: null, status_text: '', status_until: null, avatar_ver: 0 };
        P.map = next;
        const wasReady = P.ready;
        P.ready = true;
        await loadImages();
        if (!wasReady) ping(true);
      } catch (e) { /* offline o. Ä. – beim nächsten Mal */ }
      finally {
        busy = null;
        if (key() !== before) changed();
        if (again) { again = false; P.refresh(); }
      }
    })();
    return busy;
  };
  async function loadImages() {
    let dirty = false;
    const want = [];
    Object.values(P.map).forEach((p) => {
      const c = P.img[p.user_id];
      if (!p.avatar_ver) { if (c) { delete P.img[p.user_id]; dirty = true; } return; }
      if (!c || c.v !== p.avatar_ver) want.push(p.user_id);
    });
    if (want.length) {
      const { data, error } = await db().from('profile_avatars').select('user_id, data').in('user_id', want);
      if (!error) (data || []).forEach((r) => {
        const p = P.map[r.user_id];
        if (p && IMG.test(r.data || '')) { P.img[r.user_id] = { v: p.avatar_ver, data: r.data }; dirty = true; }
      });
    }
    if (dirty) saveCache();
  }
  /* Was gerade angezeigt wird – nur bei Änderung neu zeichnen */
  function key() {
    return JSON.stringify([P.ready, P.error, Object.keys(P.map).sort().map((u) => [u, P.presence(u), P.statusText(u), P.map[u].avatar_ver, (P.img[u] || {}).v])]);
  }

  /* Live-Änderung (Realtime, über den Chat-Kanal) */
  P.onRow = function (payload) {
    const r = payload && (payload.new && payload.new.user_id ? payload.new : null);
    if (!r) { soon(); return; }
    const before = key();
    const old = P.map[r.user_id];
    P.map[r.user_id] = Object.assign({}, old || {}, r);
    if (!old || old.avatar_ver !== r.avatar_ver) loadImages().then(() => { if (key() !== before) changed(); }, () => {});
    else if (key() !== before) changed();
  };
  let soonT = 0;
  const soon = () => { clearTimeout(soonT); soonT = setTimeout(() => P.refresh(), 400); };

  /* Ablaufende Statusmeldungen und verstummte Leute: regelmäßig neu bewerten */
  let lastKey = '';
  setInterval(() => {
    if (!P.ready || document.visibilityState !== 'visible') return;
    const k = key();
    if (k !== lastKey) { const first = !lastKey; lastKey = k; if (!first) changed(); }
    if (!C.live) P.refresh();   // ohne Realtime: selbst nachsehen
  }, 30e3);

  /* ---------- Eigene Anwesenheit melden ---------- */
  let sent = 'off', sentAt = 0, lastInput = Date.now(), token = '';
  const wanted = () => (document.visibilityState !== 'visible' ? 'idle' : Date.now() - lastInput > IDLE_MS ? 'idle' : 'active');
  function ping(force) {
    if (!me() || !P.ready || !navigator.onLine) return;
    const s = wanted();
    if (!force && s === sent && Date.now() - sentAt < PING_MS - 3000) return;
    sent = s; sentAt = Date.now();
    const t0 = Date.now();
    db().rpc('pl_profile_ping', { state: s }).then(({ data, error }) => {
      if (error) { if (setupMissing(error.message)) { P.ready = false; P.error = 'setup'; } return; }
      const srv = Date.parse(data);
      if (srv) P.skew = srv - (t0 + Date.now()) / 2;
    }, () => {});
  }
  setInterval(() => ping(false), 15e3);
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => document.addEventListener(ev, () => {
    lastInput = Date.now();
    if (sent === 'idle' && document.visibilityState === 'visible') ping(true);
  }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') lastInput = Date.now();
    ping(true);
  });
  /* Beim Schließen: sofort „weg“ – muss auch ohne laufendes Skript ankommen (keepalive) */
  window.addEventListener('pagehide', () => {
    const cfg = window.PL_CONFIG || {};
    if (!me() || !P.ready || !token || !cfg.supabaseUrl) return;
    try {
      fetch(cfg.supabaseUrl + '/rest/v1/rpc/pl_profile_ping', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: 'Bearer ' + token },
        body: JSON.stringify({ state: 'off' }),
      });
      sent = 'off';
    } catch (e) { /* egal */ }
  });

  /* ---------- Speichern ---------- */
  P.err = function (e) {
    const m = (e && (e.message || e.error_description || e.error)) || String(e || '');
    if (/pl_avatar_slow/.test(m)) return 'Nicht so schnell – warte ein paar Sekunden und versuch es nochmal.';
    if (setupMissing(m)) return 'Profilbilder sind noch nicht eingerichtet (supabase/profile.sql in Supabase ausführen).';
    if (/profile_avatars_data_check|check constraint/i.test(m)) return 'Das Bild ist zu groß. Versuch ein anderes.';
    return C.err(e);
  };
  P.saveStatus = async function (mode, text, until) {
    const { error } = await db().rpc('pl_profile_status', { mode, status_text: text || '', status_until: until || null });
    if (error) throw error;
    const mine = P.map[me()] = Object.assign({}, P.mine(), { user_id: me(), mode, status_text: (text || '').trim().slice(0, 60), status_until: text ? until || null : null });
    if (mode === 'invisible') mine.seen = 'off';
    changed();
    ping(true);
  };
  P.saveAvatar = async function (data) {
    const { data: v, error } = await db().rpc('pl_profile_avatar', { data: data || '' });
    if (error) throw error;
    P.map[me()] = Object.assign({}, P.mine(), { user_id: me(), avatar_ver: v || 0 });
    if (v && data) P.img[me()] = { v, data }; else delete P.img[me()];
    saveCache();
    changed();
  };

  /* ---------- Start / Abmelden ---------- */
  if (!C.available()) return;
  S().client.auth.onAuthStateChange((event, session) => {
    token = session ? session.access_token : '';
    setTimeout(() => {
      if (!session) { P.map = {}; P.ready = false; P.error = null; sent = 'off'; }
      // Laden übernimmt der Chat (nach jedem C.refresh)
    }, 0);
  });
  window.addEventListener('online', () => ping(true));
})();
