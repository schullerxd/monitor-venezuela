export interface Source {
  name: string;
  url: string;
  /** oficial | prensa | análisis | mercado | parte interesada */
  type: string;
}

/** Todo dato publicado lleva fuentes y fecha: si faltan en el JSON, la compilación falla. */
export interface Traceable {
  sources: Source[];
  updatedAt: string;
}

/** Foto de licencia libre guardada en public/fotos/. El crédito es obligatorio. */
export interface Photo {
  /** Nombre del archivo en public/fotos/. */
  file: string;
  width: number;
  height: number;
  /** Descripción para quien no ve la imagen. */
  alt: string;
  /** Qué muestra y de cuándo es. */
  caption: string;
  /** true si no es del hecho que ilustra. */
  archive: boolean;
  author: string;
  license: string;
  /** Página original, con los datos de licencia. */
  url: string;
}

export interface TimelineEvent extends Traceable {
  id: string;
  /** AAAA-MM-DD, o AAAA-MM si no se conoce el día. */
  date: string;
  category: string;
  title: string;
  summary: string;
  image?: Photo;
}

export interface PoliticsData {
  updatedAt: string;
  summary: string;
  actors: (Traceable & { id: string; name: string; holder: string; status: string; summary: string })[];
  diplomacy: (Traceable & { id: string; counterpart: string; status: string; summary: string })[];
  timeline: TimelineEvent[];
}

export interface DebtChartData extends Traceable {
  id: string;
  label: string;
  note: string;
  /** Miles de millones de USD. */
  items: { name: string; value: number }[];
}

export interface DebtData {
  updatedAt: string;
  summary: string;
  indicators: (Traceable & { id: string; label: string; value: string; note: string })[];
  charts: DebtChartData[];
  bonds: (Traceable & { id: string; name: string; amount: string; status: string; summary: string })[];
  legal: (Traceable & { id: string; name: string; court: string; status: string; summary: string })[];
}

export interface Market {
  id: string;
  question: string;
  event: string;
  yes: number;
  no: number;
  volumeUsd: number;
  endDate: string | null;
  url: string;
}

export interface PolymarketData {
  updatedAt: string | null;
  source: Source;
  markets: Market[];
}

export interface UsRelationsData {
  updatedAt: string;
  summary: string;
  sanctions: (Traceable & { id: string; name: string; status: string; summary: string })[];
  licenses: (Traceable & { number: string; issuedAt: string; title: string; summary: string; sector: string })[];
  timeline: TimelineEvent[];
}

/** Acción reciente más agresiva de un país. Los países se identifican por su código ISO numérico. */
export interface WorldCountry extends Traceable {
  id: string;
  region: string;
  /** Uso de la fuerza | Presión militar | Presión económica | Presión diplomática | Represión interna */
  type: string;
  /** AAAA-MM-DD, o AAAA-MM si no se conoce el día. */
  date: string;
  title: string;
  summary: string;
  /** false si no está confirmado quién lo hizo: se resalta el país, sin líneas hacia los afectados. */
  attributed: boolean;
  affected: { country: string; how: string }[];
  /** inferred: true si es una deducción propia y no lo afirma una fuente. */
  beneficiaries: { country: string; why: string; inferred: boolean }[];
}

export interface WorldData {
  updatedAt: string;
  summary: string;
  names: Record<string, string>;
  countries: WorldCountry[];
}
