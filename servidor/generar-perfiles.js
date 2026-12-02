// Genera oficina-virtual/agentes.js con los perfiles de los agentes para usarlos desde el navegador
// (modo "Claude en la página", sin servidor). Ejecuta: npm run perfiles
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESPECIALISTAS, ficha, promptCeo, promptDirectora, promptEspecialista } from './agentes.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const datos = {
  directora: promptDirectora(),
  ceo: promptCeo(),
  especialistas: Object.fromEntries(ESPECIALISTAS.map((id) => [id, { ...ficha(id), prompt: promptEspecialista(id, { conConsultas: false }) }])),
};
const salida = path.resolve(aqui, '..', 'oficina-virtual', 'agentes.js');
fs.writeFileSync(salida, `// Archivo generado por servidor/generar-perfiles.js: no lo edites a mano.\nwindow.MSL_AGENTES = ${JSON.stringify(datos, null, 1).replace(/</g, '\\u003c')};\n`);
console.log('Perfiles escritos en', salida);
