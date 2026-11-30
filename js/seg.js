/* Gleitende Markierung für Umschalter – Idee aus „SegmentedControl“ von Halaska UI (MIT, ui.halaska.com).
   Statt jedem Knopf selbst einen Hintergrund zu geben, schiebt sich ein Feld (span.seg-pill) zum aktiven Knopf.
   Gilt automatisch für:
     .seg            Umschalter (aktiv: button.on)
     .chips.slide    Filter-Chips in einer Zeile (aktiv: .chip.on)
     .days           Tagesleiste im Kalender am iPhone (aktiv: aria-pressed="true")
   Die bestehenden Stellen setzen weiter nur .on bzw. aria-pressed.

   Bewegt wird wie bei der iPad-Leiste (shell.js placePill): echtes Element, Web-Animation mit festen Start- und
   Zielwerten für Position und Breite. (Vorher ein ::before mit CSS-Variablen + Übergang – in Safari sprang dabei
   die Position, nur die Breite wuchs nach.)

   Seiten werden bei jedem Wechsel neu gezeichnet (main.innerHTML) – der Umschalter ist danach ein neues Element.
   Damit das Feld trotzdem gleitet statt zu springen, merkt sich ein Klick die sichtbare Position des alten Felds;
   ein gleicher Umschalter, der kurz danach neu erscheint, startet dort. */
(() => {
  const GROUP = '.seg, .chips.slide, .days';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const activeIn = (g) => g.matches('.days') ? g.querySelector(':scope > .day[aria-pressed="true"]')
    : g.querySelector(g.matches('.seg') ? ':scope > button.on' : ':scope > .chip.on');
  // Wiedererkennen nach dem Neuzeichnen: Aktion + Wert jedes Knopfs (Zähler im Text ändern sich, die nicht).
  // Kein data-goto: Bei Fächer/Abitur hat nur der jeweils andere Knopf ein Sprungziel – der Umschalter sähe sonst
  // auf beiden Seiten verschieden aus.
  const keyOf = (g) => [...g.children].filter((b) => !b.classList.contains('seg-pill'))
    .map((b) => (b.dataset.action || '') + ':' + (b.dataset.v ?? b.dataset.sem ?? b.textContent.trim())).join('|');
  let carry = null;   // { key, x, w, t } – Position des Felds beim letzten Klick

  const pillOf = (g) => {
    let p = g.querySelector(':scope > .seg-pill');
    if (!p) { p = document.createElement('span'); p.className = 'seg-pill'; p.setAttribute('aria-hidden', 'true'); g.prepend(p); }
    return p;
  };
  // sichtbare Position – mitten im Gleiten der aktuelle Zwischenwert, damit schnelles Tippen nicht springt
  const shown = (p) => {
    if (!p.offsetWidth) return null;
    const cs = getComputedStyle(p);
    const m = cs.transform && cs.transform !== 'none' ? new DOMMatrixReadOnly(cs.transform) : null;
    return { x: m ? m.m41 : 0, w: parseFloat(cs.width) || 0 };
  };

  const place = (g) => {
    const on = activeIn(g);
    // unsichtbar oder nichts gewählt → altes Aussehen. Nur entfernen, wenn vorhanden: classList.remove schreibt das
    // Attribut sonst trotzdem neu, der MutationObserver unten ruft place() wieder auf – eine Endlosschleife.
    if (!on || !on.offsetWidth) { if (g.classList.contains('seg-ind')) g.classList.remove('seg-ind'); return; }
    const p = pillOf(g);
    const x = on.offsetLeft, w = on.offsetWidth;
    // Start: bei echtem Wechsel die sichtbare Position; nach dem Neuzeichnen die beim Klick gemerkte
    let from = null;
    if (g._on && g._on !== on) from = shown(p);
    else if (!g._on && carry && Date.now() - carry.t < 1200 && carry.key === keyOf(g)) {
      from = carry; carry = null;
      // Seitenwechsel per Umschalter (z. B. Fächer → Abitur): Seite nicht einblenden, sonst verschwimmt das Gleiten
      const view = g.closest('.view');
      if (view) view.style.animation = 'none';
    }
    g._on = on;
    p.style.width = w + 'px';
    p.style.transform = `translateX(${x}px)`;
    if (!g.classList.contains('seg-ind')) g.classList.add('seg-ind');
    if (!from || (Math.abs(from.x - x) < 1 && Math.abs(from.w - w) < 1)) return;
    if (calm.matches) { p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease' }); return; }
    p.getAnimations().forEach((a) => a.cancel());
    // kritisch gedämpft, ohne Überschwingen – gleiche Werte wie die iPad-Leiste
    p.animate([
      { transform: `translateX(${from.x}px)`, width: from.w + 'px' },
      { transform: `translateX(${x}px)`, width: w + 'px' },
    ], { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
  };

  // Sichtbare Position merken, bevor die Aktion die Seite neu zeichnet (Erfassungsphase läuft vor den Aktionen)
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button, a');
    const g = b && b.parentElement && b.parentElement.matches(GROUP) ? b.parentElement : null;
    const p = g && g.classList.contains('seg-ind') && g.querySelector(':scope > .seg-pill');
    const s = p && shown(p);
    if (s) carry = { key: keyOf(g), x: s.x, w: s.w, t: Date.now() };
  }, true);

  const ro = new ResizeObserver((entries) => entries.forEach((e) => place(e.target)));
  const seen = new WeakSet();
  const watch = (g) => { if (!seen.has(g)) { seen.add(g); ro.observe(g); } place(g); };
  const scan = (root) => {
    if (root.nodeType !== 1) return;
    if (root.matches(GROUP)) watch(root);
    root.querySelectorAll(GROUP).forEach(watch);
  };

  new MutationObserver((muts) => {
    const dirty = new Set();
    for (const m of muts) {
      if (m.type === 'childList') m.addedNodes.forEach(scan);
      // eigene Änderungen am Feld (Einfügen, Stil) nicht als Wechsel werten
      if (m.target.classList && m.target.classList.contains('seg-pill')) continue;
      if (m.type === 'childList' && [...m.addedNodes].every((n) => n.classList && n.classList.contains('seg-pill'))) continue;
      const g = m.target.closest && m.target.closest(GROUP);
      if (g) dirty.add(g);
    }
    dirty.forEach(watch);
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-pressed'] });

  scan(document.documentElement);
  document.fonts && document.fonts.ready.then(() => document.querySelectorAll(GROUP).forEach(place));
})();
