// „So läuft ein Auftrag“: vier Stationen untereinander, verbunden durch einen roten Faden. Beim Scrollen löst sich von jeder fertigen Karte die nächste,
// wandert am Faden nach unten, kippt dabei um und wird zum nächsten Schritt. Nichts bleibt stehen: Anfrage, Angebot, Sucherbild und Abzüge bauen sich von oben nach unten auf.
// Bewegt werden nur Ebenen (transform, opacity), kein Video, keine Bildfolge. Darum läuft es auch auf schwachen Rechnern.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], wurzel = document.documentElement;
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = u => u * u * (3 - 2 * u), stufe = (a, b, v) => weich(klemm((v - a) / (b - a))), misch = (a, b, t) => a + (b - a) * t;
const abl = $('.ablauf'), titel = $('h2', abl), schritte = $$('.schritte>li', abl), texte = $$('.s-text', abl), plaetze = $$('.platz', abl), schein = $('.w-schein', abl), bahn = $('.faden', abl), rot = $('.rot', bahn);
const karten = $$('.w-karte', abl).map(e => ({ e, wd: 0, v: 0, zuck: 0, zv: 0 })), abzuege = $$('.w-abzug', abl), zeilen = $$('.w-zettel dd span', abl), haken = $$('.w-angebot li', abl), unscharf = $('.w-unscharf', abl), feld = $('.w-feld', abl);
const NEIGT = [2, -2.4, 1.6], LIEGT = [-2.6, 1.8, 2.2, -1.6, -1.8, 2.8];   // so schief liegen Karten und Abzüge am Ende
const still = () => wurzel.classList.contains('still');
let W = 1, H = 1, oben = 0, hoch = 1, O = null, S = 0, wach = false, letzte = 0, kx = 0, ky = 0, zx = 0, zy = 0, nah = false, schmal = false;

