// Startseite ab „Nachrichten kennen …“: Namen, laufende Fotoreihen, Leistungen und Dokus. Der Einstieg steht in js/einstieg.js, der Ablauf in js/ablauf.js.
import { foto } from './daten.js';
import { schau } from './schau.js';
import { beiScroll } from './seite.js';
import { weck, los } from './ablauf.js';
import { bereit } from './einstieg.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], still = () => document.documentElement.classList.contains('still');
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), stufe = (a, b, v) => { const u = klemm((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// Lesezeichen und Links auf die Abschnitte der alten Website führen weiter ans Ziel
const FRUEHER = { '#contact': 'buchen.html', '#portfolio': 'portfolio.html', '#services': '#leistungen', '#about': '#ueber' }[location.hash]; if (FRUEHER) location.replace(FRUEHER);

/* ---------- Scrollen: Satz leuchtet, das Blatt mit den Namen faltet sich auf, Fotos laufen über die ganze Breite, die Leinwand wächst ---------- */
const satz = $('.leuchtet'), worte = satz.textContent.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w; return s; }); satz.textContent = ''; worte.forEach((w, i) => satz.append(i ? ' ' : '', w));
const schirm = $('.schirm'), baender = $$('.band').map(e => ({ e, eigen: [...e.children], P: 1, weg: 0 })); let satzStand = -1;
// Der Inhalt wiederholt sich so oft, bis die Zeile an jeder Stelle von Rand zu Rand gefüllt ist
function fuellen() { const w = innerWidth; for (const b of baender) { const g = parseFloat(getComputedStyle(b.e).columnGap) || 0, l = b.eigen[b.eigen.length - 1]; b.P = Math.max(1, l.offsetLeft + l.offsetWidth - b.eigen[0].offsetLeft + g); b.weg = Math.min(b.P * .9, w * .55); let n = Math.ceil((w + b.weg + b.P * .06) / b.P), da = b.e.children.length / b.eigen.length; for (; da < n && da < 9; da++) b.eigen.forEach(x => { const c = x.cloneNode(true); c.setAttribute('aria-hidden', 'true'); if (c.href) c.tabIndex = -1; b.e.append(c); }); } }
// Namen: das Blatt ist immer genau so weit aufgefaltet, wie unten Platz im Bild ist. So sind von Anfang an alle Zeilen zu sehen
const falze = $$('.falz').map(e => ({ e, zeilen: $$('li', e), k: -1 }));
function falte(h) {
  for (const f of falze) { const b = f.e.getBoundingClientRect(); if (!b.height || b.bottom < -80 || b.top > h * 1.2) { if (f.an) f.e.classList.toggle('faltet', f.an = false); continue; }
    const k = klemm((h * .93 - b.top) / b.height, .07), an = k < 1; if (an !== !!f.an) f.e.classList.toggle('faltet', f.an = an); if (Math.abs(k - f.k) < .0005) continue; f.k = k;
    // Winkel so, dass eine Zeile in der Perspektive genau k mal so hoch wirkt: dann treffen sich die Kanten der Falten ohne Lücke, in jedem Browser. Drehpunkt ist die Faltkante, mittig
    const P = 1300, hoch = b.height / f.zeilen.length, w = Math.max(0, Math.acos(k * P / Math.hypot(P, k * hoch)) - Math.atan2(k * hoch, P)), s = Math.sin(w); f.zeilen.forEach((z, i) => { const u = i % 2, m = b.width / 2, g = u * hoch; if (!an) { z.style.transform = ''; z.style.setProperty('--s', 0); return; } z.style.transform = `translate3d(${m}px,${((i + u) * k * hoch - i * hoch).toFixed(2)}px,0) perspective(${P}px) rotateX(${(u ? w : -w).toFixed(4)}rad) translate3d(${-m}px,${-g}px,0)`; z.style.setProperty('--s', (s * (u ? .1 : .34)).toFixed(3)); }); }
}
beiScroll(() => {
  weck(); const h = innerHeight; if (still()) { falze.forEach(f => { f.k = -1; f.zeilen.forEach(z => { z.style.transform = ''; z.style.setProperty('--s', 0); }); }); worte.forEach(w => w.classList.remove('aus')); schirm.style.removeProperty('--gross'); return; }
  const r = satz.getBoundingClientRect(), n = Math.round(klemm((h * .84 - r.top) / (h * .42)) * worte.length); if (n !== satzStand) { satzStand = n; worte.forEach((w, i) => w.classList.toggle('aus', i >= n)); }
  falte(h);
  for (const b0 of baender) { const { e, P, weg, hin } = b0; const b = e.parentElement.getBoundingClientRect(); if (b.bottom < -50 || b.top > h + 50) continue; const k = klemm((h - b.top) / (h + b.height)), t = 'zurueck' in e.dataset ? 1 - k : k; e.style.setProperty('--zug', `${(hin ?? -P * .05 - t * weg).toFixed(1)}px`); }
  const o = schirm.offsetTop + schirm.offsetParent.offsetTop - scrollY; if (o < h * 1.1 && o > -h) schirm.style.setProperty('--gross', schirm.querySelector('iframe') ? 1 : stufe(h, h * .3, o).toFixed(3));
});

/* ---------- Portfolio: Klick öffnet das Foto groß. Mit der Tastatur rückt die Reihe so, dass das gewählte Foto ganz zu sehen ist ---------- */
const reihen = $('.reihen'), gezeigt = [...new Set($$('a', reihen).map(a => a.dataset.id))].map(foto);
reihen.addEventListener('click', e => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); const r = a.getBoundingClientRect(); schau(gezeigt, a.dataset.id, { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }, f => $(`a[data-id="${f.id}"]`, reihen).focus({ preventScroll: true })); });
reihen.addEventListener('focusin', e => { const a = e.target.closest('a'), b = a && baender.find(x => x.e.contains(a)); if (!b || !a.matches(':focus-visible')) return; b.hin = Math.min(0, innerWidth / 2 - a.offsetLeft - a.offsetWidth / 2); b.e.style.setProperty('--zug', `${b.hin.toFixed(1)}px`); });
reihen.addEventListener('focusout', () => { baender.forEach(b => { delete b.hin; }); });

