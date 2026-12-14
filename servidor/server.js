// Servidor de la oficina virtual de Mega Soft Link.
// Sirve la oficina (../oficina-virtual) y conecta a los agentes con Claude.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { ejecutarPeticion, MODELO } from './orquestador.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const OFICINA = path.resolve(aqui, '..', 'oficina-virtual');
const PUERTO = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const MAX_PETICION = 4000;
const MAX_HISTORIAL = 6;

const iaDisponible = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
const historiales = new Map(); // sesión -> [{pregunta, respuesta}]
const enCurso = new Set();     // sesiones con una petición en marcha

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

function json(res, codigo, datos) {
  res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(datos));
}

function mensajeError(e) {
  if (e instanceof Anthropic.AuthenticationError) return 'La clave de la API de Anthropic no es válida.';
  if (e instanceof Anthropic.PermissionDeniedError) return 'La clave no tiene permiso para usar este modelo.';
  if (e instanceof Anthropic.RateLimitError) return 'Límite de uso alcanzado. Inténtalo de nuevo en un momento.';
  if (e instanceof Anthropic.BadRequestError) return `Solicitud rechazada por la API: ${e.message}`;
  if (e instanceof Anthropic.APIConnectionError) return 'No se pudo conectar con la API de Anthropic.';
  if (e instanceof Anthropic.APIError) return `Error de la API (${e.status}).`;
  return e?.message || 'Error inesperado.';
}

async function tarea(req, res, url) {
  const peticion = (url.searchParams.get('q') || '').trim();
  const sesion = (url.searchParams.get('sesion') || 'anonima').slice(0, 64);
  if (!peticion) return json(res, 400, { error: 'Escribe una pregunta o tarea.' });
  if (peticion.length > MAX_PETICION) return json(res, 400, { error: `Máximo ${MAX_PETICION} caracteres.` });
  if (!iaDisponible()) return json(res, 503, { error: 'Falta ANTHROPIC_API_KEY en el servidor.' });
  if (enCurso.has(sesion)) return json(res, 409, { error: 'El equipo ya está trabajando en tu petición anterior.' });

  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  const emitir = (evento) => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(evento)}\n\n`); };
  const latido = setInterval(() => !res.writableEnded && res.write(': latido\n\n'), 15000);
  const control = new AbortController();
  res.on('close', () => control.abort());
  enCurso.add(sesion);
  try {
    const historial = historiales.get(sesion) || [];
    const respuesta = await ejecutarPeticion({ peticion, historial, emitir, signal: control.signal });
    historiales.set(sesion, [...historial, { pregunta: peticion, respuesta }].slice(-MAX_HISTORIAL));
  } catch (e) {
    if (!control.signal.aborted) { console.error(e); emitir({ tipo: 'error', texto: mensajeError(e) }); }
  } finally {
    enCurso.delete(sesion);
    clearInterval(latido);
    emitir({ tipo: 'fin' });
    res.end();
  }
}

async function estatico(res, url) {
  let ruta = decodeURIComponent(url.pathname.replace(/^\/oficina-virtual/, '')) || '/';
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = path.resolve(OFICINA, '.' + ruta);
  if (!archivo.startsWith(OFICINA + path.sep)) return json(res, 403, { error: 'Prohibido' });
  try {
    const datos = await fs.readFile(archivo);
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
    res.end(datos);
  } catch { json(res, 404, { error: 'No encontrado' }); }
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (req.method !== 'GET') return json(res, 405, { error: 'Método no permitido' });
    if (url.pathname === '/api/estado') return json(res, 200, { ia: iaDisponible(), modelo: MODELO });
    if (url.pathname === '/api/tarea') return await tarea(req, res, url);
    if (url.pathname === '/api/historial/borrar') { historiales.delete(url.searchParams.get('sesion')); return json(res, 200, { ok: true }); }
    return await estatico(res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: 'Error interno' });
  }
});

servidor.listen(PUERTO, HOST, () => {
  console.log(`Oficina de Mega Soft Link en http://${HOST}:${PUERTO}`);
  console.log(iaDisponible() ? `Agentes reales activos (modelo ${MODELO}).` : 'Sin ANTHROPIC_API_KEY: la oficina funciona en modo demostración.');
});
