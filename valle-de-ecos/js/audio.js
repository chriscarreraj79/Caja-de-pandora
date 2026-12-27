// Sonido generado en el momento: viento, notas lentas y campanas. Sin archivos.
let ac, out, wet, next = 0, mode = 'valle', on = true;
const SC = { valle: [196, 220, 261.6, 293.7, 329.6, 392, 440], encuentro: [146.8, 174.6, 196, 220, 261.6, 293.7], paz: [196, 246.9, 293.7, 329.6, 392, 493.9] };
export function start() {
  if (ac) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); out = ac.createGain(); out.gain.value = on ? .7 : 0; out.connect(ac.destination);
  const len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  wet = ac.createConvolver(); wet.buffer = ir; const wg = ac.createGain(); wg.gain.value = .4; wet.connect(wg).connect(out);
  const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 3 * Math.min(1, i / 9000, (d.length - i) / 9000); }
  const n = ac.createBufferSource(); n.buffer = b; n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .5; const g = ac.createGain(); g.gain.value = .13; const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .07; lg.gain.value = .06; lfo.connect(lg).connect(g.gain); lfo.start(); n.connect(f).connect(g).connect(out); n.start();
}
export function note(f, v = .1, dur = 2, type = 'sine', at = 0, attack = .01) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + dur + .05);
}
export const chime = (up = true) => (up ? [523, 659, 784, 1047] : [294, 233]).forEach((f, i) => note(f, .07, 1.8, 'sine', i * .09));
export const thud = () => { note(62, .4, .5); note(90, .15, .25, 'triangle'); };
export const step = () => note(70 + Math.random() * 30, .03, .09, 'triangle');
export const purr = () => { for (let i = 0; i < 9; i++) note(82, .07, .12, 'triangle', i * .07); note(988, .03, .6, 'sine', .15); };
export const setMode = m => mode = m;
export function toggle() { on = !on; if (ac) out.gain.linearRampToValueAtTime(on ? .7 : 0, ac.currentTime + .3); return on; }
export function tick() {
  if (!ac || ac.currentTime < next) return; const s = SC[mode], p = () => s[Math.floor(Math.random() * s.length)];
  next = ac.currentTime + 1.4 + Math.random() * 2.4; if (Math.random() < .5) { note(p() / 2, .05, 7, 'triangle', 0, 2.2); note(p() / 2, .04, 7, 'sine', .3, 2.6); } note(p() * (Math.random() < .4 ? 2 : 1), .045, 3.4, 'sine', .4);
}
