/* Chat – Reaktionen mit Emojis (wie bei WhatsApp: eine pro Person und Nachricht)
   - Tabelle chat_reactions, geschrieben nur über pl_chat_react (supabase/chat.sql, Abschnitt 8)
   - Fehlt die Tabelle noch, bleibt R.ready false und im Chat ist nichts davon zu sehen
   - Handy/iPad: Nachricht gedrückt halten. Maus: Smiley neben der Nachricht. */
(function () {
  const esc = PL.esc, ic = PL.icon;
  const C = PL.chat;
  const S = () => PL.sync;
  const me = () => (S().user ? S().user.id : null);
  const db = () => S().client;
  const changed = () => { if (PL.render) PL.render(); };

  const R = C.react = { ready: false, map: {} };   // map: Nachricht -> [{ user_id, emoji }] (älteste zuerst)
  const touched = {};     // Nachricht -> Zeitpunkt der letzten Änderung (Abruf darf Neueres nicht überschreiben)
  const want = {};        // Nachricht -> zuletzt gewünschtes eigenes Emoji, solange gesendet wird

  const isEmoji = (e) => typeof e === 'string' && e.length <= 32 && /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u.test(e) && !/[A-Za-z<>&"']/.test(e);
  const mineOf = (id) => ((R.map[id] || []).find((r) => r.user_id === me()) || {}).emoji || '';

  function put(id, uid, emoji) {
    const list = (R.map[id] || []).filter((r) => r.user_id !== uid);
    if (emoji) list.push({ user_id: uid, emoji });
    if (list.length) R.map[id] = list; else delete R.map[id];
    touched[id] = Date.now();
  }

  /* ---------- Laden und live ---------- */
  R.load = async function (ids) {
    ids = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    if (!ids.length && R.ready) return;
    const t0 = Date.now(), uid = me();
    let res;
    // Ohne Nachrichten trotzdem kurz nachsehen, ob die Tabelle schon da ist
    try { res = await db().from('chat_reactions').select('message_id, user_id, emoji').in('message_id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']).order('created_at'); } catch (e) { return; }
    if (res.error || uid !== me()) return;
    R.ready = true;
    const by = {};
    (res.data || []).forEach((r) => { (by[r.message_id] = by[r.message_id] || []).push({ user_id: r.user_id, emoji: r.emoji }); });
    ids.forEach((id) => {
      if (id in want || (touched[id] || 0) >= t0) return;
      if (by[id]) R.map[id] = by[id]; else delete R.map[id];
    });
    connect();
  };
  /* Eigener Kanal: Solange die Tabelle fehlt, darf das die Nachrichten nicht stören */
  let channel = null;
  function connect() {
    if (channel || !me()) return;
    const on = (p) => {
      const del = p.eventType === 'DELETE', r = del ? p.old : p.new;
      if (!r || !r.message_id || !r.user_id) return;
      if (r.user_id === me() && r.message_id in want) return;   // Echo eines Zwischenstands
      put(r.message_id, r.user_id, del ? '' : r.emoji);
      changed();
    };
    channel = db().channel('pl-chat-react-' + me())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_reactions' }, on)
      .subscribe();
  }
  R.reset = function () {
    if (channel) { try { db().removeChannel(channel); } catch (e) { /* egal */ } }
    channel = null; R.ready = false; R.map = {};
    [touched, want].forEach((o) => Object.keys(o).forEach((k) => delete o[k]));
    closeBar();
  };
  R.forget = (id) => { delete R.map[id]; delete touched[id]; };

  /* Sofort zeigen, dann speichern. Wer schnell umentscheidet: nur der letzte Stand zählt. */
  R.set = async function (id, emoji) {
    const before = mineOf(id);
    if (emoji === before) return;
    const busy = id in want;
    want[id] = emoji;
    put(id, me(), emoji); changed();
    if (emoji) remember(emoji);
    if (busy) return;
    let saved = before;
    try {
      while (want[id] !== saved) {
        const next = want[id];
        const { error } = await db().rpc('pl_chat_react', { msg: id, emoji: next });
        if (error) throw error;
        saved = next;
      }
      delete want[id];
    } catch (e) {
      if (!(id in want)) return;   // inzwischen abgemeldet
      delete want[id];
      put(id, me(), saved); changed();
      PL.toast(C.err(e));
    }
  };

  /* ---------- Anzeige an der Nachricht ---------- */
  const can = (m) => R.ready && m && m.kind !== 'system' && !m.pending && !m.failed;
  const shown = (id) => (R.map[id] || []).filter((r) => isEmoji(r.emoji));
  function groups(list) {
    const g = new Map();
    list.forEach((r) => g.set(r.emoji, (g.get(r.emoji) || 0) + 1));
    return [...g].sort((a, b) => b[1] - a[1]);
  }
  const people = (n) => `${n} ${n === 1 ? 'Reaktion' : 'Reaktionen'}`;
  R.pill = function (m) {
    const list = shown(m.id);
    if (!list.length) return '';
    const g = groups(list);
    const mine = mineOf(m.id);
    return `<button type="button" class="rx-pill${mine ? ' me' : ''}" data-rx-pill="${esc(g.map((x) => x.join('')).join(' '))}" data-action="chat-rx-who" data-chat="${m.chat_id}" data-id="${m.id}" aria-label="${people(list.length)}: ${esc(g.map((x) => x[0]).join(' '))}, ansehen">${g.slice(0, 4).map(([e]) => `<span class="rx-e">${esc(e)}</span>`).join('')}${list.length > 1 ? `<span class="rx-n">${list.length}</span>` : ''}</button>`;
  };
  R.button = (m) => (can(m) ? `<button type="button" class="rx-add" data-action="chat-rx-bar" data-chat="${m.chat_id}" data-id="${m.id}" aria-label="Reagieren" title="Reagieren">${ic('smile')}</button>` : '');

  /* Neue oder geänderte Reaktionen kurz aufpoppen lassen (nach dem Austausch der Nachrichten) */
  R.state = (box) => new Map([...box.querySelectorAll('[data-msg]')].map((x) => { const p = x.querySelector('[data-rx-pill]'); return [x.dataset.msg, p ? p.dataset.rxPill : '']; }));
  R.pop = function (box, old) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.querySelectorAll('[data-rx-pill]').forEach((p) => {
      const id = p.closest('[data-msg]').dataset.msg;
      if (!old.has(id) || old.get(id) === p.dataset.rxPill) return;
      p.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }],
        { duration: calm ? 160 : 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    });
  };

  /* ---------- Schnellauswahl über der Nachricht ---------- */
  const QUICK = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
  let bar = null, barFrom = null;
  function closeBar(focusBack) {
    if (!bar) return;
    bar.remove(); bar = null;
    if (focusBack && barFrom) { const b = document.querySelector(`.rx-add[data-id="${barFrom}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  const findMsg = (chatId, id) => (C.msgs[chatId] || []).find((m) => m.id === id);
  const eBtn = (e, mine) => `<button type="button" class="rx-btn${e === mine ? ' on' : ''}" data-e="${esc(e)}" aria-label="Mit ${esc(e)} reagieren" aria-pressed="${e === mine}">${esc(e)}</button>`;

  R.open = function (chatId, id, keyboard) {
    closeBar();
    const m = findMsg(chatId, id), el = document.querySelector(`[data-msg="${id}"] .bubble`);
    if (!can(m) || !el) return;
    const mine = mineOf(id);
    // Eigenes, selteneres Emoji steht mit in der Leiste, damit man es wieder wegnehmen kann
    const list = mine && !QUICK.includes(mine) ? QUICK.slice(0, 5).concat(mine) : QUICK;
    const text = m.kind === 'text' && !C.gifOf(m) && !C.taskOf(m) && navigator.clipboard;
    barFrom = id;
    bar = document.createElement('div');
    bar.className = 'rx-layer';
    bar.innerHTML = `<div class="rx-pop" role="dialog" aria-label="Reagieren"><div class="rx-bar">${list.map((e) => eBtn(e, mine)).join('')}<button type="button" class="rx-btn rx-more" data-more aria-label="Mehr Emojis">${ic('plus')}</button></div>
      ${text ? '<button type="button" class="rx-copy" data-copy>Text kopieren</button>' : ''}</div>`;
    document.body.appendChild(bar);
    const pop = bar.firstElementChild, r = el.getBoundingClientRect();
    const w = pop.offsetWidth, h = pop.offsetHeight, vw = window.innerWidth;
    const vv = window.visualViewport, top = vv ? vv.offsetTop : 0, bottom = top + (vv ? vv.height : window.innerHeight);
    const own = m.sender === me();
    const x = Math.max(8, Math.min(vw - w - 8, own ? r.right - w : r.left));
    const above = r.top - h - 8 >= top + 56;
    const y = above ? r.top - h - 8 : Math.max(top + 8, Math.min(bottom - h - 8, r.bottom + 8));
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
    pop.style.transformOrigin = `${own ? '100%' : '0'} ${above ? '100%' : '0'}`;
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-e]');
      if (b) { closeBar(keyboard); R.set(id, b.dataset.e === mineOf(id) ? '' : b.dataset.e); return; }
      if (e.target.closest('[data-more]')) { closeBar(); allSheet(id); return; }
      if (e.target.closest('[data-copy]')) { navigator.clipboard.writeText(m.body).then(() => PL.toast('Kopiert'), () => PL.toast('Kopieren ging nicht')); closeBar(keyboard); return; }
      if (e.target === bar) closeBar();
    });
    bar.addEventListener('contextmenu', (e) => e.preventDefault());
    if (keyboard) pop.querySelector('button').focus({ preventScroll: true });
  };
  document.addEventListener('keydown', (e) => {
    if (!bar) return;
    if (e.key === 'Escape') { e.stopPropagation(); closeBar(true); return; }
    const btns = [...bar.querySelectorAll('button')], i = btns.indexOf(document.activeElement);
    const step = e.key === 'ArrowRight' || (e.key === 'Tab' && !e.shiftKey) ? 1 : e.key === 'ArrowLeft' || e.key === 'Tab' ? -1 : 0;
    if (step) { e.preventDefault(); btns[(i + step + btns.length) % btns.length].focus(); }
  }, true);
  window.addEventListener('hashchange', () => closeBar());
  window.addEventListener('resize', () => closeBar());

  /* ---------- Alle Emojis ---------- */
  const ALL = [
    ['Gesichter', '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😋 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🫡 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😌 😔 😪 😴 😷 🤒 🤕 🤢 🤮 🥵 🥶 😵 🤯 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 😦 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 🤬 😈 💀 💩 🤡 👻 👽 🤖'],
    ['Hände und Leute', '👍 👎 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 ✋ 👏 🙌 🫶 🤝 🙏 💪 ✍️ 👀 🧠 🤷 🤦 🙋 🙈 🙉 🙊 💃 🕺 🏃'],
    ['Herzen und Zeichen', '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 💕 💯 🔥 ✨ ⭐ 💥 💫 💤 ✅ ❌ ❗ ❓ ⚠️ 🎉 🎊 🎈 🎁 🏆 🥇'],
    ['Schule und Alltag', '📚 📖 📝 ✏️ 📐 🧮 🔬 🧪 💻 📱 ⏰ 📅 🎒 🎓 🏫 🚌 🚲 ⚽ 🏀 🏐 🎮 🎵 🎧 🎨 📷 💡 💰 🚀'],
    ['Essen und Natur', '☕ 🧋 🥤 🍕 🍔 🍟 🌮 🍝 🍣 🍦 🍩 🍪 🎂 🍫 🍿 🍎 🍉 🍓 🐶 🐱 🐻 🦊 🐸 🐵 🦄 🐢 🌸 🌻 🍀 🌈 ☀️ 🌧️ ❄️'],
  ].map(([t, s]) => [t, s.split(' ')]);
  const RECENT = 'pl-emoji-recent';
  const recent = () => { try { return (JSON.parse(localStorage.getItem(RECENT)) || []).filter(isEmoji).slice(0, 16); } catch (e) { return []; } };
  function remember(e) { try { localStorage.setItem(RECENT, JSON.stringify([e].concat(recent().filter((x) => x !== e)).slice(0, 16))); } catch (x) { /* egal */ } }

  function allSheet(id) {
    const mine = mineOf(id), last = recent();
    PL.openSheet(`${PL.sheetHead('Reagieren')}
      ${(last.length ? [['Zuletzt benutzt', last]] : []).concat(ALL).map(([t, l]) => `<div class="sec-title">${t}</div><div class="rx-grid">${l.map((e) => eBtn(e, mine)).join('')}</div>`).join('')}`, {
      onMount(sh) {
        sh.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => { PL.closeSheet(); R.set(id, b.dataset.e === mineOf(id) ? '' : b.dataset.e); }; });
      },
    });
  }

  /* ---------- Wer hat wie reagiert? ---------- */
  function whoSheet(chatId, id) {
    const list = shown(id);
    if (!list.length) return;
    const uid = me();
    const rows = list.slice().sort((a, b) => (b.user_id === uid) - (a.user_id === uid));
    const av = (u) => { const label = u === uid ? C.myName() : C.nameOf(chatId, u); return PL.profile ? PL.profile.av(u, { cls: 'sm', label }) : `<span class="chat-av sm" style="--c:${C.memberColor(u)}">${esc(label.charAt(0).toUpperCase())}</span>`; };
    const m = findMsg(chatId, id);
    PL.openSheet(`${PL.sheetHead(people(list.length))}
      <div class="list">${rows.map((r) => {
        const self = r.user_id === uid;
        return `<${self ? 'button type="button" data-rm' : 'div'} class="row ${self ? 'row-click' : ''} member-row">${av(r.user_id)}
          <span class="row-main"><span class="row-title" style="display:block">${esc(C.nameOf(chatId, r.user_id))}</span>${self ? '<span class="row-sub" style="display:block">Antippen zum Entfernen</span>' : ''}</span><span class="rx-big">${esc(r.emoji)}</span></${self ? 'button' : 'div'}>`;
      }).join('')}</div>
      ${can(m) ? `<div class="sheet-foot"><button type="button" class="btn" data-other>${ic('smile', 'i-sm')} ${mineOf(id) ? 'Anderes Emoji' : 'Auch reagieren'}</button></div>` : ''}`, {
      onMount(sh) {
        const rm = sh.querySelector('[data-rm]'), other = sh.querySelector('[data-other]');
        if (rm) rm.onclick = () => { PL.closeSheet(); R.set(id, ''); };
        if (other) other.onclick = () => allSheet(id);
      },
    });
  }

  /* ---------- Gedrückt halten (Finger, Stift) ---------- */
  let swallow = 0;   // der Klick beim Loslassen gehört noch zum Halten
  document.addEventListener('click', (e) => {
    if (Date.now() < swallow) { e.preventDefault(); e.stopPropagation(); }
    swallow = 0;
  }, true);
  R.bindHold = function (sc, chatId) {
    let timer = null, x = 0, y = 0, finger = false;
    const stop = () => { clearTimeout(timer); timer = null; };
    sc.addEventListener('pointerdown', (e) => {
      stop();
      finger = e.pointerType !== 'mouse';
      const el = e.target.closest('.bubble'), row = el && el.closest('[data-msg]');
      if (!finger || !e.isPrimary || !row) return;
      x = e.clientX; y = e.clientY;
      const id = row.dataset.msg;
      timer = setTimeout(() => {
        timer = null;
        if (!can(findMsg(chatId, id))) return;
        swallow = Infinity;
        const up = () => { swallow = Date.now() + 250; ['pointerup', 'pointercancel'].forEach((t) => window.removeEventListener(t, up, true)); };
        ['pointerup', 'pointercancel'].forEach((t) => window.addEventListener(t, up, true));
        if (navigator.vibrate) { try { navigator.vibrate(10); } catch (err) { /* egal */ } }
        R.open(chatId, id);
      }, 420);
    });
    sc.addEventListener('pointermove', (e) => { if (timer && Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
    ['pointerup', 'pointercancel', 'scroll'].forEach((t) => sc.addEventListener(t, stop, { passive: true }));
    // Android öffnet sonst bei Links und Bildern sein eigenes Menü
    sc.addEventListener('contextmenu', (e) => { if (finger && R.ready && e.target.closest('.bubble')) e.preventDefault(); });
  };

  PL.extraActions = Object.assign(PL.extraActions || {}, {
    'chat-rx-bar': (d) => R.open(d.chat, d.id, true),
    'chat-rx-who': (d) => whoSheet(d.chat, d.id),
  });
})();
