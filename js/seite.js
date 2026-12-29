// Gemeinsam auf allen Seiten: Kopf passt sich dem Untergrund an, Menü auf dem Handy.
const kopf = document.querySelector('.kopf'), teile = [...document.querySelectorAll('[data-ton]')];
export const ton = { zwang: null };
export function kopfTon() { const y = 38; let d = { ton: 'dunkel' }, klar = false; for (const e of teile) { if (e.dataset.nur && innerWidth > 760) continue; const r = e.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { d = e.dataset; klar = d.kopf === 'klar' && (d.nur ? scrollY < 8 : r.bottom >= innerHeight - 1); } }
  kopf.classList.toggle('auf-hell', (ton.zwang && ton.zwang()) || d.ton === 'hell'); kopf.classList.toggle('klar', klar); kopf.classList.toggle('halb', d.kopf === 'halb'); if (d.grund) kopf.style.setProperty('--grund', d.grund); else kopf.style.removeProperty('--grund'); if (d.licht) kopf.style.setProperty('--licht', d.licht); else kopf.style.removeProperty('--licht'); }
let dran = false; const hoerer = new Set([kopfTon]);
export const beiScroll = f => { hoerer.add(f); f(); };
const los = () => { if (dran) return; dran = true; requestAnimationFrame(() => { dran = false; hoerer.forEach(f => f()); }); };
addEventListener('scroll', los, { passive: true }); addEventListener('resize', los); kopfTon();
const weich = () => setTimeout(() => document.documentElement.classList.add('bereit'), 120); document.readyState === 'complete' ? weich() : addEventListener('load', weich, { once: true });   // sanftes Scrollen erst nach dem Ankommen
const m = document.querySelector('.menue'); document.querySelector('.menue-knopf').onclick = () => m.showModal(); m.querySelector('.zu').onclick = () => m.close(); m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => m.close()));
