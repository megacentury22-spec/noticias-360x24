import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ejecutarPeticion } from '../orquestador.js';

// Cliente simulado: Nora asigna en paralelo a Lars y Tomás, después a Amara; Lars consulta a Iris.
function clienteSimulado() {
  const llamadas = [];
  let turnoNora = 0;
  const r = (content, stop_reason) => ({ content, stop_reason, usage: { input_tokens: 10, output_tokens: 5 } });
  const create = async (p) => {
    llamadas.push(p);
    const sys = p.system[0].text;
    const ultimo = p.messages[p.messages.length - 1];
    if (sys.startsWith('Eres Nora')) {
      turnoNora++;
      if (turnoNora === 1) return r([
        { type: 'tool_use', id: 't1', name: 'asignar_tarea', input: { empleado: 'lars', instrucciones: 'Diseña cámaras' } },
        { type: 'tool_use', id: 't2', name: 'asignar_tarea', input: { empleado: 'tomas', instrucciones: 'Revisa la red' } },
      ], 'tool_use');
      if (turnoNora === 2) return r([{ type: 'tool_use', id: 't3', name: 'asignar_tarea', input: { empleado: 'amara', instrucciones: 'Presupuesta' } }], 'tool_use');
      const res = ultimo.content.map((b) => b.content).join(' | ');
      return r([{ type: 'text', text: `## Respuesta\nListo: ${res}` }], 'end_turn');
    }
    if (sys.startsWith('Eres Lars') && !sys.includes('consulta interna')) {
      if (ultimo.role === 'user' && typeof ultimo.content === 'string')
        return r([{ type: 'tool_use', id: 'c1', name: 'consultar_companero', input: { empleado: 'iris', pregunta: '¿PoE?' } }], 'tool_use');
      return r([{ type: 'text', text: 'Diseño de 4 cámaras' }], 'end_turn');
    }
    if (sys.startsWith('Eres Iris')) return r([{ type: 'text', text: 'Sí, PoE' }], 'end_turn');
    if (sys.startsWith('Eres Tomás')) return r([{ type: 'text', text: 'Red OK' }], 'end_turn');
    if (sys.startsWith('Eres Virginia')) return r([
      { type: 'server_tool_use', id: 's1', name: 'web_search', input: { query: 'nuevas urbanizaciones Fulshear TX' } },
      { type: 'text', text: 'Prospectos con fuente' }], 'end_turn');
    if (sys.startsWith('Eres Amara')) return r([{ type: 'text', text: 'Presupuesto [a confirmar]' }], 'end_turn');
    throw new Error('inesperado');
  };
  return { cliente: { beta: { messages: { create } } }, llamadas };
}

test('Nora reparte, los especialistas trabajan y se entrega la respuesta', async () => {
  const { cliente, llamadas } = clienteSimulado();
  const eventos = [];
  const respuesta = await ejecutarPeticion({ peticion: 'Quiero cámaras', emitir: (e) => eventos.push(e), cliente });
  assert.match(respuesta, /Presupuesto/);
  const resultados = eventos.filter((e) => e.resultado).map((e) => e.resultado).join(' ');
  assert.match(resultados, /Diseño de 4 cámaras/);
  assert.match(resultados, /Red OK/);
  const msgs = eventos.filter((e) => e.tipo === 'mensaje').map((e) => `${e.de}>${e.para}`);
  for (const m of ['usuario>nora', 'nora>lars', 'nora>tomas', 'lars>iris', 'iris>lars', 'lars>nora', 'nora>amara', 'amara>nora', 'nora>usuario']) assert.ok(msgs.includes(m), m);
  const fin = eventos.find((e) => e.tipo === 'final');
  assert.ok(fin && fin.uso.llamadas === llamadas.length);
  // Todos acaban disponibles
  const estados = {};
  for (const e of eventos.filter((e) => e.tipo === 'estado')) estados[e.agente] = e.estado;
  assert.ok(Object.values(estados).every((s) => s === 'disponible'));
  // Parámetros de la API
  for (const p of llamadas) {
    assert.equal(p.model, 'claude-opus-5-5');
    assert.equal(p.fallbacks, 'default');
    assert.ok(!('thinking' in p) && !('tool_choice' in p));
  }
});

