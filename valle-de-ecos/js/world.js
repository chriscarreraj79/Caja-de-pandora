// El valle: terreno, cielo, agua, vegetación y construcciones. Todo es procedural.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const WATER = -1.2, LAKE = [-46, 2], TEMPLE = [0, -82], VILLAGE = [0, 70];
export const SUN = new THREE.Vector3(-0.72, 0.42, -0.42).normalize();
export const time = { value: 0 }, walker = { value: new THREE.Vector3() }, clearing = { value: new THREE.Vector4(0, 0, 0, 0) };

let seed = 7;
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function noise(x, y, per = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, w = t => t * t * (3 - 2 * t);
  const m = a => per ? ((a % per) + per) % per : a;
  return lerp(lerp(hash(m(i), m(j)), hash(m(i + 1), m(j)), w(u)), lerp(hash(m(i), m(j + 1)), hash(m(i + 1), m(j + 1)), w(u)), w(v));
}
const fbm = (x, y, o = 4) => { let s = 0, a = .5; while (o--) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return s; };

export const pathX = z => 9 * Math.sin(z * .05) * smooth(72, 50, z) * smooth(-80, -60, z);
export const pathDist = (x, z) => z > 78 || z < -84 ? 99 : Math.abs(x - pathX(z));
export function height(x, z) {
  const r = Math.hypot(x, z * .95);
  let h = (fbm(x * .022 + 5, z * .022 + 3) - .47) * 13 + 2.6 + fbm(x * .11, z * .11, 2) * .7;
  h = Math.max(h, .2 + h * .12);
  h = lerp(lerp(h, 2, .55), h, smooth(1, 13, pathDist(x, z)));
  h -= smooth(33, 10, Math.hypot(x - LAKE[0], z - LAKE[1])) * 9;
  h = lerp(h, 7.5, smooth(26, 11, Math.hypot(x - TEMPLE[0], z - TEMPLE[1])));
  h = lerp(h, 2, smooth(24, 13, Math.hypot(x - VILLAGE[0], z - VILLAGE[1])));
  const e = Math.max(0, r - 98);
  return h + Math.pow(e, 1.1) * .62 * Math.max(.12, fbm(x * .028, z * .028, 5) * 2.6 - .72);
}
const slope = (x, z) => Math.hypot(height(x + .6, z) - height(x - .6, z), height(x, z + .6) - height(x, z - .6)) / 1.2;

// Textura de ruido continuo, base de todos los detalles de superficie
function noiseTexture() {
  const n = 256, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let a = 0, b = 0, s = .5;
    for (const p of [8, 16, 32, 64, 128]) { a += s * noise(x * p / n, y * p / n, p); b += s * noise(x * p / n / 2 + 50, y * p / n / 2, p / 2); s *= .58; }
    const i = (y * n + x) * 4; d[i] = a * 215; d[i + 1] = b * 215; d[i + 2] = hash(x, y) * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
export const noiseTex = noiseTexture();
export const surface = (color, roughness = .9, bump = 1.5, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, bumpMap: noiseTex, bumpScale: bump, ...extra });

function displaced(geo, amp, freq) {
  geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); geo = mergeVertices(geo, 1e-3);
  const p = geo.attributes.position, v = new THREE.Vector3(), o = rnd(90);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + amp * (fbm(v.x * freq + o + v.y * 1.3, v.z * freq + v.y * freq * .9, 4) - .5) * 2; p.setXYZ(i, v.x * k, v.y * (k * .5 + .5), v.z * k);
  }
  geo.computeVertexNormals();
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + p.getZ(i)) * .5; uv[i * 2 + 1] = p.getY(i) * .5; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}

