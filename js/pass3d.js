// Der große Pass, live in 3D (WebGL2, ohne Bibliothek). Band, Schließe und Karte entstehen hier aus Formeln, es wird kein Modell geladen.
// Maße: 1 Einheit = Breite des Fotos. Der Pass ist nur das Foto im Verhältnis 3:2 in einer klaren Hülle, ohne Beschriftung.
// TEIL ist die Größe von Band, Schließe, Ring und Lasche im Verhältnis zur Karte.
export const FOTO = 2 / 3, HOCH = FOTO, FOLIE = .022, TEIL = .54, OESE = HOCH / 2 + FOLIE + .062 * TEIL;   // OESE: Mitte der Karte bis zum Ring
const PI = Math.PI, KNOTEN = 12;

/* ---------- Formen ---------- */
const formen = () => {
  const v = [], idx = [], teile = {}; let ab = 0; const p = (...a) => (v.push(...a), v.length / 6 - 1), fertig = n => { teile[n] = [ab, idx.length - ab]; ab = idx.length; };
  const eck = (w, h, r, n = 8) => { const o = []; [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([x, y, q]) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * PI / 2; o.push([x * (w / 2 - r) + r * Math.cos(a), y * (h / 2 - r) + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } }); return o; };
  // Umriss nach hinten ziehen, vorn und hinten mit Fase und Deckel
  const block = (u, t, f, deckel = true) => { const S = [[-t / 2, f, -.7], [-t / 2 + f, 0, 0], [t / 2 - f, 0, 0], [t / 2, f, .7]], n = u.length; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = u[i], b = u[(i + 1) % n], q = [S[k], S[k + 1]], nz = k === 1 ? 0 : k ? .7 : -.7, e = [a, b].flatMap(c => q.map(s => p(c[0] - c[2] * s[1], c[1] - c[3] * s[1], s[0], c[2], c[3], nz))); idx.push(e[0], e[2], e[1], e[1], e[2], e[3]); }
    if (deckel) for (const s of [S[0], S[3]]) { const m = p(0, 0, s[0], 0, 0, Math.sign(s[2])), r = u.map(c => p(c[0] - c[2] * s[1], c[1] - c[3] * s[1], s[0], 0, 0, Math.sign(s[2]))); r.forEach((q, i) => idx.push(m, q, r[(i + 1) % n])); } };
  block(eck(.17, .125, .022), .042, .009); fertig('schliesse');
  { const n = 20; for (const [y0, y1, r] of [[-.085, -.062, .021], [-.108, -.085, .03], [-.125, -.108, .02]]) for (let i = 0; i < n; i++) { const e = [i, i + 1].flatMap(j => { const a = 2 * PI * j / n, c = Math.cos(a), s = Math.sin(a); return [p(r * c, y0, r * s, c, 0, s), p(r * c, y1, r * s, c, 0, s)]; }); idx.push(e[0], e[2], e[1], e[1], e[2], e[3]); } fertig('wirbel'); }
  { const R = .046, r = .0095, A = 40, C = 12, k = v.length / 6; for (let i = 0; i <= A; i++) for (let j = 0; j <= C; j++) { const a = 2 * PI * i / A, b = 2 * PI * j / C, c = Math.cos(b); p((R + r * c) * Math.cos(a), (R + r * c) * Math.sin(a), r * Math.sin(b), c * Math.cos(a), c * Math.sin(a), Math.sin(b)); } for (let i = 0; i < A; i++) for (let j = 0; j < C; j++) { const e = k + i * (C + 1) + j; idx.push(e, e + C + 1, e + 1, e + 1, e + C + 1, e + C + 2); } fertig('ring'); }
  block(eck(1 + 2 * FOLIE, HOCH + 2 * FOLIE, .04, 10), .011, .002, false); fertig('kante');
  return { v: new Float32Array(v), idx: new Uint16Array(idx), teile };
};

