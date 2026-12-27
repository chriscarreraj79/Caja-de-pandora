// Valle de Ecos: bucle principal, exploración, encuentros e interfaz.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as W from './world.js';
import { creature, person } from './beings.js';
import { ECHOES, ACTIONS, ANSWER, TALK } from './story.js';
import * as A from './audio.js';

const $ = id => document.getElementById(id), { clamp, lerp } = THREE.MathUtils, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ground = (x, z) => W.height(x, z), KEYS = ['tiri', 'lua', 'brugo', 'ovo'], KEY = 'valle-de-ecos-1';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function boot(saved) {
  // ---------- Partida
  const fresh = () => ({ done: [], orbs: [], pos: [0, 63], mood: 60, aya: 0, vera: 0 });
  let S = fresh(); try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {} if (saved?.pos) S = { ...S, ...saved };
  const save = () => { S.pos = [hero.root.position.x, hero.root.position.z]; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  window.claude?.hot?.snapshot(() => S);

  // ---------- Imagen
  const renderer = new THREE.WebGLRenderer({ canvas: $('c'), powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 1, .1, 420);
  const { sun, dome } = W.buildWorld(scene, renderer, KEYS.map(k => ECHOES[k].color));
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .32, .7, 1.05);
  composer.addPass(new RenderPass(scene, cam)); composer.addPass(bloom);
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uV: { value: .32 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D tDiffuse;uniform float uV;void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.12);c*=mix(vec3(.93,.98,1.1),vec3(1.05,1.,.94),smoothstep(.02,.6,l));c*=1.-uV*smoothstep(.35,.95,distance(u,vec2(.5)));gl_FragColor=vec4(c,1.);}' });
  composer.addPass(grade); composer.addPass(new OutputPass());
  let ratio = Math.min(devicePixelRatio || 1, 1.75), far = 78;
  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 64 : 52; cam.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  // ---------- Partículas
  const PN = 500, pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 4), ps = new Float32Array(PN), parts = Array.from({ length: PN }, () => ({ l: 0 })); let pi = 0;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aC', new THREE.BufferAttribute(pc, 4)); pg.setAttribute('aS', new THREE.BufferAttribute(ps, 1));
  const points = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aC;attribute float aS;varying vec4 c;void main(){c=aC;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(aS*700./-m.z,160.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;void main(){float a=smoothstep(.5,.0,length(gl_PointCoord-.5));a*=a;gl_FragColor=vec4(c.rgb*a,abs(c.a)*a);}' })); points.frustumCulled = false; scene.add(points);
  // glow: luz aditiva; si no, humo oscuro
  const emit = (p, v, color, size, life, glow = true) => { const q = parts[pi = (pi + 1) % PN]; Object.assign(q, { p: p.clone(), v, c: new THREE.Color(color), s: size, l: life, L: life, glow }); };
  const burst = (p, color, n = 40, sp = 2) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = Math.random() * 2 - .4; emit(p, V(Math.cos(a) * sp * Math.random(), u * sp * .6, Math.sin(a) * sp * Math.random()), color, .05 + Math.random() * .09, 1 + Math.random() * 1.2); } };
  const ring = (p, color, sp) => { for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28; emit(p, V(Math.cos(a) * sp, .15, Math.sin(a) * sp), color, .1, 1.1); } };
  const tickParts = dt => { parts.forEach((q, i) => { if (q.l > 0) { q.l -= dt; q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - dt * 1.4); if (q.glow) q.v.y += dt * .35; const k = Math.max(0, q.l / q.L), f = Math.sin(k * 3.14); pp[i * 3] = q.p.x; pp[i * 3 + 1] = q.p.y; pp[i * 3 + 2] = q.p.z; const b = q.glow ? 2.4 * f : f * .5; pc[i * 4] = q.c.r * b; pc[i * 4 + 1] = q.c.g * b; pc[i * 4 + 2] = q.c.b * b; pc[i * 4 + 3] = q.glow ? 0 : f * .5; ps[i] = q.s; } else ps[i] = pc[i * 4 + 3] = pc[i * 4] = pc[i * 4 + 1] = pc[i * 4 + 2] = 0; }); for (const k in pg.attributes) pg.attributes[k].needsUpdate = true; };

  // ---------- Personajes
  const put = (o, x, z, ry = 0) => { o.root.position.set(x, ground(x, z), z); o.root.rotation.y = ry; scene.add(o.root); return o; };
  const hero = put(person({ staff: true, hood: 'up' }), S.pos[0], S.pos[1], Math.PI), nima = put(creature('nima'), S.pos[0] + 1.2, S.pos[1] + .8, Math.PI);
  const lampLight = new THREE.PointLight(0xffa850, 3.5, 9, 1.8); hero.lamp.add(lampLight);
  const aya = put(person({ cloak: 0x7a5a34, trim: 0x9d3f2b, hair: 0xd8d2c8, skin: 0x8f5f45, staff: true }), 2.6, 58, 0), vera = put(person({ cloak: 0x7c2130, trim: 0x2b2b33, hair: 0x3c1d10, skin: 0xd2a07f }), W.pathX(-32) + 2.3, -32, -.3);
  const echo = {}; for (const k of KEYS) { const [x, z] = ECHOES[k].at; echo[k] = put(creature(k), x, z, Math.atan2(-x, 30 - z)); echo[k].home = [x, z]; }
  const shade = put(person({ shadow: true }), 0, -83, 0); shade.root.scale.setScalar(1.32); shade.root.visible = false; echo.sombra = shade;
  const seat = i => { const a = [-2.25, -.95, .95, 2.25][i]; return [Math.sin(a) * 6.9, -82 + Math.cos(a) * 5.6]; };
  const settle = k => { const [x, z] = seat(KEYS.indexOf(k)); echo[k].root.position.set(x, ground(x, z), z); echo[k].root.rotation.y = Math.atan2(-x, -82 - z); echo[k].settled = true; W.pillars[KEYS.indexOf(k)].emissiveIntensity = 3; };
  S.done.forEach(k => KEYS.includes(k) && settle(k));
  const ORB = [[4, 44], [-9, 30], [30, 26], [-20, 26], [11, 6], [38, -2], [-6, -18], [-24, -40], [8, -56], [58, -24]], orbGeo = new THREE.IcosahedronGeometry(.11, 2), orbs = ORB.map(([x, z], i) => { const m = new THREE.Mesh(orbGeo, new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc05e, emissiveIntensity: 3 })); m.position.set(x, Math.max(ground(x, z), W.WATER) + 1.1, z); m.visible = !S.orbs.includes(i); scene.add(m); return m; });

  // ---------- Controles
  const key = {}, joy = { x: 0, y: 0 }; let yaw = 0, pitch = .2, zoom = 5.4, state = 'title', vy = 0, air = 0, use = false;
  const map = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' };
  addEventListener('keydown', e => { const k = map[e.key] || e.key.toLowerCase(); if (state === 'title') return; if (k === ' ' || map[e.key]) e.preventDefault(); if (!e.repeat) { if (k === 'e' || k === 'enter') { if (document.activeElement?.tagName === 'BUTTON' && k === 'enter') return; use = true; } if (state === 'fight' && '12345'.includes(k)) $('acts').children[k - 1]?.click(); if (k === 'escape') menu(); } key[k] = true; });
  addEventListener('keyup', e => key[map[e.key] || e.key.toLowerCase()] = false); addEventListener('blur', () => { for (const k in key) key[k] = false; });
  let drag = null; const cv = $('c');
  cv.addEventListener('pointerdown', e => { drag = [e.pointerId, e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener('pointermove', e => { if (drag?.[0] !== e.pointerId) return; yaw -= (e.clientX - drag[1]) * .005; pitch = clamp(pitch + (e.clientY - drag[2]) * .004, -.25, 1.1); drag = [e.pointerId, e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => drag = null);
  cv.addEventListener('wheel', e => { zoom = clamp(zoom + e.deltaY * .004, 3, 9); e.preventDefault(); }, { passive: false });
  const jy = $('joy'); let jid = null; const mv = e => { const r = jy.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y)); joy.x = x / l; joy.y = y / l; jy.firstElementChild.style.transform = `translate(${joy.x * 34}px,${joy.y * 34}px)`; };
  jy.addEventListener('pointerdown', e => { jid = e.pointerId; try { jy.setPointerCapture(jid); } catch {} mv(e); }); jy.addEventListener('pointermove', e => e.pointerId === jid && mv(e)); for (const n of ['pointerup', 'pointercancel']) jy.addEventListener(n, () => { jid = null; joy.x = joy.y = 0; jy.firstElementChild.style.transform = ''; });
  if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
  $('use').onclick = () => use = true; $('jump').onclick = () => key[' '] = true;

  // ---------- Diálogo
  let lines = [], after = null;
  const talk = (l, cb) => { lines = [...l]; after = cb; state = 'talk'; $('say').hidden = false; nextLine(); };
  const nextLine = () => { const l = lines.shift(); if (!l) { $('say').hidden = true; state = 'walk'; const f = after; after = null; f?.(); return; } $('who').textContent = l[0]; $('txt').textContent = l[1]; A.note(330 + Math.random() * 80, .03, .5); };
  $('say').onclick = nextLine;
  const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('on'), 3600); };
  const menu = () => { if (state === 'walk') { state = 'menu'; $('menu').hidden = false; $('back').focus(); save(); } else if (state === 'menu') { state = 'walk'; $('menu').hidden = true; } };
  $('pause').onclick = menu; $('back').onclick = menu; $('snd').onclick = () => $('snd').textContent = A.toggle() ? 'Silenciar' : 'Activar sonido';
  let sure = false; $('reset').onclick = () => { if (!sure) { sure = true; $('reset').textContent = 'Pulsa otra vez para borrar la partida'; return; } try { localStorage.removeItem(KEY); } catch {} S = fresh(); window.claude?.hot?.snapshot(() => ({})); location.reload(); };

  // ---------- Encuentro
  let F = null;
  const pose = (u, i) => { u.aim = { crouch: i === 'esconde' ? 1 : 0, lunge: i === 'embiste' ? 1 : 0, shake: i === 'confunde' ? 1 : 0, tilt: i === 'asoma' ? 1 : 0 }; };
  const bars = () => { $('bond').style.width = F.bond + '%'; $('calm').style.width = F.calm / F.max * 100 + '%'; $('calmN').textContent = Math.round(F.calm); $('bondN').textContent = Math.round(F.bond) + ' %'; };
  const cue = () => { const e = ECHOES[F.k]; let i = e.seq[F.n % e.seq.length]; if (F.n >= e.seq.length && Math.random() < .5) i = e.seq[Math.floor(Math.random() * e.seq.length)]; F.i = i; F.n++; pose(F.u, i); $('fx').textContent = ''; $('cue').textContent = e.cue[i][Math.floor(Math.random() * 2)]; F.busy = false; acts(); };
  const acts = () => [...$('acts').children].forEach((b, i) => b.disabled = F.busy || (i === 4 && F.spark < 2));
  function fight(k) {
    const e = ECHOES[k], u = echo[k], max = 100 + S.orbs.length * 5; state = 'fight'; A.setMode('encuentro'); document.body.classList.add('fight');
    F = { k, u, bond: Math.round((S.mood - 40) / 6), calm: max, max, spark: 0, n: 0, t: 0, busy: true };
    F.bond = clamp(F.bond, 0, 12); const p = u.root.position, d = V(hero.root.position.x - p.x, 0, hero.root.position.z - p.z); if (d.lengthSq() < .1) d.set(0, 0, 1); d.normalize(); const R = k === 'brugo' ? 4.6 : 3.7;
    if (k === 'sombra') d.set(0, 0, 1);
    F.d = d; F.side = V(d.z, 0, -d.x); F.c = p.clone(); F.spot = p.clone().addScaledVector(d, R); F.pet = F.spot.clone().addScaledVector(F.side, -1.15).addScaledVector(d, -.75);
    $('eName').textContent = e.name; $('eFeel').textContent = e.feeling; $('eFeel').style.color = '#' + new THREE.Color(e.color).lerp(new THREE.Color(0xffffff), .35).getHexString(); $('fight').hidden = false; $('cue').textContent = e.intro; $('fx').textContent = ''; pose(u, e.seq[0]); bars(); acts(); setTimeout(() => F && cue(), 3400);
  }
  function act(a) {
    if (!F || F.busy) return; F.busy = true; acts(); const e = ECHOES[F.k], ok = a === 'nima' || ANSWER[F.i] === a, p = F.u.root.position.clone().add(V(0, .8, 0)), h = hero.root.position.clone().add(V(0, 1, 0)); let msg;
    if (a === 'nima') { F.spark = 0; F.bond += e.bond * 1.35; F.calm = Math.min(F.max, F.calm + 15); S.mood = Math.min(100, S.mood + 4); nima.hop = 1; burst(p, 0x7fe8d0, 70, 3); A.purr(); msg = 'Nima se adelanta y canta bajito. El eco la entiende sin palabras.'; }
    else if (ok) {
      F.spark = Math.min(2, F.spark + 1); F.bond += e.bond; if (a === 'espacio') F.calm = Math.min(F.max, F.calm + 16);
      ({ espacio: () => ring(h, 0x8fd8ff, 1.6), nombrar: () => burst(p, 0xffe29a, 50, 1.7), limite: () => ring(h, 0xffa05a, 3), acercar: () => burst(p, e.color, 55, 2) })[a](); A.chime();
      msg = { espacio: 'Esperas sin irte. El silencio deja de ser una amenaza.', nombrar: 'Dices en voz alta lo que ves. Algo encaja en su mirada.', limite: '«Hasta aquí.» No retrocedes ni golpeas. Se detiene.', acercar: 'Das un paso y tiendes la mano. No se aparta.' }[a];
    } else {
      F.bond = Math.max(0, F.bond - 3); F.calm -= e.hit * (F.i === 'embiste' ? 1.25 : 1) * (a === 'espacio' ? .55 : 1); F.hurt = 1; A.thud(); burst(h, 0x8a5cff, 24, 2);
      msg = { embiste: 'El empujón te alcanza. Le faltaba saber dónde estaba el borde.', esconde: 'Demasiado, demasiado pronto. Se cierra más.', confunde: 'Sigue perdido: no entiende qué le pasa, ni lo que haces.', asoma: 'Se había abierto un momento, y el momento pasó.' }[F.i];
    }
    F.bond = Math.min(100, F.bond); $('fx').textContent = msg; bars();
    setTimeout(() => { if (!F) return; if (F.bond >= 100) win(); else if (F.calm <= 0) retreat(); else cue(); }, 2300);
  }
  ACTIONS.concat([['nima', 'Llamar a Nima', 'Tras dos aciertos']]).forEach(([id, n, d], i) => { const b = document.createElement('button'); b.innerHTML = `<b>${n}</b><span>${d}</span><i>${i + 1}</i>`; b.onclick = () => act(id); $('acts').append(b); });
  const endFight = () => { $('fight').hidden = true; document.body.classList.remove('fight'); F.u.aim = { crouch: 0, lunge: 0, shake: 0, tilt: 0 }; F = null; yaw = hero.root.rotation.y + Math.PI; };
  function retreat() { const { k, d } = F; endFight(); A.setMode('valle'); hero.root.position.addScaledVector(d, 5); cool = 4; talk([['Nima', 'Te empuja con la cabeza hacia atrás. No es una derrota: también tú necesitabas espacio.'], ['', `Recuperas la calma. ${ECHOES[k].name} seguirá aquí cuando vuelvas.`]]); }
  function win() {
    const { k, u } = F, e = ECHOES[k]; u.happy = 1; burst(u.root.position.clone().add(V(0, 1, 0)), e.color, 130, 4); A.chime(); A.setMode('paz'); endFight(); S.done.push(k); S.mood = Math.min(100, S.mood + 12);
    talk(e.gift.map(t => [e.name, t]), () => { u.happy = 0; if (k === 'sombra') { shade.root.visible = false; burst(shade.root.position.clone().add(V(0, 1, 0)), 0xffe0a0, 160, 5); save(); setTimeout(() => { $('end').hidden = false; state = 'end'; $('stay').focus(); }, 1800); } else { burst(u.root.position.clone(), e.color, 60, 3); settle(k); save(); A.setMode('valle'); toast(S.done.length === 4 ? 'Los cuatro pilares brillan. El arco del templo se ha abierto.' : `${e.name} te espera en el templo. Un pilar se ha encendido.`); } });
  }
  $('stay').onclick = () => { $('end').hidden = true; state = 'walk'; };

  // ---------- Objetivos
  let cool = 0; const near = (x, z, r) => Math.hypot(hero.root.position.x - x, hero.root.position.z - z) < r;
  function goal() { if (!S.aya) return ['Habla con Aya, junto al camino', [2.6, 58]]; const k = KEYS.find(k => !S.done.includes(k)); if (k) return [{ tiri: 'Busca a Tiri en la pradera', lua: 'Encuentra a Lúa junto al lago', brugo: 'Entra en el bosque de Brugo', ovo: 'Busca a Ovo entre las ruinas' }[k], ECHOES[k].at]; if (!S.done.includes('sombra')) return ['Cruza el templo y mira a la Sombra', [0, -80]]; return ['El valle está en calma. Pasea con Nima', null]; }
  function interact() {
    if (near(aya.root.position.x, aya.root.position.z, 2.6)) return ['Hablar con Aya', () => talk(S.done.includes('sombra') ? TALK.ayaFin : S.aya ? TALK.ayaMas : TALK.aya, () => { S.aya = 1; save(); })];
    if (near(vera.root.position.x, vera.root.position.z, 2.6)) return ['Hablar con Vera', () => talk(S.done.length > 2 ? TALK.veraFin : TALK.vera, () => { S.vera = 1; save(); })];
    if (nima.root.position.distanceTo(hero.root.position) < 2.3) return ['Acariciar a Nima', () => { S.mood = Math.min(100, S.mood + 9); nima.happy = 1; nima.joy = 2.4; A.purr(); burst(nima.root.position.clone().add(V(0, .9, 0)), 0x7fe8d0, 16, .9); toast(S.mood > 85 ? 'Nima está radiante. Empezarás los encuentros con ventaja.' : S.mood > 55 ? 'Nima ronronea y se apoya en tu pierna.' : 'Nima te mira de reojo, pero no se aparta.'); }];
  }

  // ---------- Bucle
  const turn = (o, a, k) => { let d = (a - o.rotation.y + Math.PI) % (Math.PI * 2); if (d < 0) d += Math.PI * 2; o.rotation.y += (d - Math.PI) * k; };
  const solidPush = p => { for (const [x, z, r] of W.solids) { const dx = p.x - x, dz = p.z - z, R = r + .32, q = dx * dx + dz * dz; if (q < R * R && q > 1e-5) { const l = Math.sqrt(q); p.x = x + dx / l * R; p.z = z + dz / l * R; } } };
  const camP = V(6, 5, 74), camL = V(0, 2, 60), tP = V(), tL = V(); let t = 0, stepAt = 0, tri = 0, fog = .0075, vel = 0, sample = 0, frames = 0;
  function walk(dt) {
    const p = hero.root.position, ix = (key.d ? 1 : 0) - (key.a ? 1 : 0) + joy.x, iz = (key.s ? 1 : 0) - (key.w ? 1 : 0) + joy.y, m = Math.min(1, Math.hypot(ix, iz)), run = key.shift || Math.hypot(joy.x, joy.y) > .93, want = m > .12 ? m * (run ? 6.8 : 3.7) : 0;
    vel = lerp(vel, want, 1 - Math.exp(-dt * 9));
    if (want) turn(hero.root, Math.atan2(ix, iz) + yaw, 1 - Math.exp(-dt * 11));
    if (vel > .05) { const f = hero.root.rotation.y, ox = p.x, oz = p.z, ok = (x, z) => ground(x, z) > W.WATER - .45 && Math.hypot(x, z) < 112 && (ground(x, z) - ground(ox, oz)) / (vel * dt + .001) < 1.25; const nx = ox + Math.sin(f) * vel * dt, nz = oz + Math.cos(f) * vel * dt; if (ok(nx, nz)) { p.x = nx; p.z = nz; } else if (ok(nx, oz)) p.x = nx; else if (ok(ox, nz)) p.z = nz; solidPush(p); }
    if (key[' '] && !air) { vy = 4.6; air = 1; } if (!key.shift || true) if (air) key[' '] = false; const g = ground(p.x, p.z); if (air) { vy -= 12 * dt; p.y += vy * dt; if (p.y <= g) { p.y = g; air = 0; } } else p.y = lerp(p.y, g, 1 - Math.exp(-dt * 18));
    if (vel > 1 && !air && (stepAt -= vel * dt) < 0) { stepAt = 1.5; A.step(); }
    orbs.forEach((o, i) => { if (o.visible && near(o.position.x, o.position.z, 1.5)) { o.visible = false; S.orbs.push(i); burst(o.position, 0xffc05e, 40, 2); A.chime(); toast(`Un recuerdo bueno. Tu calma aumenta (${S.orbs.length} de ${ORB.length}).`); save(); } });
    cool -= dt; if (cool <= 0) { for (const k of KEYS) if (!S.done.includes(k) && near(...ECHOES[k].at, k === 'brugo' ? 6 : 4.6)) { if (!S.aya) { cool = 6; toast('Aún no sabes cómo acercarte. Aya, en la aldea, puede ayudarte.'); } else fight(k); return; } if (S.done.length === 4 && near(0, -83, 4.4)) return fight('sombra'); }
    const it = interact(); $('use').textContent = it ? it[0] : ''; $('use').classList.toggle('on', !!it); if (use && it) it[1]();
  }
  function follow(dt) {
    const p = nima.root.position; if (F) { tP.copy(F.pet); } else { const h = hero.root, a = h.rotation.y; tP.set(h.position.x - Math.sin(a) * 1.1 + Math.cos(a) * 1.05, 0, h.position.z - Math.cos(a) * 1.1 - Math.sin(a) * 1.05); }
    const dx = tP.x - p.x, dz = tP.z - p.z, d = Math.hypot(dx, dz); if (d > 22) { p.x = tP.x; p.z = tP.z; } const sp = d > .35 ? Math.min(d * 2.6, 8) : 0; nima.sp = lerp(nima.sp || 0, sp, 1 - Math.exp(-dt * 7)); if (sp) { p.x += dx / d * nima.sp * dt; p.z += dz / d * nima.sp * dt; solidPush(p); turn(nima.root, Math.atan2(dx, dz), 1 - Math.exp(-dt * 8)); } else turn(nima.root, F ? Math.atan2(-F.d.x, -F.d.z) : Math.atan2(hero.root.position.x - p.x, hero.root.position.z - p.z), 1 - Math.exp(-dt * 2));
    nima.hop = Math.max(0, (nima.hop || 0) - dt * 1.3); p.y = Math.max(ground(p.x, p.z), W.WATER - .25) + Math.sin(nima.hop * 3.14) * .8; nima.joy = Math.max(0, (nima.joy || 0) - dt); nima.happy = lerp(nima.happy, nima.joy || nima.hop ? 1 : 0, .1); nima.update(t, dt, nima.sp);
  }
  function camera(dt) {
    const h = hero.root.position; let k = 7;
    if (F) { F.t += dt; const big = F.k === 'brugo' || F.k === 'sombra' ? 1.25 : 1, sw = Math.sin(F.t * .22) * .35, por = innerWidth < innerHeight; tP.copy(F.c).addScaledVector(F.d, (por ? 7 : 5) * big).addScaledVector(F.side, (2.5 + sw) * (por ? .5 : 1)); tP.y = F.c.y + 1.55 * big; tL.copy(F.c).addScaledVector(F.d, .9); tL.y = F.c.y + (F.k === 'tiri' || F.k === 'ovo' ? -.35 : F.k === 'sombra' ? .45 : .1) - (por ? .5 : 0); k = 2.4; if (F.hurt > 0 && !calm) { tP.x += Math.sin(t * 70) * F.hurt * .12; F.hurt -= dt * 2.5; } }
    else if (state === 'talk' && who()) { const q = who(), d = V().subVectors(h, q).setY(0).normalize(), s = V(d.z, 0, -d.x); tP.copy(q).addScaledVector(d, 1.55).addScaledVector(s, .85); tP.y = q.y + 1.62; tL.copy(q); tL.y = q.y + 1.34; k = 3.5; }
    else if (state === 'title') { const a = t * .05 + .5; tP.set(h.x + Math.sin(a) * 4.6, h.y + 1.5, h.z + Math.cos(a) * 4.6); const r = innerWidth > 800 ? 1.4 : 0; tL.set(h.x - Math.cos(a) * r, h.y + (r ? 1.25 : .3), h.z + Math.sin(a) * r); k = 3; }
    else { const c = Math.cos(pitch); tP.set(h.x + Math.sin(yaw) * zoom * c, h.y + 1.5 + Math.sin(pitch) * zoom, h.z + Math.cos(yaw) * zoom * c); tL.set(h.x, h.y + 1.45, h.z); }
    tP.y = Math.max(tP.y, Math.max(ground(tP.x, tP.z), W.WATER) + .45); const e = 1 - Math.exp(-dt * k); camP.lerp(tP, e); camL.lerp(tL, 1 - Math.exp(-dt * k * 1.5)); camP.y = Math.max(camP.y, Math.max(ground(camP.x, camP.z), W.WATER) + .35); cam.position.copy(camP); cam.lookAt(camL);
  }
  const who = () => $('who').textContent === 'Aya' ? aya.root.position : $('who').textContent === 'Vera' ? vera.root.position : null;
  function hud() {
    const [g, at] = goal(); if ($('goal').textContent !== g) $('goal').textContent = g; $('mood').style.width = S.mood + '%';
    if (at) { const dx = at[0] - hero.root.position.x, dz = at[1] - hero.root.position.z, d = Math.hypot(dx, dz); $('arrow').style.transform = `rotate(${Math.atan2(dx, -dz) + yaw}rad)`; $('dist').textContent = Math.round(d) + ' m'; } $('comp').hidden = !at;
    KEYS.forEach((k, i) => $('pips').children[i].classList.toggle('on', S.done.includes(k)));
  }
  KEYS.forEach(k => { const s = document.createElement('i'); s.title = ECHOES[k].name; s.style.setProperty('--k', '#' + ECHOES[k].color.toString(16).padStart(6, '0')); $('pips').append(s); });

  function update(dt) {
    t += dt; W.time.value = t; const h = hero.root.position;
    if (use && state === 'talk') { nextLine(); use = false; }
    if (state === 'walk') walk(dt); else { vel = lerp(vel, 0, .15); $('use').classList.remove('on'); }
    use = false;
    if (F) { const d = V().subVectors(F.spot, h).setY(0), l = d.length(); if (l > .1) h.addScaledVector(d.normalize(), Math.min(l, dt * 3.5)); h.y = ground(h.x, h.z); vel = l > .1 ? 3 : 0; turn(hero.root, Math.atan2(-F.d.x, -F.d.z), .1); turn(F.u.root, Math.atan2(F.d.x, F.d.z), .07); }
    if (state === 'talk' && who()) { const q = who(); turn(hero.root, Math.atan2(q.x - h.x, q.z - h.z), .1); turn($('who').textContent === 'Aya' ? aya.root : vera.root, Math.atan2(h.x - q.x, h.z - q.z), .08); }
    hero.update(t, dt, vel); follow(dt); for (const n of [aya, vera]) if (n.root.position.distanceTo(h) < 45) n.update(t, dt);
    shade.root.visible = S.done.length === 4; W.portal.u.value = lerp(W.portal.u.value, S.done.length >= 4 ? 1 : 0, dt);
    for (const k of [...KEYS, 'sombra']) {
      const u = echo[k], p = u.root.position; if (!u.root.visible || p.distanceTo(h) > 60) continue; const a = u.aim || (u.settled ? { crouch: 0, lunge: 0, shake: 0, tilt: 1 } : { crouch: k === 'tiri' || k === 'ovo' ? .8 : 0, lunge: 0, shake: 0, tilt: 0 });
      for (const n of ['crouch', 'lunge', 'shake', 'tilt']) u[n] = lerp(u[n] || 0, a[n], 1 - Math.exp(-dt * 4)); u.update(t, dt, 0);
      if (k === 'sombra') { u.rig.rotation.x = u.lunge * .22 - u.crouch * -.12; u.rig.position.z = u.lunge * .35 * Math.sin(t * 3); u.head.rotation.y += u.shake * Math.sin(t * 13) * .3; }
      if (F?.u === u) { const s = u.tilt * .7 + u.lunge * .5 - u.crouch * .35; p.x = F.c.x + F.d.x * s; p.z = F.c.z + F.d.z * s; p.y = ground(p.x, p.z); }
      if (!S.done.includes(k) && Math.random() < dt * (k === 'sombra' ? 22 : 9)) emit(p.clone().add(V(Math.random() - .5, .2 + Math.random() * (k === 'tiri' || k === 'ovo' ? .4 : 1.2), Math.random() - .5)), V(0, .4, 0), k === 'sombra' ? 0x120a22 : 0x2a2038, .35, 2.2, false);
      if (Math.random() < dt * 5) emit(p.clone().add(V((Math.random() - .5) * 1.4, Math.random(), (Math.random() - .5) * 1.4)), V(0, .3, 0), ECHOES[k].color, .035, 2);
    }
    if (Math.random() < dt * 16) emit(h.clone().add(V((Math.random() - .5) * 18, .4 + Math.random() * 2.5, (Math.random() - .5) * 18)), V(.25, 0, .1), 0xffcf8a, .022, 5);
    orbs.forEach((o, i) => { if (o.visible) { o.position.y += Math.sin(t * 1.8 + i) * dt * .12; if (Math.random() < dt * 3) emit(o.position, V(0, .2, 0), 0xffc05e, .04, 1.4); } });
    camera(dt); tickParts(dt); A.tick(); W.walker.value.copy(h); { const c = W.clearing.value; if (F) { c.x = F.c.x + F.d.x * 1.8; c.y = F.c.z + F.d.z * 1.8; c.z = F.k === 'brugo' ? 5.5 : 4.4; } c.w = lerp(c.w, F ? 1 : 0, 1 - Math.exp(-dt * 3)); }
    fog = lerp(fog, .0075 - Math.min(4, S.done.length) * .0007 - (S.done.includes('sombra') ? .0014 : 0), dt * .5); scene.fog.density = fog; scene.fog.color.setRGB(.80, .62, .49); dome.position.copy(cam.position);
    const q = 38 / 1024, sx = Math.round((camL.x) / q) * q, sz = Math.round((camL.z) / q) * q; sun.target.position.set(sx, h.y, sz); sun.position.copy(sun.target.position).addScaledVector(W.SUN, 95);
    for (const c of W.chunks) { const d = Math.hypot(c.x - cam.position.x, c.z - cam.position.z); c.m.visible = d < far; if (c.m.visible) c.m.count = Math.ceil(c.n * clamp(1.35 - d / far, .22, 1)); }
    if (state !== 'title' && (tri = (tri + 1) % 4) === 0) hud();
  }
  // Ajuste automático: si el equipo va justo, baja resolución y alcance de la hierba
  function adapt(dt) { sample += dt; if (++frames < 50) return; const m = sample / frames; sample = frames = 0; if (document.hidden) return; if (m > .027 && ratio > .6) { ratio = Math.max(.6, ratio * .82); far = Math.max(42, far - 9); resize(); } }
  let last = performance.now();
  const loop = now => { const raw = (now - last) / 1000; last = now; if (state !== 'menu') update(Math.min(raw, .05)); composer.render(); if (raw < .5) adapt(raw); };
  addEventListener('pagehide', save); setInterval(() => state === 'walk' && save(), 8000);

  $('load').hidden = true; $('go').hidden = false; $('go').textContent = S.aya || S.orbs.length ? 'Continuar el viaje' : 'Entrar al valle'; $('go').focus();
  $('go').onclick = () => { A.start(); $('title').classList.add('off'); setTimeout(() => $('title').hidden = true, 900); document.body.classList.add('play'); state = 'walk'; yaw = 0; $('go').blur(); };
  // Punto de entrada para pruebas automáticas y para experimentar desde la consola
  window.valle = { S, hero, nima, echo, cam, key, fight, act, talk, update, render: () => composer.render(), stop: () => renderer.setAnimationLoop(null), get F() { return F; }, get state() { return state; }, set yaw(v) { yaw = v; }, camP, camL, info: renderer.info, sync: () => { S.done.forEach(k => KEYS.includes(k) && settle(k)); } };
  renderer.setAnimationLoop(loop);
}