function makeSky(scene, renderer) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: time, uSun: { value: SUN }, uN: { value: noiseTex }, uClear: { value: 0 }, uDisc: { value: 1 } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform float uT,uClear,uDisc;uniform vec3 uSun;uniform sampler2D uN;
    void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,uSun),0.);
      vec3 c=mix(vec3(1.02,.76,.55),vec3(.36,.55,.80),smoothstep(0.,.20,y));c=mix(c,vec3(.10,.26,.58),smoothstep(.2,.95,y));
      c=mix(c,vec3(1.25,.72,.36),pow(s,5.)*.55*(1.-y));
      vec2 q=v.xz/(v.y+.16);float n=texture2D(uN,q*.045+uT*.0006).r*.62+texture2D(uN,q*.15-uT*.0009).g*.38;
      float k=smoothstep(.47,.66,n)*smoothstep(.02,.22,v.y);
      float n2=texture2D(uN,(q+uSun.xz*.5)*.045+uT*.0006).r;
      c=mix(c,mix(vec3(.60,.56,.66),vec3(1.3,1.06,.86),clamp(.55+(n-n2)*3.+pow(s,3.)*.5,0.,1.)),k*.85);
      c+=vec3(1.,.72,.4)*(pow(s,90.)*.8+uDisc*smoothstep(.9993,.9997,s)*22.);
      gl_FragColor=vec4(c,1.);}`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), mat); dome.frustumCulled = false; dome.renderOrder = -1;
  const env = new THREE.Scene(), copy = dome.clone(); env.add(copy); mat.uniforms.uDisc.value = 0;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(200, 24), new THREE.MeshBasicMaterial({ color: 0x4a5230 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -12; env.add(ground);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .02).texture; scene.environmentIntensity = .95;
  mat.uniforms.uDisc.value = 1; scene.add(dome); return dome;
}

function makeTerrain(scene) {
  const g = new THREE.PlaneGeometry(330, 330, 300, 300); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: .95 });
  m.onBeforeCompile = s => {
    s.uniforms.uN = { value: noiseTex };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vWN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW;varying vec3 vWN;uniform sampler2D uN;
      float px(float z){return 9.*sin(z*.05)*smoothstep(72.,50.,z)*smoothstep(-80.,-60.,z);}`)
      .replace('#include <color_fragment>', `
      vec4 a=texture2D(uN,vW.xz*.5),b=texture2D(uN,vW.xz*.045),c4=texture2D(uN,vec2(vW.x*.8+vW.z*.6,vW.y*1.1+vW.z*.35)*.06);
      vec3 grass=mix(vec3(.10,.135,.035),vec3(.22,.235,.065),b.r)*(.6+.8*a.r);
      vec3 dirt=mix(vec3(.17,.115,.07),vec3(.36,.27,.18),a.r*.7+b.g*.3);
      vec3 rock=mix(vec3(.12,.115,.11),vec3(.40,.37,.34),c4.r)*(.7+.6*a.g);
      float st=1.-normalize(vWN).y;
      float pd=abs(vW.x-px(vW.z))+(b.r-.5)*3.+(a.r-.5)*1.3;
      float pm=(1.-smoothstep(1.1,2.3,pd))*step(-84.,vW.z)*step(vW.z,78.);
      pm=max(pm,1.-smoothstep(6.,9.5,distance(vW.xz,vec2(0.,-82.))+(a.r-.5)*4.));
      vec3 col=mix(grass,dirt,pm);
      float sh=1.-smoothstep(${WATER.toFixed(1)}+.1,${WATER.toFixed(1)}+1.3,vW.y+(b.r-.5)*.8);
      col=mix(col,vec3(.33,.27,.19)*(.6+.6*a.r),sh);col*=mix(1.,.45,1.-smoothstep(${WATER.toFixed(1)}-.5,${WATER.toFixed(1)}+.12,vW.y));
      col=mix(col,rock,smoothstep(.16,.34,st+(b.g-.5)*.16));
      float sn=smoothstep(24.,33.,vW.y+b.r*10.)*smoothstep(.62,.35,st);col=mix(col,vec3(.8,.84,.9),sn);
      diffuseColor.rgb=col;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec2 u=vW.xz*.5;float e=1./200.;float h0=texture2D(uN,u).r;vec2 g=vec2(texture2D(uN,u+vec2(e,0.)).r-h0,texture2D(uN,u+vec2(0.,e)).r-h0);
      normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*3.2);}`);
  };
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh);
}

