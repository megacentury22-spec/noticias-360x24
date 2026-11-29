# Noticias 360 x 24

Proyecto de noticias 360 x 24.

## Oficina Virtual IA (experimento)

Prototipo de una redacción operada por 10 agentes de IA especializados, en `oficina-virtual/index.html`
(archivo único, sin dependencias: ábrelo en el navegador).

| Agente  | Rol                              | Área        |
|---------|----------------------------------|-------------|
| Nora    | Directora · orquestadora         | Despacho    |
| Lars    | Ingeniería · backend             | Ingeniería  |
| Kenji   | Ingeniería · frontend            | Ingeniería  |
| Amara   | Análisis de datos y audiencia    | Análisis    |
| Arturo  | Redacción · editor jefe          | Redacción   |
| Camille | Estudio · marketing y diseño     | Estudio     |
| Sofía   | Recepción · atención al lector   | Recepción   |
| Vacante | Control de calidad (QA)          | Operaciones |
| Vacante | Verificación de datos            | Operaciones |
| Vacante | Comercial y alianzas             | Operaciones |

Se asigna una tarea (noticia de última hora, campaña, informe de audiencia, error en la web) y se ve
cómo los agentes se pasan mensajes en el plano isométrico. Los pasos que dependen de un puesto vacante
se omiten hasta que se "contrata" a ese agente.

Siguiente fase: sustituir los flujos guionizados por agentes reales (LLM) que decidan a quién delegar.
