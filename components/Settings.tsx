
import React from 'react';
import { Settings as SettingsIcon, RefreshCw, Ruler, Layers } from 'lucide-react';
import { Card, InputGroup, Button } from './UI';
import { Prices } from '../types';
import { DEFAULT_PRICES, FABRIC_ROLL_WIDTHS } from '../constants';

interface SettingsProps {
  prices: Prices;
  setPrices: (prices: Prices) => void;
}

export const Settings: React.FC<SettingsProps> = ({ prices, setPrices }) => {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6 text-slate-800 border-b border-slate-100 pb-4">
          <SettingsIcon size={20} />
          <h2 className="font-bold">Configuración de Costos y Técnica</h2>
        </div>

        <div className="space-y-6">
          
          {/* SECCIÓN TÉCNICA Y PERFILES */}
          <div className="bg-blue-50 p-5 rounded-lg border border-blue-100">
             
             {/* CONFIGURACIÓN TÉCNICA */}
             <div className="mb-6 pb-4 border-b border-blue-200">
               <h3 className="text-sm font-bold text-blue-800 mb-3 flex items-center gap-2">
                 <Ruler size={16} /> Parámetros de Corte y Tela
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <InputGroup 
                    label="Largo de Barra (mm)" 
                    value={prices.longitud_barra} 
                    onChange={(v) => setPrices({...prices, longitud_barra: v})} 
                    className="bg-white rounded-lg"
                  />
                  <InputGroup 
                    label="Espesor Sierra (mm)" 
                    value={prices.ancho_sierra} 
                    onChange={(v) => setPrices({...prices, ancho_sierra: v})} 
                    className="bg-white rounded-lg"
                  />
                  <InputGroup 
                    label="Margen Tela (mm)" 
                    value={prices.margen_tela_largo || 50} 
                    onChange={(v) => setPrices({...prices, margen_tela_largo: v})} 
                    className="bg-white rounded-lg"
                    prefix="+"
                  />
               </div>
               <div className="mt-3 text-xs text-blue-600 flex items-center gap-2">
                  <Layers size={14} />
                  <span>Rollos estándar configurados: {FABRIC_ROLL_WIDTHS.map(w => w/1000 + 'm').join(', ')}</span>
               </div>
             </div>

             <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-blue-800">Precios Barras Aluminio (x unidad)</h3>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* LÍNEA HERRERO */}
                <div className="space-y-3">
                   <h4 className="text-xs font-bold text-slate-500 uppercase border-b border-blue-200 pb-1 mb-2">Línea Herrero</h4>
                   <InputGroup 
                      label="Blanco" 
                      value={prices.perfil_herrero_blanco} 
                      onChange={(v) => setPrices({...prices, perfil_herrero_blanco: v})} 
                   />
                   <InputGroup 
                      label="Color (Negro/Bronce)" 
                      value={prices.perfil_herrero_color} 
                      onChange={(v) => setPrices({...prices, perfil_herrero_color: v})} 
                   />
                   <InputGroup 
                      label="Anodizado Natural" 
                      value={prices.perfil_herrero_anodizado} 
                      onChange={(v) => setPrices({...prices, perfil_herrero_anodizado: v})} 
                   />
                </div>

                {/* LÍNEA MODENA */}
                <div className="space-y-3">
                   <h4 className="text-xs font-bold text-slate-500 uppercase border-b border-blue-200 pb-1 mb-2">Línea Modena</h4>
                   <InputGroup 
                      label="Blanco" 
                      value={prices.perfil_modena_blanco} 
                      onChange={(v) => setPrices({...prices, perfil_modena_blanco: v})} 
                   />
                   <InputGroup 
                      label="Color (Negro/Bronce)" 
                      value={prices.perfil_modena_color} 
                      onChange={(v) => setPrices({...prices, perfil_modena_color: v})} 
                   />
                   <InputGroup 
                      label="Anodizado Natural" 
                      value={prices.perfil_modena_anodizado} 
                      onChange={(v) => setPrices({...prices, perfil_modena_anodizado: v})} 
                   />
                </div>
             </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
             <div className="mb-4 pb-2 border-b border-slate-200">
               <h3 className="text-sm font-bold text-slate-700">Configuración General</h3>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <InputGroup 
                  label="Ganancia Total (%)" 
                  value={prices.indice_ganancia} 
                  onChange={(v) => setPrices({...prices, indice_ganancia: v})} 
                  prefix="%"
               />
               <InputGroup 
                 label="Tela Mosquitera (m2)" 
                 value={prices.tela_m2} 
                 onChange={(v) => setPrices({...prices, tela_m2: v})} 
               />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase border-b border-slate-100 pb-1">Insumos Lineales</h4>
                <InputGroup label="Cordón (m)" value={prices.cordon_m} onChange={(v) => setPrices({...prices, cordon_m: v})} />
                <InputGroup label="Goma Lateral (m)" value={prices.goma_m} onChange={(v) => setPrices({...prices, goma_m: v})} />
            </div>
            
            <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase border-b border-slate-100 pb-1">Accesorios Unitarios</h4>
                <InputGroup label="Escuadras (u)" value={prices.escuadra} onChange={(v) => setPrices({...prices, escuadra: v})} />
                <InputGroup label="Tornillo (Unidad)" value={prices.tornillo} onChange={(v) => setPrices({...prices, tornillo: v})} />
                <InputGroup label="Ruedas (u)" value={prices.ruedas} onChange={(v) => setPrices({...prices, ruedas: v})} />
                <InputGroup label="Patín Base" value={prices.patin_base} onChange={(v) => setPrices({...prices, patin_base: v})} />
            </div>
          </div>
        </div>
        
        <div className="mt-8 flex justify-end border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={() => setPrices(DEFAULT_PRICES)} icon={RefreshCw}>Restaurar Defectos</Button>
        </div>
      </Card>
    </div>
  );
};
