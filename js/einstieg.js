// Einstieg: farbige Blätter schieben sich beim Scrollen von unten übereinander. Davor hängt Aarons Pass mit dem ganzen Foto.
// Erreicht die Kante des nächsten Blatts den Pass, dreht sie ihn um: neues Foto, neue Farbe, neues Wort. Zum Schluss landet er bei „Nachrichten kennen …“.
// Man kann ihn anfassen, ziehen und drehen. Physik und Zeichnen in js/pass3d.js, hier Ablauf und Eingaben.
import { pass3d, HOCH, FOLIE, OESE, AUFDRUCK } from './pass3d.js';
const $ = (s, e = document) => e.querySelector(s), klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), stufe = (a, b, v) => { const u = klemm((v - a) / (b - a)); return u * u * (3 - 2 * u); }, misch = (a, b, t) => a + (b - a) * t;
const sek = $('.szenen'), cv = $('.pass3d'), halter = $('.halter'), kopf = $('.kopf'), wer = $('.wer'), szenen = ['event', 'konzert', 'portrait'].map(n => { const e = $('.' + n, sek); return { e, wort: $('.satz b', e), text: $('.daneben', e) }; });
const blaetter = [...szenen.map(s => s.e), wer], rufe = blaetter.map(b => $('.ruf', b));   // Blatt 0 liegt offen, 1 bis 3 kommen von unten
// Zweite Lage nur mit den Wörtern: sie liegt vor dem Band, damit es keinen Buchstaben verdeckt. Sie bleibt, bis das nächste Blatt das Wort zudeckt
const davor = document.createElement('div'); davor.className = 'szenen davor'; davor.setAttribute('aria-hidden', 'true'); szenen.forEach(s => { const e = s.e.cloneNode(false), b = document.createElement('div'), t = $('.satz', s.e).cloneNode(true), p = document.createElement('p'); e.removeAttribute('id'); b.className = 'blatt'; p.className = 'satz'; t.querySelectorAll('.nur-vorlesen').forEach(x => x.remove()); p.append(...t.childNodes); b.append(p); e.append(b); davor.append(e); s.kopie = e; }); sek.after(davor);
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, FOTOS = ['ball', 'menge', 'berlin', 'ich'], GROSS = matchMedia('(min-width:1100px) and (min-resolution:1.5dppx)').matches ? '-gross' : '';   // feine, große Bildschirme bekommen die Fotos mit 1920 statt 1440 Punkten, dieselbe Regel steht beim Vorladen in werkzeuge/bauen.mjs
let P3 = null; if (!ruhig) try { P3 = pass3d(cv); } catch (e) { console.warn('3D nicht verfügbar, der Einstieg zeigt Standbilder.', e.message); }

let W = 1, H = 1, an = false, S = scrollY, wach = false, letzte = 0, start = null, ziel = null, geladen = false, hub = 1, dreht = .4;   // hub: Scrollweg je Blatt, dreht: bei diesem Anteil trifft die Kante den Pass
let weg, ph = 0, phv = 0, us = 0, usv = 0, yo = 0, yv = 0, mx = 0, zx = 0, altS = 0, altY = 0, stossT = 0;   // ph: Drehung durch Scrollen, us: Drehung durch die Hand, yo: Federweg am Band
export const ruhepunkt = n => sek.offsetTop + hub * n;
// Bis zur Kante hebt das Blatt den Pass nur leicht an, dann kippt er ganz herum. So steht er nie hochkant, das Foto ist immer zu sehen
const kippt = (t, c) => t < c ? .07 * stufe(0, 1, t / c) : 1 - .07 * (1 - stufe(0, 1, (t - c) / (1 - c)));
const drehung = s => { const t = (s - sek.offsetTop) / hub; return t <= 0 ? 0 : t < 2 ? Math.floor(t) + kippt(t % 1, dreht) : 2 + kippt(klemm(t - 2), Math.max(.3, dreht)); };

