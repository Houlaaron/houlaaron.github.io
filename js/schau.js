// Bild groß: ein Dialog für Startseite und Portfolio. Öffnet aus der Position des angeklickten Bildes. Zum Foto steht kein Name und kein Titel da (Aaron, 28.12.).
// Am Handy folgt das Bild dem Finger, Wisch nach unten oder die Zurück-Taste schließt.
import { BEREICHE, bild } from './daten.js';
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, WEICH = 'cubic-bezier(.22,.8,.24,1)', LUECKE = 18;
const pfeil = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="${d < 0 ? 'M15 4 7 12l8 8' : 'm9 4 8 8-8 8'}"/></svg>`;
const ART = { konzert: 'Konzert anfragen', event: 'Event anfragen', portrait: 'Portrait anfragen', reportage: 'Reportage anfragen' };
let d, bahn, rahmen, liste = [], i = 0, zu = null, dran = false;
if (history.state?.schau) history.back();   // zurück aus der Buchung: den Eintrag des großen Bildes überspringen
const um = r => (i + r + liste.length) % liste.length;
function bauen() {
  d = document.createElement('dialog'); d.className = 'schau'; d.setAttribute('aria-label', 'Bild groß');
  d.innerHTML = `<button class="zu" type="button">Schließen</button><div class="rahmen"><div class="bahn"><img alt=""><img alt=""><img alt=""></div></div><div class="unten"><p class="nur-vorlesen" aria-live="polite"></p><a class="knopf"></a><a class="zweit"></a><div class="pfeile"><button type="button" aria-label="Vorheriges Bild">${pfeil(-1)}</button><span class="zahl" aria-hidden="true"></span><button type="button" aria-label="Nächstes Bild">${pfeil(1)}</button></div></div>`;
  document.body.append(d); bahn = d.querySelector('.bahn'); rahmen = d.querySelector('.rahmen'); const [l, r] = d.querySelectorAll('.pfeile button'); l.onclick = () => geh(-1); r.onclick = () => geh(1);
  d.querySelector('.zu').onclick = () => d.close();
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; bahn.style.translate = ''; d.style.removeProperty('--weg'); const f = liste[i], los = () => zu && zu(f);
    if (!history.state?.schau) return los(); addEventListener('popstate', () => requestAnimationFrame(los), { once: true }); history.back(); });   // erst zurück, dann Fokus und Lage: sonst setzt der Browser beides wieder um
  addEventListener('popstate', () => { if (d.open) d.close(); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') geh(-1); if (e.key === 'ArrowRight') geh(1); });
  rahmen.addEventListener('click', e => { if (e.target.tagName !== 'IMG') d.close(); });
  // Finger führt das Bild
  let a = null; rahmen.addEventListener('touchstart', e => { a = e.touches.length === 1 && !dran ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, r: '' } : null; if (!a) lege(0, 0); }, { passive: true });
  rahmen.addEventListener('touchmove', e => { if (!a) return; if (e.touches.length > 1) { a = null; return lege(0, 0); } a.dx = e.touches[0].clientX - a.x; a.dy = e.touches[0].clientY - a.y; if (!a.r && Math.hypot(a.dx, a.dy) > 8) a.r = Math.abs(a.dx) > Math.abs(a.dy) ? 'x' : 'y'; if (a.r === 'x') lege(a.dx, 0); if (a.r === 'y') lege(0, Math.max(0, a.dy)); if (a.r) e.preventDefault(); }, { passive: false });
  const ende = e => { if (!a || !a.r) { a = null; return; } const v = (a.r === 'x' ? a.dx : a.dy) / Math.max(1, e.timeStamp - a.t), r = a.r, dx = a.dx, dy = a.dy; a = null;
    if (r === 'x' && (Math.abs(dx) > rahmen.clientWidth * .24 || Math.abs(v) > .45)) geh(dx < 0 ? 1 : -1, dx); else if (r === 'y' && (dy > 110 || v > .6)) d.close(); else { const von = bahn.style.translate; lege(0, 0); bahn.animate([{ translate: von }, { translate: '0 0' }], { duration: 260, easing: WEICH }); } };
  rahmen.addEventListener('touchend', ende); rahmen.addEventListener('touchcancel', ende);
}
const lege = (x, y) => { bahn.style.translate = `${x}px ${y}px`; d.style.setProperty('--weg', Math.min(1, y / 320)); };
function geh(r, von = 0) { if (dran || liste.length < 2) return; const fertig = () => { i = um(r); lege(0, 0); setze(); dran = false; }; if (ruhig) return fertig(); dran = true;
  const w = rahmen.clientWidth + LUECKE, an = bahn.animate([{ translate: `${von}px 0` }, { translate: `${-r * w}px 0` }], { duration: von ? 260 : 340, easing: WEICH, fill: 'forwards' }); an.onfinish = () => { fertig(); an.cancel(); }; }
function setze() { const b = BEREICHE[liste[i].bereich];
  [...bahn.children].forEach((im, k) => { const f = liste[um(k - 1)]; if (im.dataset.id === f.id) return; im.dataset.id = f.id; im.width = f.w; im.height = f.h; im.style.background = `center/contain no-repeat url(${bild(f.id, 480)})`; im.removeAttribute('src'); im.src = bild(f.id, 1920); });
  [...bahn.children].forEach((im, k) => { im.alt = k === 1 ? liste[i].text : ''; im.toggleAttribute('aria-hidden', k !== 1); });
  d.querySelector('.nur-vorlesen').textContent = `Bild ${i + 1} von ${liste.length}: ${liste[i].text}`; d.querySelector('.zahl').textContent = `${i + 1} von ${liste.length}`; d.style.setProperty('--licht', b.farbe); const [k, z] = d.querySelectorAll('.unten>a'); k.textContent = ART[liste[i].bereich]; k.href = `buchen.html?art=${liste[i].bereich}`; z.textContent = `Alle ${b.wort} ansehen`; z.href = `portfolio.html#${liste[i].bereich}`; z.hidden = !!document.querySelector('.wand'); }
export function schau(fotos, start, von, danach) { if (!d) bauen(); liste = fotos; i = Math.max(0, fotos.findIndex(f => f.id === start)); zu = danach; setze(); document.documentElement.style.overflow = 'hidden'; d.showModal(); history.pushState({ schau: 1 }, ''); d.querySelector('.zu').focus({ preventScroll: true });
  if (von && !ruhig) { const im = bahn.children[1], z = im.getBoundingClientRect(), f = liste[i], k = Math.min(z.width / f.w, z.height / f.h), w = f.w * k, zx = z.left + z.width / 2, zy = z.top + z.height / 2;
    im.animate([{ transform: `translate(${von.x - zx + z.width / 2 * (1 - von.w / w)}px,${von.y - zy + z.height / 2 * (1 - von.w / w)}px) scale(${von.w / w}) rotate(${von.r || 0}rad)` }, { transform: 'none' }], { duration: 620, easing: WEICH });
    d.querySelector('.unten').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 180, fill: 'backwards' }); } }
