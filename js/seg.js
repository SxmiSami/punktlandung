/* Umschalter (.seg) mit gleitendem Feld – Idee aus „SegmentedControl“ von Halaska UI (MIT, ui.halaska.com).
   Statt jedem Button selbst einen Hintergrund zu geben, schiebt sich ein Feld (::before) zum aktiven Button.
   Funktioniert für alle .seg automatisch: Die bestehenden Stellen setzen weiter nur die Klasse .on. */
(() => {
  const place = (seg) => {
    const on = seg.querySelector(':scope > button.on');
    // unsichtbar oder nichts gewählt → altes Aussehen. Nur entfernen, wenn vorhanden: classList.remove schreibt das
    // Attribut sonst trotzdem neu, der MutationObserver unten ruft place() wieder auf – eine Endlosschleife.
    if (!on || !on.offsetWidth) { if (seg.classList.contains('seg-ind')) seg.classList.remove('seg-ind'); return; }
    // Gleiten nur bei echtem Wechsel; bei Größenänderung oder geladener Schrift ohne Übergang nachziehen.
    // Über eine Variable im style-Attribut, nicht über Klassen: Klassenwechsel weckt den MutationObserver unten.
    const moved = seg._on && seg._on !== on;
    seg._on = on;
    if (!moved) seg.style.setProperty('--seg-dur', '0ms');
    seg.style.setProperty('--seg-x', on.offsetLeft + 'px');
    seg.style.setProperty('--seg-w', on.offsetWidth + 'px');
    if (!moved) { void seg.offsetWidth; seg.style.removeProperty('--seg-dur'); }
    if (!seg.classList.contains('seg-ind')) {
      seg.classList.add('seg-ind');
      requestAnimationFrame(() => requestAnimationFrame(() => seg.classList.add('seg-anim')));   // erst nach dem ersten Platzieren animieren
    }
  };

  const ro = new ResizeObserver((entries) => entries.forEach((e) => place(e.target)));
  const seen = new WeakSet();
  const watch = (seg) => { if (!seen.has(seg)) { seen.add(seg); ro.observe(seg); } place(seg); };
  const scan = (root) => {
    if (root.nodeType !== 1) return;
    if (root.matches('.seg')) watch(root);
    root.querySelectorAll('.seg').forEach(watch);
  };

  new MutationObserver((muts) => {
    const dirty = new Set();
    for (const m of muts) {
      if (m.type === 'childList') m.addedNodes.forEach(scan);
      const seg = m.target.closest && m.target.closest('.seg');
      if (seg) dirty.add(seg);
    }
    dirty.forEach(watch);
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

  scan(document.documentElement);
  document.fonts && document.fonts.ready.then(() => document.querySelectorAll('.seg').forEach(place));
})();
