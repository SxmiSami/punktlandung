/* Willkommen im Stories-Stil (aus dev/onboarding, Entwürfe „Graphit“ und „Nativ“; DESIGN.md)
   Vier Folien mit lebenden App-Ausschnitten, Fortschrittsbalken oben, unten genau zwei Knöpfe:
   „Konto erstellen“ (Registrieren → danach Fächer einrichten) und „Anmelden“ (Daten aus dem Konto holen).
   Angemeldet mit leerem Konto (z. B. nach „Alles löschen“): „Fächer einrichten“ und „Abmelden“.
   Ist der Online-Speicher nicht erreichbar, heißen die Knöpfe „Loslegen“ und „Backup importieren“.
   Bedienung: Tippen rechts/links, Wischen, gedrückt halten pausiert, Pfeiltasten, Leertaste, Pause-Knopf.
   Hell = Nativ, Dunkel = Graphit, Farben aus den App-Tokens (Marker). Klassen mit Präfix ob-. */
(function () {
  const esc = PL.esc;
  const EO = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const EIO = 'cubic-bezier(0.77, 0, 0.175, 1)';
  const DUR = 6500;
  const Q = new URLSearchParams(location.search);
  const still = Q.has('still');   // Standbild für Prüfungen: ohne Intro, angehalten, Endzustand
  const reduce = () => still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let settle = false;   // nach Neuzeichnen: Ausschnitt gleich im Endzustand zeigen, nicht neu abspielen
  const T = (ms) => (reduce() || settle ? 0 : ms);           // Dauer von Bewegungen
  const W = (ms) => (still || settle ? 0 : ms);              // Wartezeiten der Abfolge (bleiben bei weniger Bewegung)
  let isPaused = () => false;                                // wird von der Steuerung gesetzt
  /* Warten, das nur ungepausierte Zeit zählt (Pause-Knopf, Halten, Formular offen, Tab im Hintergrund) */
  const sleep = (ms) => new Promise((res) => {
    let left = W(ms);
    if (!left) { setTimeout(res, 0); return; }
    let last = performance.now();
    const tick = (now) => {
      if (!isPaused()) left -= now - last;
      last = now;
      if (left <= 0) res(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Linien-Icons (Lucide-Formen), eine Strichstärke */
  const P = {
    cal: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
    file: '<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5M15.5 13h-7M15.5 17h-7"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    pause: '<path d="M8.5 5v14M15.5 5v14"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>',
    prev: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
  };
  const ic = (k) => `<svg class="ob-ic" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
  const MARK = '<svg class="ob-mark" viewBox="0 0 32 32" aria-hidden="true"><path class="arc" d="M4 25 C 7 9, 21 4, 26.5 17"/><circle class="pt" cx="26.5" cy="25.5" r="3.6"/></svg>';

  /* Beispielfächer in den Farben aus der App (nur für die Ausschnitte) */
  const S = {
    M: ['M', '#3B82F6', 'Mathe'], D: ['D', '#EF4444', 'Deutsch'], E: ['E', '#EAB308', 'Englisch'], BI: ['BI', '#22C55E', 'Biologie'],
    PH: ['PH', '#8B5CF6', 'Physik'], CH: ['CH', '#14B8A6', 'Chemie'], IF: ['IF', '#06B6D4', 'Informatik'], GE: ['GE', '#D946EF', 'Geschichte'],
    EK: ['EK', '#F97316', 'Erdkunde'], SW: ['SW', '#84CC16', 'Sowi'], PA: ['PA', '#EC4899', 'Pädagogik'], KU: ['KU', '#64748B', 'Kunst'],
  };
  const code = (k) => `<span class="ob-code" style="--c:${S[k][1]}">${S[k][0]}</span>`;

  /* Zählwerk mit zwei Ziffernreihen, damit jede Ziffer den kürzeren Weg rollt */
  const odo = (v) => [...v].map((c) => (/\d/.test(c)
    ? `<span class="dg"><span class="st" data-p="${+c + 10}" style="transform:translateY(-${+c + 10}em)">${[...'01234567890123456789'].map((d) => `<span>${d}</span>`).join('')}</span></span>`
    : `<span class="sep">${c}</span>`)).join('');
  function setOdo(el, v) {
    const st = $$('.st', el); let k = 0;
    el.setAttribute('aria-label', v);
    [...v].forEach((c) => {
      if (!/\d/.test(c)) return;
      const s = st[k++], cur = +s.dataset.p, delta = ((+c - (cur % 10)) + 15) % 10 - 5, np = cur + delta;
      s.dataset.p = np; s.style.transform = `translateY(-${np}em)`;
    });
  }
  function tween(el, from, to, ms, alive) {
    if (reduce()) { el.textContent = to; return; }
    const t0 = performance.now();
    const f = (now) => {
      if (!alive()) return;
      const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  /* Weniger Bewegung: dieselbe Abfolge, aber nur Überblenden (200 ms), keine Wege */
  const show = (el, kf, ms, extra = {}) => {
    if (reduce() && !still && !settle) return el.animate(kf.map((k) => ({ opacity: k.opacity == null ? 1 : k.opacity })), { duration: 200, easing: EO, fill: 'forwards', delay: extra.delay ? 60 : 0 });
    return el.animate(kf, { duration: T(ms), easing: EO, fill: 'forwards', ...extra, delay: extra.delay ? T(extra.delay) : 0 });
  };

  /* ================================================================ App-Ausschnitte */
  const chip = ([k, g]) => `<span class="ob-chip">${code(k)}${S[k][2]}<b>${g}</b></span>`;
  const ROWS = [
    [['M', 13], ['D', 12], ['E', 14], ['BI', 11], ['GE', 13], ['PH', 12]],
    [['CH', 10], ['IF', 14], ['EK', 12], ['SW', 13], ['PA', 11], ['KU', 15]],
    [['E', 12], ['BI', 13], ['M', 11], ['D', 14], ['IF', 12], ['GE', 10]],
  ];
  const VG = [
    { /* 1 · Live-Schnitt: neue Note kommt rein, der Schnitt rollt von 1,9 auf 1,8 */
      html: () => `<div class="ob-vg ob-vg1" role="img" aria-label="Beispiel: Abiturschnitt mit neuer Note">
        <div class="ob-band" aria-hidden="true">${ROWS.map((r, i) => `<div class="ob-row ${i === 1 ? 'rev' : i === 2 ? 'slow' : ''}">${r.concat(r).map(chip).join('')}</div>`).join('')}</div>
        <div class="ob-card ob-newg" aria-hidden="true">${code('M')}<span class="t"><b>Mathe LK</b><span>Klausur · Q2.1</span></span><span class="pts">13</span></div>
        <div class="ob-card ob-score" aria-hidden="true">
          <div class="lbl"><span class="ob-live"></span>Abiturschnitt</div>
          <span class="delta">+10 in Block I</span>
          <div class="big"><span class="ob-odo">${odo('1,9')}</span></div>
          <div class="blocks"><span>Block I <b class="num b1">452</b> / 600</span><span>Block II <b class="num">225</b> / 300</span></div>
        </div>
      </div>`,
      async play(el, alive) {
        $$('.ob-row', el).forEach((r, i) => r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T(700), delay: T(i * 120), easing: EO, fill: 'backwards' }));
        await sleep(1300); if (!alive()) return;
        const g = $('.ob-newg', el);
        show(g, [{ opacity: 0, transform: 'translateY(-14px) scale(.96)' }, { opacity: 1, transform: 'none' }], 460);
        await sleep(1200); if (!alive()) return;
        show(g, [{ opacity: 1, transform: 'none' }, { offset: 0.35, opacity: 1 }, { opacity: 0, transform: 'translateY(56px) scale(.94)' }], 320);
        await sleep(220); if (!alive()) return;
        setOdo($('.ob-odo', el), '1,8');
        tween($('.b1', el), 452, 462, 620, alive);
        show($('.delta', el), [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], 360);
      },
    },
    { /* 2 · Ziel-Rechner: Wunschschnitt von 1,8 auf 1,5, die Zielmarke wandert mit */
      html: () => `<div class="ob-vg ob-vg2" role="img" aria-label="Beispiel: Wunschschnitt 1,5 einstellen, 46 Punkte fehlen noch">
        <div class="ob-card" aria-hidden="true">
          <div class="ob-wish"><span class="lbl">Wunschschnitt</span>
            <span class="ob-step"><span class="b minus">${ic('minus')}</span><span class="v"><span class="ob-odo w">${odo('1,8')}</span></span><span class="b">${ic('plus')}</span></span>
          </div>
          <div class="ob-rows">
            <div class="ob-kv"><span>Deine Punkte</span><b>687</b></div>
            <div class="ob-kv"><span>Nötig für <span class="num tw">1,8</span></span><b class="need-n">679</b></div>
            <div class="ob-kv"><span>Fehlen noch</span><b class="gap"><span class="ob-swap"><span class="a">schon erreicht</span><span class="nx"><span class="gap-n num">0</span> Punkte</span></span></b></div>
          </div>
          <div class="ob-meter"><span class="fill"></span><span class="need-wrap"><span class="need"></span></span></div>
          <div class="ob-scale"><span>600</span><span>750</span><span>900</span></div>
          <div class="ob-legend"><span><i></i>Stand</span><span><i class="n"></i>Ziel</span></div>
        </div>
      </div>`,
      async play(el, alive) {
        const steps = [['1,7', 697], ['1,6', 715], ['1,5', 733]];
        const minus = $('.minus', el), need = $('.need-n', el), gapN = $('.gap-n', el), mark = $('.need-wrap', el);
        let prevNeed = 679, prevGap = 0;
        await sleep(1100);
        for (let i = 0; i < steps.length; i++) {
          if (!alive()) return;
          const [w, n] = steps[i];
          minus.classList.add('press');
          setTimeout(() => minus.classList.remove('press'), T(170));
          setOdo($('.w', el), w);
          $('.tw', el).textContent = w;
          tween(need, prevNeed, n, 520, alive);
          tween(gapN, prevGap, n - 687, 520, alive);
          mark.style.transform = `translateX(${((n - 600) / 300) * 100}%)`;
          if (i === 0) {
            show($('.ob-swap .a', el), [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], 220);
            show($('.ob-swap .nx', el), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 320, { delay: T(80) });
          }
          prevNeed = n; prevGap = n - 687;
          await sleep(780);
        }
      },
    },
    { /* 3 · Untis: Raumänderung, Ausfall und EVA laufen ein */
      html: () => `<div class="ob-vg ob-vg3" role="img" aria-label="Beispiel: Stundenplan von heute, aktuelle Stunde Mathe LK, dazu Raumänderung, Ausfall und EVA aus Untis">
        <div class="ob-card" aria-hidden="true">
          <div class="hd"><b>Heute</b><span class="sync"><span class="ob-live"></span>Untis · gerade aktualisiert</span></div>
          <div class="ob-les now"><span class="tm"><b>08:00</b><br>1–2</span>${code('M')}<span class="nm"><b>Mathe LK</b><span>Raum A112</span></span><span class="ob-tag live">Jetzt</span><span class="ob-nowbar"><i></i></span></div>
          <div class="ob-les r-d"><span class="tm">09:50<br>3–4</span>${code('D')}<span class="nm"><b>Deutsch</b><span class="room"><s class="old">B204</s><em>A018</em></span></span><span class="ob-tag warn">Raum</span></div>
          <div class="ob-les r-ph"><span class="tm">11:40<br>5</span>${code('PH')}<span class="nm"><b>Physik</b><span>Raum C015</span></span><span class="ob-tag bad">Entfällt</span></div>
          <div class="ob-les r-e"><span class="tm">12:30<br>6</span>${code('E')}<span class="nm"><b>Englisch</b><span>Raum A207</span></span><span class="ob-tag neu">EVA</span></div>
          <div class="ob-les"><span class="tm">13:30<br>7–8</span>${code('BI')}<span class="nm"><b>Biologie LK</b><span>Raum N03</span></span><span></span></div>
        </div>
      </div>`,
      async play(el, alive) {
        $$('.ob-les', el).forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: T(420), delay: T(140 + i * 50), easing: EO, fill: 'backwards' }));
        const old = $('.r-d .old', el);
        old.style.textDecoration = 'none';
        await sleep(1500); if (!alive()) return;
        old.style.textDecoration = '';
        show($('.r-d em', el), [{ opacity: 0, transform: 'translateX(-4px)' }, { opacity: 1, transform: 'none' }], 320);
        show($('.r-d .ob-tag', el), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 300);
        await sleep(650); if (!alive()) return;
        $('.r-ph', el).classList.add('off');
        show($('.r-ph .ob-tag', el), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 300);
        await sleep(650); if (!alive()) return;
        show($('.r-e .ob-tag', el), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], 300);
      },
    },
    { /* 4 · Alles an einem Ort: Hausaufgabe abhaken, eine Nachricht kommt an */
      html: () => `<div class="ob-vg ob-vg4" role="img" aria-label="Beispiel: Als Nächstes mit Klausur, Hausaufgabe, Lernzettel und Chat">
        <div class="ob-card" aria-hidden="true">
          <div class="hd"><b>Als Nächstes</b><span class="muted">7 Tage</span></div>
          <div class="ob-it"><span class="ico">${ic('cal')}</span><span class="t"><b>Klausur Biologie</b><span>Mo, 7. Dez · 3.–4. Stunde</span></span><span class="r">in 4 Tagen</span></div>
          <div class="ob-it hw"><span class="box">${ic('check')}</span><span class="t"><b>Essay zu Brave New World</b><span>Englisch · bis morgen</span></span><span class="r"></span></div>
          <div class="ob-it"><span class="ico">${ic('file')}</span><span class="t"><b>Lernzettel Integralrechnung</b><span>Mathe · PDF, 3 Seiten</span></span><span class="r">geteilt</span></div>
          <div class="ob-it chat"><span class="ico">${ic('chat')}</span><span class="t"><b>Stufenchat Q2</b><span class="ob-swap"><span class="a">Jonas: Morgen 7. Stunde frei?</span><span class="nx">Lena: Danke für den Lernzettel</span></span></span><span class="ob-badge">1</span></div>
        </div>
      </div>`,
      async play(el, alive) {
        $$('.ob-it', el).forEach((r, i) => r.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: T(420), delay: T(140 + i * 60), easing: EO, fill: 'backwards' }));
        await sleep(1500); if (!alive()) return;
        $('.hw', el).classList.add('done');
        await sleep(1000); if (!alive()) return;
        show($('.chat .a', el), [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], 220);
        show($('.chat .nx', el), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 320, { delay: T(80) });
        show($('.chat .ob-badge', el), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 280, { delay: T(120) });
      },
    },
  ];
  const SLIDES = [
    { h: 'Dein Abischnitt, live bei jeder Note', p: 'Block I, Block II und doppelt gewertete Leistungskurse, gerechnet nach den echten Regeln' },
    { h: 'Sieh, was dir zum Wunschschnitt fehlt', p: 'Stell 1,5 ein und du weißt, wie viele Punkte du noch brauchst' },
    { h: 'Ausfälle und Raumänderungen direkt aus Untis', p: 'Stundenplan, Klausuren und Hausaufgaben kommen von selbst in die App' },
    { h: 'Klausuren und Aufgaben an einem Ort', p: 'Kostenlos, auch offline, auf iPhone, iPad und PC' },
  ];
  const N = SLIDES.length;

  /* ================================================================ Aufbau */
  function actionsHtml() {
    const sync = PL.sync || {};
    if (sync.loading) return `<span role="status" class="ob-status"><button class="ob-btn ob-btn-1" disabled>Deine Daten werden geladen …</button></span><span class="ob-btn-gap"></span>`;
    if (!sync.enabled) {
      // Online-Speicher nicht erreichbar (z. B. erster Start ohne Netz): trotzdem loslegen können
      return `<button class="ob-btn ob-btn-1" data-action="setup">Loslegen</button><button class="ob-btn ob-btn-2" data-action="import">Backup importieren</button>`;
    }
    if (sync.user) {
      // Schon angemeldet, aber das Konto ist leer (z. B. nach „Alles löschen“): nicht erneut anmelden lassen,
      // sondern gleich einrichten – oder abmelden, um ein anderes Konto zu nehmen
      return `<button class="ob-btn ob-btn-1" data-action="setup">Fächer einrichten</button><button class="ob-btn ob-btn-2" data-action="logout">Abmelden</button>`;
    }
    return `<button class="ob-btn ob-btn-1" data-action="signup">Konto erstellen</button><button class="ob-btn ob-btn-2" data-action="login">Anmelden</button>`;
  }
  PL.views.welcome = function () {
    queueMicrotask(mount);
    return `<div class="ob ${state.introStarted || still ? '' : 'intro'}" style="--dur:${DUR}ms" ${(PL.sync || {}).loading ? 'aria-busy="true"' : ''}>
      <header class="ob-top">
        <div class="ob-prog" aria-hidden="true">${SLIDES.map(() => '<span class="ob-seg"><i></i></span>').join('')}</div>
        <div class="ob-brandrow">
          <span class="ob-brand">${MARK}<span>Punktlandung</span></span>
          <span class="sp"></span>
          <button type="button" class="ob-ctl nav" data-go="-1" aria-label="Vorherige Folie">${ic('prev')}</button>
          <button type="button" class="ob-ctl nav" data-go="1" aria-label="Nächste Folie">${ic('next')}</button>
          <button type="button" class="ob-ctl pause" aria-label="Pausieren">${ic('pause')}</button>
        </div>
      </header>
      <section class="ob-slides" aria-roledescription="Karussell" aria-label="Was Punktlandung kann" aria-live="off">
        ${SLIDES.map((s, i) => `<div class="ob-slide" role="group" aria-roledescription="Folie" aria-label="${i + 1} von ${N}" ${i ? 'hidden' : ''}>
          <div class="ob-copy"><h1 class="ob-h">${esc(s.h)}</h1><p class="ob-p">${esc(s.p)}</p></div>
          <div class="ob-stage"><div class="ob-panel"></div></div>
        </div>`).join('')}
      </section>
      <footer class="ob-actions">${actionsHtml()}</footer>
    </div>`;
  };

  /* ================================================================ Ablauf */
  const state = { cur: 0, introStarted: false, introDone: false, paused: false, elapsed: 0 };
  let ctl = null;   // Steuerung der gerade sichtbaren Willkommensseite

  function mount() {
    const root = document.querySelector('#main .ob');
    if (!root || root._ob) return;
    root._ob = true;
    if (ctl) ctl.stop();
    ctl = control(root);
  }

  function control(root) {
    const slides = $$('.ob-slide', root);
    const segs = $$('.ob-seg', root);
    const pauseBtn = $('.pause', root);
    const sheetLayer = document.getElementById('sheetLayer');
    let cur = -1, token = 0, held = false, hiddenTab = document.hidden, alive = true, focusHeld = false;
    const live = $('.ob-slides', root);
    const sheetOpen = () => sheetLayer && !sheetLayer.hidden;
    const pausedNow = () => state.paused || held || hiddenTab || sheetOpen() || focusHeld;
    isPaused = () => alive && pausedNow();
    /* Pause gilt für den Balken (CSS), das Notenband (CSS) und die Abläufe im Ausschnitt (WAAPI, sleep) */
    const sync = () => {
      const p = pausedNow();
      root.classList.toggle('paused', p);
      if (p) live.setAttribute('aria-live', 'polite');
      const panel = cur >= 0 ? $('.ob-panel', slides[cur]) : null;
      if (panel) panel.getAnimations({ subtree: true }).forEach((a) => { if (a.playState !== 'finished') { if (p) a.pause(); else a.play(); } });
    };
    const setPaused = (v) => {
      state.paused = v; sync();
      pauseBtn.innerHTML = ic(v ? 'play' : 'pause');
      pauseBtn.setAttribute('aria-label', v ? 'Abspielen' : 'Pausieren');
    };

    function progress(i, resumeAt = 0) {
      segs.forEach((s, k) => { s.classList.remove('run'); s.classList.toggle('done', k < i); s.firstElementChild.style.animationDelay = ''; });
      void segs[i].offsetWidth;   // Füllung neu starten
      if (resumeAt > 0) segs[i].firstElementChild.style.animationDelay = `-${Math.min(resumeAt, DUR - 50)}ms`;
      segs[i].classList.add('run');
    }
    /* Wechsel: Überblenden mit 14 px Versatz in Richtung des Wechsels (Signatur aus „Graphit“).
       Immer nur ein Übergang: andere Folien sofort weg, die neue liegt oben. */
    function transition(from, to, dir) {
      to.getAnimations({ subtree: true }).forEach((a) => { if (!a.effect || !a.effect.target.closest('.ob-panel')) a.cancel(); });
      slides.forEach((sl) => {
        if (sl === from || sl === to) return;
        sl.getAnimations().forEach((a) => a.cancel());
        sl.hidden = true; sl.style.zIndex = '';
      });
      to.hidden = false; to.style.zIndex = '2';
      if (!from) return;
      from.style.zIndex = '1';
      from.getAnimations().forEach((a) => a.cancel());
      const hide = () => { if (from !== slides[cur]) { from.hidden = true; from.style.zIndex = ''; } };
      if (reduce()) {   // erst aus, dann ein: nie zwei Überschriften gleichzeitig lesbar
        from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: EO }).onfinish = hide;
        to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 60, easing: EO, fill: 'backwards' });
        return;
      }
      from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: EO }).onfinish = hide;
      [...$('.ob-copy', to).children].forEach((c, k) => c.animate([{ opacity: 0, transform: `translateX(${dir * 14}px)` }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 90 + k * 50, easing: EO, fill: 'backwards' }));
      $('.ob-stage', to).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, delay: 160, easing: EO, fill: 'backwards' });
    }
    /* App-Ausschnitt in den freien Platz einpassen (zoom wird nie animiert) */
    function fit(slide) {
      const stage = $('.ob-stage', slide), vg = $('.ob-vg', slide);
      if (!stage || !vg) return;
      const prev = vg.style.zoom;
      vg.style.zoom = 1;
      const cs = getComputedStyle(stage);
      const max = parseFloat(getComputedStyle(root).getPropertyValue('--vg-max')) || 1;
      const aw = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ah = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const z = Math.max(0.6, Math.min(max, aw / vg.offsetWidth, ah / vg.offsetHeight)).toFixed(3);
      vg.style.zoom = z === prev ? prev : z;
    }
    function go(n, dir = 1, opts = {}) {
      if (!state.introDone && !opts.fromIntro) { skipIntro(); return; }   // Tippen während des Intros beendet es
      // Ansagen nur, wenn die Person selbst wechselt oder pausiert hat (WAI-ARIA-Karussell), nicht beim automatischen Lauf
      live.setAttribute('aria-live', opts.user || pausedNow() ? 'polite' : 'off');
      n = (n + N) % N;
      const from = cur >= 0 ? slides[cur] : null;
      if (from === slides[n]) return;
      const my = ++token;
      cur = n; state.cur = n; state.elapsed = 0;
      settle = !!opts.settle;
      const panel = $('.ob-panel', slides[n]);
      panel.innerHTML = VG[n].html();
      slides[n].hidden = false;   // erst sichtbar, dann messen – versteckt misst die Folie 0 px
      fit(slides[n]);
      transition(from, slides[n], dir);
      slides.forEach((s, k) => s.setAttribute('aria-hidden', String(k !== n)));
      progress(n, opts.resumeAt || 0);
      const done = VG[n].play($('.ob-vg', panel), () => alive && my === token);
      if (settle) Promise.resolve(done).finally(() => { if (my === token) settle = false; });
      sync();
    }

    const onEnd = (e) => { if (e.animationName === 'obFill' && e.target.parentElement === segs[cur]) go(cur + 1, 1); };
    const onResize = () => { if (cur >= 0) fit(slides[cur]); };
    const onVis = () => { hiddenTab = document.hidden; sync(); };
    const onKey = (e) => {
      if (sheetOpen()) return;
      if (e.key === 'ArrowRight') go(cur + 1, 1, { user: true });
      else if (e.key === 'ArrowLeft') go(cur - 1, -1, { user: true });
      else if (e.key === ' ' && !/^(A|BUTTON|INPUT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); setPaused(!state.paused); }
    };
    const sheetObs = sheetLayer ? new MutationObserver(sync) : null;
    if (sheetObs) sheetObs.observe(sheetLayer, { attributes: true, attributeFilter: ['hidden'] });
    root.addEventListener('animationend', onEnd);
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    addEventListener('keydown', onKey);
    pauseBtn.addEventListener('click', () => setPaused(!state.paused));
    $$('[data-go]', root).forEach((b) => b.addEventListener('click', () => go(cur + +b.dataset.go, +b.dataset.go, { user: true })));
    if (document.fonts) document.fonts.ready.then(() => { if (alive && cur >= 0) fit(slides[cur]); });

    /* Tippen, Wischen, Halten: auf der ganzen Fläche außer Knöpfen. Mit Zeigerfang, damit Loslassen auch außerhalb zählt. */
    let down = null, holdT = 0;
    root.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('a, button')) return;
      down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
      try { root.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
      holdT = setTimeout(() => { held = true; sync(); }, 260);
    });
    const end = (e) => {
      if (!down || (e.pointerId != null && e.pointerId !== down.id)) return;
      clearTimeout(holdT);
      const dx = e.clientX - down.x, dy = e.clientY - down.y, dt = performance.now() - down.t;
      const wasHeld = held;
      held = false; down = null; sync();
      if (e.type !== 'pointerup') return;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, { user: true });
      if (Math.abs(dx) > 24 && Math.abs(dx) / dt > 0.5 && Math.abs(dx) > Math.abs(dy)) return go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, { user: true });
      if (wasHeld || Math.hypot(dx, dy) > 10) return;
      const r = root.getBoundingClientRect();
      if (e.clientX - r.left < r.width * 0.3) go(cur - 1, -1, { user: true }); else go(cur + 1, 1, { user: true });
    };
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('lostpointercapture', end);
    root.addEventListener('contextmenu', (e) => { if (held) e.preventDefault(); });
    root.addEventListener('focusin', (e) => { if (e.target.matches && e.target.matches(':focus-visible')) { focusHeld = true; sync(); } });
    root.addEventListener('focusout', (e) => { if (!e.relatedTarget || !root.contains(e.relatedTarget)) { focusHeld = false; sync(); } });

    /* Intro überspringen: Marke an ihren Platz, Folie 1 sofort */
    let introAnims = [];
    function skipIntro() {
      if (state.introDone) return;
      introAnims.forEach((a) => a.cancel());
      introAnims = [];
      root.classList.remove('intro');
      state.introDone = true;
      go(state.cur || 0, 1, { fromIntro: true });
    }
    /* Start: beim ersten Öffnen steht die Marke kurz in der Mitte, Bogen und Landepunkt erscheinen, dann rückt sie an ihren Platz */
    async function intro() {
      const brand = $('.ob-brand', root);
      if (!state.introStarted && !reduce()) {
        state.introStarted = true;
        const arc = $('.arc', brand), pt = $('.pt', brand);
        const r = brand.getBoundingClientRect();
        const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
        const at = `translate(${dx}px, ${dy}px) scale(1.6)`;
        introAnims.push(brand.animate([{ transform: at, opacity: 0 }, { transform: at, opacity: 1 }], { duration: 360, easing: EO, fill: 'forwards' }));
        introAnims.push(arc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 120, easing: EO, fill: 'backwards' }));
        pt.style.transformOrigin = '26.5px 25.5px';
        introAnims.push(pt.animate([{ transform: 'translateY(-9px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 420, easing: EO, fill: 'backwards' }));
        await new Promise((res) => setTimeout(res, 1150));
        if (!alive || state.introDone) return;
        // Der Weg der Marke an ihren Platz: der eine bewusste Moment, als Bewegung auf dem Bildschirm mit ease-in-out (DESIGN.md)
        introAnims.push(brand.animate([{ transform: at }, { transform: 'none' }], { duration: 620, easing: EIO, fill: 'forwards' }));
        await new Promise((res) => setTimeout(res, 380));
        if (!alive || state.introDone) return;
        root.classList.remove('intro');
        [$('.ob-prog', root), ...$$('.ob-ctl', root), $('.ob-actions', root)].forEach((p, i) => p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120 + i * 40, easing: EO, fill: 'backwards' }));
        state.introDone = true;
        go(0, 1, { fromIntro: true });
        const s0 = slides[0];
        [...$('.ob-copy', s0).children].forEach((c, k) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 60, easing: EO, fill: 'backwards' }));
        $('.ob-stage', s0).animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 180, easing: EO, fill: 'backwards' });
        return;
      }
      // Neu gezeichnet (Sync-Status, Drehen) oder weniger Bewegung: dort weitermachen, wo man war –
      // Balken ab dem alten Stand, Ausschnitt gleich im Endzustand
      const resumeAt = state.elapsed;
      const wasRunning = state.introDone;
      root.classList.remove('intro');
      state.introStarted = true; state.introDone = true;
      go(state.cur || 0, 1, { fromIntro: true, resumeAt, settle: wasRunning && resumeAt > 0 });
    }

    setPaused(state.paused);
    if (still) {
      root.classList.remove('intro'); root.classList.add('still'); state.introStarted = true; state.introDone = true;
      setPaused(true); go(+(Q.get('slide') || 1) - 1, 1, { fromIntro: true }); segs[cur].classList.remove('run');
    } else intro();

    return {
      stop() {
        // Stand des Balkens merken, damit es nach dem Neuzeichnen nahtlos weitergeht
        if (cur >= 0) { const a = segs[cur].firstElementChild.getAnimations()[0]; state.elapsed = a && a.currentTime ? a.currentTime : 0; }
        alive = false; token++;
        if (sheetObs) sheetObs.disconnect();
        removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        removeEventListener('keydown', onKey);
      },
    };
  }

  /* Seite verlassen (Einrichtung, Übersicht): Steuerung abbauen */
  window.addEventListener('hashchange', () => { if (ctl && !document.querySelector('#main .ob')) { ctl.stop(); ctl = null; } });
  if (PL.onChange) PL.onChange(() => setTimeout(() => { if (ctl && !document.querySelector('#main .ob')) { ctl.stop(); ctl = null; } }, 0));
})();
