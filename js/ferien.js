/* Schulferien und gesetzliche Feiertage in NRW
   Ferien: Ferienordnung des Schulministeriums NRW (BASS 12-65 Nr. 1), jeweils erster bis letzter Ferientag.
   https://www.schulministerium.nrw/service/ferienordnung-fuer-nrw-bis-2029-30
   Bewegliche Ferientage legt jede Schule selbst fest – die stehen hier nicht. */
(function () {
  const FERIEN = [
    // 2025/26
    ['Herbstferien', '2025-10-13', '2025-10-25'],
    ['Weihnachtsferien', '2025-12-22', '2026-01-06'],
    ['Osterferien', '2026-03-30', '2026-04-11'],
    ['Pfingstferien', '2026-05-26', '2026-05-26'],
    ['Sommerferien', '2026-07-20', '2026-09-01'],
    // 2026/27
    ['Herbstferien', '2026-10-17', '2026-10-31'],
    ['Weihnachtsferien', '2026-12-23', '2027-01-06'],
    ['Osterferien', '2027-03-22', '2027-04-03'],
    ['Pfingstferien', '2027-05-18', '2027-05-18'],
    ['Sommerferien', '2027-07-19', '2027-08-31'],
    // 2027/28 (keine Pfingstferien)
    ['Herbstferien', '2027-10-23', '2027-11-06'],
    ['Weihnachtsferien', '2027-12-24', '2028-01-08'],
    ['Osterferien', '2028-04-10', '2028-04-22'],
    ['Sommerferien', '2028-07-10', '2028-08-22'],
    // 2028/29
    ['Herbstferien', '2028-10-23', '2028-11-04'],
    ['Weihnachtsferien', '2028-12-21', '2029-01-05'],
    ['Osterferien', '2029-03-26', '2029-04-07'],
    ['Pfingstferien', '2029-05-22', '2029-05-22'],
    ['Sommerferien', '2029-07-02', '2029-08-14'],
    // 2029/30 (keine Pfingstferien)
    ['Herbstferien', '2029-10-15', '2029-10-27'],
    ['Weihnachtsferien', '2029-12-20', '2030-01-04'],
    ['Osterferien', '2030-04-15', '2030-04-27'],
    ['Sommerferien', '2030-06-24', '2030-08-06'],
  ].map(([name, from, to]) => ({ kind: 'ferien', name, from, to }));

  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  /* Ostersonntag (Gauß/Meeus) */
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  const feiertageCache = {};
  /* Gesetzliche Feiertage in NRW eines Jahres: { 'YYYY-MM-DD': Name } */
  function feiertage(y) {
    if (feiertageCache[y]) return feiertageCache[y];
    const o = easter(y), out = {};
    const add = (d, n) => { out[typeof d === 'string' ? `${y}-${d}` : iso(d)] = n; };
    add('01-01', 'Neujahr');
    add(plus(o, -2), 'Karfreitag');
    add(plus(o, 1), 'Ostermontag');
    add('05-01', 'Tag der Arbeit');
    add(plus(o, 39), 'Christi Himmelfahrt');
    add(plus(o, 50), 'Pfingstmontag');
    add(plus(o, 60), 'Fronleichnam');
    add('10-03', 'Tag der Deutschen Einheit');
    add('11-01', 'Allerheiligen');
    add('12-25', '1. Weihnachtstag');
    add('12-26', '2. Weihnachtstag');
    return (feiertageCache[y] = out);
  }

  const on = () => !PL.state || !PL.state.settings || PL.state.settings.ferien !== false;
  const key = (d) => (typeof d === 'string' ? d : iso(d));

  /* Ferien an einem Tag (auch Wochenenden mitten in den Ferien), sonst null */
  PL.ferienOn = (d) => { if (!on()) return null; const k = key(d); return FERIEN.find((f) => f.from <= k && k <= f.to) || null; };
  /* Feiertag an einem Tag: { kind: 'feiertag', name, from, to } oder null */
  PL.feiertagOn = (d) => {
    if (!on()) return null;
    const k = key(d), n = feiertage(Number(k.slice(0, 4)))[k];
    return n ? { kind: 'feiertag', name: n, from: k, to: k } : null;
  };
  /* Schulfrei wegen Ferien oder Feiertag? Feiertag hat Vorrang (genauerer Name) */
  PL.holidayOn = (d) => PL.feiertagOn(d) || PL.ferienOn(d);

  /* Ferien, die im Zeitraum liegen oder hineinragen (für „Als Nächstes“ und Monatsübersicht) */
  PL.ferienBetween = (from, to) => (on() ? FERIEN.filter((f) => f.from <= key(to) && key(from) <= f.to) : []);

  /* „17.–31. Okt.“ bzw. „23. Dez. – 6. Jan.“ */
  PL.ferienRange = function (f) {
    const a = PL.parseDate(f.from), b = PL.parseDate(f.to), M = PL.MONTHS;
    if (f.from === f.to) return `${a.getDate()}. ${M[a.getMonth()]}`;
    if (a.getMonth() === b.getMonth()) return `${a.getDate()}.–${b.getDate()}. ${M[b.getMonth()]}`;
    return `${a.getDate()}. ${M[a.getMonth()]} – ${b.getDate()}. ${M[b.getMonth()]}`;
  };
  /* Erster Schultag nach einem freien Tag (Mo–Fr, weder Ferien noch Feiertag) */
  PL.schoolAgain = function (d) {
    let x = plus(typeof d === 'string' ? PL.parseDate(d) : d, 1);
    for (let i = 0; i < 60; i++, x = plus(x, 1)) if (x.getDay() % 6 !== 0 && !PL.holidayOn(x)) return x;
    return null;
  };

  /* Leerer Tag in der Übersicht: Ferien oder Feiertag statt „kein Unterricht“ – heute oder in den nächsten Tagen */
  PL.holidayEmpty = function (date) {
    const base = date || new Date();
    for (let i = 0; i <= 7; i++) {
      const d = plus(base, i);
      if (d.getDay() % 6 === 0) continue;
      const h = PL.holidayOn(d);
      if (!h) continue;
      const back = PL.schoolAgain(h.kind === 'ferien' ? h.to : d);
      const when = i === 0 || (h.kind === 'ferien' && h.from <= iso(base)) ? '' : i === 1 ? 'Ab morgen: ' : `Ab ${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()]}, ${d.getDate()}. ${PL.MONTHS[d.getMonth()]}: `;
      const again = back ? `Schule wieder ab ${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][back.getDay()]}, ${back.getDate()}. ${PL.MONTHS[back.getMonth()]}` : '';
      return `<div class="empty hol-empty">${PL.icon('sun')}<b>${PL.esc(when + h.name)}</b>${h.kind === 'ferien' ? PL.esc(PL.ferienRange(h)) + (again ? ' · ' : '') : 'Feiertag · '}${PL.esc(again)}</div>`;
    }
    return '';
  };
})();
