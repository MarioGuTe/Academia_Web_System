---
trigger: model_decision
description: Aplicar al desarrollar o editar componentes musicales interactivos, MusicalText, VexFlow, teclados SVG o audio Web Audio API.
---

# Componentes Musicales Interactivos

- **Islas de carga diferida:** Todo componente interactivo React (`Dim7Demo.tsx`, `ScoreCard.tsx`) debe montarse con `client:visible` en Astro para preservar Lighthouse móvil > 95.
- **Protección tipográfica (`MusicalText.tsx`):** Envolver cifrados, intervalos y grados romanos para impedir `text-transform: uppercase` sobre glifos (`♭`, `♯`, `°`, `Δ`) y grados menores (`ii`, `iii`, `vi`, `vii°`).
- **Demo protagonista (`Dim7Demo.tsx`):** Teclado SVG + pentagrama VexFlow + Web Audio API centrado en el acorde `B°7` en posición fundamental; al bajar una nota medio tono, suena y se resalta en `#fd591f` la transformación inmediata a `G7`, `B♭7`, `D♭7` y `E7`.
- **Rigor teórico Barry Harris:** Respetar enarmónicos reales según tonalidad y recordar que en escalas mayor y menor con reglas de semitonos, el 7mo grado no es nota del acorde (solo la `♭7` en la escala dominante).
- **Audio limpio:** Usar síntesis Web Audio API cálida (tipo piano eléctrico/acústico sin clics de envolvente ADSR) o muestras breves optimizadas, siempre activadas tras interacción explícita del usuario.
