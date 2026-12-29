// Portfolio: fünf farbige Blätter wie auf der Startseite, darunter die Fotos. Die Reihen stehen fertig im HTML (werkzeuge/bauen.mjs), hier kommen Bewegung, Großansicht und Dokus dazu.
import { BEREICHE, foto } from './daten.js';
import { beiScroll } from './seite.js';
import { schau } from './schau.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const kapitel = $$('.kapitel'), reiter = $('.reiter'), links = $$('a', reiter), kopf = $('.kopf'), anfrage = $('.kopf .knopf'), bilder = $$('.mappe [data-id]:not(button)');
const klemm = v => Math.max(0, Math.min(1, v)), weich = v => 1 - (1 - v) ** 3;

/* ---------- Scrollen: Leitfoto und Abzüge wachsen beim Hereinkommen auf volle Größe, der Reiter folgt ---------- */
let lagen = [], jetzt = null;
const hoehe = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };   // ohne die Verkleinerung
function messen() { lagen = $$('.waechst').map(e => ({ e, oben: hoehe(e), h: e.offsetHeight, alt: -1 })); folgen(); }
function folgen() {
  const H = innerHeight, y = scrollY; let k = kapitel[0]; for (const s of kapitel) if (s.getBoundingClientRect().top < H * .45) k = s;
  if (k !== jetzt) { jetzt = k; const a = k.id, b = BEREICHE[a]; links.forEach(l => { const an = l.hash === '#' + a; an ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); if (an && reiter.scrollWidth > reiter.clientWidth) reiter.scrollTo({ left: l.offsetLeft - (reiter.clientWidth - l.offsetWidth) / 2, behavior: ruhig ? 'instant' : 'smooth' }); });
    anfrage.href = b ? `buchen.html?art=${a}` : 'buchen.html'; anfrage.textContent = `${b && innerWidth > 980 ? b.name : 'Termin'} anfragen`; }
  const hell = kopf.classList.contains('auf-hell'); reiter.classList.toggle('auf-hell', hell); reiter.style.setProperty('--grund', kopf.style.getPropertyValue('--grund'));
  if (ruhig) return; for (const l of lagen) { const v = klemm((y + H - l.oben) / Math.min(H * .72, l.h + H * .2)); if (v === l.alt) continue; l.alt = v; l.e.style.setProperty('--z', (.8 + .2 * weich(v)).toFixed(4)); }
}
messen(); beiScroll(folgen); addEventListener('resize', messen); document.fonts.ready.then(messen);

/* ---------- Foto groß ---------- */
const alle = bilder.map(a => foto(a.dataset.id));
$('.mappe').addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const r = a.getBoundingClientRect(); schau(alle, a.dataset.id, { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }, f => { const z = $(`.mappe a[data-id="${f.id}"]`); z.focus({ preventScroll: true }); const q = z.getBoundingClientRect(); if (q.top < 130 || q.bottom > innerHeight) z.scrollIntoView({ block: 'center', behavior: 'instant' }); }); });

/* ---------- Dokus: ein Klick spielt an Ort und Stelle ab. YouTube lädt erst dann ---------- */
const halt = () => { $$('.mappe iframe').forEach(f => f.remove()); $$('.mappe .spielt').forEach(l => l.classList.remove('spielt')); };
$$('.mappe button[data-id]').forEach(b => { b.onclick = () => { halt(); const l = b.closest('.doku'), f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&rel=0`; f.title = b.dataset.titel; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.width = 1280; f.height = 720; l.prepend(f); l.classList.add('spielt'); f.focus({ preventScroll: true }); l.scrollIntoView({ block: 'center', behavior: ruhig ? 'instant' : 'smooth' }); }; });
