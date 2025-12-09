
import React, { useState } from 'react';
import { Plus, FileText, Trash2, Hash } from 'lucide-react';
import { Card, Button, InputGroup } from './UI';
import { Prices, Item, ItemFormState } from '../types';
import { FABRIC_ROLL_WIDTHS } from '../constants';

interface CalculatorProps {
  prices: Prices;
  items: Item[];
  onAddItem: (item: Item) => void;
  onRemoveItem: (id: number) => void;
  moneyFormatter: (val: number) => string;
}

export const Calculator: React.FC<CalculatorProps> = ({ prices, items, onAddItem, onRemoveItem, moneyFormatter }) => {
  const [form, setForm] = useState<ItemFormState>({
    ancho: 600, // mm
    alto: 1200, // mm
    cantidad: 1,
    tipo: 'fijo',
    color: 'BLANCO',
    linea: 'HERRERO'
  });

  const getProfilePrice = (linea: string, color: string): number => {
    const isHerrero = linea === 'HERRERO';
    
    // Determinar sufijo basado en color
    if (color === 'BLANCO') {
      return isHerrero ? prices.perfil_herrero_blanco : prices.perfil_modena_blanco;
    } else if (color === 'ANODIZADO') {
      return isHerrero ? prices.perfil_herrero_anodizado : prices.perfil_modena_anodizado;
    } else {
      // NEGRO o BRONCE (Categoría Color)
      return isHerrero ? prices.perfil_herrero_color : prices.perfil_modena_color;
    }
  };

  const getFabricRoll = (widthMm: number) => {
    // Buscar el rollo más pequeño que sea mayor o igual al ancho requerido
    const match = FABRIC_ROLL_WIDTHS.find(w => w >= widthMm);
    // Si el ancho es mayor al rollo más grande (2000), usamos el más grande y asumimos rotación o unión (lógica simple: devuelve max)
    return match || FABRIC_ROLL_WIDTHS[FABRIC_ROLL_WIDTHS.length - 1];
  };

  const calculateItemCost = (currentForm: ItemFormState) => {
    const { ancho, alto, cantidad, tipo, linea, color } = currentForm;
    
    // Dimensiones en metros
    const ancho_m = ancho / 1000;
    const alto_m = alto / 1000;
    
    // 1. Perfiles (Perímetro)
    // Fórmula: (Ancho + Alto) * 2 para el marco
    const perimetro_m = (ancho_m + alto_m) * 2;
    
    // Obtener precio de la barra específica
    const precio_barra = getProfilePrice(linea, color);

    // Costo perfil: (Perimetro / 6m) * PrecioBarraEspecífica
    const costo_perfil = (perimetro_m / 6) * precio_barra;

    // 2. Tela (Area + Selección de Rollo)
    const area_m2 = ancho_m * alto_m;
    const costo_tela = area_m2 * prices.tela_m2; // Costo base por m2 para presupuesto cliente

    // Datos para optimización de tela
    const rollo_elegido = getFabricRoll(ancho);
    // Calculamos largo necesario (Alto + Margen)
    const largo_tela_necesario_m = (alto + (prices.margen_tela_largo || 50)) / 1000; 

    // 3. Accesorios Fijos
    const costo_escuadras = 4 * prices.escuadra;
    // Lógica actualizada: 4 tornillos por cada escuadra (4 escuadras * 4 tornillos = 16 tornillos)
    const costo_tornillos = (4 * 4) * prices.tornillo; 
    
    // 4. Insumos Lineales (Cordón y Goma)
    // Cordón: Perimetral siempre
    const costo_cordon = perimetro_m * prices.cordon_m;
    
    // Goma: Según tipo
    let costo_goma = 0;
    if (tipo === 'corredizo') {
      // SOLO en laterales verticales (Alto * 2)
      costo_goma = (alto_m * 2) * prices.goma_m;
    } else {
      // Fijo: Asumimos 0 goma lateral, solo cordón
      costo_goma = 0; 
    }

    // 5. Accesorios Específicos Extra
    let costo_extra = 0;
    if (tipo === 'corredizo') {
      costo_extra += 2 * prices.ruedas;
    }

    // Costo Material Total Unitario
    const costo_material_unitario = costo_perfil + costo_tela + costo_escuadras + costo_tornillos + costo_cordon + costo_goma + costo_extra;
    
    // Precio Final Unitario con Ganancia
    const markup = 1 + (prices.indice_ganancia / 100);
    const precio_final_unitario = costo_material_unitario * markup;

    return {
      costo_material: costo_material_unitario,
      precio_unitario: precio_final_unitario,
      precio_total: precio_final_unitario * cantidad,
      detalles: {
        perimetro: perimetro_m,
        area: area_m2,
        rollo_ancho_elegido: rollo_elegido,
        metros_lineales_tela: largo_tela_necesario_m
      }
    };
  };

  const handleAddItem = () => {
    const calculation = calculateItemCost(form);
    const newItem: Item = {
      id: Date.now(),
      ...form,
      ...calculation
    };
    onAddItem(newItem);
  };

  const currentCalculation = calculateItemCost(form);
  const selectedRoll = getFabricRoll(form.ancho);

  return (
    <div className="space-y-6">
      {/* Formulario de Entrada */}
      <Card className="p-5 border-blue-100">
        <div className="flex items-center gap-2 mb-4 text-blue-800 border-b border-blue-100 pb-2">
          <FileText size={20} />
          <h2 className="font-bold">Nuevo Item</h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="col-span-2 md:col-span-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Tipo</label>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                  className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${form.tipo === 'fijo' ? 'bg-white shadow text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}
                  onClick={() => setForm({...form, tipo: 'fijo'})}
                >
                  Fijo
                </button>
                <button 
                  className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${form.tipo === 'corredizo' ? 'bg-white shadow text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}
                  onClick={() => setForm({...form, tipo: 'corredizo'})}
                >
                  Corredizo
                </button>
              </div>
            </div>
            
            <InputGroup label="Ancho (mm)" value={form.ancho} onChange={(v) => setForm({...form, ancho: v})} prefix="" />
            <InputGroup label="Alto (mm)" value={form.alto} onChange={(v) => setForm({...form, alto: v})} prefix="" />
            <InputGroup label="Cantidad" value={form.cantidad} onChange={(v) => setForm({...form, cantidad: v})} prefix="" />
            
            <div className="col-span-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Color</label>
              <select 
                value={form.color} 
                onChange={(e) => setForm({...form, color: e.target.value})}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-700 font-medium h-10"
              >
                <option value="BLANCO">Blanco</option>
                <option value="NEGRO">Negro</option>
                <option value="ANODIZADO">Anodizado Natural</option>
                <option value="BRONCE">Bronce</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1 block">Línea</label>
              <select 
                value={form.linea} 
                onChange={(e) => setForm({...form, linea: e.target.value})}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-700 font-medium h-10"
              >
                <option value="HERRERO">Herrero</option>
                <option value="MODENA">Modena</option>
              </select>
            </div>
        </div>
        
        {/* Info adicional dinámica */}
        <div className="mb-4 bg-slate-50 p-3 rounded-lg text-xs text-slate-500 flex justify-between items-center border border-slate-100">
           <div>
             <span className="font-semibold block text-slate-700">Tela Recomendada:</span>
             Rollo de {(selectedRoll / 1000).toFixed(2)}m
           </div>
           {form.tipo === 'corredizo' && (
             <div className="text-right">
               <span className="font-semibold block text-slate-700">Accesorios Incluidos:</span>
               2 Ruedas + Goma Lateral + Cordón
             </div>
           )}
           {form.tipo === 'fijo' && (
             <div className="text-right">
               <span className="font-semibold block text-slate-700">Accesorios:</span>
               Solo Cordón
             </div>
           )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-100 gap-4">
          <div className="text-sm bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
              <span className="text-slate-500">Unitario Estimado: </span>
              <span className="font-mono font-bold text-blue-600">{moneyFormatter(currentCalculation.precio_unitario)}</span>
          </div>
          <Button onClick={handleAddItem} icon={Plus} className="w-full sm:w-auto">Agregar</Button>
        </div>
      </Card>

      {/* Lista Previa (Últimos agregados) */}
      {items.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider pl-1">Items en Presupuesto ({items.length})</h3>
          {items.map((item, index) => (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center group relative overflow-hidden transition-all hover:shadow-md">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="flex items-center gap-1 bg-slate-100 text-slate-500 text-xs font-bold px-2 py-0.5 rounded border border-slate-200">
                       <Hash size={10} /> {index + 1}
                    </span>
                    <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded shadow-sm">{item.cantidad}x</span>
                    <span className="font-bold text-slate-800">{item.tipo === 'fijo' ? 'Fijo' : 'Corredizo'}</span>
                    <span className="text-xs uppercase font-bold text-slate-400 border border-slate-200 px-1.5 rounded bg-slate-50">{item.linea}</span>
                </div>
                <p className="text-sm text-slate-500 font-medium">
                  {item.ancho} x {item.alto} mm <span className="text-slate-300">|</span> {item.color}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                   Tela Rollo {(item.detalles.rollo_ancho_elegido / 1000).toFixed(2)}m
                </p>
              </div>
              <div className="text-right pl-4">
                <p className="font-bold text-lg text-slate-800">{moneyFormatter(item.precio_total)}</p>
                <button 
                  onClick={() => onRemoveItem(item.id)} 
                  className="text-red-500 hover:text-red-700 p-2 -mr-2 hover:bg-red-50 rounded-full transition-colors md:absolute md:top-2 md:right-2 md:opacity-0 md:group-hover:opacity-100"
                  aria-label="Eliminar item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))} 
        </div>
      )}
    </div>
  );
};
