

export interface Prices {
  // Insumos y Accesorios Generales
  tela_m2: number;
  patin_base: number;
  ruedas: number;
  cordon_m: number;
  goma_m: number;
  escuadra: number;
  tornillo: number;
  patin_superior: number;
  indice_ganancia: number;

  // Configuración Técnica
  longitud_barra: number; // Largo de la barra (mm)
  ancho_sierra: number;   // Desperdicio por corte (mm)
  margen_tela_largo: number; // Margen extra de tela al cortar el alto (mm)

  // Precios Perfiles (Barra 6m)
  // Herrero
  perfil_herrero_blanco: number;
  perfil_herrero_color: number; // Negro / Bronce
  perfil_herrero_anodizado: number;

  // Modena
  perfil_modena_blanco: number;
  perfil_modena_color: number; // Negro / Bronce
  perfil_modena_anodizado: number;
}

export interface QuoteInfo {
  clientName: string;
  companyName: string;
  companyLogo: string | null; // Base64 url
}

export type MosquitoNetType = 'fijo' | 'corredizo';

export interface ItemFormState {
  ancho: number;
  alto: number;
  cantidad: number;
  tipo: MosquitoNetType;
  color: string;
  linea: string;
}

export interface Item extends ItemFormState {
  id: number;
  costo_material: number;
  precio_unitario: number;
  precio_total: number;
  detalles: {
    perimetro: number;
    area: number;
    rollo_ancho_elegido: number; // El ancho del rollo seleccionado (0.8, 1.0, etc)
    metros_lineales_tela: number; // Cuánto se usa del rollo (alto)
  };
}

export interface DatabaseQuote {
  id: number;
  created_at: string;
  client_name: string;
  total_price: number;
  items_json: Item[]; // Supabase devuelve JSONB como el tipo correspondiente en JS
  quote_info_json: QuoteInfo;
}

export type TabType = 'calculator' | 'settings' | 'quote' | 'optimization' | 'materials' | 'history';