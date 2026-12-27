// Criaturas y personas: volúmenes suaves convertidos en malla (surface nets) y cubiertos de pelaje por capas.
import * as THREE from 'three';
import { surface, tube, time, noiseTex } from './world.js';

// Una forma es [x,y,z,r] o [x,y,z,r, x2,y2,z2,r2]
function field(prims, k) {
  return (x, y, z) => {
    let d = 9;
    for (const p of prims) {
      let t = 0, r = p[3], X = p[0], Y = p[1], Z = p[2];
      if (p.length > 4) { const a = p[4] - X, b = p[5] - Y, c = p[6] - Z; t = Math.max(0, Math.min(1, ((x - X) * a + (y - Y) * b + (z - Z) * c) / (a * a + b * b + c * c))); X += a * t; Y += b * t; Z += c * t; r += (p[7] - r) * t; }
      const e = Math.hypot(x - X, y - Y, z - Z) - r, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25;
    }
    return d;
  };
}
export function blob(prims, color, k = .08, N = 34) {
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const p of prims) for (let o = 0; o < p.length; o += 4) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p[o + a] - p[o + 3] - k * .5); hi[a] = Math.max(hi[a], p[o + a] + p[o + 3] + k * .5); }
  const s = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / N, n = [0, 1, 2].map(a => Math.ceil((hi[a] - lo[a]) / s) + 3), f = field(prims, k), org = lo.map(v => v - s);
  const [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), id = (i, j, l) => i + nx * (j + ny * l);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, l)] = f(org[0] + i * s, org[1] + j * s, org[2] + l * s);
  const map = new Int32Array(V.length).fill(-1), P = [], I = [], E = [];
  for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, x = 0, y = 0, z = 0;
    for (const [a, b] of E) { const va = V[id(i + (a & 1), j + (a >> 1 & 1), l + (a >> 2))], vb = V[id(i + (b & 1), j + (b >> 1 & 1), l + (b >> 2))]; if (va < 0 === vb < 0) continue; const t = va / (va - vb); x += (a & 1) + t * ((b & 1) - (a & 1)); y += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); c++; }
    if (c) { map[id(i, j, l)] = P.length / 3; P.push(org[0] + (i + x / c) * s, org[1] + (j + y / c) * s, org[2] + (l + z / c) * s); }
  }
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = V[id(i, j, l)] < 0;
    const quad = (b, q) => { if (a === b) return; const [A, B, C, D] = q.map(m => map[m]); a ? I.push(A, B, C, A, C, D) : I.push(A, C, B, A, D, C); };
    quad(V[id(i + 1, j, l)] < 0, [id(i, j - 1, l - 1), id(i, j, l - 1), id(i, j, l), id(i, j - 1, l)]);
    quad(V[id(i, j + 1, l)] < 0, [id(i - 1, j, l - 1), id(i - 1, j, l), id(i, j, l), id(i, j, l - 1)].reverse().reverse());
    quad(V[id(i, j, l + 1)] < 0, [id(i - 1, j - 1, l), id(i, j - 1, l), id(i, j, l), id(i - 1, j, l)]);
  }
  const g = new THREE.BufferGeometry(), M = P.length / 3, Nn = new Float32Array(P.length), C = new Float32Array(P.length), U = new Float32Array(M * 2), e = .004, c = new THREE.Color();
  for (let i = 0; i < M; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], v = new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
    v.toArray(Nn, i * 3); c.set(typeof color === 'function' ? color(x, y, z, v) : color).toArray(C, i * 3); U[i * 2] = (x + z) * 1.5; U[i * 2 + 1] = y * 1.5;
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); return g;
}