/* ---------- Schärfe: in Ruhe immer mit jedem Bildschirmpunkt. Nur wenn der Rechner in Bewegung nicht mitkommt, wird während der Bewegung gröber gezeichnet ---------- */
let guete = 1, voll = 1, takte = [], probe = 0, versuche = 0, fest = false, zuletzt = null, uhr = 0;
const aufloesung = q => P3.groesse(W, H, voll * q);
function takt(ms) {
  if (ms > 400) return; takte.push(ms); if (takte.length < (guete < 1 && !probe ? 150 : 24)) return;
  const m = takte.sort((a, b) => a - b)[takte.length >> 1]; takte = [];
  // Bringt gröber zeichnen nichts, liegt es nicht am Zeichnen, etwa weil der Browser zum Stromsparen nur 30 Bilder zeigt. Dann bleibt es scharf
  if (probe) { if (m > probe * .85) { guete = 1; fest = true; } probe = 0; }
  else if (guete === 1 && !fest && m > 24) { probe = m; versuche++; guete = .62; }
  else if (guete < 1 && m < 19 && versuche < 2) guete = 1;   // vielleicht war nur das Laden im Weg: einmal neu versuchen
}
const ruhe = () => { clearTimeout(uhr); if (guete < 1) uhr = setTimeout(() => { if (!wach && an && geladen && zuletzt) { aufloesung(1); P3.male(zuletzt); } }, 180); };

function messen() {
  an = !!P3 && innerHeight >= 460; sek.classList.toggle('laeuft', an); davor.classList.toggle('laeuft', an); davor.hidden = !an; halter.classList.toggle('leer', an); cv.hidden = !an; if (!an) { schieben(); return; }
  const f = cv.getBoundingClientRect(); W = f.width; H = f.height || innerHeight; voll = Math.min(devicePixelRatio || 1, 3, Math.sqrt(1e7 / (W * H))); aufloesung(guete);   // genau ein Bildpunkt je Bildschirmpunkt, erst über 10 Millionen Punkten weniger
  // Das Wort steht oben, der Pass hängt direkt darunter. Darunter bleibt Platz für die Kante des nächsten Blatts
  const e0 = szenen[0].e, o = e0.getBoundingClientRect(), hs = e0.offsetHeight, fs = parseFloat(getComputedStyle(szenen[0].wort).fontSize), guck = parseFloat(getComputedStyle(e0).getPropertyValue('--guck')) || 56, k = kopf.offsetHeight, quer = W > H; hub = hs - guck;
  const fuss = szenen[0].wort.getBoundingClientRect().top - o.top + fs * .704, unten = quer ? hub - 14 : Math.min(...szenen.map(s => s.text.getBoundingClientRect().top - s.e.getBoundingClientRect().top)) - (W < 560 ? 24 : 44), rechts = Math.max(...szenen.map(s => s.text.getBoundingClientRect().right));
  const oben = quer ? fuss + fs * .012 : fuss + W * .03, hoch = HOCH + 2 * FOLIE, e = Math.max(120, Math.min((unten - oben) / hoch, W * (quer ? .46 : W < 560 ? .88 : .8))), nav = $('nav', kopf), navR = nav.offsetWidth ? nav.getBoundingClientRect().right : 0;
  start = { e, x: quer ? Math.min(Math.max(W * .655, rechts + 26 + e * .53, navR + 66), W - 20 - e * .53) : W / 2, y: quer ? misch(oben + hoch * e / 2, (oben + unten) / 2, .7) : (oben + unten) / 2 };
  // Wo Band und Kopfzeile sich träfen, oben oder auf dem Weg zum Halter, kommt das Band erst unter dem Kopf hervor
  const r = halter.getBoundingClientRect(), hx = r.left + r.width / 2, von = Math.min(start.x, hx), bis = Math.max(start.x, hx);
  const bb = e * .045 + 34, eng = [...kopf.children].some(c => { const b = c.getBoundingClientRect(); return b.width && b.left < bis + bb && b.right > von - bb; }); weg = eng ? [H / 2 - k - 5, H / 2 - k + 3] : undefined;
  dreht = klemm((hub - start.y) / hub, .22, .6);
  const se = r.width / (1 + 2 * FOLIE), oy = sek.offsetTop; ziel = { e: se, x: hx, y: r.top + scrollY + r.height / 2 }; ziel.ab = oy + 2 * hub + hub * .06; ziel.s = Math.max(ziel.ab + hub * .5, ziel.y - H * .52); weck(); schieben();
}
function weck() { if (!wach && an && geladen) { wach = true; letzte = 0; requestAnimationFrame(bild); } }

