# Mega Soft Link

![Mega Soft Link](oficina-virtual/assets/logo.jpg)

Oficina virtual operada por inteligencia artificial de **Mega Soft Link** (https://megasoftlink.com):
cámaras de seguridad, Starlink, Wi‑Fi mesh, casas inteligentes y software en Fulshear, Katy y Houston (Texas).

Edificio moderno de **una sola planta** con salas de **vidrio** y **11 agentes de IA**,
en `oficina-virtual/index.html` (archivo único, sin dependencias: ábrelo en el navegador).
Los puestos tienen escritorio a altura real (30 in), monitor ultrapanorámico, teclado y ratón. Junto al edificio hay un mástil con la antena Starlink.

**Zoom y vista de cada persona:** botones + / − / ⤢ en la esquina de la oficina, Ctrl + rueda (o pellizcar en el
móvil) y arrastrar para moverse. Al pulsar a una persona en la oficina, o «Entrar en su vista» en su ficha, la cámara
se acerca y la sigue (también cuando camina a la cafetería o al deporte) y un panel muestra qué hace, dónde está y su
último mensaje. Esc o «Salir de la vista» vuelve a la oficina completa.

Todo está en **una sola planta**: Dirección (Alex y Nora), Sala de juntas, Recepción, una Oficina abierta con dos
filas de puestos, Cafetería, zona de Deporte (ping-pong, canasta, yoga y futbolín), Servidores IA, Almacén de equipos
y sala de Descanso.

| Puesto | Empleado | Rol |
|---|---|---|
| Dirección | **Alex** | **CEO** · agente de IA que aprueba o rechaza |
| Dirección | Nora | Directora de operaciones · reparte el trabajo |
| Oficina abierta | Lars | Diseño de sistemas de cámaras |
| Oficina abierta | Kenji | Software, web, apps y casa inteligente |
| Oficina abierta | Amara | Presupuestos escritos y facturación |
| Oficina abierta | Arturo | Agenda de instalaciones |
| Oficina abierta | Camille | Marketing y galería de trabajos |
| Oficina abierta | Sofía | Atención al cliente EN/ES y chat |
| Oficina abierta | Iris | Técnica de cámaras y grabadores |
| Oficina abierta | Tomás | Técnico de Starlink y Wi‑Fi mesh |
| Oficina abierta | Virginia | Ventas y evaluaciones en sitio |

Cada empleado es un avatar pequeño tipo muñequito (cabeza grande, ojos enormes con brillo y mejillas sonrosadas), joven, con la misma altura (5 ft 10 in · 1,78 m en su ficha) y aspecto propio (piel, peinado, ropa, gafas, barba, auriculares o gorra
de técnico): se sientan en su silla, teclean cuando trabajan, parpadean, mueven la boca al hablar y salen de la oficina por
su puerta para tomar un café, jugar o descansar, y vuelven a su puesto. La plantilla muestra un retrato 3D de cada uno; al pulsarlo se abre su ficha. El punto verde en el pecho indica que es
un agente de IA.


Trabajos de ejemplo: kit de 4 cámaras para una casa, Starlink y Wi‑Fi mesh en un rancho, cámaras 24/7
para un almacén, soporte de cámaras sin imagen en la app, y web con casa inteligente.

## Agentes reales con IA

La carpeta `servidor/` convierte a los 11 agentes (del CEO a soporte) en agentes reales que usan Claude (modelo `claude-opus-5-5`):

- **Alex (CEO)** es también un agente de IA. Cuando algo requiere aprobación (descuentos, excepciones de garantía,
  contratos grandes, quejas graves, alianzas, contrataciones), Nora se lo consulta con su recomendación y Alex responde
  *Aprobado*, *Aprobado con condiciones* o *Rechazado*, con el motivo. La respuesta final incluye *Decisión de Alex (CEO)*.
  Es una decisión de un agente: confírmala antes de comprometerte con un cliente.
- **Nora (directora de operaciones)** analiza cada pregunta o tarea, decide qué especialistas intervienen, les reparte el trabajo
  (en paralelo cuando las partes son independientes), revisa los resultados y entrega la respuesta final con
  *Respuesta*, *Reparto del trabajo* y *Próximos pasos*.
- **Los 9 especialistas** trabajan con su perfil profesional y con la información real de la empresa
  (servicios, zona, promesa al cliente, pasos de soporte). Pueden consultarse entre sí (hasta 2 consultas cada uno).
- **Normas comunes:** responden en español o inglés, no inventan precios, fechas ni existencias (todo se presupuesta
  por escrito tras la evaluación en sitio) y no piden contraseñas.
- La oficina muestra en vivo quién habla con quién, quién está trabajando y la respuesta final, con el consumo de tokens.
- **Búsqueda de clientes en Fulshear, Katy y Houston:** Virginia (ventas) dirige la prospección por segmentos
  (urbanizaciones y HOA, comercios, almacenes, ranchos, administradoras, constructoras e inmobiliarias) y Camille
  propone canales locales. Con el servidor propio ambas usan búsqueda web (centrada en Fulshear, TX) y citan la fuente
  de cada prospecto; sin búsqueda web no inventan nombres: describen perfiles y dónde encontrarlos. El contacto
  comercial respeta CAN-SPAM, la TCPA y el registro Do Not Call. Para desactivar la búsqueda: `BUSQUEDA_WEB=no`.
- **Informe del equipo:** panel propio bajo el edificio. Muestra en vivo a quién se le asignó cada parte y quién ya
  terminó; al final, el informe de Nora (Resumen ejecutivo, Análisis, Recomendación, Riesgos y supuestos, Próximos pasos
  con responsable y plazo, Reparto del trabajo y Decisión de Alex) y el aporte completo de cada especialista.
  Botón «Copiar informe» y los 8 últimos informes guardados en el navegador.
- Recuerda los últimos 6 intercambios de cada visitante; «Nueva conversación» borra ese historial.

### Verlos trabajar

1. **En Claude (sin servidor ni clave):** abre la oficina publicada como página de Claude. Los agentes trabajan con la
   cuenta de Claude de quien la abre (la primera vez pide permiso). Escribe tu pregunta en «Pregúntale al equipo».
2. **Con tu propio servidor:** sigue la puesta en marcha de abajo.
3. **Demostración:** sin IA conectada, el botón «Asignar tarea» reproduce trabajos de ejemplo.

Si cambias los perfiles en `servidor/agentes.js`, ejecuta `npm run perfiles` para actualizar `oficina-virtual/agentes.js`,
que usa la versión publicada en Claude.

### Puesta en marcha

```bash
cd servidor
npm install
ANTHROPIC_API_KEY=tu_clave npm start
# abre http://localhost:3000
```

Variables opcionales: `PORT` (3000), `HOST` (127.0.0.1) y `MODELO` (claude-opus-5-5).
Sin clave, la oficina funciona en modo demostración con los flujos guionizados. Pruebas: `npm test`.

Cada petición hace varias llamadas al modelo (normalmente entre 4 y 12), así que tiene un coste en la API de Anthropic.
El servidor escucha solo en `127.0.0.1`: si lo publicas en Internet, añade autenticación y un límite de uso.

### Servicios y jornada diaria en la oficina

- **Servicios que ofrecemos**: los 37 servicios del catálogo, por grupos. Toca uno, elige la tarea (propuesta técnica, buscar clientes, publicación de marketing, respuesta modelo, estructura del presupuesto, plan de instalación o mejora de su ficha web) y a quién va; la persona se sugiere sola. «Encargar ahora» lo envía al equipo y el servicio se marca en amarillo con el nombre de quien trabaja; al terminar queda con ✓.
- **Jornada de hoy**: lista de tareas diarias (clientes nuevos, publicación del día, mejora de la web, atención al cliente y prioridades de Alex y Nora). «Empezar la jornada» las hace una tras otra y guarda cada informe; al día siguiente la lista vuelve a quedar pendiente. Se pueden editar, añadir o restaurar; `{fecha}` y `{servicio}` (un servicio distinto cada día) se rellenan solos.
