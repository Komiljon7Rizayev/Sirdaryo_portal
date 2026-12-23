'use strict';
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, f) => a + (b - a) * f;
const calm = matchMedia('(prefers-reduced-motion:reduce)'), narrow = matchMedia('(max-width:760px) and (orientation:portrait),(max-width:760px) and (min-height:481px)'), flat = matchMedia('(max-height:480px) and (orientation:landscape)'), small = () => narrow.matches || flat.matches;       // a phone upright, a phone on its side
const cut = earcut.default || earcut, { L, DN, num } = I18N, NO = 36, NF = 9, NT = NO + NF, TODAY = NO - 1, LEADS = [3, 6, 9];
const U2V = u => u / 250 * 1.1 - .1, V2U = v => clamp(Math.round((v + .1) / 1.1 * 250), 0, 250), DU = .05 / 1.1 * 250;
let W = L.uz, M = null, G = null, map = null, layer = null;
const st = { lang: 'uz', mode: 'fc', view: 'ndvi', t: TODAY, sel: { t: 'r' }, h: 9, scen: 0, split: .5, focus: -1, sat: false, play: false };
const n2 = v => num(v, 2, W.dec, W.th), n0 = v => num(v, 0, W.dec, W.th), n1 = v => num(v, 1, W.dec, W.th);