function bild(zeit) {
  aufloesung(guete); const lief = !!letzte, roh = letzte ? zeit - letzte : 16.7, dt = Math.min(roh, 40) / 1000; letzte = zeit; const s = scrollY, v = (s - altS) / Math.max(dt, .008); if (s === altS) schnitt(0); altS = s;
  if (Math.abs(s - S) > H * 1.6) S = s; S += (s - S) * (1 - Math.exp(-dt * 18)); if (Math.abs(s - S) < .2) S = s; zx += (mx - zx) * (1 - Math.exp(-dt * 5)); if (Math.abs(mx - zx) < .002) zx = mx;
  const l = klemm((S - ziel.ab) / (ziel.s - ziel.ab));
  // Drehung: Feder folgt dem Scrollen und schwingt leicht nach. Von Hand angestoßen läuft sie frei aus und rastet auf der Vorderseite ein
  const phz = drehung(S); for (let i = 0; i < 4; i++) { const d = dt / 4; phv += ((phz - ph) * 96 - phv * 13.5) * d; ph += phv * d; const voll = Math.round(us / 2) * 2; if (!P3.gegriffen && Math.abs(usv) < 2.4) usv += ((voll - us) * 34 - usv * 6.5) * d; else usv *= Math.exp(-1.1 * d); us += usv * d; yv += (-yo * 95 - yv * 9) * d; yo += yv * d; }
  // Wohin: erst fest im Raum, dann zum Halter im nächsten Abschnitt und mit ihm weiter
  const kx = stufe(0, .8, l), ky = stufe(.15, 1, l), e = misch(start.e, ziel.e, ky), x = misch(start.x, ziel.x, kx), y = misch(start.y, ziel.y - S, ky);
  const fort = y + e * .5 < -60; if (fort) { P3.leeren(); wach = false; zuletzt = null; return; }
  const ring = y - OESE * e, ay = Math.min(-e * 1.3, ring - e * .8), band = Math.max(e * .4, ring + yo * e - ay), schub = klemm(v / H, -6, 6); if (Math.abs(schub) > .05) yv -= schub * dt * 1.1;   // das Blatt drückt von unten
  const unruhe = P3.rechne(x - W / 2, H / 2 - ay, band, e, dt, [klemm(phv, -3.5, 3.5) * e * .5 + schub * e * .1, 0, -schub * e * 2.4]);
  P3.male(zuletzt = { e, dreh: (ph + us) * Math.PI + zx * .15, seiten: [ph < 1 ? FOTOS[0] : FOTOS[2], ph < 2 ? FOTOS[1] : FOTOS[3]], schatten: misch(1, .62, ky), weg });
  if (lief) takt(roh);
  if (S !== s || zx !== mx || P3.gegriffen || unruhe > .5 || Math.abs(phv) + Math.abs(phz - ph) + Math.abs(usv) + Math.abs(us - Math.round(us / 2) * 2) + Math.abs(yv) + Math.abs(yo) > .004) requestAnimationFrame(bild); else { wach = false; ph = phz; us = 0; ruhe(); }
}
// Das steigende Blatt schneidet die vordere Lage der Wörter ab, beim schnellen Scrollen etwas früher, damit nie ein Buchstabe über seiner Kante steht
function schnitt(tempo) { const t = (scrollY - sek.offsetTop) / hub; szenen.forEach((s, i) => { const q = t - i, c = q > .3 && q < 1 ? `inset(0 0 ${Math.ceil(q * hub + innerHeight - hub + tempo + hebt)}px 0)` : ''; if (s.c !== c) { s.c = c; s.kopie.style.clipPath = c; } }); }
// Das verdeckte Blatt sinkt etwas zurück, die Beschriftung der Kante verschwindet, bevor sie unter die Kopfzeile kommt
function schieben() {
  const hoch = innerHeight > innerWidth; rufe.forEach((r, i) => r && r.classList.toggle('aus', blaetter[i].getBoundingClientRect().top < innerHeight * (hoch ? .86 : .46)));   // am Handy geht sie, bevor der Pass davor hängt
  if (!an) { szenen.forEach(s => s.e.style.removeProperty('--zu')); return; }
  const t = (scrollY - sek.offsetTop) / hub, tempo = Math.max(0, scrollY - altY); altY = scrollY; if (t > 3.4 && szenen[2].z === '1.000') return;
  szenen.forEach((s, i) => { const z = klemm(t - i).toFixed(3); if (s.z !== z) { s.z = z; s.e.style.setProperty('--zu', z); s.kopie.style.setProperty('--zu', z); } const q = t - i, d = (q < 0 ? 1 - stufe(.012, .07, -q) : q < 1 ? 1 : 0).toFixed(3); if (s.d !== d) { s.d = d; s.kopie.style.opacity = d; s.kopie.style.visibility = +d ? 'visible' : 'hidden'; } });
  schnitt(tempo);
}

