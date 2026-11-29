// Convierte un .srt (CapCut, Premiere, etc.) en src/subtitulos.json
// Uso: npm run srt -- ruta/al/archivo.srt
// Marca una frase clave escribiendo [clave] al inicio de su texto en el .srt
import {readFileSync, writeFileSync} from 'node:fs';

const ruta = process.argv[2];
if (!ruta) {
  console.error('Uso: npm run srt -- archivo.srt');
  process.exit(1);
}

const aSeg = (t) => {
  const [h, m, s] = t.trim().replace(',', '.').split(':');
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
};

const bloques = readFileSync(ruta, 'utf8').replace(/\r/g, '').split(/\n\s*\n/);
const subtitulos = [];
for (const bloque of bloques) {
  const lineas = bloque.trim().split('\n');
  const i = lineas.findIndex((l) => l.includes('-->'));
  if (i === -1) continue;
  const [desde, hasta] = lineas[i].split('-->').map(aSeg);
  let texto = lineas.slice(i + 1).join(' ').trim();
  const clave = texto.startsWith('[clave]');
  if (clave) texto = texto.replace('[clave]', '').trim();
  subtitulos.push({desde, hasta, texto, ...(clave ? {clave} : {})});
}

writeFileSync('src/subtitulos.json', JSON.stringify(subtitulos, null, 2) + '\n');
console.log(`${subtitulos.length} subtítulos guardados en src/subtitulos.json`);