/* ---------- Licht: zwei Leuchtflächen und ein heller Boden, wie im Fotostudio ---------- */
const LICHT = `precision highp float;
float feld(vec2 q,vec2 m,vec2 g,float w){vec2 d=abs(q-m)-g;return (1.-smoothstep(-w,w,d.x))*(1.-smoothstep(-w,w,d.y));}
vec3 raum(vec3 r){float o=r.y*.5+.5;vec3 c=mix(vec3(.10,.10,.11),vec3(.40,.41,.43),o*o);if(r.z>.02){vec2 q=r.xy/r.z;c+=vec3(1.,.985,.96)*1.5*feld(q,vec2(-.95,1.05),vec2(.52,.42),.1);c+=vec3(.92,.96,1.)*1.1*feld(q,vec2(1.45,.1),vec2(.13,1.5),.07);}return c;}`;
const VS = `#version 300 es
in vec3 p;in vec3 n;uniform mat4 M;uniform vec4 K;out vec3 w,N,l;
void main(){vec4 a=M*vec4(p,1.);w=a.xyz;l=p;N=mat3(M)*n;float s=K.z/(K.z-a.z);gl_Position=vec4(a.x*s*K.x,a.y*s*K.y,-a.z*K.w,1.);}`;
const FS = {
  metall: `#version 300 es
${LICHT}in vec3 w,N,l;uniform vec4 K;uniform float schliesse,licht;out vec4 o;
void main(){vec3 n=normalize(N),v=normalize(vec3(0,0,K.z)-w);if(dot(n,v)<0.)n=-n;vec3 R=reflect(-v,n);vec3 c=mix(vec3(.26,.27,.29),vec3(.93,.935,.94),smoothstep(-.75,.7,n.y*.8-n.x*.35+n.z*.25))*.86+raum(R)*.22;c*=1.-.35*smoothstep(.55,.95,abs(R.y+.25)*(1.-n.z*.4));if(schliesse>.5&&l.z>.012){float s=feld(l.xy,vec2(0,.026),vec2(.053,.0035),.002)+feld(l.xy,vec2(0,-.026),vec2(.053,.0035),.002);c*=1.-.9*min(1.,s);}o=vec4(min(c,1.)*licht,1.);}`,
  kante: `#version 300 es
${LICHT}in vec3 w,N,l;uniform vec4 K;out vec4 o;
void main(){vec3 n=normalize(N),v=normalize(vec3(0,0,K.z)-w);if(dot(n,v)<0.)n=-n;vec3 c=raum(reflect(-v,n));float a=.42;o=vec4((vec3(.82,.84,.86)*.55+c*.5)*a,a);}`,
  karte: `#version 300 es
${LICHT}in vec3 w,N,l;uniform vec4 K;uniform mat4 M;uniform float seite,name;uniform sampler2D druck,hinten,vorn;uniform vec2 tiefe;out vec4 o;
float kasten(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  vec2 p=vec2(l.x*seite,l.y);float px=max(fwidth(p.x),fwidth(p.y))*.75;
  float aus=min(kasten(p,vec2(${.5 + FOLIE},${(HOCH / 2 + FOLIE).toFixed(4)}),.04),kasten(p-vec2(0,${(HOCH / 2 + FOLIE + .03 * TEIL).toFixed(4)}),vec2(${.2 * TEIL},${.085 * TEIL}),${.035 * TEIL}));   // Folie mit Lasche
  float loch=kasten(p-vec2(0,${OESE.toFixed(4)}),vec2(${.075 * TEIL},${.0165 * TEIL}),${.0165 * TEIL});aus=max(aus,-loch);
  float A=1.-smoothstep(-px,px,aus);if(A<.004)discard;
  vec3 n=normalize(N)*sign(seite),v=normalize(vec3(0,0,K.z)-w);mat3 T=mat3(normalize(M[0].xyz)*seite,normalize(M[1].xyz),n);vec3 b=v*T;   // Blick aus Sicht der Karte
  float innen=1.-smoothstep(-px,px,kasten(p,vec2(.5,${(HOCH / 2).toFixed(4)}),.015));
  // Foto als Fenster: der Hintergrund liegt tiefer als die Personen und verschiebt sich, wenn der Pass schwingt
  vec2 f=vec2(p.x+.5,(${(HOCH / 2).toFixed(4)}-p.y)/${FOTO.toFixed(4)});vec2 z=b.xy/max(b.z,.35);z.y=-z.y;
  vec2 h=(f-.5-clamp(z*tiefe.x,-.036,.036))/1.08+.5,fv=(f-.5-clamp(z*tiefe.y,-.02,.02))/1.08+.5;vec3 B=texture(hinten,h,-.6).rgb;vec4 V=texture(vorn,fv,-.6);
  // Aufschrift nur auf Aarons Bild: liegt zwischen Hintergrund und Person, darunter wird der Hintergrund etwas dunkler
  if(name>.5){float d=texture(druck,f,-.5).a;B=mix(B*mix(.36,1.,smoothstep(.1,.5,f.y)),vec3(1.),d);}vec3 c=V.rgb+B*(1.-V.a);
  vec3 k=mix(vec3(.80,.82,.84),c,innen);float al=mix(.34,1.,innen);
  float rand=smoothstep(-.014,-.003,aus);al=mix(al,.62,rand*(1.-innen));                              // geschmolzene Kante der Folie
  // Folie: leicht wellig, spiegelt die Leuchtflächen
  vec3 m=normalize(n+T*vec3(.022*sin(p.y*5.+1.3)+.012*sin(p.x*9.+p.y*4.),.018*cos(p.x*6.-.4)+.01*sin(p.y*11.),0.));vec3 R=reflect(-v,m);float fr=.02+.5*pow(1.-max(dot(m,v),0.),4.);vec3 S=max(raum(R)-.14,0.)*(fr+.03);
  float seitlich=.62+.38*smoothstep(.1,.88,n.z);k*=seitlich;
  vec3 g=k*al+S;o=vec4(g,max(al,min(1.,max(S.r,S.b))))*A;}`,
};
const VB = `#version 300 es
in vec4 p;in vec4 q;uniform vec4 K;out vec2 u;out vec3 w,N;out float s;
void main(){w=p.xyz;s=p.w;u=q.xy;N=vec3(q.z,0.,q.w);float t=K.z/(K.z-w.z);gl_Position=vec4(w.x*t*K.x,w.y*t*K.y,-w.z*K.w,1.);}`;
const FB = `#version 300 es
${LICHT}in vec2 u;in vec3 w,N;in float s;uniform vec4 K;uniform vec2 weg;uniform sampler2D schrift;out vec4 o;
void main(){if(u.y<.145)discard;vec3 n=normalize(N),v=normalize(vec3(0,0,K.z)-w);float t=texture(schrift,vec2(u.y/1.75,u.x)).r;vec2 f=fwidth(u);
  float g=(1.-smoothstep(.0015,.006,f.x*.09))*.5*(sin(u.x*260.)*sin(u.y*1500.));   // Gewebe, nur aus der Nähe
  float naht=smoothstep(.03,.045,u.x)*(1.-smoothstep(.06,.075,u.x))+smoothstep(.925,.94,u.x)*(1.-smoothstep(.955,.97,u.x));
  vec3 c=vec3(.93,.935,.94)*(1.+g*.09-naht*.10);float l=.72+.5*max(0.,dot(n,normalize(vec3(-.5,.35,.75))));c=min(c*l*.93,1.);c=mix(c,vec3(.03),t*.92);o=vec4(c*s,1.)*(1.-smoothstep(weg.x,weg.y,w.y));}`;