/* ---------- Wink: bleibt jemand oben stehen, hebt sich das nächste Blatt zweimal kurz an. hebt: so viel höher darf es dabei stehen ---------- */
let gewinkt = 0, hebt = 0; const winke = () => { if (!an || !geladen || scrollY > 8 || hand || gewinkt > 1 || document.hidden) return; gewinkt++; hebt = 30; setTimeout(() => { hebt = 0; }, 2200); sek.classList.remove('winkt'); void sek.offsetWidth; sek.classList.add('winkt'); setTimeout(() => { if (scrollY < 8) { yv -= .55; P3.stups(P3.lage.e * (W < 560 ? .2 : .5)); weck(); } }, 160); setTimeout(winke, 6000); };

/* ---------- Anfassen ---------- */
const welt = e => [e.clientX - W / 2, H / 2 - e.clientY], trifft = e => { if (!an || !geladen) return null; const p = welt(e), L = P3.lage, d = [p[0] - L.mitte[0], p[1] - L.mitte[1]], b = Math.max(.3, Math.hypot(L.x[0], L.x[1])), q = d[0] * L.u[1] - d[1] * L.u[0], h = d[0] * L.u[0] + d[1] * L.u[1]; return Math.abs(q) < L.e * .53 * b && Math.abs(h) < L.e * (HOCH / 2 + FOLIE) ? p : null; };
let hand = null;
addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button,.kopf,dialog')) return; const p = trifft(e); if (!p) return; const k = P3.karte(); hand = { id: e.pointerId, d: [k[0] - p[0], k[1] - p[1]], x: e.clientX, t: performance.now(), v: 0, weg: 0 }; P3.greif([k[0], k[1], k[2]]); document.documentElement.classList.add('greift'); if (e.pointerType === 'mouse') e.preventDefault(); weck(); });
addEventListener('pointermove', e => {
  if (hand && e.pointerId === hand.id) { const p = welt(e), t = performance.now(), dx = e.clientX - hand.x; hand.v = misch(hand.v, dx / Math.max(4, t - hand.t), .5); hand.x = e.clientX; hand.t = t; hand.weg += Math.abs(dx); P3.greif([p[0] + hand.d[0], p[1] + hand.d[1], P3.lage.e * .1]); us += dx / P3.lage.e * .42; weck(); return; }
  if (e.pointerType !== 'mouse' || !an) return; const vorher = mx; mx = klemm(e.clientX / W * 2 - 1, -1, 1); const p = trifft(e); document.documentElement.classList.toggle('greifbar', !!p && !e.target.closest('a,button')); if (p && performance.now() - stossT > 30) { stossT = performance.now(); P3.stups(klemm(e.movementX, -30, 30) * 9); } if (mx !== vorher && P3.lage.mitte[1] < H) weck();
}, { passive: true });
const los = e => { if (!hand || e.pointerId !== hand.id) return; const { v, weg, t } = hand; hand = null; P3.greif(null); document.documentElement.classList.remove('greift'); if (e.type === 'pointerup') { if (weg < 4) usv += 5.2; else if (performance.now() - t < 80) usv += klemm(v * 5, -11, 11); } weck(); };
addEventListener('pointerup', los); addEventListener('pointercancel', los);

