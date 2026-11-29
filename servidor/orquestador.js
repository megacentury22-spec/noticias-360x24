// Orquestación de los agentes: Nora reparte el trabajo y los especialistas lo ejecutan.
import Anthropic from '@anthropic-ai/sdk';
import { ESPECIALISTAS, ficha, promptCeo, promptConsulta, promptDirectora, promptEspecialista } from './agentes.js';

export const MODELO = process.env.MODELO || 'claude-opus-5-5';
const MAX_TURNOS = 8;           // vueltas máximas del bucle de cada agente
const MAX_ASIGNACIONES = 12;    // tareas máximas que Nora puede repartir por petición
const MAX_CONSULTAS = 2;        // consultas internas por especialista
const CON_BUSQUEDA = ['virginia', 'camille']; // especialistas con búsqueda web (prospección de clientes)
const BUSQUEDA_WEB = process.env.BUSQUEDA_WEB !== 'no';

// Herramienta de búsqueda web de Anthropic, centrada en la zona de la empresa.
const HERRAMIENTA_BUSCAR = {
  type: 'web_search_20260209',
  name: 'web_search',
  max_uses: 6,
  user_location: { type: 'approximate', city: 'Fulshear', region: 'Texas', country: 'US', timezone: 'America/Chicago' },
};

const HERRAMIENTA_ASIGNAR = {
  name: 'asignar_tarea',
  description: 'Asigna una parte del trabajo a un especialista del equipo y devuelve su resultado completo. ' +
    'Llama a varias en el mismo turno para trabajos independientes; se ejecutan en paralelo.',
  strict: true,
  input_schema: {
    type: 'object',
    properties: {
      empleado: { type: 'string', enum: ESPECIALISTAS, description: 'Identificador del especialista.' },
      instrucciones: { type: 'string', description: 'Qué debe hacer, con todo el contexto necesario y el formato esperado.' },
    },
    required: ['empleado', 'instrucciones'],
    additionalProperties: false,
  },
};

const HERRAMIENTA_CONSULTAR = {
  name: 'consultar_companero',
  description: 'Hace una consulta interna breve a otro especialista y devuelve su respuesta.',
  strict: true,
  input_schema: {
    type: 'object',
    properties: {
      empleado: { type: 'string', enum: ESPECIALISTAS, description: 'Identificador del compañero.' },
      pregunta: { type: 'string', description: 'Pregunta concreta.' },
    },
    required: ['empleado', 'pregunta'],
    additionalProperties: false,
  },
};

const MAX_CONSULTAS_CEO = 2;     // decisiones que Nora puede consultar a Alex por petición
const HERRAMIENTA_CEO = {
  name: 'consultar_ceo',
  description: 'Consulta a Alex, el CEO, una decisión que requiere su aprobación (descuentos, excepciones, contratos grandes, ' +
    'quejas graves, alianzas, contrataciones). Devuelve su decisión: aprobado, aprobado con condiciones o rechazado.',
  strict: true,
  input_schema: {
    type: 'object',
    properties: {
      asunto: { type: 'string', description: 'Qué hay que decidir, con los datos clave.' },
      recomendacion: { type: 'string', description: 'Tu recomendación y por qué.' },
    },
    required: ['asunto', 'recomendacion'],
    additionalProperties: false,
  },
};

