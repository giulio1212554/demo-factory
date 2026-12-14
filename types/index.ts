export type Categoria = "ristorante" | "palestra" | "dentista" | "estetico";

export type StatoDemo =
  | "bozza"
  | "inviata"
  | "aperta"
  | "lead_caldo"
  | "risposto"
  | "scaduta";

export interface PlaceData {
  nome: string;
  indirizzo?: string;
  telefono?: string;
  sito_web?: string;
  orari?: string[];
  valutazione?: number;
  numero_recensioni?: number;
  foto?: string[];
  recensioni?: {
    autore: string;
    testo: string;
    rating: number;
    data?: string;
  }[];
  servizi?: string[];
  place_id?: string;
  maps_url?: string;
  lat?: number;
  lng?: number;
}

export interface Demo {
  id: string;
  slug: string;
  nome: string;
  categoria: Categoria;
  dati: PlaceData;
  template: string;
  stato: StatoDemo;
  expires_at: string;
  created_at: string;
  updated_at?: string;
  user_id?: string;
  visite_count?: number;
}

export interface Visit {
  id: string;
  demo_id: string;
  started_at: string;
  duration?: number;
  user_agent?: string;
}

export interface Message {
  id: string;
  demo_id: string;
  testo: string;
  inviato_at?: string;
  created_at: string;
}