/* ---------- Los ---------- */
addEventListener('scroll', () => { weck(); schieben(); }, { passive: true }); addEventListener('resize', messen); (function schirm() { matchMedia(`(resolution:${devicePixelRatio}dppx)`).addEventListener('change', () => { messen(); schirm(); }, { once: true }); })(); new ResizeObserver(messen).observe(document.body);
// Mit der Tastatur zu einem Link auf einem Blatt: hinscrollen, bis es offen liegt
szenen.forEach((s, n) => s.text.addEventListener('focusin', () => { if (an && Math.abs(scrollY - ruhepunkt(n)) > 4 && document.activeElement.matches(':focus-visible')) scrollTo({ top: ruhepunkt(n), behavior: 'instant' }); }));
rufe.forEach((r, n) => r && r.addEventListener('click', e => { if (!an) return; e.preventDefault(); scrollTo({ top: ruhepunkt(n), behavior: 'smooth' }); }));
const hole = n => Promise.all(['hinten', 'vorn'].map(t => { const i = new Image(); i.src = `img/pass/${n}-${t}${GROSS}.webp`; return i.decode().then(() => P3.lade(`${n}-${t}`, i)); }));
const drucken = () => { for (const n in AUFDRUCK) P3.drucke(n, ...AUFDRUCK[n]); P3.schrift(); };
const warte = () => new Promise(r => 'requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 700 }) : setTimeout(r, 60));
async function laden() { const t = scrollY / hub; await Promise.all([hole(FOTOS[klemm(Math.round(t), 0, 3)]), document.fonts.load('800 40px Archivo').then(drucken, drucken)]); if (!geladen) { geladen = true; altS = S = scrollY; messen(); ph = drehung(S); yo = t < .3 ? -((start.y + start.e * .6) / start.e + .3) : 0; const e = start.e; P3.setzen(start.x - W / 2 - e * .1, H / 2 + e * 1.3, e * .4, e); setTimeout(winke, 3200); } for (const n of FOTOS) if (!P3.da(n)) { await warte(); await hole(n).catch(() => {}); weck(); } }
if (P3) { cv.addEventListener('webglcontextlost', e => { e.preventDefault(); geladen = false; }); cv.addEventListener('webglcontextrestored', () => { P3.neu(); laden(); }); }
messen(); if (an) { P3.lage.mitte[0] = start.x - W / 2; ph = drehung(scrollY); }
export const bereit = P3 ? laden().catch(e => console.warn('Pass konnte nicht geladen werden.', e.message)) : Promise.resolve();
window.__pass = { get stand() { return { ph, us, start, ziel, geladen, wach, guete, hub, dreht }; }, ruhepunkt, lage: () => [W / 2 + P3.lage.mitte[0], H / 2 - P3.lage.mitte[1]] };   // nur zum Prüfen