const textoDe = (content) => content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
const resumen = (t, n = 160) => { const s = t.replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

/**
 * Ejecuta una petición con el equipo completo.
 * @param {object} op
 * @param {string} op.peticion  Pregunta o tarea de la persona.
 * @param {Array<{pregunta:string,respuesta:string}>} [op.historial]  Intercambios anteriores de la misma sesión.
 * @param {(evento:object)=>void} op.emitir  Recibe los eventos para la oficina virtual.
 * @param {AbortSignal} [op.signal]
 * @param {Anthropic} [op.cliente]  Cliente de la API (inyectable para pruebas).
 */
export async function ejecutarPeticion({ peticion, historial = [], emitir, signal, cliente = new Anthropic() }) {
  const uso = { entrada: 0, salida: 0, llamadas: 0 };
  const ocupados = new Map();
  const ocupar = (id) => { const n = (ocupados.get(id) || 0) + 1; ocupados.set(id, n); if (n === 1) emitir({ tipo: 'estado', agente: id, estado: 'trabajando' }); };
  const liberar = (id) => { const n = (ocupados.get(id) || 1) - 1; ocupados.set(id, n); if (n === 0) emitir({ tipo: 'estado', agente: id, estado: 'disponible' }); };

  async function llamar({ system, messages, tools, effort, quien }) {
    if (signal?.aborted) throw new Error('Petición cancelada');
    const resp = await cliente.beta.messages.create({
      model: MODELO,
      max_tokens: 16000,
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages,
      ...(tools ? { tools } : {}),
      output_config: { effort },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    }, { signal });
    uso.llamadas++;
    uso.entrada += (resp.usage?.input_tokens || 0) + (resp.usage?.cache_read_input_tokens || 0) + (resp.usage?.cache_creation_input_tokens || 0);
    uso.salida += resp.usage?.output_tokens || 0;
    if (quien) for (const b of resp.content || []) {
      if (b.type === 'server_tool_use' && b.name === 'web_search') emitir({ tipo: 'busqueda', agente: quien, consulta: String(b.input?.query || '') });
    }
    return resp;
  }

  // Bucle de agente con herramientas propias.
  async function agente({ system, texto, tools, manejadores, effort, quien }) {
    const messages = [{ role: 'user', content: texto }];
    for (let turno = 1; turno <= MAX_TURNOS; turno++) {
      const resp = await llamar({ system, messages, tools, effort, quien });
      if (resp.stop_reason === 'refusal') return 'No puedo ayudar con esta parte de la solicitud.';
      if (resp.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: resp.content }); continue; }
      const usos = resp.content.filter((b) => b.type === 'tool_use');
      if (resp.stop_reason !== 'tool_use' || usos.length === 0) {
        const t = textoDe(resp.content);
        return resp.stop_reason === 'max_tokens' ? `${t}\n\n_(Respuesta recortada por longitud.)_` : t;
      }
      messages.push({ role: 'assistant', content: resp.content });
      const resultados = await Promise.all(usos.map(async (u) => {
        try {
          const fn = manejadores[u.name];
          if (!fn) throw new Error(`Herramienta desconocida: ${u.name}`);
          return { type: 'tool_result', tool_use_id: u.id, content: await fn(u.input || {}) };
        } catch (e) {
          if (signal?.aborted) throw e;
          return { type: 'tool_result', tool_use_id: u.id, content: `Error: ${e.message}`, is_error: true };
        }
      }));
      const contenido = [...resultados];
      if (turno === MAX_TURNOS - 1) contenido.push({ type: 'text', text: 'Entrega ya tu resultado final, sin usar más herramientas.' });
      messages.push({ role: 'user', content: contenido });
    }
    return 'No se pudo completar el trabajo en el número de pasos permitido.';
  }

  // Un especialista trabaja en la tarea que le asigna Nora.
  async function especialista(id, instrucciones) {
    let consultas = 0;
    const manejadores = {
      consultar_companero: async ({ empleado, pregunta }) => {
        if (!ESPECIALISTAS.includes(empleado) || empleado === id) throw new Error('Compañero no válido.');
        if (typeof pregunta !== 'string' || !pregunta.trim()) throw new Error('Falta la pregunta.');
        if (++consultas > MAX_CONSULTAS) throw new Error('Límite de consultas alcanzado: termina con lo que tienes.');
        emitir({ tipo: 'mensaje', de: id, para: empleado, texto: pregunta, interno: true });
        ocupar(empleado);
        try {
          const r = await agente({ system: promptConsulta(empleado), texto: pregunta, effort: 'low', manejadores: {} });
          emitir({ tipo: 'mensaje', de: empleado, para: id, texto: resumen(r), interno: true });
          return r;
        } finally { liberar(empleado); }
      },
    };
    const tools = [HERRAMIENTA_CONSULTAR];
    if (BUSQUEDA_WEB && CON_BUSQUEDA.includes(id)) tools.push(HERRAMIENTA_BUSCAR);
    return agente({ system: promptEspecialista(id), texto: instrucciones, tools, manejadores, effort: 'medium', quien: id });
  }

  let asignaciones = 0, consultasCeo = 0;
  const manejadoresNora = {
    consultar_ceo: async ({ asunto, recomendacion }) => {
      if (typeof asunto !== 'string' || !asunto.trim()) throw new Error('Falta el asunto.');
      if (++consultasCeo > MAX_CONSULTAS_CEO) throw new Error('Ya consultaste a Alex lo suficiente: entrega la respuesta final.');
      emitir({ tipo: 'mensaje', de: 'nora', para: 'alex', texto: asunto });
      ocupar('alex');
      try {
        const r = await agente({ system: promptCeo(), texto: `Asunto: ${asunto}\n\nRecomendación de Nora: ${recomendacion || '(sin recomendación)'}`, effort: 'high', manejadores: {} });
        emitir({ tipo: 'mensaje', de: 'alex', para: 'nora', texto: resumen(r), resultado: r });
        return r;
      } finally { liberar('alex'); }
    },
    asignar_tarea: async ({ empleado, instrucciones }) => {
      if (!ESPECIALISTAS.includes(empleado)) throw new Error('Empleado no válido.');
      if (typeof instrucciones !== 'string' || !instrucciones.trim()) throw new Error('Faltan las instrucciones.');
      if (++asignaciones > MAX_ASIGNACIONES) throw new Error('Límite de asignaciones alcanzado: entrega la respuesta final.');
      emitir({ tipo: 'mensaje', de: 'nora', para: empleado, texto: instrucciones });
      ocupar(empleado);
      try {
        const r = await especialista(empleado, instrucciones);
        emitir({ tipo: 'mensaje', de: empleado, para: 'nora', texto: resumen(r), resultado: r });
        return r;
      } finally { liberar(empleado); }
    },
  };

  const contexto = historial.length
    ? 'Conversación previa con esta persona (para contexto):\n' +
      historial.map((h, i) => `${i + 1}. Pregunta: ${h.pregunta}\n   Respuesta (resumen): ${resumen(h.respuesta, 600)}`).join('\n') + '\n\n'
    : '';

  emitir({ tipo: 'inicio', equipo: [ficha('alex'), ficha('nora'), ...ESPECIALISTAS.map(ficha)] });
  emitir({ tipo: 'mensaje', de: 'usuario', para: 'nora', texto: peticion });
  ocupar('nora');
  try {
    const respuesta = await agente({
      system: promptDirectora(),
      texto: `${contexto}Nueva petición:\n${peticion}`,
      tools: [HERRAMIENTA_ASIGNAR, HERRAMIENTA_CEO],
      manejadores: manejadoresNora,
      effort: 'high',
    });
    emitir({ tipo: 'mensaje', de: 'nora', para: 'usuario', texto: 'Respuesta lista' });
    emitir({ tipo: 'final', texto: respuesta, uso });
    return respuesta;
  } finally { liberar('nora'); }
}