function messen() {
  wurzel.classList.toggle('still', ruhig || innerHeight < 500); H = innerHeight; const r = abl.getBoundingClientRect(); oben = r.top + scrollY; W = r.width; hoch = r.height; schmal = innerWidth <= 820;
  const mitte = e => { const b = e.getBoundingClientRect(); return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, b: b.width, h: b.height, l: b.left - r.left }; }, abzug = e => { const p = e.parentElement; return mitte(p); };
  const p = plaetze.map(mitte), t = mitte(titel), n = p.length - 1; p[n].y += -p[n].h / 2 + p[n].h * .18;   // beim Stapel endet der Faden hinter der ersten Reihe
  // Der Faden: vom Titel zur ersten Karte, dann in weiten Bögen von Karte zu Karte. Am Handy gerade am linken Rand
  let d; if (schmal) { const x = p[0].l + 3; d = `M${x} ${t.y + t.h / 2 + 16}V${p[n].y}`; } else { const x = t.l + t.b + W * .03, y = t.y + t.h * .06, c = p[0], k = Math.min(c.x - x, c.y - y) * .8; d = `M${x} ${y}H${c.x - k}C${c.x - k * .35} ${y} ${c.x} ${y + k * .35} ${c.x} ${y + k}V${c.y}`; for (let i = 1; i <= n; i++) { const a = p[i - 1], b = p[i], m = (b.y - a.y) / 2, k = i === 2 ? 1.2 : W / H > 2.1 ? .45 : .72; /* erst zur Seite, dann nach unten: so streift keine Karte den Text daneben */ d += `C${a.x} ${a.y + m * k} ${b.x} ${b.y - m * (2.05 - k)} ${b.x} ${b.y}`; } }
  bahn.setAttribute('viewBox', `0 0 ${W} ${hoch}`); $$('path', bahn).forEach(e => e.setAttribute('d', d)); const lang = rot.getTotalLength(), tab = []; for (let i = 0; i <= 240; i++) { const q = rot.getPointAtLength(lang * i / 240); tab.push([q.y, q.x, lang * i / 240]); }
  O = { p, tab, lang, ab: abzuege.map(abzug), th: texte.map(e => e.offsetHeight + 22) }; texte.forEach(e => e.removeAttribute('style')); rot.style.strokeDasharray = `${lang} ${lang + 20}`;
  if (still()) { [schein, unscharf, feld, ...texte, ...abzuege, ...karten.map(k => k.e), ...zeilen].forEach(e => e.removeAttribute('style')); rot.style.strokeDashoffset = 0; schritte.forEach(l => l.classList.add('an')); haken.forEach(h => h.classList.add('an')); abl.classList.add('gestempelt'); abl.classList.remove('scharf', 'ausgeloest'); return; }
  S = scrollY; zeichne(0, true); weck();
}
export function weck() { if (!wach && O && !still()) { wach = true; letzte = 0; requestAnimationFrame(lauf); } }
// Punkt auf dem Faden zu einer Höhe
const punkt = y => { const T = O.tab; let a = 0, b = T.length - 1; while (b - a > 1) { const m = (a + b) >> 1; T[m][0] <= y ? a = m : b = m; } const f = klemm((y - T[a][0]) / Math.max(.01, T[b][0] - T[a][0])); return { x: misch(T[a][1], T[b][1], f), s: misch(T[a][2], T[b][2], f) }; };
function lauf(zeit) {
  const dt = Math.min(letzte ? zeit - letzte : 16.7, 50) / 1000, s = scrollY; letzte = zeit; const da = s + H * 1.3 > oben && s - H * .4 < oben + hoch;
  if (!da) { S = s; wach = false; zeichne(0, true); return; }
  if (Math.abs(s - S) > H * 1.5) S = s; S += (s - S) * (1 - Math.exp(-dt * 14)); if (Math.abs(s - S) < .3) S = s;
  kx += (zx - kx) * (1 - Math.exp(-dt * 6)); ky += (zy - ky) * (1 - Math.exp(-dt * 6)); if (Math.abs(zx - kx) + Math.abs(zy - ky) < .004) { kx = zx; ky = zy; }
  const ruht = zeichne(dt); if (S !== s || kx !== zx || ky !== zy || !ruht) requestAnimationFrame(lauf); else { wach = false; letzte = 0; }
}
// Zeitplan je Station: start und ziel sind Höhen im Fenster. Dazwischen reist die Karte, danach passiert auf ihr etwas
const plan = (y, vor) => { const start = Math.min(1.06 * H, (schmal ? .52 : .44) * H + (vor === undefined ? H : y - vor)), ziel = Math.min((schmal ? .7 : .64) * H, start - .2 * H), c = y + oben - S; return { t: klemm((start - c) / (start - ziel)), a: klemm((ziel - c) / (.2 * H)) }; };
function zeichne(dt, sofort) {
  const { p } = O; let ruht = true, front = p[0].y - H * 2, tat = [0, 0, 0];
  karten.forEach((k, i) => {
    const z = p[i], vor = i ? p[i - 1] : null, { t, a } = plan(z.y, vor?.y), u = weich(t); tat[i] = a;
    // Reiseweg: am Faden entlang. Die erste Karte wächst am Ende des Fadens, am Handy wandert der Text mit der Karte mit
    const y = i ? misch(vor.y, z.y, u) : z.y - (schmal ? 0 : (1 - u) * z.h * .4), x = i && !schmal ? punkt(y).x : z.x; if (t > 0) front = i ? y : misch(O.tab[0][0], z.y, u);
    // Gekippt wird im Ganzen, mit Feder: Die Karte steht nie auf der Kante, auch wenn jemand mitten im Scrollen anhält
    const wz = t < .44 ? .04 * stufe(.1, .44, t) : 1; if (sofort) { k.wd = wz; k.v = k.zuck = k.zv = 0; } else { for (let q = 0; q < 3; q++) { k.v += ((wz - k.wd) * 120 - k.v * 16) * dt / 3; k.wd += k.v * dt / 3; } if (Math.abs(wz - k.wd) + Math.abs(k.v) < .001) { k.wd = wz; k.v = 0; } else ruht = false; k.zv += (-k.zuck * 420 - k.zv * 17) * dt; k.zuck += k.zv * dt; if (Math.abs(k.zuck) + Math.abs(k.zv) < .002) k.zuck = k.zv = 0; else ruht = false; }
    const hopp = Math.sin(Math.PI * klemm(k.wd)), gr = (i ? misch(1, schmal ? .72 : .56, Math.sin(Math.PI * u)) : misch(.5, 1, u)) * (1 + .07 * hopp) - k.zuck * .05, maus = t === 1 ? 1 : 0, dreh = i ? misch(NEIGT[i - 1], NEIGT[i], u) + Math.sin(Math.PI * u) * (i % 2 ? 9 : -9) : misch(-12, NEIGT[0], u);
    k.e.style.visibility = t > 0 ? 'visible' : 'hidden'; if (t > 0) k.e.style.transform = `translate3d(${(x - z.x).toFixed(1)}px,${(y - z.y).toFixed(1)}px,0) perspective(1700px) rotateZ(${(dreh + k.zuck * 2).toFixed(2)}deg) rotateX(${((1 - k.wd) * 180 - ky * 6 * maus).toFixed(2)}deg) rotateY(${(kx * 8 * maus).toFixed(2)}deg) scale(${gr.toFixed(4)})`;
    if (schmal && i) { texte[i].style.transform = `translate3d(0,${(y - z.y).toFixed(1)}px,0)`; texte[i].style.opacity = klemm((y - vor.y - z.h - O.th[i] + 20) / 50).toFixed(2); }
    const an = t > .86; if (an !== k.an) { k.an = an; schritte[i].classList.toggle('an', an); }
  });
  // Anfrage: drei Zeilen schreiben sich
  zeilen.forEach((z, i) => { const v = klemm((tat[0] - i * .27) / .42).toFixed(3); if (z._v !== v) { z._v = v; z.style.setProperty('--a', v); } });
  // Angebot: vier Haken, dann der Stempel
  haken.forEach((h, i) => { const an = tat[1] > (i + .5) / 5.4; if (h._an !== an) h.classList.toggle('an', h._an = an); }); schalte('gestempelt', tat[1] > .88, karten[1], 9, sofort);
  // Termin: das Messfeld sucht, findet das Gesicht, das Bild wird scharf, Auslöser
  const sc = stufe(0, .78, tat[2]), irrt = Math.sin(sc * Math.PI * 2) * (1 - sc), b = p[2].b; unscharf.style.opacity = (1 - stufe(.25, .95, sc)).toFixed(3);
  feld.style.transform = `translate3d(${((misch(0, .047, sc) - irrt * .09) * b).toFixed(1)}px,${(misch(0, -.375, sc) * b * .6667).toFixed(1)}px,0) scale(${misch(1, .3, sc).toFixed(3)})`; abl.classList.toggle('scharf', tat[2] > .74); schalte('ausgeloest', tat[2] > .9, karten[2], 6, sofort);
  // Lieferung: die Abzüge lösen sich hinter dem Sucherbild und fallen Reihe für Reihe an ihren Platz. Am Handy kommen sie unter dem Text aus der Mitte, sonst lägen sie auf ihm
  const q = schmal ? { x: W / 2, y: O.ab[0].y } : p[2]; let erster = 0; abzuege.forEach((e, i) => { const z = O.ab[i], c = z.y + oben - S, t = klemm(((1.04 - (i % 2) * .05) * H - c) / (.38 * H)), u = weich(t), w = weich(klemm(t * 1.7)); if (!i) erster = t; e.style.visibility = t > 0 ? 'visible' : 'hidden'; if (t > 0) e.style.transform = `translate3d(${((q.x - z.x) * (1 - w)).toFixed(1)}px,${((q.y - z.y) * (1 - u)).toFixed(1)}px,0) rotate(${(LIEGT[i] + (1 - u) * (i % 2 ? 22 : -22)).toFixed(2)}deg) scale(${misch(schmal ? .3 : .45, 1, u).toFixed(3)})`; });
  if (erster > 0) front = misch(p[2].y, p[3].y, weich(erster)); const an = erster > .86; if (an !== abl._vier) { abl._vier = an; schritte[3].classList.toggle('an', an); }
  const f = punkt(front); rot.style.strokeDashoffset = (O.lang - (front <= O.tab[0][0] ? 0 : f.s) + .5).toFixed(1); schein.style.transform = `translate3d(${(schmal ? W / 2 : f.x).toFixed(0)}px,${klemm(front, p[0].y, p[3].y).toFixed(0)}px,0) translate(-50%,-50%)`;
  return ruht;
}
// Einrasten: Stempel und Auslöser geben der Karte einen kleinen Ruck
function schalte(name, an, k, ruck, sofort) { if (abl['_' + name] === an) return; abl['_' + name] = an; abl.classList.toggle(name, an); if (an && !sofort) k.zv = ruck; }
export function los(bereit) {
  new ResizeObserver(messen).observe(document.body); addEventListener('resize', messen); addEventListener('load', messen); messen(); document.fonts.ready.then(messen); if (ruhig) return;
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !nah) return; zx = klemm(e.clientX / innerWidth * 2 - 1, -1, 1); zy = klemm(e.clientY / innerHeight * 2 - 1, -1, 1); weck(); }, { passive: true });
  new IntersectionObserver(e => { nah = e.at(-1).isIntersecting; abl.classList.toggle('nah', nah); }, { rootMargin: '40% 0px' }).observe(abl);
  // Fotos rechtzeitig laden und entpacken, damit unterwegs nichts nachkommt
  const voraus = async () => { for (const i of $$('.platz img', abl)) { i.loading = 'eager'; try { await i.decode(); } catch {} } }; new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); bereit.then(voraus); } }, { rootMargin: '260% 0px' }).observe(abl);
}
