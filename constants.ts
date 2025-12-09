
import { Prices } from './types';

// URL del Logo de la Empresa
// NOTA: Reemplaza esta URL con la ruta a tu imagen real (ej. subida a Supabase Storage o en public/)
export const APP_LOGO_URL = "https://placehold.co/300x80/transparent/1e3a8a?text=ARISTA+ESTUDIO&font=montserrat";

export const DEFAULT_PRICES: Prices = {
  // Accesorios e Insumos
  tela_m2: 8000,         
  patin_base: 500,
  ruedas: 2200,          
  cordon_m: 500,         
  goma_m: 7000,          
  escuadra: 400,         
  tornillo: 200,         
  patin_superior: 500,
  indice_ganancia: 60,

  // Configuración Técnica por defecto
  longitud_barra: 6000, // 6 metros
  ancho_sierra: 4,      // 4 mm de disco
  margen_tela_largo: 50, // 50mm extra de tela en el alto para trabajar cómodo

  // Perfiles Herrero (Barra 6m)
  perfil_herrero_blanco: 35000,
  perfil_herrero_color: 42000,    // Negro/Bronce suele ser más caro
  perfil_herrero_anodizado: 48000,

  // Perfiles Modena (Barra 6m) - Generalmente más caros y pesados
  perfil_modena_blanco: 55000,
  perfil_modena_color: 65000,
  perfil_modena_anodizado: 72000
};

// Medidas estándar de rollos de tela en milímetros
export const FABRIC_ROLL_WIDTHS = [800, 1000, 1200, 1500, 1800, 2000];