const VQ = `#version 300 es
in vec2 p;uniform vec4 r;uniform vec2 dr,B,M;out vec2 q;
out float hoch;void main(){q=p*(r.zw+B.x*2.6);vec2 a=vec2(q.x*dr.x-q.y*dr.y,q.x*dr.y+q.y*dr.x)+r.xy;hoch=a.y;gl_Position=vec4(a*M,0.,1.);}`;
// Weicher Schatten eines Rechtecks, exakt gerechnet statt weichgezeichnet
const FQ = `#version 300 es
precision highp float;in vec2 q;in float hoch;uniform vec4 r;uniform vec2 B,weg;out vec4 o;
float e(float x){return .5+.5*sign(x)*sqrt(1.-exp(-1.2732*x*x));}
void main(){vec2 s=vec2(1.,1.)/(B.x*1.4142);float a=(e((q.x+r.z)*s.x)-e((q.x-r.z)*s.x))*(e((q.y+r.w)*s.y)-e((q.y-r.w)*s.y));o=vec4(0.,0.,0.,a*B.y*(1.-smoothstep(weg.x,weg.y,hoch)));}`;

export function pass3d(cv) {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw Error('WebGL2 fehlt');
  const prog = (a, b, orte) => { const P = gl.createProgram(); [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); P['s' + t] = x; }); orte.forEach((n, i) => gl.bindAttribLocation(P, i, n)); gl.linkProgram(P); P.pruefe = () => { if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(P['s' + gl.VERTEX_SHADER]) + gl.getShaderInfoLog(P['s' + gl.FRAGMENT_SHADER]) + gl.getProgramInfoLog(P)); const u = {}; for (let i = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(P, i).name; u[n] = gl.getUniformLocation(P, n); } P.u = u; }; return P; };
  let G, puf = {}, F, bereit = false; const tex = {};
  const baue = () => {
    G = { metall: prog(VS, FS.metall, ['p', 'n']), kante: prog(VS, FS.kante, ['p', 'n']), karte: prog(VS, FS.karte, ['p', 'n']), band: prog(VB, FB, ['p', 'q']), schatten: prog(VQ, FQ, ['p']) }; Object.values(G).forEach(P => P.pruefe()); F = formen();
    const vao = (daten, gr, art = gl.STATIC_DRAW) => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, daten, art); const st = gr.reduce((x, y) => x + y) * 4; let o = 0; gr.forEach((g, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, g, gl.FLOAT, false, st, o); o += g * 4; }); a.b = b; return a; };
    puf.form = vao(F.v, [3, 3]); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, F.idx, gl.STATIC_DRAW);
    const x = .5 + FOLIE + .015, y0 = -(HOCH / 2 + FOLIE + .01), y1 = HOCH / 2 + FOLIE + .125 * TEIL; puf.flaeche = vao(new Float32Array([-x, y0, 0, 0, 0, 1, x, y0, 0, 0, 0, 1, -x, y1, 0, 0, 0, 1, x, y1, 0, 0, 0, 1]), [3, 3]);
    puf.quad = vao(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [2]); puf.band = vao(new Float32Array(8 * 2 * 64 * 2), [4, 4], gl.DYNAMIC_DRAW); gl.bindVertexArray(null);
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0); bereit = true;
  };
  const af = gl.getExtension('EXT_texture_filter_anisotropic');
  const lade = (name, bild) => { const t = tex[name] || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !name.startsWith('druck')); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, name === 'schrift' ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8); tex[name] = t; };
  baue();

  /* ---------- Aufschrift: Vorname links, Nachname rechts neben dem Kopf, weiß auf durchsichtig ---------- */
  function drucke(name, links, rechts) {
    const W = 1600, H = Math.round(W * HOCH), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = '800 expanded 112px Archivo'; x.letterSpacing = '-5px';
    x.textAlign = 'left'; x.fillText(links, 56, 166); x.textAlign = 'right'; x.fillText(rechts, W - 61, 166); lade('druck' + name, c);
  }
  function schrift() { const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 128); x.fillStyle = '#fff'; x.font = '800 74px Archivo'; x.letterSpacing = '2px'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText('AARON VIEWS', 1024, 68); lade('schrift', c); }

  /* ---------- Physik: Kette aus Knoten (Verlet), unten hängt die schwere Karte ---------- */
  const N = KNOTEN, P = new Float64Array((N + 1) * 3), Q = new Float64Array((N + 1) * 3); let gesetzt = false, rest = 0, gegriffen = null, lg = 1, e1 = 1;
  const setzen = (ax, ay, laenge, e) => { for (let i = 0; i <= N; i++) { const t = i < N ? i / (N - 1) * laenge : laenge + e * OESE; P[i * 3] = Q[i * 3] = ax; P[i * 3 + 1] = Q[i * 3 + 1] = ay - t; P[i * 3 + 2] = Q[i * 3 + 2] = 0; } gesetzt = true; };
  // ax, ay: Aufhängung, laenge: Band bis zum Ring, e: Größe der Einheit in px, dt in s, stoss: Beschleunigung auf die Karte
  function rechne(ax, ay, laenge, e, dt, stoss) {
    if (!gesetzt) setzen(ax, ay, laenge, e); if (e1 !== e) e1 = e; lg = laenge; const hs = 1 / 240; rest = Math.min(rest + dt, .05); 
    // Wandert die Aufhängung mit der Seite, wandert alles mit: nur ein kleiner Rest wird zu Schwung, sonst flöge der Pass bei Sprüngen aus dem Bild
    const wx = (ax - P[0]) * (Math.abs(ax - P[0]) > e * .4 ? 1 : .86), wy = ay - P[1]; if (wx || wy) for (let i = 0; i <= N; i++) { const k = i * 3; P[k] += wx; Q[k] += wx; P[k + 1] += wy; Q[k + 1] += wy; }
    const g = -e * 26, schnell = e * 4.6 * hs, seg = laenge / (N - 1), arm = e * OESE; let v = 0;
    while (rest >= hs) { rest -= hs;
      for (let i = 1; i <= N; i++) { const schwer = i === N, k = i * 3; if (schwer && gegriffen) { for (let a = 0; a < 3; a++) { Q[k + a] = P[k + a]; P[k + a] += (gegriffen[a] - P[k + a]) * .16; } continue; }
        // Tempo gedeckelt, langsam reibt es stärker: weit ausschwingen, zügig zur Ruhe kommen
        const tempo = Math.hypot(P[k] - Q[k], P[k + 1] - Q[k + 1], P[k + 2] - Q[k + 2]), d = ((schwer ? .9925 : .988) - .009 * Math.max(0, 1 - tempo / (e * .5 * hs))) * Math.min(1, schnell * (schwer ? 1 : 1.6) / (tempo || 1));
        for (let a = 0; a < 3; a++) { const j = k + a, n = P[j] + (P[j] - Q[j]) * d + ((a === 1 ? g : 0) + (schwer ? stoss[a] : 0) - (a === 2 ? P[j] * 9 : 0)) * hs * hs; Q[j] = P[j]; P[j] = n; } }
      P[0] = ax; P[1] = ay; P[2] = 0;
      for (let r = 0; r < 14; r++) for (let i = 0; i < N; i++) { const a = i * 3, b = a + 3, soll = i === N - 1 ? arm : seg, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l = Math.hypot(dx, dy, dz) || 1e-6; if (i < N - 1 && l < seg) continue; const wa = i ? 1 : 0, wb = i === N - 1 ? (gegriffen ? 0 : .05) : 1, f = (l - soll) / l / (wa + wb) * (i === N - 1 ? 1 : .9); P[a] += dx * f * wa; P[a + 1] += dy * f * wa; P[a + 2] += dz * f * wa; P[b] -= dx * f * wb; P[b + 1] -= dy * f * wb; P[b + 2] -= dz * f * wb; }
    }
    for (let i = 1; i <= N; i++) { const k = i * 3; v = Math.max(v, Math.abs(P[k] - Q[k]) + Math.abs(P[k + 1] - Q[k + 1]) + Math.abs(P[k + 2] - Q[k + 2])); } const u = N * 3; return Math.max(v * 60, Math.abs(P[u] - ax) * .1, Math.abs(P[u + 2]) * .1);   // wie sehr es sich noch bewegt
  }

  /* ---------- Zeichnen ---------- */
  const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const matrix = (o, x, y, z, s) => new Float32Array([...x.map(v => v * s), 0, ...y.map(v => v * s), 0, ...z.map(v => v * s), 0, ...o, 1]);
  const basis = (u, dreh) => { const r0 = nrm(kreuz(u, [0, 0, 1])), n0 = kreuz(r0, u), c = Math.cos(dreh), s = Math.sin(dreh); return [r0.map((v, i) => v * c - n0[i] * s), n0.map((v, i) => v * c + r0[i] * s)]; };
  const lage = { mitte: [0, 0, 0], u: [0, 1, 0], x: [1, 0, 0], z: [0, 0, 1], e: 1 }; let B = 1, H = 1, D = 1000;
  function male({ e, dreh, seiten, tiefe = [.05, -.014], schatten = 1, licht = 1, weg = [1e5, 2e5] }) {
    if (!bereit || gl.isContextLost()) return; gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); D = H * 2.3; const K = [2 / B, 2 / H, D, 1 / (H * 1.2)];
    const kn = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], ring = kn(N - 1), last = kn(N), u = nrm([ring[0] - last[0], ring[1] - last[1], ring[2] - last[2]]), [x, z] = basis(u, dreh), mitte = ring.map((v, i) => v - u[i] * OESE * e);
    const vor = kn(N - 3), ub = nrm([vor[0] - ring[0], vor[1] - ring[1], vor[2] - ring[2]]), [xb, zb] = basis(ub, Math.max(-.35, Math.min(.35, x[2] * -.12))), h = e * TEIL, klemme = ring.map((v, i) => v + ub[i] * .17 * h); Object.assign(lage, { mitte, u, x, z, e });
    // Schatten auf der Wand
    const S = G.schatten; gl.useProgram(S); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(puf.quad); const wurf = (m, hb, hh, w, weich, stark) => { gl.uniform4f(S.u.r, m[0], m[1], hb, hh); gl.uniform2f(S.u.dr, Math.cos(w), Math.sin(w)); gl.uniform2f(S.u.B, weich, stark); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const w = Math.atan2(-u[0], u[1]); // in Pixeln rechnen, im Vertexshader nach Clip umrechnen
    gl.uniform2f(S.u.M, 2 / B, 2 / H); gl.uniform2f(S.u.weg, ...weg);
    if (schatten > .01) { const oben = kn(0), l = [(oben[0] + klemme[0]) / 2, (oben[1] + klemme[1]) / 2]; wurf([l[0] + e * .13, l[1] - e * .1], e * .032, Math.hypot(oben[0] - klemme[0], oben[1] - klemme[1]) / 2, Math.atan2(-(oben[0] - klemme[0]), oben[1] - klemme[1]), e * .05, .2 * schatten); const b = (.5 + FOLIE) * e * Math.max(.05, Math.hypot(x[0], x[1])); wurf([mitte[0] + e * .06, mitte[1] - e * .05], b, (HOCH / 2 + FOLIE) * e, w, e * .035, .22 * schatten); wurf([mitte[0] + e * .16, mitte[1] - e * .15], b * .97, (HOCH / 2) * e, w, e * .12, .3 * schatten); }
    gl.enable(gl.DEPTH_TEST);
    // Band: zwei Bahnen, oben auseinander, unten in der Schließe zusammen
    const T = 63, A = new Float32Array((T + 1) * 2 * 8 * 2); let j = 0; const punkte = []; let strecke = 0; for (let i = 0; i <= T; i++) { const t = (1 - i / T) * (N - 1.0001 - .0), k = Math.min(N - 2, Math.floor(t)), f = t - k, q = m => kn(Math.max(0, Math.min(N - 1, m))), a = q(k - 1), b = q(k), c = q(k + 1), d = q(k + 2), o = [0, 1, 2].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f)); if (i) strecke += Math.hypot(...o.map((v, m) => v - punkte[i - 1].o[m])); punkte.push({ o, s: strecke }); }
    const br = .118 * h / 2; for (const seite of [-1, 1]) for (let i = 0; i <= T; i++) { const { o, s } = punkte[i], b = punkte[Math.max(0, i - 1)].o, c = punkte[Math.min(T, i + 1)].o, r = nrm([c[1] - b[1], -(c[0] - b[0]), 0]), weg = Math.max(0, s - .17 * h), ab = seite * weg * .1, tz = (seite > 0 ? .012 : -.004) * h, dkl = seite > 0 ? 1 : .8; for (const q of [-1, 1]) { A.set([o[0] + r[0] * (ab + q * br), o[1] + r[1] * (ab + q * br), o[2] + tz, dkl * licht, q * .5 + .5, s / h, seite * .42, 1], j); j += 8; } }
    gl.useProgram(G.band); gl.uniform4f(G.band.u.K, ...K); gl.uniform2f(G.band.u.weg, ...weg); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.schrift); gl.uniform1i(G.band.u.schrift, 0); gl.bindVertexArray(puf.band); gl.bindBuffer(gl.ARRAY_BUFFER, puf.band.b); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (T + 1) * 2); gl.drawArrays(gl.TRIANGLE_STRIP, (T + 1) * 2, (T + 1) * 2);
    // Metall
    const teil = (Pr, n, M) => { gl.uniformMatrix4fv(Pr.u.M, false, M); const [a, c] = F.teile[n]; gl.drawElements(gl.TRIANGLES, c, gl.UNSIGNED_SHORT, a * 2); }; gl.bindVertexArray(puf.form); gl.useProgram(G.metall); gl.uniform4f(G.metall.u.K, ...K); gl.uniform1f(G.metall.u.licht, licht);
    const [xr, zr] = basis(u, dreh + .62), mk = matrix([klemme[0], klemme[1], klemme[2] + .004 * h], xb, ub, zb, h); gl.uniform1f(G.metall.u.schliesse, 1); teil(G.metall, 'schliesse', mk); gl.uniform1f(G.metall.u.schliesse, 0); teil(G.metall, 'wirbel', mk); teil(G.metall, 'ring', matrix(ring, xr, u, zr, h));
    // Karte: erst die Kante, dann die Seite, die zu sehen ist
    const M = matrix(mitte, x, u, z, e), blick = nrm([-mitte[0], -mitte[1], D - mitte[2]]), vorn = z[0] * blick[0] + z[1] * blick[1] + z[2] * blick[2] >= 0, s = seiten[vorn ? 0 : 1], C = G.karte;
    gl.useProgram(G.kante); gl.uniform4f(G.kante.u.K, ...K); teil(G.kante, 'kante', M);
    if (tex[s + '-hinten']) { gl.useProgram(C); gl.uniform4f(C.u.K, ...K); gl.uniformMatrix4fv(C.u.M, false, matrix(mitte.map((v, i) => v + z[i] * .006 * e * (vorn ? 1 : -1)), x, u, z, e)); gl.uniform1f(C.u.seite, vorn ? 1 : -1); gl.uniform2f(C.u.tiefe, ...tiefe); gl.uniform1f(C.u.name, tex['druck' + s] ? 1 : 0); [['druck', 'druck' + s], ['hinten', s + '-hinten'], ['vorn', s + '-vorn']].forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[t] || tex.schrift); gl.uniform1i(C.u[n], i); }); gl.bindVertexArray(puf.flaeche); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindVertexArray(null);
  }
  return {
    gl, lade, drucke, schrift, rechne, male, lage, setzen,
    groesse(b, h, dpr) { B = b; H = h; const w = Math.round(b * dpr), k = Math.round(h * dpr); if (cv.width !== w || cv.height !== k) { cv.width = w; cv.height = k; } },
    greif(p) { gegriffen = p; }, get gegriffen() { return gegriffen; }, karte: () => [P[N * 3], P[N * 3 + 1], P[N * 3 + 2]],
    stups(vx, vz = 0) { Q[N * 3] -= vx / 240; Q[N * 3 + 2] -= vz / 240; }, da: n => !!tex[n + '-hinten'],
    leeren() { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }, neu() { for (const k in tex) delete tex[k]; baue(); },
  };
}
export const AUFDRUCK = { ich: ['Aaron', 'Karasek'] };