/* ---------- data ---------- */
async function raw(url, onp) {
  const r = await fetch(`${url}?v=${M.v}`); if (!r.ok) throw new Error(url + ' ' + r.status);
  const rd = r.body.getReader(), ch = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; onp && onp(n); }
  return new Uint8Array(await new Response(new Blob(ch).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
function unpackGeom(b) {
  const { nf, nr, nv } = M; let o = 0; const take = (T, n) => { const s = T.BYTES_PER_ELEMENT; o = Math.ceil(o / s) * s; const a = new T(b.buffer, b.byteOffset + o, n); o += n * s; return a; };
  const area = take(Float32Array, nf), uha = take(Float32Array, nf), uid = take(Uint16Array, nf), rings = take(Uint16Array, nf), rl = take(Uint16Array, nr), dist = take(Uint8Array, nf), xy = take(Uint16Array, 2 * nv);
  const vx = new Uint16Array(4 * nv), r0 = new Uint32Array(nf + 1), v0 = new Uint32Array(nr + 1), bb = new Uint16Array(4 * nf), tri = [], lin = new Uint32Array(2 * nv); let v = 0, r = 0;
  for (let f = 0; f < nf; f++) {
    r0[f] = r; let x0 = 65535, y0 = 65535, x1 = 0, y1 = 0; const s = v, holes = [], pts = []; let parts = [];
    for (let q = 0; q < rings[f]; q++, r++) {
      v0[r] = v; const n = rl[r]; let x = 0, y = 0, a = 0, px = 0, py = 0; const vs = v;
      for (let i = 0; i < n; i++, v++) {
        x = (x + xy[2 * v]) & 65535; y = (y + xy[2 * v + 1]) & 65535; vx[4 * v] = x; vx[4 * v + 1] = y; vx[4 * v + 2] = f;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        lin[2 * v] = v; lin[2 * v + 1] = i === n - 1 ? vs : v + 1;
      }
      for (let i = vs, j = v - 1; i < v; j = i++) a += (vx[4 * j] - vx[4 * i]) * (vx[4 * j + 1] + vx[4 * i + 1]);
      parts.push([vs, v, a]);
    }
    /* outer rings and holes differ by winding; each outer ring starts a new polygon */
    const sg = Math.sign(parts[0][2]); let cur = null; const out = [];
    for (const p of parts) if (!cur || Math.sign(p[2]) === sg) { cur = [p]; out.push(cur); } else cur.push(p);
    for (const po of out) { const c = [], h = []; for (const p of po) { if (p !== po[0]) h.push(c.length / 2); for (let i = p[0]; i < p[1]; i++) c.push(vx[4 * i], vx[4 * i + 1]); }
      const map_ = []; for (const p of po) for (let i = p[0]; i < p[1]; i++) map_.push(i);
      const e = cut(c, h.length ? h : null, 2); for (let i = 0; i < e.length; i++) tri.push(map_[e[i]]); }
    bb.set([x0, y0, x1, y1], 4 * f);
  }
  r0[nf] = r; v0[nr] = v;
  return { area, uha, uid, dist, vx, r0, v0, bb, tri: new Uint32Array(tri), lin };
}
function unpackFrames(b) {
  const n = M.nf, P = b.subarray(0, 2 * NT * n); for (let i = n; i < P.length; i++) P[i] = (P[i] + P[i - n]) & 255;
  return { norm: P.subarray(0, NT * n), val: P.subarray(NT * n, 2 * NT * n), seen: b.subarray(2 * NT * n), sb: Math.ceil(n / 8) };
}
const val = (f, i) => G.val[i * M.nf + f], nor = (f, i) => G.norm[i * M.nf + f], isSeen = (f, i) => G.seen[i * G.sb + (f >> 3)] >> (f & 7) & 1;
let spread = null, exam = null, spreadP = null, examP = null;
const loadSpread = () => spreadP ||= raw('d/spread.bin').then(b => { const n = M.nf; spread = [0, 1, 2, 3].map(q => { const a = b.subarray(q * 9 * n, (q + 1) * 9 * n); for (let h = 0; h < 9; h++) for (let f = 0; f < n; f++) { const j = h * n + f, m = G.val[(NO + h) * n + f]; a[j] = clamp(q < 2 ? m - a[j] : m + a[j], 0, 250); } return a; }); });
const loadExam = () => examP ||= raw('d/exam.bin').then(b => { const n = M.nf; for (let l = 0; l < 3; l++) for (let e = 0; e < M.nEx; e++) { const o = (l * M.nEx + e) * n, v = (e + 1) * n; for (let f = 0; f < n; f++) b[o + f] = (b[o + f] + G.val[v + f]) & 255; } exam = b; layer.exam(b); }).catch(e => { examP = null; throw e; });
const chunks = {}; const hist = f => chunks[f >> 10] ||= raw(`d/h/${f >> 10}.bin`);
const exv = (f, l, i) => exam[(l * M.nEx + i - 1) * M.nf + f];
const scenC = (cls, h) => M.scen.c[cls][h - 1] * st.scen, scls = f => { const v = U2V(val(f, TODAY)); return v < M.scen.cls[0] ? 0 : v < M.scen.cls[1] ? 1 : 2; };

/* ---------- colours ---------- */
const RAMP = [[.025, '#b4dde6'], [.05, '#efe6d3'], [.08, '#e9dcc0'], [.13, '#dfcd9e'], [.18, '#cfc081'], [.24, '#b1bb64'], [.32, '#84ab4a'], [.44, '#4e9440'], [.58, '#24793a'], [.74, '#0f5d38'], [.95, '#083f2c']];
const ANOM = [[-.24, '#6d3a08'], [-.15, '#965c1b'], [-.08, '#d3a765'], [-.04, '#e9d6b4'], [0, '#eef0ec'], [.04, '#c3e2da'], [.08, '#7cc0b2'], [.15, '#20796d'], [.24, '#07554b']];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const pick = (S, v) => { if (v <= S[0][0]) return hex(S[0][1]); for (let i = 1; i < S.length; i++) if (v <= S[i][0]) { const a = hex(S[i - 1][1]), b = hex(S[i][1]), f = (v - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return a.map((x, j) => Math.round(lerp(x, b[j], f))); } return hex(S[S.length - 1][1]); };
const css = (S, v) => `rgb(${pick(S, v)})`, CL = ['#965c1b', '#dfe4e1', '#20796d'];

/* ---------- fields on the GPU ---------- */
class Fields {
  constructor() { this.id = 'fields'; this.type = 'custom'; this.renderingMode = '2d'; this.fade = 0; }
  onAdd(m, gl) {
    this.m = m; this.gl = gl;
    const VS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
layout(location=0) in vec2 p;layout(location=1) in uint f;
uniform mat4 M;uniform sampler2DArray V,N,E;uniform ivec4 T;uniform float mx;uniform vec3 C;uniform int mode;uniform ivec2 X;
out vec4 o;
void main(){ivec2 c=ivec2(int(f)&255,int(f)>>8);
 float a=texelFetch(V,ivec3(c,T.x),0).r*255.,b=texelFetch(V,ivec3(c,T.y),0).r*255.;float v=mix(a,b,mx);
 float n=mix(texelFetch(N,ivec3(c,T.z),0).r,texelFetch(N,ivec3(c,T.w),0).r,mx)*255.;
 float d=texelFetch(V,ivec3(c,${TODAY}),0).r*255./250.*1.1-.1;v+=(d<${'%A'}?C.x:d<${'%B'}?C.y:C.z)*250./1.1;
 o=vec4(v,v-n,0.,0.);if(mode==1){o.z=texelFetch(E,ivec3(c,X.x),0).r*255.;o.w=texelFetch(E,ivec3(c,X.y),0).r*255.;}
 gl_Position=M*vec4(p,0.,1.);}`.replace('%A', M.scen.cls[0].toFixed(3)).replace('%B', M.scen.cls[1].toFixed(3));
    const FS = `#version 300 es
precision highp float;precision highp int;in vec4 o;uniform sampler2D R;uniform float split,al;uniform int mode,view;uniform float focus;out vec4 c;
void main(){vec3 k;float a=al;
 if(mode==1){float u=gl_FragCoord.x<split?o.z:o.w;if(u>252.){float h=step(.72,fract((gl_FragCoord.x+gl_FragCoord.y)/9.));k=mix(vec3(.93,.95,.95),vec3(.76,.81,.82),h);}else k=texture(R,vec2((u/250.*255.+.5)/256.,.25)).rgb;}
 else if(view==0)k=texture(R,vec2((clamp(o.x,0.,250.)/250.*255.+.5)/256.,.25)).rgb;
 else{float d=o.y/250.*1.1;k=texture(R,vec2(clamp(d/.5+.5,.002,.998),.75)).rgb;float g=d<-.05?0.:d>.05?2.:1.;if(focus>=0.&&abs(g-focus)>.5){k=vec3(.9,.93,.93);a*=.55;}}
 c=vec4(k*a,a);}`;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const link = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    const P = this.P = link(VS, FS), Q = this.Q = link('#version 300 es\nprecision highp float;layout(location=0) in vec2 p;uniform mat4 M;void main(){gl_Position=M*vec4(p,0.,1.);}', '#version 300 es\nprecision mediump float;uniform float a;out vec4 c;void main(){c=vec4(.04,.16,.2,1.)*a;}'); this.qM = gl.getUniformLocation(Q, 'M'); this.qa = gl.getUniformLocation(Q, 'a');
    this.u = {}; for (const n of ['M','V','N','E','T','mx','C','mode','X','R','split','al','view','focus']) this.u[n] = gl.getUniformLocation(P, n);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, G.vx, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_SHORT, 8, 4);
    gl.bindVertexArray(null); this.it = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.it); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, G.tri, gl.STATIC_DRAW); this.nt = G.tri.length;
    this.il = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.il); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, G.lin, gl.STATIC_DRAW); this.nl = G.lin.length;
    this.V = this.arr(G.val, NT); this.N = this.arr(G.norm, NT); this.E = this.arr(new Uint8Array(M.nf), 1);
    const r = new Uint8Array(256 * 2 * 4); for (let i = 0; i < 256; i++) { r.set([...pick(RAMP, U2V(i / 255 * 250)), 255], 4 * i); r.set([...pick(ANOM, (i / 255 - .5) * .5), 255], 4 * (256 + i)); }
    this.R = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.R); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, r); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }
  arr(a, layers) {
    const gl = this.gl, n = M.nf, H = Math.ceil(n / 256), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R8, 256, H, layers); const p = new Uint8Array(256 * H);
    for (let i = 0; i < layers; i++) { p.fill(255); p.set(a.subarray(i * n, (i + 1) * n)); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 256, H, 1, gl.RED, gl.UNSIGNED_BYTE, p); }
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); return t;
  }
  exam(b) {                                           // predicted planes (3 leads) + observed planes with unseen fields blanked
    const n = M.nf, a = new Uint8Array(4 * M.nEx * n); a.set(b); for (let e = 0; e < M.nEx; e++) for (let f = 0; f < n; f++) a[(3 * M.nEx + e) * n + f] = isSeen(f, e + 1) ? val(f, e + 1) : 255;
    this.gl.deleteTexture(this.E); this.E = this.arr(a, 4 * M.nEx); this.m.triggerRepaint();
  }
  render(gl, mat) {
    const H = 20037508.342789244, s = M.res / (2 * H), ox = (M.xmin + H) / (2 * H), oy = (H - M.ymin) / (2 * H), m = mat.defaultProjectionData ? mat.defaultProjectionData.mainMatrix : mat, A = new Float32Array(16);
    for (let i = 0; i < 4; i++) { A[i] = m[i] * s; A[4 + i] = -m[4 + i] * s; A[8 + i] = m[8 + i]; A[12 + i] = m[i] * ox + m[4 + i] * oy + m[12 + i]; }
    const t = clamp(st.t, 0, NT - 1), a = Math.min(Math.floor(t), NT - 2), f = t - a, u = this.u, ex = st.mode === 'exam' && exam, tt = clamp(Math.round(t), 1, NO - 1), h = t - TODAY;
    const C = [0, 1, 2].map(c => h > 0 && st.scen ? lerp(h < 1 ? 0 : scenC(c, Math.floor(h)), scenC(c, Math.min(9, Math.max(1, Math.ceil(h)))), h % 1 || (h >= 1 ? 1 : h)) : 0);
    gl.useProgram(this.P); gl.bindVertexArray(this.vao); gl.uniformMatrix4fv(u.M, false, A); [[this.V, u.V], [this.N, u.N], [this.E, u.E]].forEach(([x, l], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D_ARRAY, x); gl.uniform1i(l, i); }); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.R); gl.uniform1i(u.R, 3);
    gl.uniform4i(u.T, a, a + 1, a, a + 1); gl.uniform1f(u.mx, f); gl.uniform3fv(u.C, C); gl.uniform1i(u.mode, ex ? 1 : 0); gl.uniform2i(u.X, ex ? LEADS.indexOf(st.h) * M.nEx + tt - 1 : 0, ex ? 3 * M.nEx + tt - 1 : 0);
    gl.uniform1f(u.split, st.split * gl.drawingBufferWidth); gl.uniform1f(u.al, (st.sat ? .72 : 1) * this.fade); gl.uniform1i(u.view, st.view === 'anom' ? 1 : 0); gl.uniform1f(u.focus, st.view === 'anom' ? st.focus : -1);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.it); gl.drawElements(gl.TRIANGLES, this.nt, gl.UNSIGNED_INT, 0);
    const e = clamp((this.m.getZoom() - 10.6) / 2.4, 0, 1) * .42 * this.fade; if (e > .01) { gl.useProgram(this.Q); gl.uniformMatrix4fv(this.qM, false, A); gl.uniform1f(this.qa, e); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.il); gl.drawElements(gl.LINES, this.nl, gl.UNSIGNED_INT, 0); }
    gl.bindVertexArray(null);
  }
}

/* ---------- geometry helpers ---------- */
const HM = 20037508.342789244, toLL = (x, y) => [(M.xmin + x * M.res) / HM * 180, Math.atan(Math.sinh((M.ymin + y * M.res) / HM * Math.PI)) * 180 / Math.PI];
const toQ = (lng, lat) => [(lng / 180 * HM - M.xmin) / M.res, (Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI * HM - M.ymin) / M.res];
function fieldAt(ll) {
  const [x, y] = toQ(ll.lng, ll.lat); let best = -1;
  for (let f = 0; f < M.nf; f++) { const b = 4 * f; if (x < G.bb[b] || x > G.bb[b + 2] || y < G.bb[b + 1] || y > G.bb[b + 3]) continue;
    let c = false; for (let r = G.r0[f]; r < G.r0[f + 1]; r++) for (let i = G.v0[r], j = G.v0[r + 1] - 1; i < G.v0[r + 1]; j = i++) { const xi = G.vx[4 * i], yi = G.vx[4 * i + 1], xj = G.vx[4 * j], yj = G.vx[4 * j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; }
    if (c && (best < 0 || G.area[f] < G.area[best])) best = f; }
  return best;
}
const ringsLL = f => { const o = []; for (let r = G.r0[f]; r < G.r0[f + 1]; r++) { const a = []; for (let i = G.v0[r]; i < G.v0[r + 1]; i++) a.push(toLL(G.vx[4 * i], G.vx[4 * i + 1])); a.push(a[0]); o.push(a); } return { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: o } }; };
const inPoly = (p, rs) => { let c = false; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const distAt = ll => M.bound.features.findIndex(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).some(p => inPoly([ll.lng, ll.lat], p)));

/* ---------- names, series, statistics ---------- */
const dName = i => { const v = M.V[i]; return st.lang === 'uz' ? v.name.replace(/'/g, 'ʻ') : (DN[v.code] || [v.name, v.name])[st.lang === 'en' ? 0 : 1]; };
const subj = () => st.sel.t === 'd' ? { t: 'd', n: dName(st.sel.i), g: (DN[M.V[st.sel.i].code] || [])[2] } : { t: st.sel.t };
const inSel = () => { const s = st.sel; return s.t === 'd' ? f => G.dist[f] === s.i : () => true; };
const at9 = (a, h) => a[h - 1];
function series() {                                    // everything the river needs for the current selection, NDVI units; index = display step
  const s = st.sel;
  if (s.t === 'f') { const f = s.i, c = scls(f), o = [], n = []; for (let i = 0; i < NT; i++) { n.push(U2V(nor(f, i))); if (i < NO) o.push(U2V(val(f, i))); }
    const m = [], q = [[], [], [], []]; for (let h = 1; h <= NF; h++) { const d = scenC(c, h); m.push(U2V(val(f, TODAY + h)) + d); for (let j = 0; j < 4; j++) q[j].push(spread ? U2V(spread[j][(h - 1) * M.nf + f]) + d : m[h - 1]); }
    return { obs: o, norm: n, med: m, q, dots: s.dots, pre: s.pre || [] }; }
  const S = M.S[s.t === 'd' ? s.i + 1 : 0], d = h => S.cls.reduce((a, w, c) => a + w * scenC(c, h), 0);
  return { obs: S.obs, norm: S.norm, med: S.med.map((v, i) => v + d(i + 1)), q: S.q.map(r => r.map((v, i) => v + d(i + 1))), pre: S.pre, S };
}
const cls3 = (d, one) => { const a = one ? [.05, .15] : [.015, .06]; return Math.abs(d) < a[0] ? 0 : Math.sign(d) * (Math.abs(d) < a[1] ? 1 : 2); };
/* greenness is stored in steps of 0.0044: under(x) is the part of a rounded difference that lies below a limit x steps away, so land at a threshold is counted without bias */
const under = x => x <= -1 ? 0 : x >= 1 ? 1 : x < 0 ? (x + 1) ** 2 / 2 : 1 - (1 - x) ** 2 / 2;
function areas(i) {                                    // hectares by greenness bin and by anomaly class at step i
  const bins = new Float64Array(24), c = [0, 0, 0], ok = inSel(), h = i - TODAY;
  for (let f = 0; f < M.nf; f++) { if (!ok(f)) continue; const u = val(f, i) + (h > 0 ? scenC(scls(f), h) * 250 / 1.1 : 0), v = U2V(u), w = G.uha[f], d = u - nor(f, i); bins[clamp(Math.floor(v / .04), 0, 23)] += w; const lo = under(-DU - d), hi = under(d - DU); c[0] += w * lo; c[2] += w * hi; c[1] += w * (1 - lo - hi); }
  if (st.sel.t !== 'f' && !st.scen) { const S = M.S[st.sel.t === 'd' ? st.sel.i + 1 : 0]; c[0] = S.c[0][i]; c[2] = S.c[1][i]; c[1] = S.ha - c[0] - c[2]; }       // exact hectares for the region and the districts
  return { bins, c };
}
function score(i, l) {                                 // forecast l against what the satellite saw at step i
  const ok = inSel(); let w = 0, all = 0, sn = 0, e = 0, e0 = 0, near = 0; const g = new Float64Array(45 * 45);
  for (let f = 0; f < M.nf; f++) { if (!ok(f)) continue; const a = G.uha[f]; all += a; if (!isSeen(f, i)) continue; sn += a; const x = exv(f, l, i); if (x > 250) continue; const o = U2V(val(f, i)), p = U2V(x), n = U2V(nor(f, i)), d = Math.abs(p - o); w += a; e += a * d; e0 += a * Math.abs(n - o); near += a * under(2 * DU - Math.abs(x - val(f, i))); g[clamp(Math.floor(o / .02), 0, 44) * 45 + clamp(Math.floor(p / .02), 0, 44)] += a; }
  return { share: sn / all, e: e / w, e0: e0 / w, near: near / w, g };
}

/* ---------- the river ---------- */
const mono = (X, Y) => {                               // monotone cubic through the points, as a function and as sampled path
  const n = X.length, d = [], m = []; if (n === 1) return () => Y[0];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]);
  return x => { let i = 0; if (x <= X[0]) return Y[0]; if (x >= X[n - 1]) return Y[n - 1]; while (x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, a = 1 - t; return Y[i] * (1 + 2 * t) * a * a + h * m[i] * t * a * a + Y[i + 1] * t * t * (3 - 2 * t) - h * m[i + 1] * t * t * a; };
};
const R = { w: 0, h: 0, a: 0, b: NT - 1, ym: .5, F: null };
function layoutRiver() {
  const box = $('#flow').getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); R.w = box.width; R.h = box.height; R.dpr = dpr;
  for (const c of [$('#rv'), $('#rvp')]) { c.width = Math.round(R.w * dpr); c.height = Math.round(R.h * dpr); }
  const k = small(); R.l = k ? 30 : 38; R.r = k ? 14 : 38; R.t = k ? 24 : 38; R.bt = k ? 42 : 24;
}
const X = i => R.l + (i - R.a + .5) / (R.b - R.a + 1) * (R.w - R.l - R.r), Xi = x => (x - R.l) / (R.w - R.l - R.r) * (R.b - R.a + 1) + R.a - .5;
const Y = v => R.t + (1 - (v - R.y0) / (R.ym - R.y0)) * (R.h - R.t - R.bt);
function dateOf(i) { return M.dates[i - M.d0]; }
function drawRiver() {
  if (!M) return; const c = $('#rv').getContext('2d'), s = series(), ex = st.mode === 'exam', sm = small(); c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); c.clearRect(0, 0, R.w, R.h);
  R.a = ex ? (sm ? 9 : -8) : sm ? 18 : 9; R.b = ex ? 35 : NT - 1; const o = Math.round(st.t) - st.h;                                    // exam: day the forecast was made
  const all = [...s.obs, ...s.norm.slice(0, ex ? NO : NT), ...(ex ? [] : s.q[3])]; let mx = 0, mn = 1; for (const v of all) { if (v > mx) mx = v; if (v < mn) mn = v; } R.ym = clamp(Math.ceil((mx + .04) * 10) / 10, .4, 1); R.y0 = Math.min(.08, mn - .02);
  const F = '500 12.5px Commissioner,sans-serif', ink2 = '#46606a'; c.font = F; c.textBaseline = 'middle';
  const x1 = X(R.b + .5), tx = X(TODAY + .5);
  if (!ex) { c.fillStyle = '#f0f8fa'; c.fillRect(tx, 0, R.w - tx, R.h); }
  c.strokeStyle = '#e4ecec'; c.lineWidth = 1; c.fillStyle = ink2; c.textAlign = 'right';
  c.beginPath(); c.moveTo(R.l, Math.round(Y(R.y0)) + .5); c.lineTo(x1, Math.round(Y(R.y0)) + .5); c.stroke();
  for (let v = .2; v <= R.ym + 1e-9; v += .2) { const y = Math.round(Y(v)) + .5; c.beginPath(); c.moveTo(R.l, y); c.lineTo(x1, y); c.stroke(); c.fillText(num(v, 1, W.dec, ''), R.l - 7, y); }
  c.textAlign = 'center'; const mw = X(3) - X(0);
  for (let i = R.a; i <= R.b; i++) { const d = dateOf(i); if (!d) continue; const m = +d[0].slice(5, 7) - 1, dd = +d[0].slice(8); if (dd === 1) { c.beginPath(); const x = Math.round(X(i - .5)) + .5; c.moveTo(x, Y(R.y0)); c.lineTo(x, Y(R.y0) + 5); c.strokeStyle = '#b9c8cc'; c.stroke(); } if (dd === 11 && X(i) > R.l + 10 && X(i) < R.w - 14) c.fillText(mw > 62 && !sm ? (st.lang === 'uz' ? W.M[m] : st.lang === 'ru' ? W.Ms[m] : W.M[m].slice(0, 9)) : W.Ms[m], X(i), Y(R.y0) + 14); }
  const line = (f, a, b, step = 3) => { c.beginPath(); for (let x = a; ; x += step) { if (x > b) x = b; const y = f(x); x === a ? c.moveTo(x, y) : c.lineTo(x, y); if (x >= b) break; } };
  const band = (f, g, a, b, col) => { c.beginPath(); for (let x = a; x < b; x += 3) x === a ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); c.lineTo(b, f(b)); c.lineTo(b, g(b)); for (let x = b; x > a; x -= 3) c.lineTo(x, g(x)); c.closePath(); c.fillStyle = col; c.fill(); };
  /* usual */
  const ns = [], ny = []; for (let i = Math.max(R.a, ex ? 0 : R.a); i <= R.b; i++) { ns.push(X(i)); ny.push(Y(s.norm[i])); } if (ex) for (let i = -1; i >= R.a; i--) { ns.unshift(X(i)); ny.unshift(Y(s.norm[i + 36])); }
  const fn = mono(ns, ny); c.setLineDash([6, 4]); c.strokeStyle = '#6d838b'; c.lineWidth = 1.5; line(fn, ns[0], ns[ns.length - 1]); c.stroke(); c.setLineDash([]);
  /* observed stream */
  const px = [], py = []; for (let i = R.a; i < NO; i++) { const v = i < 0 ? (s.pre[8 + i]) : s.obs[i]; if (v == null) continue; px.push(X(i)); py.push(Y(v)); } const fp = mono(px, py);
  /* delta */
  let fan = null;
  if (!ex) fan = { x0: TODAY, xs: [TODAY], q: [0, 1, 2, 3].map(j => [s.obs[TODAY], ...s.q[j]]), m: [s.obs[TODAY], ...s.med], n: NF };
  else if (o >= R.a) { const v0 = o < 0 ? s.pre[8 + o] : s.obs[o], nodes = [[o, v0, [v0, v0, v0, v0]]]; LEADS.forEach((h, l) => { if (h > st.h) return; const i = o + h; if (i < 1 || i > 35 || !exam && !s.S) return; const u = st.sel.t === 'f' && exam ? exv(st.sel.i, l, i) : 255, m = st.sel.t === 'f' ? (u < 251 ? U2V(u) : null) : s.S.ex[l][i - 1]; if (m == null) return; const e = st.sel.t === 'f' ? M.fq[l][clamp(M.fqE.findIndex(b => m < b), 0, 9)] : (st.sel.t === 'd' ? M.dq : M.rq)[l]; nodes.push([i, m, e.map(v => clamp(m + v, 0, 1))]); });
    if (v0 != null && nodes.length > 1) fan = { xs: nodes.map(n => n[0]), q: [0, 1, 2, 3].map(j => nodes.map(n => n[2][j])), m: nodes.map(n => n[1]) }; }
  R.F = null;
  if (fan) { const xs = (fan.n ? Array.from({ length: fan.n + 1 }, (_, j) => TODAY + j) : fan.xs).map(X), fq = fan.q.map(q => mono(xs, q.map(Y))), fm = mono(xs, fan.m.map(Y)), a = xs[0], b = xs[xs.length - 1];
    band(fq[0], fq[3], a, b, 'rgba(0,153,181,.17)'); band(fq[1], fq[2], a, b, 'rgba(0,153,181,.27)'); c.strokeStyle = 'rgba(0,120,143,.42)'; c.lineWidth = 1; for (const f of fq) { line(f, a, b); c.stroke(); }
    R.F = { a, b, fq, fm }; if (ex) { c.strokeStyle = '#00697f'; c.lineWidth = 2.5; line(fm, a, b); c.stroke(); } }
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 9; line(fp, px[0], px[px.length - 1]); c.stroke(); c.strokeStyle = '#0099b5'; c.lineWidth = 5.5; line(fp, px[0], px[px.length - 1]); c.stroke(); R.fp = fp; R.p0 = px[0]; R.p1 = px[px.length - 1];
  if (R.F && !ex) { c.strokeStyle = '#00697f'; c.lineWidth = 2.5; line(R.F.fm, R.F.a, R.F.b); c.stroke(); }
  c.lineCap = 'butt';
  if (s.dots && !ex) { for (let i = Math.max(0, R.a); i < NO; i++) if (s.dots[i]) { c.beginPath(); c.arc(X(i), Y(s.obs[i]), 2.6, 0, 7); c.fillStyle = '#fff'; c.fill(); } }
  /* today / the day the forecast was made */
  const keyT = [W.past, W.norm, sm ? W.fut : `${W.fut}, ${W.b80}`], mk = ex ? W.then : `${W.now}, ${W.date(M.origin)}`; if (s.dots && !ex && !sm) keyT.push(W.dot); c.font = '620 12.5px Commissioner,sans-serif'; const axW = c.measureText(W.axis).width, mkW = c.measureText(mk).width; c.font = F;
  let ax = !sm, kx = R.l; const keyLen = () => (ax ? axW + 22 : 0) + keyT.reduce((a, t) => a + 47 + c.measureText(t).width, -20); while (!sm && keyT.length && keyLen() + mkW + 24 > R.w - R.l - R.r) { if (keyT.length > 3) keyT.pop(); else if (ax) ax = false; else if (keyT[2] && keyT[2] !== W.fut) keyT[2] = W.fut; else keyT.pop(); } const keyW = sm || !keyT.length ? 0 : keyLen();       // what does not fit is left out, least important first
  const mark = (x, txt, col) => { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, sm ? 20 : 22); c.lineTo(x, Y(R.y0)); c.stroke(); c.fillStyle = col; c.font = '620 12.5px Commissioner,sans-serif'; const w = c.measureText(txt).width, right = R.w - R.r - keyW; let lo = w / 2 + 4, hi = R.w - w / 2 - 6; if (keyW) { const l = R.l + keyW + 16 + w / 2, r = right - 16 - w / 2; if (Math.max(0, l - x) <= Math.max(0, x - r)) lo = l; else { hi = r; kx = right; } } c.textAlign = 'center'; c.fillText(txt, clamp(x, lo, hi), 12); c.font = F; };
  if (!ex) mark(tx, mk, '#b30f22'); else if (o >= R.a) mark(X(o + .5), mk, '#b30f22');
  /* key, in words */
  if (sm || keyW) { const ky = sm ? R.h - 11 : 12; let x = kx; const key = (draw, txt) => { if (!txt) return; draw(x); c.fillStyle = ink2; c.textAlign = 'left'; c.fillText(txt, x + 27, ky); x += 27 + c.measureText(txt).width + 20; };
    if (ax) { c.fillStyle = ink2; c.textAlign = 'left'; c.font = '620 12.5px Commissioner,sans-serif'; c.fillText(W.axis, x, ky); x += axW + 22; c.font = F; }
    key(q => { c.strokeStyle = '#0099b5'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(q + 3, ky); c.lineTo(q + 18, ky); c.stroke(); c.lineCap = 'butt'; }, keyT[0]); key(q => { c.setLineDash([6, 4]); c.strokeStyle = '#6d838b'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q, ky); c.lineTo(q + 20, ky); c.stroke(); c.setLineDash([]); }, keyT[1]);
    key(q => { c.fillStyle = 'rgba(0,153,181,.3)'; c.fillRect(q, ky - 6, 20, 12); c.strokeStyle = '#00697f'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q, ky); c.lineTo(q + 20, ky); c.stroke(); }, keyT[2]);
    key(q => { c.strokeStyle = '#0099b5'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(q + 3, ky); c.lineTo(q + 18, ky); c.stroke(); c.lineCap = 'butt'; c.beginPath(); c.arc(q + 10.5, ky, 2.6, 0, 7); c.fillStyle = '#fff'; c.fill(); }, keyT[3]); }
  /* a look ahead under the pointer */
  if (R.hv != null && R.hv !== Math.round(st.t)) { const q = R.hv, x = X(q), v = q <= TODAY || ex ? s.obs[q] : s.med[q - TODAY - 1], y = Y(v), d = dateOf(q), t = `${W.range(d[0], d[1])}: ${n2(v)}`; c.strokeStyle = 'rgba(11,40,51,.38)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, sm ? 20 : 26); c.lineTo(x, Y(R.y0)); c.stroke(); c.beginPath(); c.arc(x, y, 4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#0b2833'; c.lineWidth = 2; c.stroke(); c.font = '560 12.5px Commissioner,sans-serif'; const w = c.measureText(t).width + 14, bx = x + 9 + w > R.w - 4 ? x - 9 - w : x + 9, by = y > R.h / 2 ? y - 32 : y + 10; c.fillStyle = '#fff'; c.strokeStyle = '#a9bdc3'; c.lineWidth = 1; c.beginPath(); c.roundRect(bx, by, w, 22, 6); c.fill(); c.stroke(); c.fillStyle = '#0b2833'; c.textAlign = 'center'; c.fillText(t, bx + w / 2, by + 11.5); c.font = F; }
  /* handle */
  const t = clamp(st.t, R.a, R.b), hx = X(t), v = t <= TODAY || ex ? Y0(s.obs, t) : Y0([s.obs[TODAY], ...s.med], t - TODAY), hy = Y(v);
  c.strokeStyle = '#0b2833'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, sm ? 20 : 26); c.lineTo(hx, Y(R.y0) + 3); c.stroke(); c.beginPath(); c.arc(hx, hy, 8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.stroke();
  c.font = '660 13px Commissioner,sans-serif'; const pill = (txt, y, col) => { const w = c.measureText(txt).width + 14, bx = hx + 13 + w > R.w - 4 ? hx - 13 - w : hx + 13; c.fillStyle = col; c.beginPath(); c.roundRect(bx, y, w, 22, 6); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(txt, bx + w / 2, y + 11.5); };
  if (ex && fan && R.F) { const fy = R.F.fm(R.F.b), fv = fan.m[fan.m.length - 1]; c.beginPath(); c.arc(hx, fy, 5.5, 0, 7); c.fillStyle = '#00697f'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); const up = hy <= fy, a = clamp((up ? hy : fy) - 25, 26, R.h - 90), b = Math.max(a + 25, (up ? fy : hy) - 2); if (st.sel.t === 'f' ? isSeen(st.sel.i, Math.round(t)) : M.seen[Math.round(t)] >= .08) pill(`${W.real} ${n2(v)}`, up ? a : b, '#0b2833'); pill(`${W.fut} ${n2(fv)}`, up ? b : a, '#00697f'); }
  else pill(n2(v), clamp(hy - 27, sm ? 22 : 26, R.h - 60), '#0b2833');
}
const Y0 = (a, t) => { const i = clamp(Math.floor(t), 0, a.length - 1), j = Math.min(i + 1, a.length - 1); return lerp(a[i], a[j], clamp(t - i, 0, 1)); };
/* drops: each one takes one possible way through the delta, as often as that way is likely */
const drops = []; let lastT = 0;
function flow(now) {
  requestAnimationFrame(flow); if (!R.fp || document.hidden || calm.matches || now - lastT < 33) return; const dt = Math.min(60, now - lastT); lastT = now; const c = $('#rvp').getContext('2d'); c.setTransform(R.dpr, 0, 0, R.dpr, 0, 0); c.clearRect(0, 0, R.w, R.h);
  const end = R.F ? R.F.b : R.p1, N = small() ? 26 : 60; while (drops.length < N) drops.push({ x: R.p0 + Math.random() * (end - R.p0), u: Math.random(), j: (Math.random() - .5) * 3, s: .8 + Math.random() * .5 });
  c.lineCap = 'round';
  for (const d of drops) { d.x += dt * .045 * d.s; if (d.x > end || d.x < R.p0) { d.x = R.p0; d.u = Math.random(); } const inF = R.F && d.x > R.F.a, pos = x => { if (!inF || x <= R.F.a) return R.fp(Math.min(x, R.p1)) + d.j; const q = R.F.fq.map(f => f(x)), m = R.F.fm(x), k = [.1, .25, .5, .75, .9], y = [q[0], q[1], m, q[2], q[3]], u = clamp(d.u, .04, .96); let i = 0; while (i < 3 && u > k[i + 1]) i++; return y[i] + (y[i + 1] - y[i]) * (u - k[i]) / (k[i + 1] - k[i]); };
    const g = 9 * d.s; if (st.mode === 'exam' && !inF && d.x > R.p1) continue; c.strokeStyle = inF ? 'rgba(0,92,112,.62)' : 'rgba(255,255,255,.75)'; c.lineWidth = inF ? 1.8 : 1.6; c.beginPath(); c.moveTo(d.x - g, pos(d.x - g)); c.lineTo(d.x, pos(d.x)); c.stroke(); }
}

/* ---------- words and small figures ---------- */
function paintWords() {
  const i = Math.round(st.t), ex = st.mode === 'exam', d = dateOf(i), h = i - TODAY, s = series(), f = st.sel.t === 'f', nv = f && !ex && Math.max(...s.norm.slice(0, 36)) < .15;       // nv: water or bare ground all year
  document.body.classList.toggle('noveg', nv); document.body.classList.toggle('exam', ex); document.body.classList.toggle('field', f); document.body.classList.toggle('past', !ex && h <= 0);
  $('#whenDate').textContent = W.range(d[0], d[1]); $('#whenKind').textContent = ex ? W.made(st.h * 10) : h > 0 ? W.fcIn(h * 10) : W.obs;
  const fl = $('#flow'); fl.setAttribute('aria-valuemin', ex ? 1 : 0); fl.setAttribute('aria-valuemax', ex ? 35 : NT - 1); fl.setAttribute('aria-valuenow', i); fl.setAttribute('aria-valuetext', `${W.range(d[0], d[1])}, ${$('#whenKind').textContent}`);
  let head, nums;
  if (!ex) {
    const v = h > 0 ? s.med[h - 1] : s.obs[i], n = s.norm[i], c = cls3(v - n, f), rg = h > 0 && !nv && (!f || spread); head = W.head(subj(), d[0], c, h > 0).replace('<em>', c < 0 ? '<em class="lo">' : c > 0 ? '<em class="hi">' : '<em>'); if (nv) head = W.noVeg;
    nums = W.nums(n2(v), n2(n), rg ? n2(s.q[0][h - 1]) : '', rg ? n2(s.q[3][h - 1]) : ''); if (h <= 0 && !f && M.seen[i] < .6) nums += `<span class="rng"> ${W.cloudy(n0(M.seen[i] * 100))}</span>`;
  } else if (exam) {
    const l = LEADS.indexOf(st.h), q = score(i, l), few = q.share < .08 || !(q.e0 > 0);
    if (few) { head = W.exFew; nums = W.exFewN; } else { head = W.exHead(st.h * 10, n0(q.near * 100)); const a = [n0(Math.abs(100 * (1 - q.e / q.e0))), Math.abs(1 - q.e / q.e0) < .02 ? 0 : q.e < q.e0 ? 1 : -1]; nums = `<span class="rng">${W.exNums(n2(q.e), n2(q.e0), ...a)}</span><span class="brief">${W.exBrief(n2(q.e), ...a)}</span>`; }
    if (f) { const p = U2V(exv(st.sel.i, l, i)), v = U2V(val(st.sel.i, i)), sn = isSeen(st.sel.i, i); head = sn ? W.exHeadF(st.h * 10, Math.abs(p - v) <= .1) : W.exHid; nums = (sn ? W.exField(n2(p), n2(v)) : W.exFieldNo(n2(p))) + (few ? '' : `<span class="rng"> ${W.exAll(n2(q.e), n2(q.e0))}</span>`); }
    drawScatter(q); $('#scTxt').textContent = W.scTxt(n0(q.share * 100)); $('#scatFig').hidden = few;
    $('#tagL').textContent = W.tagL(W.date(dateOf(i - st.h)[1])); $('#tagR').textContent = W.tagRc;
  } else { head = '…'; nums = ''; $('#scatFig').hidden = true; }
  $('#head').innerHTML = head; $('#nums').innerHTML = nums;
  drawLegend(i); if (!ex) { if (f) drawChance(h); if (h > 0) { const dm = st.scen ? s.med[h - 1] - (f ? U2V(val(st.sel.i, i)) : s.S.med[h - 1]) : 0; $('#scenNote').textContent = W.scNote(n1(M.scen.T), st.scen ? { w: st.scen, a: '2 °C', d: n2(Math.abs(dm)) } : null); } }
  $('#swipe').hidden = !ex; for (const l of labels) if (l.k === 0) l.val(i);
}
function drawLegend(i) {
  const cv = $('#hist'), c = cv.getContext('2d'), { bins, c: cl } = areas(i), cap = $('#legcap'), f = st.sel.t === 'f', anom = st.view === 'anom' && st.mode !== 'exam'; $('#leg').hidden = f && anom && !narrow.matches; $('#leg').classList.toggle('slim', f); $('#leg').classList.toggle('ramp', !anom); $('#leg').classList.toggle('tri', f && anom); if (f && anom) { if (narrow.matches) { cv.hidden = true; cap.replaceChildren(...[W.cLow, W.cMid, W.cHigh].map((t, j) => { const e = el('span', '', t); e.style.background = CL[j]; return e; })); } return; }
  const w = cv.width, H = cv.height; c.clearRect(0, 0, w, H);
  if (!anom) { cv.hidden = false; const mx = Math.max(...bins), n = 22, bw = w / n; for (let b = 0; b < n; b++) { const hh = Math.max(bins[b] > 30 ? 3 : 0, bins[b] / mx * (H - 22)); c.fillStyle = css(RAMP, b && (b + .5) * .04); c.beginPath(); c.roundRect(b * bw + 1, H - 18 - hh, bw - 2, hh, [6, 6, 0, 0]); c.fill(); c.fillRect(b * bw, H - 14, bw + .5, 14); }
    cap.replaceChildren(el('span', '', W.bare), el('span', '', W.dense)); cap.title = W.legHa; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', W.legHa); }
  else { cv.hidden = true; let box = $('.chips', cap); if (!box || box.dataset.k !== st.lang) { box = el('div', 'chips'); box.dataset.k = st.lang; [W.cLow, W.cMid, W.cHigh].forEach((t, j) => { const b = el('button'); b.type = 'button'; b.title = W.chipT; const ic = el('i'); ic.style.background = CL[j]; b.append(el('b'), ic, t); b.onclick = () => { st.focus = st.focus === j ? -1 : j; render(true); }; box.append(b); }); cap.replaceChildren(box); cap.removeAttribute('title'); }
    const big = Math.max(...cl) >= 1e4, one = Math.min(...cl) < 1e4, ar = v => !big ? W.ha(n0(v)) : W.kha(!one ? n0(v / 1000) : v > 0 && v < 50 ? '<' + n1(.1) : n1(v / 1000));
    $$('button', box).forEach((b, j) => { const [v, ...u] = ar(cl[j]).split(/[\u00A0 ]/), t = $('b', b); t.replaceChildren(v, el('small', '', ' ' + u.join('\u00A0'))); b.setAttribute('aria-pressed', st.focus === j); }); }
}
function chances(f, h) {                              // from the 10/25/50/75/90 % points of this field's forecast
  const d = scenC(scls(f), h), q = [spread[0], spread[1], null, spread[2], spread[3]].map((a, j) => (a ? U2V(a[(h - 1) * M.nf + f]) : U2V(val(f, TODAY + h))) + d), p = [.1, .25, .5, .75, .9], n = U2V(nor(f, TODAY + h));
  const cdf = x => { if (x <= q[0]) { const s = Math.max(q[1] - q[0], .01) * 1.6; return .1 * Math.exp((x - q[0]) / s); } if (x >= q[4]) { const s = Math.max(q[4] - q[3], .01) * 1.6; return 1 - .1 * Math.exp((q[4] - x) / s); } let i = 0; while (x > q[i + 1]) i++; return p[i] + (p[i + 1] - p[i]) * (x - q[i]) / Math.max(q[i + 1] - q[i], 1e-6); };
  const lo = cdf(n - .05), hi = 1 - cdf(n + .05); return [lo, 1 - lo - hi, hi];
}
function drawChance(h) {
  const box = $('#chance'); if (!spread) { loadSpread().then(() => render(true)); return; } const lab = el('p', 'lab'); lab.append(el('span', '', W.chT), el('span', 'u', 'NDVI')); box.replaceChildren(lab); const t = el('table'), f = st.sel.i;
  for (const H of LEADS) { const r = el('tr'), p = chances(f, H); const th = el('th', '', W.days(H * 10)); th.scope = 'row'; const bar = el('td', 'bars'), sb = el('div', 'stack'); p.forEach((v, j) => { const x = el('span', '', v >= .16 ? n0(v * 100) + (st.lang === 'en' ? '%' : '\u00A0%') : ''); x.style.cssText = `flex:${Math.max(v, .001)};background:${CL[j]};color:${j === 1 ? '#0b2833' : '#fff'}`; x.title = `${[W.chLow, W.chMid, W.chHigh][j]}: ${n0(v * 100)} %`; sb.append(x); }); bar.append(sb); const td = el('td', '', n2(U2V(val(f, TODAY + H)) + scenC(scls(f), H))); r.append(th, bar, td); if (H === h) r.className = 'on'; t.append(r); }
  const k = el('div', 'key'); [W.chLow, W.chMid, W.chHigh].forEach((x, j) => { const s = el('span'), i = el('i'); i.style.background = CL[j]; s.append(i, x); k.append(s); }); box.append(t, k);
}
function drawScatter(q) {
  const cv = $('#scat'), c = cv.getContext('2d'), n = 45, w = cv.width / n, H = cv.height; c.fillStyle = '#f0f5f5'; c.fillRect(0, 0, cv.width, H); c.fillStyle = '#dde9eb'; c.beginPath(); c.moveTo(0, H - 5 * w); c.lineTo(cv.width - 5 * w, 0); c.lineTo(cv.width, 0); c.lineTo(cv.width, 5 * w); c.lineTo(5 * w, H); c.lineTo(0, H); c.fill();
  const g = document.createElement('canvas'); g.width = g.height = n; const gc = g.getContext('2d'), im = gc.createImageData(n, n), mx = Math.max(...q.g); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const j = 4 * ((n - 1 - y) * n + x), v = q.g[y * n + x] / mx; im.data[j] = 0; im.data[j + 1] = 96; im.data[j + 2] = 117; im.data[j + 3] = v > 0 ? 255 * Math.min(1, Math.sqrt(v) * 1.05) : 0; } gc.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(g, 0, 0, cv.width, H);
  c.globalAlpha = 1; c.strokeStyle = '#0b2833'; c.lineWidth = 2; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(0, cv.height); c.lineTo(cv.width, 0); c.stroke(); c.setLineDash([]); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', W.scT);
}

/* ---------- labels on the map (own type, own collision) ---------- */
const labels = [];
function addLabel(k, ll, text, minz, cls, pr) {
  const e = el('div', 'lbl' + (cls ? ' ' + cls : '')), b = el('b'), v = el('i'); e.append(k ? '' : b); if (!k) e.append(v); e.style.opacity = 0; const box = el('div'); box.append(e); const m = new maplibregl.Marker({ element: box }).setLngLat(ll).addTo(map); box.removeAttribute('tabindex'); box.setAttribute('aria-hidden', 'true');
  const o = { k, ll, e, m, minz, pr, set() { k ? e.textContent = text() : b.textContent = text(); o.w = 0; }, val(i) { const s = M.S[o.i + 1], h = i - TODAY, x = h > 0 ? s.med[h - 1] + s.cls.reduce((a, w, c) => a + w * scenC(c, h), 0) : s.obs[i], d = x - s.norm[i]; const t = st.mode === 'exam' ? '' : st.view === 'anom' ? (d >= .005 ? '+' : '') + n2(d) : n2(x); if (v.textContent !== t) { v.textContent = t; o.w = 0; } } }; o.set(); labels.push(o); return o;
}
function placeLabels() {
  const z = map.getZoom(), C = map.getContainer().getBoundingClientRect(), boxes = []; for (const s of ['.say', '.mapctl', ...(st.mode === 'exam' ? ['#tagL', '#tagR', '#knob'] : [])]) { const b = $(s).getBoundingClientRect(); boxes.push([b.left - C.left - 4, b.top - C.top - 4, b.right - C.left + 4, b.bottom - C.top + 4]); if (s === '.say' && st.mode === 'exam') $('#swipe').style.setProperty('--y', narrow.matches ? clamp(b.bottom - C.top + 30, C.height - 98, C.height - 62) + 'px' : flat.matches ? '42%' : '80%'); }
  for (const o of labels) { let ok = z >= o.minz; if (ok) { const p = map.project(o.ll); if (p.x < -40 || p.y < -20 || p.x > C.width + 40 || p.y > C.height + 20) ok = false; else { if (!o.w) { o.w = o.e.offsetWidth; o.h = o.e.offsetHeight; } const r = [p.x - o.w / 2 - 3, p.y - o.h / 2 - 1, p.x + o.w / 2 + 3, p.y + o.h / 2 + 1]; ok = !boxes.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]); if (ok) boxes.push(r); } } o.e.style.opacity = ok ? 1 : 0; }
}

/* ---------- render ---------- */
let want = 0, words = false, lastI = -99;
function render(full) { if (full) words = true; if (want) return; want = requestAnimationFrame(() => { want = 0; const i = Math.round(st.t); if (words || i !== lastI) { lastI = i; words = false; paintWords(); placeLabels(); hash(); } drawRiver(); map.triggerRepaint(); }); }
let tween = 0;
function glide(to, ms = 420, done) { cancelAnimationFrame(tween); const a = st.t, t0 = performance.now(); if (calm.matches) { st.t = to; render(true); done && done(); return; } const f = n => { const p = clamp((n - t0) / ms, 0, 1); st.t = lerp(a, to, p < 1 ? 1 - Math.pow(1 - p, 3) : 1); render(); if (p < 1) tween = requestAnimationFrame(f); else done && done(); }; tween = requestAnimationFrame(f); }
function setPlay(on) {
  st.play = on; document.body.classList.toggle('playing', on); $('#play').setAttribute('aria-label', on ? W.pause : W.play); $('#play').title = on ? W.pause : W.play; if (!on) return; cancelAnimationFrame(tween);
  const b = st.mode === 'exam' ? 35 : NT - 1, a = Math.max(st.mode === 'exam' ? 1 : 0, R.a); if (st.t > b - .5 || st.t < a) st.t = a; let p = performance.now(); const f = n => { if (!st.play) return; st.t = Math.min(b, st.t + (n - p) * .0042); p = n; render(); if (st.t >= b) { st.t = b; setPlay(false); render(true); } else tween = requestAnimationFrame(f); }; tween = requestAnimationFrame(f);
}
function hash() { const s = st.sel, p = new URLSearchParams(); p.set('d', dateOf(Math.round(st.t))[0]); if (st.view !== 'ndvi') p.set('v', st.view); if (s.t === 'd') p.set('t', M.V[s.i].code); if (s.t === 'f') p.set('f', G.uid[s.i]); if (st.mode === 'exam') p.set('h', st.h * 10); if (st.lang !== 'uz') p.set('l', st.lang); history.replaceState(null, '', '#' + p); }

/* ---------- choices ---------- */
const pressed = (box, key, v) => $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key]) === String(v)));
let own = false;                                       // the visitor has moved the map by hand
const look = ms => { const s = st.sel; own = false; if (s.t !== 'f') return fit(s.t === 'd' ? M.V[s.i].b : M.bbox, ms); const b = 4 * s.i, a = toLL(G.bb[b], G.bb[b + 1]), c = toLL(G.bb[b + 2], G.bb[b + 3]); map.fitBounds([a, c], { padding: pad(70), maxZoom: Math.max(13.4, map.getZoom()), duration: calm.matches ? 0 : ms || 700 }); };
const refit = () => { if (small() && !own) setTimeout(() => look(400), 80); };       // on a phone the panel's height changes with the mode
function setMode(m) { if (st.mode === m) return; setPlay(false); if (narrow.matches) setMore(false); st.mode = m; pressed($('#tabs'), 'mode', m); if (m === 'exam') { $('#load').classList.toggle('off', !!exam); $('#loadTxt').textContent = W.loadEx; $('.bar').hidden = false; $('#loadBar').style.width = '40%'; loadExam().then(() => { $('#load').classList.add('off'); render(true); refit(); }).catch(fail); glide(M.exStart, 500, refit); } else { $('#load').classList.add('off'); glide(NT - 1, 500, refit); } $('#swipe').hidden = m !== 'exam'; render(true); if (m === 'fc') refit(); }
function select(s, move = true) {
  st.sel = s; st.focus = -1; $('#scope').value = s.t === 'd' ? s.i : s.t === 'f' ? 'f' : 'r'; $('#clear').hidden = s.t === 'r'; const o = $('#scope option[value=f]'); if (o) o.remove();
  if (s.t === 'f') { const x = new Option(W.fieldN(G.uid[s.i], n1(G.area[s.i]), dName(G.dist[s.i])), 'f'); $('#scope').prepend(x); $('#scope').value = 'f'; x.title = W.fieldId(G.uid[s.i]); loadSpread().then(() => render(true)); hist(s.i).then(b => { const n = Math.min(1024, M.nf - (s.i >> 10 << 10)), k = s.i & 1023, K = b.length / n; s.dots = Array.from({ length: NO }, (_, i) => b[k * K + M.k0 + i] !== 255); s.pre = Array.from({ length: 8 }, (_, i) => { const u = b[k * K + M.k0 - 8 + i]; return u === 255 ? null : U2V(u); }); render(true); }).catch(() => {}); map.getSource('sel').setData(ringsLL(s.i)); }
  else { map.getSource('sel').setData(s.t === 'd' ? M.bound.features[s.i] : { type: 'FeatureCollection', features: [] }); }
  if (move && narrow.matches) setMore(false); render(true); if (move) requestAnimationFrame(() => look());       // after the words are set: on a phone the panel's height decides how much map is left
}
const pad = p => { const r = st.sel.t === 'r'; if (flat.matches) return { top: 12, left: 14, right: r ? 14 : 58, bottom: 26 }; if (narrow.matches) { const h = $('.say').getBoundingClientRect().height, H = $('#map').clientHeight; return { top: Math.min(h + 12, H - 110), left: 14, right: r ? 14 : 58, bottom: st.mode === 'exam' && H - h > 210 ? 64 : 26 }; } return { top: p, bottom: p, right: p + 30, left: 400 + p }; };
const fit = (b, ms = 800) => map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: pad(26), duration: calm.matches ? 0 : ms });
function setLang(l) {
  st.lang = l; W = L[l]; document.documentElement.lang = l; document.title = W.title; pressed($('#lang'), 'l', l); $$('[data-t]').forEach(e => { e.textContent = W[e.dataset.t] || ''; }); $$('[data-ta]').forEach(e => { e.setAttribute('aria-label', W[e.dataset.ta] || ''); if (e.tagName === 'BUTTON') e.title = W[e.dataset.ta] || ''; }); $$('#lead button').forEach(b => { b.textContent = W.days(b.dataset.h * 10); }); $('#flow').setAttribute('aria-label', W.flowLabel); setCredit(); $('#play').setAttribute('aria-label', W.play); setMore(document.body.classList.contains('open'));
  if (!live) { loadWords(); return; } const s = $('#scope'); s.replaceChildren(new Option(W.region, 'r'), ...M.V.map((v, i) => i).sort((a, b) => dName(a).localeCompare(dName(b), l)).map(i => new Option(dName(i), i))); for (const o of labels) o.set(); select(st.sel, false); if ($('#sheetDist').open) buildDist(); if ($('#sheetHow').open) buildHow();
}
const setMore = on => { document.body.classList.toggle('open', on); $('#more').textContent = on ? W.less : W.more; $('#more').setAttribute('aria-expanded', on); };
const setCredit = () => { $('#credit').textContent = W.credit + (st.sat ? W.creditSat : ''); };
const WD = new Set([1, 3, 4, 7]);                          // district columns left out on a phone
function buildDist() {
  const t = el('table'), h = el('tr'); W.dCols.forEach((x, j) => { const e = el('th', WD.has(j) ? 'wd' : '', x || W.date(M.origin)); e.scope = 'col'; h.append(e); }); const th = el('thead'); th.append(h); const tb = el('tbody'); const H = TODAY + 9, low = M.S.map(s => s.c[0][H]);
  const row = (n, k, tot) => { const s = M.S[k], r = el('tr', tot ? 'tot' : ''), td = el('td'), b = el('button', '', n); b.type = 'button'; b.onclick = () => { $('#sheetDist').close(); if (st.mode !== 'fc') setMode('fc'); select(k ? { t: 'd', i: k - 1 } : { t: 'r' }); }; td.append(b); const d = s.med[8] - s.norm[H]; r.append(td, el('td', 'wd', n1(s.ha / 1000)), el('td', '', n2(s.obs[TODAY])), el('td', 'wd', n2(s.med[2])), el('td', 'wd', n2(s.med[5])), el('td', '', n2(s.med[8]))); const e = el('td'); e.append(el('span', d >= .015 ? 'up' : d <= -.015 ? 'dn' : '', (d >= .005 ? '+' : '') + n2(d))); r.append(e, el('td', 'wd', low[k] > 0 && low[k] < 50 ? '<' + n1(.1) : n1(low[k] / 1000))); tb.append(r); };
  row(W.region, 0, true); M.V.map((v, i) => i).sort((a, b) => M.S[b + 1].ha - M.S[a + 1].ha).forEach(i => row(dName(i), i + 1)); t.append(th, tb); const wr = el('div'); wr.style.overflowX = 'auto'; wr.append(t); $('#distBody').replaceChildren(wr);
}
function buildHow() { $('#howBody').innerHTML = I18N.fix(HOW[st.lang](M, { n0, n1, n2, W })); }
let down = false, live = false, pct = 0, why = '';
const loadWords = () => { $('#loadTxt').textContent = why ? W[why] : W.loading(pct); };
function fail(e) { down = true; console.error(e); why = /webgl|DecompressionStream/i.test(e.message) ? 'noGl' : 'loadFail'; loadWords(); $('#load').classList.remove('off'); $('.bar').hidden = true; }
const lib = () => new Promise((ok, no) => { const s = $('#gl'), bad = () => no(new Error('the map library did not arrive')); if (window.maplibregl) ok(); else if (s.dataset.bad) bad(); else { s.addEventListener('load', ok); s.addEventListener('error', bad); } });

/* ---------- start ---------- */
async function start() {
  const q = new URLSearchParams(location.hash.slice(1)); setLang(['uz', 'en', 'ru'].includes(q.get('l')) ? q.get('l') : 'uz');
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('webgl2');
  M = await (await fetch('d/meta.json', { cache: 'no-cache' })).json(); const tot = M.bytes[0] + M.bytes[1], got = [0, 0], prog = i => n => { if (down) return; got[i] = n; pct = Math.min(99, Math.round(100 * (got[0] + got[1]) / tot)); loadWords(); $('#loadBar').style.width = pct + '%'; }; prog(0)(0);
  const [g, f, base] = await Promise.all([raw('d/geom.bin', prog(0)), raw('d/frames.bin', prog(1)), fetch('d/base.json?v=' + M.v).then(r => r.json()), lib()]); G = { ...unpackGeom(g), ...unpackFrames(f) };
  map = new maplibregl.Map({ container: 'map', antialias: true, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, minZoom: Math.min(screen.width, screen.height) < 600 || small() ? 5.2 : 7, maxZoom: 17, bounds: [[M.bbox[0], M.bbox[1]], [M.bbox[2], M.bbox[3]]], fitBoundsOptions: { padding: pad(26) }, maxBounds: [[62.5, 36.5], [74.7, 44.7]],
    style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#f6f8f7' } }] } }); map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
  await new Promise(r => map.on('load', r)); const A = (id, d) => map.addSource(id, { type: 'geojson', data: d }), line = (id, src, color, width, filter, extra) => map.addLayer({ id, type: 'line', source: src, ...(filter ? { filter } : {}), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width, ...extra } }), zw = (...a) => ['interpolate', ['linear'], ['zoom'], ...a];
  A('bound', M.bound); for (const k of ['water', 'river', 'canal', 'road', 'rail']) A(k, base[k]); A('outline', { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: M.outline } }); A('sel', { type: 'FeatureCollection', features: [] }); A('hov', { type: 'FeatureCollection', features: [] });
  map.addLayer({ id: 'land', type: 'fill', source: 'bound', paint: { 'fill-color': '#e6ecea', 'fill-antialias': false } });
  map.addLayer({ id: 'water', type: 'fill', source: 'water', paint: { 'fill-color': '#b9e0e8' } });
  layer = new Fields(); map.addLayer(layer);
  line('rail', 'rail', '#a3b2b7', zw(8, .6, 13, 1.6), null, { 'line-dasharray': [4, 2] }); line('road1c', 'road', '#fff', zw(8, 1.4, 11, 3, 15, 8), ['==', ['get', 'r'], 1], { 'line-opacity': .85 }); line('road1', 'road', '#9fb0b5', zw(8, .5, 11, 1.1, 15, 4), ['==', ['get', 'r'], 1]); map.addLayer({ id: 'road2', type: 'line', source: 'road', minzoom: 10.2, filter: ['==', ['get', 'r'], 2], paint: { 'line-color': '#b6c3c7', 'line-width': zw(10, .5, 15, 3) } });
  map.addLayer({ id: 'canal2', type: 'line', source: 'canal', minzoom: 10, filter: ['==', ['get', 'r'], 2], paint: { 'line-color': '#5fb9cc', 'line-width': zw(10, .5, 15, 2.6), 'line-opacity': .8 } }); line('canal1', 'canal', '#35a7bf', zw(8, .9, 11, 1.7, 15, 5), ['==', ['get', 'r'], 1]);
  A('mask', M.mask); map.addLayer({ id: 'mask', type: 'fill', source: 'mask', paint: { 'fill-color': '#f6f8f7', 'fill-opacity': .62, 'fill-antialias': false } });
  line('river', 'river', '#0099b5', zw(7, 2, 9, 3.4, 12, 6, 15, 16)); line('bnd', 'bound', '#fff', zw(8, 1.6, 12, 3)); line('bnd2', 'bound', '#5c737b', zw(8, .5, 12, 1.1)); line('outl', 'outline', '#0b2833', zw(7, 1, 9, 1.6, 13, 2.4));
  line('hov1', 'hov', '#0b2833', 2); line('sel0', 'sel', '#fff', zw(8, 5, 13, 6)); line('sel1', 'sel', '#0b2833', zw(8, 2.2, 13, 3));
  M.V.forEach((v, i) => { const o = addLabel(0, v.c, () => dName(i).replace(/ (tumani|district|район)$/, ''), 7, '', 0); o.i = i; o.ha = v.ha; }); labels.sort((a, b) => b.ha - a.ha); const li = { uz: 0, en: 1, ru: 2 }; const uzn = s => s.replace(/([oOgG])['‘’`]/g, '$1ʻ').replace(/['‘’`]/g, 'ʼ');
  if (M.riverAt) addLabel(3, M.riverAt, () => ({ uz: 'Sirdaryo daryosi', en: 'Syr Darya river', ru: 'р. Сырдарья' })[st.lang], 7.5, 'riv', 1);
  base.place.features.sort((a, b) => a.properties.k - b.properties.k || b.properties.pop - a.properties.pop).forEach(f => { const p = f.properties; addLabel(p.k === 3 ? 2 : 1, f.geometry.coordinates, () => uzn(p.n[li[st.lang]] || p.n[0]), p.k === 1 ? 9.2 : p.k === 2 ? 9.8 : 11.6, p.k === 3 ? 'vil' : 'twn', 2); });
  document.documentElement.style.setProperty('--ramp', `linear-gradient(90deg,${Array.from({ length: 22 }, (_, b) => `${css(RAMP, b && (b + .5) * .04)} 0 ${((b + 1) / .22).toFixed(2)}%`).join(',')})`);
  wire(); const code = +q.get('t'), uid = +q.get('f'), d = M.dates.findIndex(x => x[0] === q.get('d')) + M.d0; if (q.get('v') === 'anom') { st.view = 'anom'; pressed($('#view'), 'v', 'anom'); }
  layoutRiver(); $('#load').classList.add('off'); live = true; setLang(st.lang); const S0 = code ? { t: 'd', i: M.V.findIndex(v => v.code === code) } : uid ? { t: 'f', i: G.uid.indexOf(uid) } : null; if (S0 && S0.i >= 0) select(S0);
  const fd = t0 => n => { layer.fade = calm.matches ? 1 : clamp((n - t0) / 500, 0, 1); map.triggerRepaint(); if (layer.fade < 1) requestAnimationFrame(fd(t0)); }; requestAnimationFrame(n => fd(n)(n));
  if (q.get('h')) { st.h = clamp(+q.get('h') / 10, 3, 9); pressed($('#lead'), 'h', st.h); setMode('exam'); if (d >= 1 && d <= 35) glide(d, 1); } else if (q.get('d') && d >= 0) { st.t = d; render(true); } else { render(true); setTimeout(() => { if (st.t === TODAY && !st.play) glide(NT - 1, 2200, refit); }, 700); }
  if (small()) requestAnimationFrame(() => requestAnimationFrame(() => look(0)));
  requestAnimationFrame(flow); if (document.fonts) document.fonts.ready.then(() => { for (const o of labels) o.w = 0; render(true); }); setTimeout(loadSpread, 2500); document.body.dataset.ready = 1;
}
function wire() {
  $('#tabs').onclick = e => { const b = e.target.closest('button'); b && setMode(b.dataset.mode); };
  $('#view').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.view = b.dataset.v; st.focus = -1; pressed($('#view'), 'v', st.view); render(true); };
  $('#lead').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.h = +b.dataset.h; pressed($('#lead'), 'h', st.h); render(true); };
  $('#scen').onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = st.scen, z = +b.dataset.s, t0 = performance.now(); pressed($('#scen'), 's', z); const f = n => { const p = calm.matches ? 1 : clamp((n - t0) / 350, 0, 1); st.scen = p < 1 ? lerp(a, z, p) : z; render(p === 1); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  $('#scope').onchange = e => { const v = e.target.value; if (v === 'f') return; select(v === 'r' ? { t: 'r' } : { t: 'd', i: +v }); }; $('#clear').onclick = e => { const s = st.sel; select(s.t === 'f' ? { t: 'd', i: G.dist[s.i] } : { t: 'r' }); if (!e.detail) $('#scope').focus(); };       // focus moves on only for the keyboard
  $('#more').onclick = () => { setMore(!document.body.classList.contains('open')); placeLabels(); }; $('#play').onclick = () => setPlay(!st.play); $('#zin').onclick = () => map.zoomIn(); $('#zout').onclick = () => map.zoomOut(); $('#home').onclick = () => select({ t: 'r' });
  $('#sat').onclick = e => { st.sat = !st.sat; e.currentTarget.setAttribute('aria-pressed', st.sat); if (st.sat && !map.getSource('sat')) { map.addSource('sat', { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 18 }); map.addLayer({ id: 'sat', type: 'raster', source: 'sat' }, 'fields'); } if (map.getLayer('sat')) map.setLayoutProperty('sat', 'visibility', st.sat ? 'visible' : 'none'); setCredit(); document.body.classList.toggle('sat', st.sat); map.triggerRepaint(); };
  for (const [b, s, f] of [['#openDist', '#sheetDist', buildDist], ['#openHow', '#sheetHow', buildHow]]) $(b).onclick = () => { f(); $(s).showModal(); }; $$('.sheet').forEach(s => { s.onclick = e => { if (e.target === s || e.target.closest('[data-close]')) s.close(); }; });
  const fl = $('#flow'), lim = t => clamp(t, Math.max(st.mode === 'exam' ? 1 : 0, R.a), st.mode === 'exam' ? 35 : NT - 1); let down = false; const mv = e => { st.t = lim(Xi(e.clientX - fl.getBoundingClientRect().left)); render(); };
  fl.addEventListener('pointerdown', e => { down = true; R.hv = null; setPlay(false); cancelAnimationFrame(tween); fl.setPointerCapture(e.pointerId); mv(e); }); fl.addEventListener('pointermove', e => { if (down) return mv(e); if (e.pointerType !== 'mouse') return; const i = Math.round(lim(Xi(e.clientX - fl.getBoundingClientRect().left))); if (i !== R.hv) { R.hv = i; render(); } }); fl.addEventListener('pointerleave', () => { R.hv = null; render(); }); for (const n of ['pointerup', 'pointercancel']) fl.addEventListener(n, () => { if (down) { down = false; glide(Math.round(st.t), 160, () => render(true)); } });
  fl.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -3, PageUp: 3 }[e.key]; const t = k ? lim(Math.round(st.t) + k) : e.key === 'Home' ? lim(-9) : e.key === 'End' ? lim(99) : null; if (t == null) return; e.preventDefault(); setPlay(false); glide(t, 180); });
  const kn = $('#knob'), sw = $('#swipe'), setS = v => { st.split = clamp(v, .04, .96); sw.style.setProperty('--x', st.split * 100 + '%'); kn.setAttribute('aria-valuenow', Math.round(st.split * 100)); if (st.mode === 'exam') placeLabels(); map.triggerRepaint(); }; let kd = false; kn.addEventListener('pointerdown', e => { kd = true; kn.setPointerCapture(e.pointerId); }); kn.addEventListener('pointermove', e => { if (kd) { const b = sw.getBoundingClientRect(); setS((e.clientX - b.left) / b.width); } }); kn.addEventListener('pointerup', () => { kd = false; }); kn.addEventListener('keydown', e => { const k = { ArrowLeft: -.04, ArrowRight: .04 }[e.key]; if (k) { e.preventDefault(); setS(st.split + k); } }); setS(narrow.matches ? .5 : .62);
  map.on('movestart', e => { if (e.originalEvent) own = true; }); map.on('moveend', placeLabels); map.on('zoom', placeLabels); let hv = null; const tip = $('#tip');
  map.on('mousemove', e => { const f = map.getZoom() >= 10.2 ? fieldAt(e.lngLat) : -1, d = f < 0 ? distAt(e.lngLat) : -1, k = f >= 0 ? 'f' + f : d >= 0 ? 'd' + d : ''; map.getCanvas().style.cursor = k ? 'pointer' : ''; const i = Math.round(st.t); if (k !== hv) { hv = k; map.getSource('hov').setData(f >= 0 ? ringsLL(f) : d >= 0 ? M.bound.features[d] : { type: 'FeatureCollection', features: [] }); } tip.hidden = f < 0 || st.mode === 'exam' && !exam; if (f < 0) return; const v = i > TODAY ? U2V(val(f, i)) + scenC(scls(f), i - TODAY) : U2V(val(f, i)); tip.replaceChildren(el('b', '', n2(v)), `${W.norm} ${n2(U2V(nor(f, i)))} · ${W.ha(n1(G.area[f]))}`); tip.style.left = map.getContainer().offsetLeft + clamp(e.point.x, 90, map.getContainer().clientWidth - 90) + 'px'; tip.style.top = Math.max(70, e.point.y) + 'px'; });
  map.on('mouseout', () => { hv = null; tip.hidden = true; map.getSource('hov').setData({ type: 'FeatureCollection', features: [] }); });
  map.on('click', e => { const f = map.getZoom() >= 10.2 ? fieldAt(e.lngLat) : -1; if (f >= 0) return select({ t: 'f', i: f }, map.getZoom() < 12); const d = distAt(e.lngLat); if (d >= 0) select({ t: 'd', i: d }); });
  let ww = innerWidth; addEventListener('resize', () => { layoutRiver(); drops.length = 0; render(true); if (ww !== innerWidth) { ww = innerWidth; refit(); } }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dialog[open]') && st.sel.t !== 'r') $('#clear').click(); });
}
$('#lang').onclick = e => { const b = e.target.closest('button'); b && setLang(b.dataset.l); };       // works while the data is still on its way
start().catch(fail);
})();
