# Mejoras para megasoftlink.com

Revisión de la web publicada hecha el 30 de noviembre de 2026 (página de inicio, servicios, modelos, proyectos en vivo,
galería, portal de clientes, robots.txt y sitemap). El código de la web no está en GitHub: estos cambios se aplican desde
el panel de WordPress o subiendo los archivos HTML al hosting.

## Lo que ya está bien

- Descripción (meta description) en casi todas las páginas, con las ciudades de servicio.
- Todas las imágenes tienen texto alternativo.
- Teléfono (737) 587-9301, llamadas y WhatsApp +1 (346) 730-3111 con enlace `wa.me`, y chat en vivo.
- Versión en inglés y español.

## Qué mejorar, por orden de impacto

| # | Problema | Por qué importa | Solución |
|---|---|---|---|
| 1 | Ninguna página tiene etiquetas Open Graph | Al compartir la web por WhatsApp, Facebook o Nextdoor sale sin imagen ni texto atractivo | Añadir el bloque 1 en cada página |
| 2 | No hay datos estructurados de negocio local (schema.org) | Google entiende peor qué hace la empresa y en qué ciudades; ayuda a salir en búsquedas como "security cameras Katy" | Añadir el bloque 2 en la página de inicio |
| 3 | El sitemap solo incluye la página de inicio | Google puede tardar en descubrir Services, Models, Live projects y Gallery | En All in One SEO → Sitemaps → *Additional Pages*, añadir las 4 páginas (bloque 3) |
| 4 | Título de inicio poco descriptivo: "Mega Soft Link Security" | El título es lo que más pesa en Google y lo que se ve en los resultados | Usar el título del bloque 4 |
| 5 | Services, Models, Live projects y Gallery repiten la misma descripción | Google las ve como duplicadas | Una descripción propia por página (bloque 4) |
| 6 | Ninguna página indica su URL canónica | Evita duplicados por variantes de la URL | Una etiqueta `canonical` por página (incluida en el bloque 1) |
| 7 | El portal de clientes (app.html) no tiene descripción y tiene 4 títulos `<h1>` | Debe haber un único `<h1>` por página | Dejar un `<h1>` y cambiar los demás a `<h2>`; añadir descripción (bloque 4) |

## Bloque 1 · Open Graph y canonical (dentro de `<head>`, una vez por página)

Ejemplo para la página de inicio; en las demás cambia `og:url`, `canonical`, `og:title` y `og:description`.

```html
<link rel="canonical" href="https://megasoftlink.com/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mega Soft Link">
<meta property="og:url" content="https://megasoftlink.com/">
<meta property="og:title" content="Security Cameras, Starlink & Wi‑Fi in Fulshear, Katy & Houston | Mega Soft Link">
<meta property="og:description" content="On‑site assessment, written quote and professional install. English & Español. Call or WhatsApp +1 (346) 730‑3111.">
<meta property="og:image" content="https://megasoftlink.com/assets/img/logo-globe.png">
<meta name="twitter:card" content="summary_large_image">
```

Para que la vista previa se vea grande, conviene una imagen de 1200 × 630 px con el logo (por ejemplo, el banner del globo verde).

## Bloque 2 · Negocio local para Google (en `<head>` de la página de inicio)

Sin dirección de calle: se declara como empresa que da servicio en una zona, con Fulshear como localidad.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Mega Soft Link, LLC",
  "url": "https://megasoftlink.com/",
  "logo": "https://megasoftlink.com/assets/img/logo-globe.png",
  "image": "https://megasoftlink.com/assets/img/logo-globe.png",
  "slogan": "Networks • Systems • Solutions",
  "description": "Security camera systems, Starlink, mesh Wi‑Fi, smart homes and software in Fulshear, Katy and Houston, Texas.",
  "telephone": "+1-737-587-9301",
  "email": "soporte@megasoftlink.com",
  "address": { "@type": "PostalAddress", "addressLocality": "Fulshear", "addressRegion": "TX", "postalCode": "77441", "addressCountry": "US" },
  "areaServed": ["Fulshear, TX", "Katy, TX", "Richmond, TX", "Rosenberg, TX", "Sugar Land, TX", "Cypress, TX", "Houston, TX"],
  "knowsLanguage": ["en", "es"],
  "contactPoint": [
    { "@type": "ContactPoint", "telephone": "+1-737-587-9301", "contactType": "customer service", "availableLanguage": ["English", "Spanish"] },
    { "@type": "ContactPoint", "telephone": "+1-346-730-3111", "contactType": "sales", "availableLanguage": ["English", "Spanish"] }
  ]
}
</script>
```

## Bloque 3 · Páginas para el sitemap

```
https://megasoftlink.com/precios.html
https://megasoftlink.com/modelos.html
https://megasoftlink.com/trabajos.html
https://megasoftlink.com/galeria.html
```

El portal de clientes (app.html) no hace falta en el sitemap.

## Bloque 4 · Títulos y descripciones propios

| Página | `<title>` | `<meta name="description">` |
|---|---|---|
| Inicio | Security Cameras, Starlink & Wi‑Fi in Fulshear, Katy & Houston \| Mega Soft Link | Security camera systems, Starlink and mesh Wi‑Fi installed in Fulshear, Katy and Houston. On‑site assessment, written quote, English & Español. |
| Services (precios.html) | Services & Packages \| Mega Soft Link | Choose camera, Starlink, Wi‑Fi, smart home and website packages and get a written quote. On‑site visits in west Houston; software anywhere in the US. |
| Models (modelos.html) | Cameras, Starlink & Wi‑Fi Models We Install \| Mega Soft Link | The newest security cameras, Starlink kits and mesh Wi‑Fi systems we install, with launch years and reviews. |
| Live projects (trabajos.html) | Live Projects in Real Time \| Mega Soft Link | Follow our installations in real time: scheduled, in progress and completed jobs, without customer names or addresses. |
| Gallery (galeria.html) | Installation Gallery \| Mega Soft Link | Photos of security cameras, Starlink, Wi‑Fi and smart home installations by Mega Soft Link in Fulshear, Katy and Houston. |
| Portal (app.html) | Customer Portal \| Mega Soft Link | Request a service, check your requests or fix common Starlink, Wi‑Fi, camera and thermostat issues quickly. |

Los textos están en inglés porque la web carga en inglés por defecto; la versión en español puede llevar los suyos.

## Siguientes ideas (para hablar con el equipo)

- **Google Business Profile** como empresa de zona de servicio (sin dirección visible), con las mismas ciudades y teléfonos.
- **Página por ciudad** (Fulshear, Katy, Houston) con trabajos reales de la galería de esa zona.
- **Botón fijo de WhatsApp** en el móvil, que ya existe como enlace.
- **Medir:** Google Search Console para ver búsquedas y clics por página.
