# Academia_Web_System — Contexto Base

Sitio oficial de **Academia de Jazz e Improvisación** (`academiadejazz.cl`), centro de enseñanza online de jazz en español (Chile y mundo hispanohablante) y clases presenciales con cita previa en Santiago y Viña del Mar, basado en el Método de Barry Harris.

## Stack y Comandos
- **Framework:** Astro 5 + Content Collections (Zod) + Tailwind CSS + islas React (solo interactividad musical).
- **Comandos locales:** `npm run dev` (preview), `npm run build` (compilación estática), `npm run preview`.
- **Regla de ahorro:** Nunca editar 20+ páginas a mano. Todo el contenido Core 30 vive en `src/content/` (`categories/`, `services/`, `data/`) y renderiza mediante 4 plantillas maestras (`BaseLayout`, `HomeLayout`, `CategoryLayout`, `ServiceLayout`).

## Estructura del Repositorio
- `src/content/data/business.json`: Fuente única de verdad (NAP, horarios, redes, Calendly, categorías, servicios y reseñas 5.0).
- `src/content/categories/`: 6 páginas pilar espejo del Perfil de Negocio de Google.
- `src/content/services/`: 20 páginas de servicio espejo del Perfil de Negocio de Google.
- `src/components/`: `MusicalText.tsx`, `Dim7Demo.tsx`, `ScoreCard.tsx`, `SchemaLD.astro`, `ReviewsStrip.astro`.

## Reglas Innegociables
- **Voz y pedagogía:** Tradición oral, oído y práctica desde el minuto uno (*"La teoría no se lee, se toca"*). Prohibido usar metáforas mecánicas o corporativas (*motor*, *ingeniería*, *mecánica*, *desplazar*).
- **Rigor musical:** En reglas de semitonos mayor/menor, el 7mo grado nunca es nota del acorde (salvo la b7 en escala dominante). Proteger glifos (`♭`, `♯`, `°`, `Δ`) y grados romanos menores (`ii`, `iii`, `vi`, `vii°`) con `MusicalText`.
- **Reglas modulares:** Consultar `.agent/rules/` según la tarea (`diseno-v3.md`, `seo-core30.md`, `musical-ui.md`).
