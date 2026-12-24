import rawBusiness from './business.json';

/**
 * Fuente centralizada de datos del negocio (GBP + Schema JSON-LD + UI).
 *
 * Sincronizada con `src/data/business.json` para no romper imports existentes.
 * Ficha GBP configurada como negocio de área de servicio (sin calle ni código postal públicos).
 */

export const isPlaceholder = (value: string): boolean => !value || value.startsWith('TODO_GBP_');

export const business = {
  ...rawBusiness,
  address: {
    streetAddress: '',
    neighborhood: 'Barrio Lastarria',
    addressLocality: 'Santiago',
    addressRegion: 'Región Metropolitana',
    postalCode: '',
    addressCountry: 'CL',
    display: 'Barrio Lastarria, Santiago y Viña del Mar (presencial con cita previa) · Clases Online en vivo',
  },
  gbp: {
    ...rawBusiness.gbp,
    profileUrl: 'https://maps.google.com/maps?cid=8523049207091504730',
    mapsUri: 'https://maps.google.com/maps?cid=8523049207091504730',
    newReviewUri: 'https://search.google.com/local/writereview?placeid=ChIJ542CPnadX0URWibdxxj0R3Y',
    mapsEmbedUrl: 'https://maps.google.com/maps?cid=8523049207091504730&output=embed',
  },
  nap: {
    ...rawBusiness.nap,
    serviceAreas: [
      'Santiago',
      'Providencia',
      'Ñuñoa',
      'Las Condes',
      'Viña del Mar',
      'Chile',
      'Clases Online (Latinoamérica y España)',
    ],
  },
  knowsAbout: [
    'Método Barry Harris',
    'Improvisación de jazz',
    'Lenguaje bebop',
    'Guitarra jazz',
    'Armonía aplicada',
    'Escala sexta disminuida',
    'Entrenamiento auditivo',
    'Piano jazz y voicings',
    'Walking bass funcional',
  ],
} as const;

export type BusinessData = typeof business;
export default business;
