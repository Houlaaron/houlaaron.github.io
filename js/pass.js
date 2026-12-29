// Foto-Pass: hängt am Band, schwingt mit echter Pendel-Feder, kippt zum Zeiger. Steht still, wenn nichts passiert.
import { BEREICHE } from './daten.js';
export const PASS = `<div class="dreh"><div class="karte"><div class="art">Foto</div><div class="kopfbild"><img src="img/pass/aaron.webp" width="640" height="560" alt="" loading="lazy"><p>Aaron Karasek<br>Foto und Film</p></div><dl><div><dt>Anlass</dt><dd data-f="anlass"></dd></div><div><dt>Datum</dt><dd data-f="datum"></dd></div><div><dt>Ort</dt><dd data-f="ort"></dd></div></dl><div class="stempel">Angefragt</div><div class="glanz"></div></div><img class="huelle" src="img/pass/huelle.webp" width="1100" height="2200" alt="" loading="lazy"></div>`;
const BREIT = { konzert: 86, event: 125, portrait: 95, reportage: 74, film: 125, hochzeit: 90, anderes: 98 };
// bilder: { anlass: adresse } zeigt zum Anlass ein passendes Foto statt des Portraits
export function pass(el, bilder) {
  el.innerHTML = PASS; const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, dreh = el.querySelector('.dreh'); el.querySelector('.karte').setAttribute('aria-hidden', 'true');
  let w = 0, v = 0, ry = 0, rx = 0, ryS = 0, rxS = 0, laeuft = false, t0 = 0;
  const lauf = t => { laeuft = false; const dt = Math.min(.034, (t - (t0 || t - 16)) / 1000); t0 = t; v += (-26 * w - 1.7 * v) * dt; w += v * dt; ry += (ryS - ry) * (1 - Math.exp(-dt * 7)); rx += (rxS - rx) * (1 - Math.exp(-dt * 7));
    el.style.transform = `rotate(${w.toFixed(4)}rad)`; dreh.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${(ry + v * 9).toFixed(2)}deg)`; el.style.setProperty('--gx', `${(-18 + ry * 3.2).toFixed(1)}%`);
    if (Math.abs(w) + Math.abs(v) > .0006 || Math.abs(ry - ryS) + Math.abs(rx - rxS) > .03) los(); else t0 = 0; };
  const los = () => { if (!laeuft && !ruhig) { laeuft = true; requestAnimationFrame(lauf); } };
  const stups = k => { v += k; los(); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; ryS = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 1.6)) * 15; rxS = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * .7) / innerHeight)) * -7; los(); }, { passive: true });
  el.addEventListener('pointerdown', e => stups(e.clientX > el.getBoundingClientRect().left + el.offsetWidth / 2 ? -.9 : .9));
  return { stups, art(a) { const b = BEREICHE[a] || BEREICHE.konzert; el.style.setProperty('--pass', b.farbe); const k = el.querySelector('.art'); k.textContent = b.name; k.style.setProperty('--b', BREIT[a] + '%'); if (bilder?.[a]) { const im = el.querySelector('.kopfbild img'); el.classList.toggle('fremd', !bilder[a].includes('/pass/')); if (im.getAttribute('src') !== bilder[a]) { im.src = bilder[a]; im.animate([{ scale: 1.12, opacity: .3 }, { scale: 1, opacity: 1 }], { duration: ruhig ? 1 : 450, easing: 'cubic-bezier(.22,.8,.24,1)' }); } } },
    feld(n, t) { const f = el.querySelector(`[data-f=${n}]`); if (f.textContent === t) return; f.textContent = t; f.classList.remove('neu'); void f.offsetWidth; f.classList.add('neu'); }, fertig() { el.classList.add('fertig'); setTimeout(() => stups(.75), 520); } };
}