function makeWater(scene) {
  const g = new THREE.PlaneGeometry(76, 76, 90, 90); g.rotateX(-Math.PI / 2); g.translate(LAKE[0], WATER, LAKE[1]);
  const p = g.attributes.position, d = new Float32Array(p.count); for (let i = 0; i < p.count; i++) d[i] = WATER - height(p.getX(i), p.getZ(i));
  g.setAttribute('aD', new THREE.BufferAttribute(d, 1));
  const m = new THREE.MeshStandardMaterial({ color: 0x0a2c33, roughness: .06, metalness: .1, transparent: true, envMapIntensity: 2 });
  m.onBeforeCompile = s => {
    s.uniforms.uN = { value: noiseTex }; s.uniforms.uT = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aD;varying float vD;varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aD;vW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vD;varying vec3 vW;uniform sampler2D uN;uniform float uT;
      float wv(vec2 q){return texture2D(uN,q*.05+uT*vec2(.006,.004)).r+texture2D(uN,q*.13-uT*vec2(.007,.011)).g*.5;}`)
      .replace('#include <color_fragment>', `if(vD<0.)discard;
      float f=smoothstep(.38,.0,vD+sin(uT*.9+vW.x*.4)*.06)*smoothstep(.42,.62,texture2D(uN,vW.xz*.25+uT*.01).r+.12);
      diffuseColor.rgb=mix(mix(vec3(.05,.20,.19),vec3(.008,.045,.07),smoothstep(0.,3.,vD)),vec3(.8),f);
      diffuseColor.a=max(smoothstep(-.1,1.5,vD)*.93,f*.8);`)
      .replace('#include <normal_fragment_maps>', `{float e=.14,h=wv(vW.xz);vec2 g=vec2(wv(vW.xz+vec2(e,0.))-h,wv(vW.xz+vec2(0.,e))-h);
      normal=normalize((viewMatrix*vec4(normalize(vec3(-g.x*2.2,1.,-g.y*2.2)),0.)).xyz);}`);
  };
  const w = new THREE.Mesh(g, m); w.receiveShadow = true; scene.add(w);
}

// Viento compartido por hierba y hojas
function wind(mat, kind) {
  mat.onBeforeCompile = s => {
    s.uniforms.uT = time; s.uniforms.uP = walker; s.uniforms.uQ = clearing;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;uniform vec3 uP;uniform vec4 uQ;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 o=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;` + (kind === 'grass' ? `
      float k=position.y*position.y*3.;float w=sin(uT*1.7+o.x*.28+o.z*.21)+.5*sin(uT*3.9+o.x*.9+o.z);
      transformed.xz+=vec2(.13,.07)*w*k;vec2 aw=o.xz-uP.xz;float dd=length(aw);
      transformed.xz+=normalize(aw+.001)*smoothstep(1.1,.1,dd)*position.y*.9;transformed.y*=1.-.5*smoothstep(1.,.1,dd);transformed*=1.-.82*uQ.w*smoothstep(uQ.z,uQ.z*.55,distance(o.xz,uQ.xy));` : `
      transformed+=vec3(.05,.03,.05)*sin(uT*1.3+o.x+position.y*1.1+position.xzy*2.)*smoothstep(1.5,6.,position.y);`));
    // Lo que queda pegado a la cámara se desvanece para no tapar la escena
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uQ;').replace('#include <color_fragment>', `#include <color_fragment>
      {float n=mix(${kind === 'grass' ? '1.1,3.6' : '2.2,6.5'},uQ.w);if(smoothstep(n*.7,n,length(vViewPosition))<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))+.004)discard;}`);
    if (kind === 'grass') s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(normal.x*.35,1.,normal.z*.35));');
  };
  return mat;
}

export const chunks = [];
function makeGrass(scene) {
  const pos = [], nor = [], col = [], idx = [];
  for (let b = 0; b < 11; b++) {
    const a = rnd(6.28), r = rnd(.05, .34), t = rnd(6.28), x = Math.cos(t) * r, z = Math.sin(t) * r, h = rnd(.28, .62), w = rnd(.014, .024), lx = rnd(-.16, .16), lz = rnd(-.16, .16), n = pos.length / 3, c = Math.cos(a), s = Math.sin(a), tone = rnd(.75, 1.25);
    [[0, 1], [.45, .85], [.8, .5], [1, 0]].forEach(([y, k], j) => {
      for (const q of j < 3 ? [-1, 1] : [0]) { pos.push(x + c * w * k * q + lx * y * y, y * h, z + s * w * k * q + lz * y * y); nor.push(-s, 0, c); col.push((.09 + .36 * y) * tone, (.125 + .36 * y) * tone, (.03 + .08 * y) * tone); }
    });
    idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4, n + 3, n + 5, n + 4, n + 4, n + 5, n + 6);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const m = wind(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: THREE.DoubleSide }), 'grass');
  // Flores
  const petals = []; for (let i = 0; i < 6; i++) { const q = new THREE.CircleGeometry(.05, 6); q.scale(.6, 1, 1); q.translate(0, .05, 0); q.rotateX(-1.1); q.rotateY(i * 1.047); q.translate(0, .5, 0); petals.push(q); }
  const fg = mergeGeometries(petals), fm = wind(new THREE.MeshStandardMaterial({ roughness: .6, side: THREE.DoubleSide }), 'grass');
  const S = 20, o = new THREE.Object3D(), tint = new THREE.Color(), hues = [0xf4f0e6, 0xe0a63a, 0x9a6fd0, 0xd8587a];
  for (let cx = -100; cx < 100; cx += S) for (let cz = -100; cz < 100; cz += S) {
    const mats = [], cols = [], fl = [];
    for (let i = 0; i < 2100; i++) {
      const x = cx + rnd(S), z = cz + rnd(S), y = height(x, z), n = noise(x * .12, z * .12);
      if (y < WATER + .75 || pathDist(x, z) < 1.7 + n * 1.3 || Math.hypot(x, z + 82) < 9 || slope(x, z) > .55 || Math.hypot(x, z) > 108 || houses.some(h => Math.hypot(x - h[0], z - h[1]) < 3.4)) continue;
      o.position.set(x, y - .03, z); o.rotation.y = rnd(6.28); const s = rnd(.7, 1.15) * (.65 + n * .8); o.scale.set(1.15, s, 1.15); o.updateMatrix(); mats.push(o.matrix.clone());
      cols.push(tint.setRGB(.8 + n * .55, .92 + n * .2, .8).clone());
      if (n > .62 && rnd() < .11) { o.scale.setScalar(rnd(.8, 1.35)); o.updateMatrix(); fl.push([o.matrix.clone(), hues[Math.floor(noise(x * .05 + 40, z * .05) * 5.9) % 4]]); }
    }
    if (!mats.length) continue;
    const im = new THREE.InstancedMesh(g, m, mats.length); mats.forEach((q, i) => { im.setMatrixAt(i, q); im.setColorAt(i, cols[i]); }); im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); chunks.push({ x: cx + S / 2, z: cz + S / 2, m: im, n: mats.length });
    if (fl.length) { const f = new THREE.InstancedMesh(fg, fm, fl.length); fl.forEach((q, i) => { f.setMatrixAt(i, q[0]); f.setColorAt(i, tint.set(q[1])); }); f.receiveShadow = true; f.computeBoundingSphere(); scene.add(f); chunks.push({ x: cx + S / 2, z: cz + S / 2, m: f, n: fl.length }); }
  }
}

export function tube(points, r0, r1, rs = 8, ts = 10) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, ts, 1, rs), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i <= ts; i++) { const q = c.getPointAt(i / ts), r = lerp(r0, r1, i / ts); for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; v.fromBufferAttribute(p, k).sub(q).multiplyScalar(r).add(q); p.setXYZ(k, v.x, v.y, v.z); } }
  return g;
}

function leafTexture(pine) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  if (pine) { x.lineCap = 'round'; for (let s = 0; s < 7; s++) { const y0 = 24 + s * 34; for (let i = 0; i < 70; i++) { const t = i / 70, px = 128 + (t - .5) * 236, py = y0 + Math.abs(t - .5) * 50; x.strokeStyle = `hsl(${95 + rnd(35)} ${24 + rnd(16)}% ${22 + rnd(22)}%)`; x.lineWidth = 3.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (t - .5) * 34 + rnd(-9, 9), py + rnd(10, 28)); x.stroke(); } } }
  else for (let i = 0; i < 95; i++) { const a = rnd(6.28), r = Math.sqrt(rnd()) * 104; x.save(); x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.rotate(rnd(6.28)); const L = 26 + rnd(26); x.fillStyle = `hsl(${68 + rnd(32)} ${38 + rnd(20)}% ${lerp(27, 52, i / 95) + rnd(6)}%)`; x.beginPath(); x.ellipse(0, 0, 9, 18, 0, 0, 7); x.fill(); x.strokeStyle = `hsl(75 40% ${L}%)`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, -16); x.lineTo(0, 18); x.stroke(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function cards(list) {
  const P = [], N = [], U = [], I = [], C = [], e = new THREE.Euler(), v = new THREE.Vector3(), n = new THREE.Vector3();
  for (const { p, s, c, rot, sh } of list) {
    const k = P.length / 3; e.set(...rot); n.set(p[0] - c[0], p[1] - c[1] + .25, p[2] - c[2]).normalize();
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(a * s, b * s, 0).applyEuler(e); P.push(p[0] + v.x, p[1] + v.y, p[2] + v.z); N.push(n.x + v.x * .25, n.y + v.y * .25, n.z + v.z * .25); U.push(a / 2 + .5, b / 2 + .5); C.push(sh, sh, sh); }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
function oak() {
  const H = rnd(3.4, 4.4), top = [rnd(-.5, .5), H, rnd(-.5, .5)], parts = [tube([[0, -.5, 0], [rnd(-.2, .2), H * .5, rnd(-.2, .2)], top], .42, .23, 10, 12)], L = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + rnd(.5); parts.push(tube([[Math.cos(a) * .15, 0, Math.sin(a) * .15], [Math.cos(a) * .55, -.02, Math.sin(a) * .55], [Math.cos(a) * 1.05, -.35, Math.sin(a) * 1.05]], .2, .07, 6, 5)); }
  for (let i = 0; i < 8; i++) {
    const a = i * .785 * 1.6 + rnd(.7), r = i > 5 ? rnd(.3, 1) : rnd(1.7, 2.8), y = H + rnd(.3, 1.6) + (i > 5 ? 1.7 : 0), e = [Math.cos(a) * r, y, Math.sin(a) * r];
    parts.push(tube([[top[0], H - rnd(.1, .9), top[2]], [e[0] * .5, (H + y) / 2 - .1, e[2] * .5], e], .15, .04, 6, 7));
    for (let j = 0; j < 44; j++) { const u = rnd(6.28), w = Math.acos(rnd(-1, 1)), q = Math.cbrt(rnd(.25, 1)) * 1.5, d = [Math.sin(w) * Math.cos(u) * q, Math.cos(w) * q * .72, Math.sin(w) * Math.sin(u) * q]; L.push({ p: [e[0] + d[0], y + d[1], e[2] + d[2]], c: [e[0] * .6, y - .5, e[2] * .6], s: rnd(.38, .62), rot: [rnd(6), rnd(6), rnd(6)], sh: .55 + .5 * smooth(-1, 1.2, d[1]) }); }
  }
  return [mergeGeometries(parts), cards(L)];
}
function pine() {
  const H = rnd(8.5, 11), L = [];
  for (let y = 1.7; y < H; y += .42) { const t = y / H, R = (1 - t) * 2.5 + .15, n = Math.ceil(5 + R * 3.4); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + y * 2.4 + rnd(.4), r = R * rnd(.45, .62); L.push({ p: [Math.cos(a) * r, y - R * .16, Math.sin(a) * r], c: [0, y - .4, 0], s: R * .5 + .16, rot: [-1.15 + rnd(.3), Math.PI / 2 - a, 0], sh: rnd(.6, 1.1) }); } }
  L.forEach(l => { const e = new THREE.Euler(l.rot[0], l.rot[1], 0, 'YXZ'); const q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(e)); l.rot = [q.x, q.y, q.z]; });
  return [tube([[0, -.5, 0], [.06, H * .5, 0], [0, H, 0]], .27, .03, 8, 9), cards(L)];
}

export const solids = [];
const houses = [[-9, 73, .7], [10, 76, -.7], [-11, 61, 1.5]];
function makeTrees(scene) {
  const bark = surface(0x5d4939, .95, 6); const lm = pine => wind(new THREE.MeshStandardMaterial({ map: leafTexture(pine), alphaTest: .45, side: THREE.DoubleSide, roughness: .8, vertexColors: true }), 'leaf');
  const kinds = [...[0, 1, 2].map(() => ({ g: oak(), l: 0, list: [] })), ...[0, 1].map(() => ({ g: pine(), l: 1, list: [] }))], mats = [lm(false), lm(true)], put = [];
  const POI = [[22, 40, 7], [52, -12, 8], [-38, -56, 9], [14, -30, 5]];
  for (let i = 0; i < 5200 && put.length < 430; i++) {
    const x = rnd(-118, 118), z = rnd(-118, 118), y = height(x, z), forest = smooth(48, 20, Math.hypot(x - 54, z + 14)), rim = smooth(70, 92, Math.hypot(x, z)), d = .05 + forest * .75 + rim * .6 + (fbm(x * .04 + 9, z * .04, 2) > .47 ? .12 : 0);
    if (rnd() > d || y < WATER + 1.2 || y > 26 || pathDist(x, z) < 4.6 || Math.hypot(x, z + 82) < 17 || Math.hypot(x, z - 70) < 17 || slope(x, z) > .95 || POI.some(p => Math.hypot(x - p[0], z - p[1]) < p[2]) || put.some(p => Math.hypot(x - p[0], z - p[1]) < 3.3)) continue;
    put.push([x, z]); const pi = rim > .5 ? rnd() < .8 : forest > .3 ? rnd() < .45 : rnd() < .1, k = kinds[pi ? 3 + Math.floor(rnd(2)) : Math.floor(rnd(3))], s = rnd(.8, 1.35);
    k.list.push([x, y, z, s]); solids.push([x, z, .5 * s]);
  }
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (const k of kinds) [[k.g[0], bark], [k.g[1], mats[k.l]]].forEach(([g, m], w) => { const im = new THREE.InstancedMesh(g, m, k.list.length); k.list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.y = x * 7; o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (w) { const v = hash(i, k.list.length); im.setColorAt(i, c.setRGB(.95 + v * .75, 1 + v * .22, .85)); } }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); });
}

function makeRocks(scene) {
  const m = surface(0x8f887c, .92, 1.6), o = new THREE.Object3D();
  for (let v = 0; v < 3; v++) {
    const g = displaced(new THREE.IcosahedronGeometry(1, 5), .42, 1.3), l = [];
    for (let i = 0; i < 900 && l.length < 70; i++) { const x = rnd(-105, 105), z = rnd(-105, 105), y = height(x, z), shore = Math.abs(y - WATER) < .8; if ((!shore && rnd() > .12) || pathDist(x, z) < 2.6 || Math.hypot(x, z - 70) < 16 || Math.hypot(x, z + 82) < 13) continue; const s = rnd(.2, shore ? .8 : 1.25); l.push([x, y, z, s]); if (s > .55) solids.push([x, z, s * .9]); }
    const im = new THREE.InstancedMesh(g, m, l.length); l.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(rnd(.5), rnd(6), rnd(.5)); o.scale.set(s, s * rnd(.55, .9), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  }
}

const box = (w, h, d, x, y, z, rz = 0, ry = 0, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); return g; };
function makeVillage(scene) {
  const plaster = surface(0xcdbb9b, .95, 2.5), wood = surface(0x4b3322, .85, 4), roof = surface(0x6b4a36, .95, 4), stone = surface(0x8a8278, .95, 6), glow = new THREE.MeshStandardMaterial({ color: 0xffb45e, emissive: 0xff9a3c, emissiveIntensity: 2.2 });
  for (const [x, z, ry] of houses) {
    const g = new THREE.Group(), add = (geo, m) => { const q = new THREE.Mesh(geo, m); q.castShadow = q.receiveShadow = true; g.add(q); };
    const gable = new THREE.Shape([new THREE.Vector2(-2, 0), new THREE.Vector2(2, 0), new THREE.Vector2(0, 1.9)]), gg = new THREE.ExtrudeGeometry(gable, { depth: 5, bevelEnabled: false }); gg.translate(0, 2.5, -2.5);
    add(mergeGeometries([box(4, 2.6, 5, 0, 1.2, 0)]), plaster); add(gg, plaster);
    add(mergeGeometries([box(4.25, .6, 5.25, 0, .15, 0), box(.7, 3, .7, 1.1, 4, -1.2), box(.86, .16, .86, 1.1, 5.5, -1.2)]), stone);
    const b = []; for (const sx of [-2, 2]) for (const sz of [-2.5, 0, 2.5]) b.push(box(.2, 2.5, .2, sx, 1.3, sz)); for (const sz of [-2.5, 2.5]) b.push(box(4.2, .2, .2, 0, 2.5, sz), box(.17, 1.9, .17, 0, 3.4, sz), box(2.6, .15, .16, -1, 3.45, sz, .76), box(2.6, .15, .16, 1, 3.45, sz, -.76)); b.push(box(.12, .2, 5.2, -2.02, 2.5, 0), box(.12, .2, 5.2, 2.02, 2.5, 0), box(1.05, 2, .12, 0, 1.05, 2.54), box(1.3, .14, .16, 0, 2.1, 2.55)); add(mergeGeometries(b), wood);
    const t = []; for (const s of [-1, 1]) for (let r = 0; r < 11; r++) for (let c = 0; c < 15; c++) { const k = r / 10; t.push(box(.36, .055, .4, s * (2.5 - k * 2.42) + rnd(.03), 2.12 + k * 2.38 + rnd(.03), -2.85 + c * .41 + (r % 2) * .16, -s * (.72 + rnd(.05)), rnd(-.05, .05))); } add(mergeGeometries(t), roof);
    add(mergeGeometries([box(.7, .75, .06, -1.3, 1.5, 2.5), box(.7, .75, .06, 1.3, 1.5, 2.5), box(.06, .75, .8, -2.01, 1.5, 1.2), box(.06, .75, .8, 2.01, 1.5, -1.2)]), glow);
    const f = []; for (const wx of [-1.3, 1.3]) f.push(box(.05, .8, .1, wx, 1.5, 2.53), box(.8, .05, .1, wx, 1.5, 2.53), box(.9, .1, .22, wx, 1.08, 2.58)); add(mergeGeometries(f), wood);
    g.position.set(x, height(x, z), z); g.rotation.y = ry; scene.add(g); solids.push([x, z, 3.1]);
  }
  // Cerca
  const f = []; for (let i = 0; i < 26; i++) { const a = .55 + i * .2, x = Math.sin(a) * 17, z = 70 + Math.cos(a) * 14; if (Math.abs(x) < 4) continue; const y = height(x, z); f.push(box(.13, 1.1, .13, x, y + .45, z, rnd(-.07, .07))); const x2 = Math.sin(a + .2) * 17, z2 = 70 + Math.cos(a + .2) * 14; if (Math.abs(x2) > 4 && i < 25) for (const h of [.42, .8]) { const L = Math.hypot(x2 - x, z2 - z); f.push(box(L + .1, .09, .06, (x + x2) / 2, (y + height(x2, z2)) / 2 + h, (z + z2) / 2, Math.atan2(height(x2, z2) - y, L), -Math.atan2(z2 - z, x2 - x))); } }
  const fence = new THREE.Mesh(mergeGeometries(f), wood); fence.castShadow = fence.receiveShadow = true; scene.add(fence);
}

export const pillars = [], portal = {};
function makeTemple(scene, colors) {
  const m = surface(0x857f76, .9, 6), stone = (w, h, d, x, y, z, ry = 0, rz = 0) => { const g = displaced(new THREE.BoxGeometry(w, h, d, 8, 14, 6), .13, 1.1); const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(0, ry, rz); q.castShadow = q.receiveShadow = true; scene.add(q); return q; };
  const [tx, tz] = TEMPLE, gy = 7.5;
  stone(1.3, 5.6, 1.2, tx - 2.1, gy + 2.5, tz - 5); stone(1.3, 5.6, 1.2, tx + 2.1, gy + 2.5, tz - 5); stone(6.4, 1.15, 1.4, tx, gy + 5.6, tz - 5, 0, .02); solids.push([tx - 2.1, tz - 5, 1], [tx + 2.1, tz - 5, 1]);
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: time, uN: { value: noiseTex }, uA: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float uT,uA;uniform sampler2D uN;void main(){float n=texture2D(uN,u*.5+vec2(uT*.01,-uT*.03)).r+texture2D(uN,u*.8-vec2(uT*.02,uT*.01)).g*.5;float e=smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x);gl_FragColor=vec4(mix(vec3(.1,.05,.3),vec3(1.,.75,1.6),smoothstep(.55,1.,n)),e*uA*.85);}' });
  const pq = new THREE.Mesh(new THREE.PlaneGeometry(3, 5), pm); pq.position.set(tx, gy + 2.5, tz - 5); scene.add(pq); portal.u = pm.uniforms.uA;
  colors.forEach((c, i) => {
    const a = [-2.25, -.95, .95, 2.25][i], x = tx + Math.sin(a) * 9.5, z = tz + Math.cos(a) * 7.5; stone(1.25, 3.6, .85, x, gy + 1.5, z, a, rnd(-.06, .06)); solids.push([x, z, .9]);
    const rm = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: c, emissiveIntensity: 0 }), r = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.25, .035, 8, 32), rm), bar = new THREE.Mesh(new THREE.BoxGeometry(.06, .9, .06), rm); bar.position.y = -.68; const dot = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 10), rm); r.add(ring, bar, dot);
    r.position.set(x + Math.sin(a + Math.PI) * .55, gy + 2.3, z + Math.cos(a + Math.PI) * .55); r.rotation.y = a + Math.PI; scene.add(r); pillars.push(rm);
  });
  // Ruinas donde se esconde Ovo
  for (let i = 0; i < 8; i++) { const a = i * .72 + .4, x = -38 + Math.cos(a) * 8, z = -56 + Math.sin(a) * 8, h = rnd(.9, 3.4); stone(1, h, 1, x, height(x, z) + h * .38, z, a, rnd(-.13, .13)); solids.push([x, z, .85]); }
}

export function buildWorld(scene, renderer, colors) {
  const dome = makeSky(scene, renderer);
  scene.fog = new THREE.FogExp2(0xc9a68c, .0075);
  const sun = new THREE.DirectionalLight(0xffd6a6, 5.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera; c.left = c.bottom = -38; c.right = c.top = 38; c.near = 1; c.far = 190; sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
  makeTerrain(scene); makeWater(scene); makeVillage(scene); makeTemple(scene, colors); makeTrees(scene); makeRocks(scene); makeGrass(scene);
  return { sun, dome };
}
