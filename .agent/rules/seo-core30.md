---
trigger: model_decision
description: Aplicar al crear o editar páginas, slugs, meta tags, encabezados, enlaces internos, FAQs o Schema JSON-LD del sitio Core 30.
---

# Arquitectura SEO Core 30 y Consistencia GBP

- **Espejo exacto GBP:** Toda categoría (6) y servicio (20) en `src/content/` debe coincidir con `src/content/data/business.json`. URLs planas con la entidad clave en el slug (`/clases-guitarra-jazz-online/`).
- **Jerarquía de enlaces editoriales:**
  - Home (`/`) incluye un bloque `H2` (50–100 palabras) por cada una de las 6 categorías con un **enlace editorial dentro del párrafo** hacia su página pilar.
  - Cada página de categoría incluye un bloque `H2` (50–100 palabras) por cada servicio hijo con enlace editorial hacia su página de servicio.
- **Señales obligatorias en Home (`/`):** Title Tag y H1 con categoría principal + modalidad online/ciudades; primer párrafo en tripletas semánticas claras (cero historia institucional al inicio); widget de reseñas reales de Google; mapa embebido del GBP; NAP idéntico carácter por carácter.
- **Páginas de servicio:** Palabra clave al inicio de Title, H1, slug y primera frase. Incluir modalidad (online en vivo hispanohablante + presencial Santiago/Viña según corresponda), precios referenciales CLP/USD, demo/diagrama musical y bloque FAQ en párrafos claros (*chunks*) para buscadores de IA.
- **Schema JSON-LD (`SchemaLD.astro`):** Generar `MusicSchool` + `EducationalOrganization` en Home (con `areaServed`, `knowsAbout`, `sameAs` y horarios exactos), `Service` + `FAQPage` en servicios y `BreadcrumbList` en páginas internas.
- **Prohibiciones:** Nunca clonar páginas cambiando solo el nombre del país o ciudad (*doorway pages*). Nunca crear páginas separadas delgadas para preguntas FAQ simples.
