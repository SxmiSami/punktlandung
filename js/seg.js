/* Gleitende Markierung für Umschalter – Idee aus „SegmentedControl“ von Halaska UI (MIT, ui.halaska.com).
   Statt jedem Knopf selbst einen Hintergrund zu geben, schiebt sich ein Feld (::before) zum aktiven Knopf.
   Gilt automatisch für:
     .seg            Umschalter (aktiv: button.on)
     .chips.slide    Filter-Chips in einer Zeile (aktiv: .chip.on)
     .days           Tagesleiste im Kalender am iPhone (aktiv: aria-pressed="true")
   Die bestehenden Stellen setzen weiter nur .on bzw. aria-pressed.

   Seiten werden bei jedem Wechsel neu gezeichnet (main.innerHTML) – der Umschalter ist danach ein neues Element.
   Damit das Feld trotzdem gleitet statt zu springen, merkt sich ein Klick die sichtbare Position des alten Felds;
   ein gleicher Umschalter, der kurz danach neu erscheint, startet dort (wie die iPad-Leiste in shell.js). */
(() => {
  const GROUP = '.seg, .chips.slide, .days';
  const activeIn = (g) => g.matches('.days') ? g.querySelector(':scope > .day[aria-pressed="true"]')
    : g.querySelector(g.matches('.seg') ? ':scope > button.on' : ':scope > .chip.on');
  // Wiedererkennen nach dem Neuzeichnen: Aktion + Wert jedes Knopfs (Zähler im Text ändern sich, die nicht)
  const keyOf = (g) => [...g.children].map((b) => (b.dataset.action || b.dataset.goto || '') + ':' + (b.dataset.v ?? b.dataset.sem ?? b.textContent.trim())).join('|');
  let carry = null;   // { key, x, w, t } – Position des Felds beim letzten Klick

  const place = (g) => {
    const on = activeIn(g);
    // unsichtbar oder nichts gewählt → altes Aussehen. Nur entfernen, wenn vorhanden: classList.remove schreibt das
    // Attribut sonst trotzdem neu, der MutationObserver unten ruft place() wieder auf – eine Endlosschleife.
    if (!on || !on.offsetWidth) { if (g.classList.contains('seg-ind')) g.classList.remove('seg-ind'); return; }
    const x = on.offsetLeft, w = on.offsetWidth;
    // Gleiten nur bei echtem Wechsel; bei Größenänderung oder geladener Schrift ohne Übergang nachziehen.
    // Über Variablen im style-Attribut, nicht über Klassen: Klassenwechsel weckt den MutationObserver unten.
    let from = null;
    if (!g._on && carry && Date.now() - carry.t < 1200 && carry.key === keyOf(g)) { from = carry; carry = null; }
    const moved = (g._on && g._on !== on) || (from && (Math.abs(from.x - x) > 0.5 || Math.abs(from.w - w) > 0.5));
    g._on = on;
    if (from && moved) {
      // neu gezeichnet: erst ohne Übergang an die alte Stelle, dann zur neuen gleiten
      g.style.setProperty('--seg-dur', '0ms');
      g.style.setProperty('--seg-x', from.x + 'px');
      g.style.setProperty('--seg-w', from.w + 'px');
      if (!g.classList.contains('seg-ind')) g.classList.add('seg-ind', 'seg-anim');
      void g.offsetWidth;
      g.style.removeProperty('--seg-dur');
    } else if (!moved) g.style.setProperty('--seg-dur', '0ms');
    g.style.setProperty('--seg-x', x + 'px');
    g.style.setProperty('--seg-w', w + 'px');
    if (!moved) { void g.offsetWidth; g.style.removeProperty('--seg-dur'); }
    if (!g.classList.contains('seg-ind')) {
      g.classList.add('seg-ind');
      requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('seg-anim')));   // erst nach dem ersten Platzieren animieren
    }
  };

  // Sichtbare Position merken, bevor die Aktion die Seite neu zeichnet (Erfassungsphase läuft vor den Aktionen).
  // Mitten im Gleiten liefert getComputedStyle den aktuellen Zwischenwert – schnelles Tippen springt so nicht.
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button, a');
    const g = b && b.parentElement && b.parentElement.matches(GROUP) ? b.parentElement : null;
    if (!g || !g.classList.contains('seg-ind')) return;
    const cs = getComputedStyle(g, '::before');
    const m = cs.transform && cs.transform !== 'none' ? new DOMMatrixReadOnly(cs.transform) : null;
    carry = { key: keyOf(g), x: m ? m.m41 : 0, w: parseFloat(cs.width) || 0, t: Date.now() };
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
      const g = m.target.closest && m.target.closest(GROUP);
      if (g) dirty.add(g);
    }
    dirty.forEach(watch);
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-pressed'] });

  scan(document.documentElement);
  document.fonts && document.fonts.ready.then(() => document.querySelectorAll(GROUP).forEach(place));
})();
