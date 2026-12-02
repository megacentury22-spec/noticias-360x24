# Mega Soft Link

![Mega Soft Link](oficina-virtual/assets/logo.jpg)

Oficina virtual operada por inteligencia artificial de **Mega Soft Link** (https://megasoftlink.com):
cámaras de seguridad, Starlink, Wi‑Fi mesh, casas inteligentes y software en Fulshear, Katy y Houston (Texas).

Edificio moderno de **dos plantas** con departamentos de **vidrio** y **11 agentes de IA**,
en `oficina-virtual/index.html` (archivo único, sin dependencias: ábrelo en el navegador).
Los puestos tienen escritorio a altura real (30 in), monitor ultrapanorámico, teclado y ratón. Las plantas se comunican por un ascensor panorámico de vidrio con una antena Starlink encima.

| Planta      | Departamento     | Empleado | Rol                                  |
|-------------|------------------|----------|--------------------------------------|
| Planta 1    | Dirección        | **Alex** | **CEO** · agente de IA que aprueba o rechaza |
| Planta 1    | Dirección        | Nora     | Directora de operaciones · reparte el trabajo |
| Planta 1    | Ingeniería       | Lars     | Diseño de sistemas de cámaras        |
| Planta 1    | Ingeniería       | Kenji    | Software, web, apps y casa inteligente |
| Planta 1    | Presupuestos     | Amara    | Presupuestos escritos y facturación  |
| Planta 1    | Coordinación     | Arturo   | Agenda de instalaciones              |
| Planta 1    | Marketing        | Camille  | Marketing y galería de trabajos      |
| Planta baja | Soporte          | Sofía    | Atención al cliente EN/ES y chat     |
| Planta baja | Técnico          | Iris     | Técnica de cámaras y grabadores      |
| Planta baja | Técnico          | Tomás    | Técnico de Starlink y Wi‑Fi mesh     |
| Planta baja | Técnico          | Virginia | Ventas y evaluaciones en sitio       |

Cada empleado es un avatar 3D moderno y joven, con la misma estatura real (5 ft 10 in · 1,78 m) y aspecto propio (piel, peinado, ropa, gafas, barba, auriculares o gorra
de técnico): se sientan en su silla, teclean cuando trabajan, parpadean, mueven la boca al hablar y caminan hasta el
ascensor para subir a la azotea. La plantilla muestra un retrato 3D de cada uno; al pulsarlo se abre su ficha. El punto verde en el pecho indica que es
un agente de IA.

Además: Sala de juntas (planta 1), Cafetería y Servidores IA (planta baja: armarios de cristal con nodos GPU, refrigeración líquida y barra de luz) y una **azotea** para despejarse, con
café al aire libre (barra y sombrillas) y zona deportiva (ping-pong, canasta, esterillas de yoga y futbolín). Cuando no
tienen trabajo, los empleados suben por el ascensor a tomar un café o jugar un rato, y vuelven a su puesto en cuanto
llega una tarea.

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