/* ---------- Los ---------- */
fuellen(); document.fonts.ready.then(fuellen); addEventListener('resize', fuellen); los(bereit);

/* ---------- Leistungen: alle zu, ein Klick öffnet ---------- */
const punkte = $$('.punkt');
// Geht darüber etwas zu, bliebe der angeklickte Punkt sonst nicht unter dem Finger
const halte = (p, o) => { const bis = performance.now() + (ruhig ? 60 : 600); let frei = true; const los = () => { frei = false; }; ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, los, { once: true, passive: true })); const f = () => { if (!frei) return; const d = p.getBoundingClientRect().top - o; if (Math.abs(d) > .5) scrollBy({ top: d, behavior: 'instant' }); if (performance.now() < bis) requestAnimationFrame(f); else insBild(p); }; requestAnimationFrame(f); };
const insBild = p => { const r = p.getBoundingClientRect(), d = r.top < 76 ? r.top - 84 : Math.min(r.top - 84, Math.max(0, r.bottom - innerHeight + 20)); if (Math.abs(d) > 2) scrollBy({ top: d, behavior: ruhig ? 'instant' : 'smooth' }); };
punkte.forEach(p => { const k = $('button', p); k.onclick = () => { const auf = !p.classList.contains('auf'), o = p.getBoundingClientRect().top; punkte.forEach(q => { const an = q === p && auf; q.classList.toggle('auf', an); $('button', q).setAttribute('aria-expanded', an); }); if (auf) halte(p, o); }; });

/* ---------- Film: ein Klick auf ein Vorschaubild spielt sofort ab. YouTube lädt erst dann ---------- */
const start = $('.start', schirm), titelbild = $('img', schirm), dokus = $$('.dokus button');
function spiele(b) { dokus.forEach(k => k === b ? k.setAttribute('aria-current', 'true') : k.removeAttribute('aria-current')); const id = b.dataset.id; titelbild.removeAttribute('srcset'); titelbild.src = `img/film/${id}-1280.webp`; titelbild.alt = 'Vorschaubild: ' + b.dataset.titel; $('strong', start).textContent = b.dataset.titel; schirm.style.setProperty('--gross', 1);
  const alt = $('iframe', schirm); alt && alt.remove(); const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`; f.title = b.dataset.titel; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.width = 1280; f.height = 720; schirm.append(f); start.hidden = true; f.focus({ preventScroll: true });
  const r = schirm.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) scrollBy({ top: r.top - Math.max(76, (innerHeight - r.height) / 2), behavior: ruhig ? 'instant' : 'smooth' }); }
dokus.forEach(b => { b.onclick = () => spiele(b); }); start.onclick = () => spiele($('.dokus [aria-current]') || dokus[0]);
