/**
 * Preguntas frecuentes de la Home — archivo rotable mensualmente.
 *
 * Para actualizar o rotar FAQs cada mes:
 * 1. Actualiza `lastUpdated`.
 * 2. Edita, reordena o agrega objetos `{ question, answer }`.
 * 3. Tanto la vista visible en `src/pages/index.astro` como el nodo
 *    `FAQPage` en el JSON-LD de `src/components/SchemaLD.astro` se
 *    sincronizan automáticamente desde este mismo arreglo.
 */

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS_LAST_UPDATED = '2026-12';

export const homeFaqs: FaqItem[] = [
  {
    question: '¿Dónde opera la Academia de Jazz e Improvisación?',
    answer:
      'La academia ofrece clases online en vivo en español para Chile, Latinoamérica y España, y sesiones presenciales con cita previa en Santiago (Barrio Lastarria) y Viña del Mar.',
  },
  {
    question: '¿Qué es el Método de Barry Harris y cómo se enseña en las clases?',
    answer:
      'El Método de Barry Harris es un enfoque de tradición oral del bebop centrado en el oído, el ritmo y la escala sexta disminuida. En clase no te quedas leyendo teoría: cantas, escuchas y tocas líneas y acordes en tu instrumento desde el primer minuto.',
  },
  {
    question: '¿Necesito saber leer partituras o tener nivel avanzado para empezar?',
    answer:
      'No. Puedes partir desde cero en jazz o con experiencia previa en otro género. Primero desarrollamos el oído y el pulso con frases claras; la lectura solo sirve como apoyo para recordar lo que ya escuchaste y tocaste.',
  },
  {
    question: '¿Para qué instrumentos sirven las clases y workshops?',
    answer:
      'Trabajamos con guitarristas, pianistas, bajistas, contrabajistas, saxofonistas, trompetistas, acordeonistas y bateristas. El lenguaje melódico, armónico y rítmico del swing se adapta a cada instrumento.',
  },
  {
    question: '¿Cómo funciona la Sesión de Diagnóstico gratuita?',
    answer:
      'Es una conversación 1 a 1 de costo $0 (online o presencial con cita previa) donde escuchamos cómo tocas hoy, revisamos tus objetivos musicales y definimos una ruta clara de clases personalizadas o workshops.',
  },
  {
    question: '¿Cuáles son los medios de pago si decido inscribirme?',
    answer:
      'En Chile puedes pagar mediante transferencia bancaria, Mercado Pago y tarjetas de débito o crédito. Para estudiantes internacionales en Latinoamérica, España y Estados Unidos trabajamos con PayPal, Western Union y pagos con tarjeta internacional.',
  },
];