const SHELLS = 20;
const furMats = new Map();
function furMaterial(len, density) {
  const key = len + '|' + density; if (furMats.has(key)) return furMats.get(key);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aS;varying float vS;varying vec3 vO;uniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvS=aS;vO=position;transformed+=normal*aS*${len.toFixed(3)};transformed+=vec3(.12*sin(uT*2.+position.y*7.),-.55,-.35)*aS*aS*${len.toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vS;varying vec3 vO;
      vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {vec3 q=vO*${density.toFixed(1)}+100.,i=floor(q);float best=9.,ht=0.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){if(abs(x)+abs(y)+abs(z)>1)continue;vec3 o=vec3(x,y,z),r=h3(i+o);float d=length(o+.2+r*.6-fract(q));if(d<best){best=d;ht=r.x;}}
      if(vS>.02&&(best>.80*(1.-vS*.62)||ht*.5+.5<vS))discard;
      diffuseColor.rgb*=mix(.5,1.2,vS)*(.88+.24*ht);}`);
  };
  furMats.set(key, m); return m;
}
function furry(geo, len, density = 125) {
  const g = new THREE.Group(), skin = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); skin.castShadow = true; g.add(skin);
  if (len) { skin.material.color.setScalar(.6); const i = new THREE.InstancedBufferGeometry(); i.index = geo.index; Object.assign(i.attributes, geo.attributes); i.instanceCount = SHELLS; i.setAttribute('aS', new THREE.InstancedBufferAttribute(Float32Array.from({ length: SHELLS }, (_, k) => (k + 1) / SHELLS), 1)); const f = new THREE.Mesh(i, furMaterial(len, density)); f.frustumCulled = false; f.receiveShadow = true; g.add(f); } else skin.receiveShadow = true;
  return g;
}
const mirror = l => l.flatMap(p => [p, p.map((v, i) => i % 4 === 0 ? -v : v)]);
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t)));
const speck = (x, y, z, f) => Math.sin(x * f + 1.3) * Math.sin(y * f * 1.1 + z * f * .4) * Math.sin(z * f * .9 + 2.1);

function eye(r, iris) {
  const g = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), new THREE.MeshPhysicalMaterial({ color: 0x0c0806, roughness: .08, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.6 }));
  const ir = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 24, 12, 0, 6.29, 0, .72), new THREE.MeshPhysicalMaterial({ color: iris, emissive: iris, emissiveIntensity: .18, roughness: .15, clearcoat: 1 })); ir.rotation.x = Math.PI / 2;
  const pu = new THREE.Mesh(new THREE.SphereGeometry(r * 1.026, 20, 10, 0, 6.29, 0, .52), ball.material); pu.rotation.x = Math.PI / 2;
  const gl = new THREE.Mesh(new THREE.SphereGeometry(r * .17, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); gl.position.set(r * .33, r * .42, r * .86); g.add(ball, ir, pu, gl); return g;
}

const SPECS = {
  nima: {
    fur: .055, iris: 0x4fd0b8, eyes: [.083, .078, .158, .037, .5],
    body: [[0, .43, -.24, .15, 0, .46, .18, .145], [0, .47, .23, .15]],
    head: { at: [0, .62, .3], p: [[0, .06, .05, .15], ...mirror([[.07, .01, .1, .08], [.085, .15, 0, .06, .19, .3, -.07, .055], [.19, .3, -.07, .055, .23, .4, -.12, .018]]), [0, .01, .14, .078, 0, -.02, .285, .034]] },
    leg: { p: [[0, .02, 0, .085, 0, -.17, -.01, .05], [0, -.17, -.01, .05, 0, -.36, .01, .042], [0, -.37, .045, .052]], at: [.095, .39, .19, -.24] },
    tail: { at: [0, .48, -.34], p: [[0, 0, 0, .05, 0, .06, -.2, .1], [0, .06, -.2, .1, 0, .28, -.4, .11], [0, .28, -.4, .11, 0, .48, -.42, .03]] },
    nose: [0, -.002, .322, .02],
    color: (part, x, y, z) => part === 'head' ? (y > .19 ? mix(0x33506a, 0x7fd8c6, (y - .3) * 9) : mix(0xe9dfca, 0x3f5c75, y * 11 + .1 - z * 1.2)) : part === 'tail' ? mix(0x3a566e, 0x9be8d6, (y - .22) * 5) : part === 'leg' ? mix(0xe9dfca, 0x3f5c75, y * 5 + 1.7) : mix(0xe9dfca, 0x3a566e, (y - .38) * 9 + speck(x, y, z, 16) * .5)
  },
  tiri: { // Miedo
    fur: .075, iris: 0xe9b44c, eyes: [.098, .05, .185, .062, .3],
    body: [[0, .3, -.02, .24], [0, .42, .02, .19]],
    head: { at: [0, .56, .05], p: [[0, .05, .02, .2], [0, -.01, .16, .06], ...mirror([[.09, .2, -.03, .05, .2, .24, -.07, .05], [.2, .24, -.07, .05, .27, .02, -.06, .066], [.27, .02, -.06, .066, .26, -.24, -.01, .03]])] },
    leg: { p: [[0, 0, 0, .07, 0, -.09, .02, .05], [0, -.12, .07, .05]], at: [.12, .17, .1, -.12] },
    tail: { at: [0, .24, -.24], p: [[0, 0, 0, .09]] }, nose: [0, .01, .222, .02],
    color: (part, x, y, z) => part === 'head' && Math.abs(x) > .19 ? mix(0xb98a5c, 0xe8d8c0, (y + .2) * 3) : mix(0xefe6d6, 0xa88a6c, (part === 'body' ? .7 - z * 4 : .5 + y * 3 - z * 5) + speck(x, y, z, 25) * .9)
  },
  lua: { // Tristeza
    fur: .035, iris: 0x7fa8ff, eyes: [.066, .045, .06, .026, 1.05],
    body: [[0, 1.02, -.36, .19, 0, 1.04, .28, .2], [0, 1.1, .36, .16, 0, 1.38, .58, .095], [0, 1.38, .58, .095, 0, 1.68, .66, .075]],
    head: { at: [0, 1.74, .68], p: [[0, .02, .01, .095], [0, -.01, .08, .065, 0, -.05, .24, .034], ...mirror([[.06, .09, -.03, .035, .2, .17, -.12, .045], [.2, .17, -.12, .045, .3, .16, -.2, .012]])] },
    leg: { p: [[0, .04, 0, .11, 0, -.36, -.03, .048], [0, -.36, -.03, .048, 0, -.86, .02, .03], [0, -.88, .04, .042]], at: [.11, .93, .27, -.36] },
    tail: { at: [0, 1.08, -.52], p: [[0, 0, 0, .05, 0, -.12, -.28, .07], [0, -.12, -.28, .07, 0, -.55, -.42, .02]] }, nose: [0, -.045, .272, .02],
    color: (part, x, y, z) => { const c = part === 'body' ? mix(0xb9c8d8, 0x45648c, (y - .9) * 4) : part === 'leg' ? mix(0x26364e, 0x5d7ba0, y + 1) : mix(0x5f7ea6, 0xd4e2ee, part === 'tail' ? -y * 2 : z * 3); return speck(x, y, z, 21) > .42 ? c.lerp(new THREE.Color(0xf2f7ff), .8) : c; }
  },
  brugo: { // Enojo
    fur: .11, density: 62, iris: 0xff8a2c, eyes: [.17, .07, .25, .042, .5],
    body: [[0, .95, -.5, .4, 0, 1.08, .28, .5], [0, 1.4, .1, .3], [0, 1.05, .55, .36]],
    head: { at: [0, 1.12, .92], p: [[0, .04, .05, .28], [0, -.08, .24, .17, 0, -.13, .4, .125], ...mirror([[.24, .16, -.02, .06, .36, .1, -.08, .03]])] },
    leg: { p: [[0, .05, 0, .22, 0, -.4, 0, .14], [0, -.4, 0, .14, 0, -.7, .04, .14]], at: [.29, .78, .42, -.5] },
    tail: { at: [0, 1.05, -.86], p: [[0, 0, 0, .1, 0, -.16, -.12, .05]] }, nose: [0, -.07, .515, .055], horns: true,
    color: (part, x, y, z) => part === 'leg' ? mix(0x1d1310, 0x6e3318, y * 1.7 + 1) : part === 'head' ? mix(0x24160f, 0x9a4a20, y * 3 + .45 - z) : mix(0x4a2313, 0xb8622a, (y - .8) * 1.3 + speck(x, y, z, 9) * .4)
  },
  ovo: { // Vergüenza
    fur: .03, iris: 0xb07be0, eyes: [.062, .035, .095, .025, .7],
    body: [[0, .34, -.26, .2, 0, .4, .1, .25], [0, .32, .28, .14]],
    head: { at: [0, .33, .42], p: [[0, .01, .02, .11], [0, -.02, .1, .065, 0, -.05, .25, .032], ...mirror([[.09, .07, -.02, .035]])] },
    leg: { p: [[0, 0, 0, .085, 0, -.15, .02, .06], [0, -.17, .06, .055]], at: [.15, .23, .18, -.2] },
    tail: { at: [0, .32, -.42], p: [[0, 0, 0, .15, 0, -.1, -.3, .09], [0, -.1, -.3, .09, 0, -.16, -.58, .03]] }, nose: [0, -.045, .284, .02], scales: true,
    color: (part, x, y) => mix(0xd9c2a8, 0x76604f, part === 'body' ? (y - .25) * 5 : .4 + y * 3)
  }
};

function scales(geo, minY) {
  const p = geo.attributes.position, n = geo.attributes.normal, s = new THREE.ConeGeometry(.052, .15, 5, 1); s.scale(1, 1, .35); s.translate(0, .045, 0);
  const pick = [], v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.y > minY(v.z) && !pick.some(q => q[0].distanceTo(v) < .048)) pick.push([v.clone(), new THREE.Vector3().fromBufferAttribute(n, i)]); }
  const im = new THREE.InstancedMesh(s, new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .35, clearcoatRoughness: .4, bumpMap: noiseTex, bumpScale: 1 }), pick.length), m = new THREE.Matrix4(), c = new THREE.Color();
  pick.forEach(([q, nn], i) => { const y = new THREE.Vector3(0, -.15, -1).addScaledVector(nn, .5).normalize(), x = new THREE.Vector3().crossVectors(y, nn).normalize(), z = new THREE.Vector3().crossVectors(x, y); m.makeBasis(x, y, z).setPosition(q); im.setMatrixAt(i, m); im.setColorAt(i, c.setHSL(.75 + (i * 7 % 10) * .008, .16, .2 + (i * 13 % 10) * .018)); }); im.castShadow = im.receiveShadow = true; return im;
}

export function creature(name) {
  const S = SPECS[name], root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const part = (key, prims, k, N) => furry(blob(prims, (x, y, z) => S.color(key, x, y, z), k, N), key === 'leg' ? S.fur * .45 : key === 'head' ? S.fur * .62 : S.fur, S.density || 125);
  const big = name === 'brugo' ? 2 : 1, body = part('body', S.body, .12 * big, 38); rig.add(body);
  const head = new THREE.Group(); head.position.set(...S.head.at); head.add(part('head', S.head.p, .05 * big, 48)); rig.add(head);
  const [ex, ey, ez, er, ea] = S.eyes, eyes = [-1, 1].map(s => { const e = eye(er, S.iris); e.position.set(ex * s, ey, ez); e.rotation.y = ea * s; head.add(e); return e; });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(S.nose[3], 14, 10), new THREE.MeshPhysicalMaterial({ color: 0x17100f, roughness: .25, clearcoat: .8 })); nose.scale.set(1.25, .85, .8); nose.position.set(S.nose[0], S.nose[1], S.nose[2]); head.add(nose);
  if (S.horns) for (const s of [-1, 1]) { const h = new THREE.Mesh(tube([[s * .12, .2, 0], [s * .38, .42, -.12], [s * .6, .28, -.05], [s * .62, .02, .18], [s * .48, -.05, .38]], .1, .012, 12, 26), surface(0x8d7a62, .5, 8)); h.castShadow = true; head.add(h); }
  if (S.scales) rig.add(scales(body.children[0].geometry, () => .36));
  const lg = blob(S.leg.p, (x, y, z) => S.color('leg', x, y, z), .05 * big, 30), [lx, ly, f, b] = S.leg.at;
  const legs = [[-lx, f], [lx, f], [-lx, b], [lx, b]].map(([x, z]) => { const g = furry(lg, S.fur * .4, S.density || 125); g.position.set(x, ly, z); rig.add(g); return g; });
  const tail = new THREE.Group(); tail.position.set(...S.tail.at); const tp = part('tail', S.tail.p, .06, 30); tail.add(tp); if (S.scales) tail.add(scales(tp.children[0].geometry, z => z * .25)); rig.add(tail);
  const u = { root, rig, head, legs, tail, eyes, walk: 0, crouch: 0, shake: 0, lunge: 0, tilt: 0, happy: 0, ph: Math.random() * 9, headY: S.head.at[1] };
  u.update = (t, dt, speed = 0) => {
    u.walk += speed * dt * (name === 'nima' ? 5.2 : 3); const a = Math.min(speed * .16, .75), w = u.walk, br = Math.sin(t * 2.1 + u.ph);
    legs.forEach((l, i) => l.rotation.x = Math.sin(w + (i === 0 || i === 3 ? 0 : Math.PI)) * a);
    rig.position.y = Math.abs(Math.sin(w)) * a * .07 + Math.abs(Math.sin(t * 7)) * u.happy * .16 - u.crouch * ly * .42; rig.scale.set(1, 1 + br * .008, 1); rig.rotation.x = -u.lunge * .16 + u.crouch * .05; rig.position.z = u.lunge * .25 * Math.sin(t * 3);
    head.rotation.set(br * .03 + u.crouch * .45 + u.lunge * .3, Math.sin(t * .6 + u.ph) * .22 * (1 - u.shake) + Math.sin(t * 13) * .32 * u.shake, u.tilt * .3 + Math.sin(t * .43 + u.ph) * .05); head.position.y = u.headY - u.crouch * .08;
    tail.rotation.set(Math.sin(t * 1.4) * .08 - u.crouch * .35, Math.sin(t * (2.2 + u.happy * 8) + u.ph) * (.22 + u.happy * .35), 0);
    const bl = (t * .27 + u.ph) % 1; eyes.forEach(e => e.scale.y = bl > .97 ? .1 : 1 - u.crouch * .25);
  };
  return u;
}

// Caminantes: capa con pliegues, capucha, rostro y barba opcional
export function person({ cloak = 0x2f5d62, trim = 0xc99b4d, skin = 0xb98262, hood = true, hair = 0x2a1c14, beard = false, staff = false, shadow = false }) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const cm = shadow ? new THREE.MeshStandardMaterial({ color: 0x07060c, roughness: .55, side: THREE.DoubleSide, emissive: 0x1a0a35, emissiveIntensity: .6 }) : surface(cloak, .95, 1.6, { side: THREE.DoubleSide });
  const cloth = new THREE.PlaneGeometry(1, 1, 72, 26), p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = .5 - p.getY(i), a = .28 + u * (6.283 - .56), sh = Math.min(1, v * 5), r = .085 + .15 * Math.sqrt(sh) + v * v * .16 + v * (.03 * Math.sin(a * 9) + .018 * Math.sin(a * 17 + v * 3)); p.setXYZ(i, Math.sin(a) * r * (1.12 + .12 * sh), 1.5 - v * 1.2 - sh * .0, Math.cos(a) * r); }
  cloth.computeVertexNormals(); const cape = new THREE.Mesh(cloth, cm); cape.castShadow = cape.receiveShadow = true; rig.add(cape); const base = p.array.slice();
  const dark = shadow ? cm : surface(0x3a2e27, .9, 2), tunic = shadow ? cm : surface(0x8c7a5c, .95, 2), add = (g, m, to = rig) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
  add(blob([[0, .88, 0, .13, 0, 1.3, 0, .165]], 0xffffff, .05, 22), tunic); const belt = add(new THREE.TorusGeometry(.145, .024, 8, 28), dark); belt.rotation.x = Math.PI / 2; belt.position.y = .98; belt.scale.y = .95;
  const lg = blob([[0, 0, 0, .085, 0, -.42, .01, .062], [0, -.42, .01, .066, 0, -.76, 0, .06], [0, -.79, .02, .055, 0, -.8, .13, .042]], 0xffffff, .04, 32), legs = [-1, 1].map(s => { const l = add(lg, dark); l.position.set(.085 * s, .85, 0); return l; });
  const head = new THREE.Group(); head.position.set(0, 1.62, .01); rig.add(head);
  if (!shadow) {
    add(blob([[0, .03, -.01, .1], [0, -.035, .02, .078, 0, -.075, .045, .045], [0, .02, .085, .014, 0, -.018, .112, .017], ...mirror([[.012, .042, .088, .013, .055, .04, .072, .012], [.048, -.02, .06, .026], [.1, 0, -.005, .02]]), [-.018, -.056, .084, .008, .018, -.056, .084, .008], [0, -.12, -.01, .05, 0, -.03, -.01, .05]], (x, y, z) => y < -.047 && y > -.065 && z > .06 ? mix(skin, 0x8a3b30, .45) : z > .08 && y < 0 ? mix(skin, 0xc06a50, .16) : new THREE.Color(skin), .03, 58), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), head);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.0145, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xe8e2da, roughness: .1, clearcoat: 1 })); e.position.set(.034 * s, .018, .081); const ir = new THREE.Mesh(new THREE.SphereGeometry(.0088, 12, 8), new THREE.MeshPhysicalMaterial({ color: 0x24160c, roughness: .08, clearcoat: 1 })); ir.position.set(0, -.001, .0078); e.add(ir); head.add(e); const b = furry(blob([[.017 * s, .046, .094, .006, .056 * s, .046, .078, .005]], hair, .01, 14), .01, 190); head.add(b); }
    head.add(furry(blob([[0, .062, -.025, .104], [0, 0, -.055, .09], ...mirror([[.085, .02, -.03, .035, .095, -.07, -.03, .02]])], hair, .04, 26), .028, 130));
    if (beard) head.add(furry(blob([[-.05, -.06, .055, .026, .05, -.06, .055, .026], [0, -.085, .07, .04, 0, -.2, .08, .02], [-.03, -.04, .098, .009, .03, -.04, .098, .009]], hair, .04, 26), .035, 120));
  } else for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.016, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.6, 8) })); e.position.set(.04 * s, .02, .075); head.add(e); }
  if (hood) { const h = new THREE.SphereGeometry(.158, 34, 22, 0, 6.283, 0, 2.5), q = h.attributes.position; for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); const o = Math.max(0, z); z = z > .045 ? .045 + (z - .045) * -.55 : z * 1.2; y = y * 1.2 + (z < 0 ? -z * .12 : 0); x *= y < -.06 ? 1.15 : .98; q.setXYZ(i, x, y + .015 + o * .04, z + .005); } h.computeVertexNormals(); if (shadow || hood === 'up') add(h, cm, head); else { h.scale(1.02, .5, .85); const d = add(h, cm, head); d.position.set(0, -.13, -.07); } }
  const scarf = add(new THREE.TorusGeometry(.105, .038, 10, 30), shadow ? cm : surface(trim, .95, 2)); scarf.rotation.x = 1.45; scarf.position.set(0, 1.47, .005);
  let lamp; if (staff) { const st = new THREE.Group(); st.position.set(.36, 0, .16); add(tube([[0, 0, 0], [.015, .9, 0], [0, 1.75, 0], [.07, 1.95, .05], [.17, 1.92, .1]], .02, .013, 8, 24), surface(0x5a3d26, .7, 6), st); add(new THREE.SphereGeometry(.042, 12, 10), surface(skin, .7, 1), st).position.set(0, 1.08, 0); const arm = add(blob([[.2, 1.34, .02, .055, .3, 1.12, .06, .045], [.3, 1.12, .06, .045, .355, 1.08, .15, .035]], 0xffffff, .03, 22), tunic); arm.castShadow = false;
    lamp = new THREE.Mesh(new THREE.IcosahedronGeometry(.05, 1), new THREE.MeshStandardMaterial({ color: 0xffc67a, emissive: 0xffa040, emissiveIntensity: 3.5 })); lamp.position.set(.17, 1.8, .1); st.add(lamp); for (const y of [1.74, 1.87]) { const c = add(new THREE.CylinderGeometry(.04, .055, .02, 8), dark, st); c.position.set(.17, y, .1); } rig.add(st); }
  const u = { root, rig, head, legs, lamp, walk: 0, ph: Math.random() * 9 };
  u.update = (t, dt, speed = 0) => {
    u.walk += speed * dt * 2.1; const a = Math.min(speed * .16, .72); legs[0].rotation.x = Math.sin(u.walk) * a; legs[1].rotation.x = -Math.sin(u.walk) * a; rig.position.y = Math.abs(Math.cos(u.walk)) * a * .05 + Math.sin(t * 1.7 + u.ph) * .004; rig.rotation.x = a * .09; head.rotation.y = Math.sin(t * .5 + u.ph) * .12;
    for (let i = 0; i < p.count; i++) { const y = base[i * 3 + 1], k = Math.max(0, 1.4 - y), x = base[i * 3], z = base[i * 3 + 2]; p.array[i * 3 + 2] = z - k * k * a * .22 + Math.sin(t * 2.3 + x * 9 + y * 5) * k * .012; p.array[i * 3] = x + Math.sin(t * 1.9 + y * 6 + z * 7) * k * .01; } p.needsUpdate = true;
  };
  return u;
}
