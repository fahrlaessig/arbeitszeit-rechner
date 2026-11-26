const SOLL = 7 * 60 + 36; // Minuten

// Uhrzeit → Minuten seit 0:00 (oder null)
function parseTime(raw) {
  let s = raw.trim().toLowerCase().replace(/\s*uhr\s*$/, '').trim();
  if (!s) return null;
  let pm = false, am = false;
  const ap = s.match(/^(.*?)\s*(am|pm|a|p)$/);
  if (ap) { s = ap[1].trim(); pm = ap[2][0] === 'p'; am = !pm; }

  let h, m, mt;
  if ((mt = s.match(/^(\d{1,2})\s*[:.h\s]\s*(\d{2})\s*(min|m)?$/))) {          // 8:30, 8.30, 8h30, 8 30
    h = +mt[1]; m = +mt[2];
  } else if ((mt = s.match(/^(\d{1,2}):(\d)$/))) {                            // 8:5 → 8:05
    h = +mt[1]; m = +mt[2];
  } else if ((mt = s.match(/^(\d{1,2})[.,](\d)$/))) {                         // 8,5 / 8.5 → 8:30 (Dezimal)
    h = +mt[1]; m = Math.round(+mt[2] * 6);
  } else if ((mt = s.match(/^(\d{1,2})[.,](\d{2})$/)) && s.includes(',')) {   // 8,25 → 8:15 (Dezimal)
    h = +mt[1]; m = Math.round(+mt[2] * 0.6);
  } else if ((mt = s.match(/^(\d{1,2})\s*h?$/))) {                            // 8, 8h
    h = +mt[1]; m = 0;
  } else if ((mt = s.match(/^(\d{1,2})(\d{2})$/))) {                          // 830, 0830, 1615
    h = +mt[1]; m = +mt[2];
  } else return null;

  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  if (h === 24 && m === 0) h = 24;
  else if (h > 23) return null;
  if (m > 59) return null;
  return h * 60 + m;
}

// Pause → Minuten (reine Zahl = Minuten)
function parseDuration(raw) {
  let s = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s) return 0;
  let mt;
  if ((mt = s.match(/^(\d+)\s*(min|minuten|m)?$/))) return +mt[1];                   // 30, 30 min
  if ((mt = s.match(/^(\d+)\s*[:h]\s*(\d{1,2})\s*(min|m)?$/))) return +mt[1] * 60 + +mt[2]; // 0:30, 1h15
  if ((mt = s.match(/^(\d+)\s*(h|std|stunden?)$/))) return +mt[1] * 60;             // 1h
  if ((mt = s.match(/^(\d+)[.,](\d+)\s*(h|std|stunden?)?$/))) return Math.round(parseFloat(mt[1] + '.' + mt[2]) * 60); // 0,5 / 0.75h
  return null;
}

const fmt = (min) => {
  const sign = min < 0 ? '−' : '';
  min = Math.abs(Math.round(min));
  return sign + Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0');
};
const clock = (min) => fmt(((min % 1440) + 1440) % 1440);

const $ = (id) => document.getElementById(id);
const els = { start: $('start'), end: $('end'), pause: $('pause') };

function update() {
  const start = parseTime(els.start.value);
  const end = parseTime(els.end.value);
  const pause = parseDuration(els.pause.value);

  const mark = (el, hintEl, val, text) => {
    const filled = el.value.trim() !== '';
    el.classList.toggle('bad', filled && val === null);
    hintEl.textContent = !filled ? '' : val === null ? 'Format?' : text;
  };
  mark(els.start, $('startHint'), start, start !== null ? clock(start) + ' Uhr' : '');
  mark(els.end, $('endHint'), end, end !== null ? clock(end) + ' Uhr' : '');
  mark(els.pause, $('pauseHint'), pause, pause !== null ? pause + ' min' : '');

  try { localStorage.setItem('az', JSON.stringify({ s: els.start.value, e: els.end.value, p: els.pause.value, d: new Date().toDateString() })); } catch (e) {}

  const r = $('result');
  if (start === null || pause === null) { r.innerHTML = '<div class="sub">Beginn eingeben …</div>'; return; }

  if (end === null) {
    const feierabend = start + SOLL + pause;
    r.innerHTML = `<div class="sub">Feierabend (7:36 h) um</div>
      <div class="big">${clock(feierabend)}</div>
      <div class="sub">inkl. ${pause} min Pause</div>`;
    return;
  }

  let brutto = end - start;
  if (brutto < 0) brutto += 1440; // über Mitternacht
  const netto = brutto - pause;
  const diff = netto - SOLL;
  const cls = diff >= 0 ? 'plus' : 'minus';
  const diffTxt = diff === 0 ? '± 0:00 – genau richtig' : (diff > 0 ? '+' : '') + fmt(diff) + (diff > 0 ? ' Überstunden' : ' fehlen noch');

  let warn = '';
  if (netto > 9 * 60 && pause < 45) warn = 'Hinweis: über 9 h sind 45 min Pause vorgeschrieben';
  else if (netto > 6 * 60 && pause < 30) warn = 'Hinweis: über 6 h sind 30 min Pause vorgeschrieben';

  r.innerHTML = `<div class="sub">Netto gearbeitet</div>
    <div class="big">${fmt(netto)} h</div>
    <div class="diff ${cls}">${diffTxt}</div>
    <div class="sub">Brutto ${fmt(brutto)} h − ${pause} min Pause · Feierabend wäre ${clock(start + SOLL + pause)}</div>
    ${warn ? `<div class="sub minus">${warn}</div>` : ''}`;
}

// gespeicherte Werte von heute wiederherstellen
try {
  const saved = JSON.parse(localStorage.getItem('az') || 'null');
  if (saved) {
    if (saved.p) els.pause.value = saved.p;
    if (saved.d === new Date().toDateString()) { els.start.value = saved.s || ''; els.end.value = saved.e || ''; }
  }
} catch (e) {}

Object.values(els).forEach((el) => {
  el.addEventListener('input', update);
  el.addEventListener('focus', () => el.select());
});
$('reset').addEventListener('click', () => {
  els.start.value = ''; els.end.value = ''; els.pause.value = '30'; update(); els.start.focus();
});
update();