test('Virginia busca clientes con búsqueda web y se avisa a la oficina', async () => {
  const { cliente, llamadas } = clienteSimulado();
  // Nora asigna directamente a Virginia
  const base = cliente.beta.messages.create;
  let primera = true;
  cliente.beta.messages.create = async (p) => {
    if (p.system[0].text.startsWith('Eres Nora')) {
      if (primera) { primera = false; return { content: [{ type: 'tool_use', id: 'v1', name: 'asignar_tarea', input: { empleado: 'virginia', instrucciones: 'Busca clientes' } }], stop_reason: 'tool_use', usage: {} }; }
      return { content: [{ type: 'text', text: '## Respuesta\nPlan' }], stop_reason: 'end_turn', usage: {} };
    }
    return base(p);
  };
  const eventos = [];
  await ejecutarPeticion({ peticion: 'Busquen clientes en Katy', emitir: (e) => eventos.push(e), cliente });
  const b = eventos.find((e) => e.tipo === 'busqueda');
  assert.ok(b && b.agente === 'virginia' && /Fulshear/.test(b.consulta));
  const pv = llamadas.find((p) => p.system[0].text.startsWith('Eres Virginia'));
  assert.ok(pv.tools.some((t) => t.type === 'web_search_20260209'));
  const pl = llamadas.find((p) => p.system[0].text.startsWith('Eres Lars'));
  assert.ok(!pl || !pl.tools.some((t) => t.type === 'web_search_20260209'));
});

test('Nora consulta a Alex (CEO) y recibe su decisión', async () => {
  const llamadas = [];
  let turno = 0;
  const create = async (p) => {
    llamadas.push(p);
    const sys = p.system[0].text;
    if (sys.startsWith('Eres Nora')) {
      if (++turno === 1) return { content: [{ type: 'tool_use', id: 'c1', name: 'consultar_ceo', input: { asunto: 'Descuento del 10 % a un almacén', recomendacion: 'Aprobar con contrato anual' } }], stop_reason: 'tool_use', usage: {} };
      return { content: [{ type: 'text', text: '## Respuesta\nListo\n\n## Decisión de Alex (CEO)\n' + p.messages.at(-1).content[0].content }], stop_reason: 'end_turn', usage: {} };
    }
    if (sys.startsWith('Eres Alex')) return { content: [{ type: 'text', text: '**Decisión:** Aprobado con condiciones' }], stop_reason: 'end_turn', usage: {} };
    throw new Error('inesperado');
  };
  const eventos = [];
  const r = await ejecutarPeticion({ peticion: '¿Descuento?', emitir: (e) => eventos.push(e), cliente: { beta: { messages: { create } } } });
  assert.match(r, /Aprobado con condiciones/);
  const msgs = eventos.filter((e) => e.tipo === 'mensaje').map((e) => `${e.de}>${e.para}`);
  assert.ok(msgs.includes('nora>alex') && msgs.includes('alex>nora'));
  assert.ok(llamadas[0].tools.some((t) => t.name === 'consultar_ceo'));
  const estados = eventos.filter((e) => e.tipo === 'estado' && e.agente === 'alex').map((e) => e.estado);
  assert.deepEqual(estados, ['trabajando', 'disponible']);
});

test('una negativa del modelo no rompe el flujo', async () => {
  const create = async () => ({ content: [], stop_reason: 'refusal', usage: {} });
  const r = await ejecutarPeticion({ peticion: 'x', emitir: () => {}, cliente: { beta: { messages: { create } } } });
  assert.match(r, /No puedo ayudar/);
});
