
import React, { useMemo } from 'react';
import { ShoppingCart, Package, Layers, PenTool, Save } from 'lucide-react';
import { Card, Button } from './UI';
import { Item, Prices } from '../types';

interface MaterialsProps {
  items: Item[];
  prices: Prices;
}

export const Materials: React.FC<MaterialsProps> = ({ items, prices }) => {
  
  const materials = useMemo(() => {
    // 1. CALCULAR BARRAS (Usando lógica de bin-packing simplificada para contar barras necesarias)
    const BAR_LENGTH = prices.longitud_barra || 6000;
    const CUT_WIDTH = prices.ancho_sierra || 4;
    
    // Agrupar cortes por tipo de perfil
    const cutsByProfile: Record<string, number[]> = {};
    
    items.forEach(item => {
        const key = `${item.linea} ${item.color}`;
        if (!cutsByProfile[key]) cutsByProfile[key] = [];
        
        for (let i = 0; i < item.cantidad; i++) {
            // 2 anchos + 2 altos por item
            cutsByProfile[key].push(item.ancho);
            cutsByProfile[key].push(item.ancho);
            cutsByProfile[key].push(item.alto);
            cutsByProfile[key].push(item.alto);
        }
    });

    // Calcular barras necesarias por perfil
    const profileSummary = Object.entries(cutsByProfile).map(([name, cuts]) => {
        // Algoritmo First Fit Decreasing
        const sortedCuts = [...cuts].sort((a, b) => b - a);
        const bars: number[] = []; // Array de espacio restante en cada barra

        sortedCuts.forEach(cutLen => {
            const needed = cutLen + CUT_WIDTH;
            let placed = false;
            for (let i = 0; i < bars.length; i++) {
                if (bars[i] >= needed) {
                    bars[i] -= needed;
                    placed = true;
                    break;
                }
            }
            if (!placed) {
                bars.push(BAR_LENGTH - needed);
            }
        });

        return {
            name,
            count: bars.length,
            totalMeters: cuts.reduce((a, b) => a + b, 0) / 1000
        };
    });

    // 2. CALCULAR TELAS
    const fabricSummary: Record<number, number> = {};
    items.forEach(item => {
        const roll = item.detalles.rollo_ancho_elegido;
        const linearMeters = item.detalles.metros_lineales_tela * item.cantidad;
        fabricSummary[roll] = (fabricSummary[roll] || 0) + linearMeters;
    });

    // 3. CALCULAR ACCESORIOS
    let totalEscuadras = 0;
    let totalTornillos = 0;
    let totalRuedas = 0;
    let totalCordon = 0;
    let totalGoma = 0;

    items.forEach(item => {
        // Escuadras: 4 por item
        totalEscuadras += 4 * item.cantidad;
        // Tornillos: 16 por item (4 escuadras * 4 tornillos)
        totalTornillos += (4 * 4) * item.cantidad;
        // Ruedas: 2 solo si es corredizo
        if (item.tipo === 'corredizo') {
            totalRuedas += 2 * item.cantidad;
        }
        // Cordón: Perímetro total
        totalCordon += item.detalles.perimetro * item.cantidad;
        
        // Goma: Según lógica (corredizo = laterales, fijo = 0 asumido en calc anterior, pero chequeamos)
        // Replicamos la lógica del calculador para consistencia
        if (item.tipo === 'corredizo') {
             totalGoma += ((item.alto / 1000) * 2) * item.cantidad;
        }
    });

    return {
        profiles: profileSummary,
        fabrics: Object.entries(fabricSummary).map(([width, total]) => ({ width: Number(width), total })),
        accessories: {
            escuadras: totalEscuadras,
            tornillos: totalTornillos,
            ruedas: totalRuedas,
            cordon: totalCordon,
            goma: totalGoma
        }
    };
  }, [items, prices]);

  if (items.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400">
        <ShoppingCart size={48} className="mx-auto mb-2 opacity-20" />
        <p>No hay items para generar lista de materiales.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-8 print:shadow-none print:border-none print:p-0">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b-2 border-slate-800 pb-6 gap-4">
          <div>
              <h2 className="text-3xl font-bold text-slate-800 uppercase tracking-widest">Lista de Materiales</h2>
              <p className="text-slate-500 mt-1 font-medium">Orden de Compra Consolidada</p>
          </div>
          <div className="text-right bg-slate-50 p-3 rounded-lg border border-slate-100 print:bg-transparent print:border-none">
            <p className="text-xs text-slate-400 uppercase font-bold">Fecha</p>
            <p className="text-slate-800 font-mono font-medium">{new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="space-y-8">
            {/* PERFILES DE ALUMINIO */}
            <section className="print:break-inside-avoid">
                <div className="flex items-center gap-2 mb-4 text-blue-800 border-b border-blue-100 pb-2">
                    <Package size={20} />
                    <h3 className="font-bold text-lg">Perfiles de Aluminio (Barras 6m)</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {materials.profiles.map((prof, idx) => (
                        <div key={idx} className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex justify-between items-center print:border-slate-300 print:bg-slate-50">
                            <div>
                                <p className="font-bold text-slate-800 uppercase">{prof.name}</p>
                                <p className="text-xs text-slate-500">Consumo real: {prof.totalMeters.toFixed(2)} mts</p>
                            </div>
                            <div className="text-right">
                                <span className="block text-2xl font-bold text-blue-700 print:text-black">{prof.count}</span>
                                <span className="text-[10px] uppercase font-bold text-blue-400">Barras</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* TELAS */}
            <section className="print:break-inside-avoid">
                <div className="flex items-center gap-2 mb-4 text-emerald-800 border-b border-emerald-100 pb-2">
                    <Layers size={20} />
                    <h3 className="font-bold text-lg">Tela Mosquitera</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-emerald-50 text-emerald-800 print:bg-slate-100 print:text-black">
                            <tr>
                                <th className="py-2 px-3 rounded-l-lg">Ancho de Rollo</th>
                                <th className="py-2 px-3 text-right rounded-r-lg">Cantidad a Comprar</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {materials.fabrics.map((fab, idx) => (
                                <tr key={idx}>
                                    <td className="py-3 px-3 font-medium text-slate-700">Rollo {fab.width / 1000} mts</td>
                                    <td className="py-3 px-3 text-right font-bold text-emerald-600 print:text-black">{fab.total.toFixed(2)} mts lineales</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* ACCESORIOS */}
            <section className="print:break-inside-avoid">
                <div className="flex items-center gap-2 mb-4 text-orange-800 border-b border-orange-100 pb-2">
                    <PenTool size={20} />
                    <h3 className="font-bold text-lg">Accesorios e Insumos</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-100 print:bg-slate-50 print:border-slate-300">
                        <span className="text-xs text-orange-600 uppercase font-bold block mb-1 print:text-slate-500">Escuadras</span>
                        <span className="text-xl font-bold text-slate-800">{materials.accessories.escuadras} <span className="text-sm font-normal text-slate-500">unid.</span></span>
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-100 print:bg-slate-50 print:border-slate-300">
                        <span className="text-xs text-orange-600 uppercase font-bold block mb-1 print:text-slate-500">Tornillos</span>
                        <span className="text-xl font-bold text-slate-800">{materials.accessories.tornillos} <span className="text-sm font-normal text-slate-500">unid.</span></span>
                    </div>
                    {materials.accessories.ruedas > 0 && (
                        <div className="bg-orange-50 p-3 rounded-lg border border-orange-100 print:bg-slate-50 print:border-slate-300">
                            <span className="text-xs text-orange-600 uppercase font-bold block mb-1 print:text-slate-500">Ruedas</span>
                            <span className="text-xl font-bold text-slate-800">{materials.accessories.ruedas} <span className="text-sm font-normal text-slate-500">unid.</span></span>
                        </div>
                    )}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 print:bg-slate-50 print:border-slate-300">
                        <span className="text-xs text-slate-500 uppercase font-bold block mb-1">Cordón</span>
                        <span className="text-xl font-bold text-slate-800">{materials.accessories.cordon.toFixed(1)} <span className="text-sm font-normal text-slate-500">mts</span></span>
                    </div>
                    {materials.accessories.goma > 0 && (
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 print:bg-slate-50 print:border-slate-300">
                            <span className="text-xs text-slate-500 uppercase font-bold block mb-1">Goma Lateral</span>
                            <span className="text-xl font-bold text-slate-800">{materials.accessories.goma.toFixed(1)} <span className="text-sm font-normal text-slate-500">mts</span></span>
                        </div>
                    )}
                </div>
            </section>
        </div>

        <div className="mt-8 flex justify-center print:hidden">
            <Button onClick={() => window.print()} variant="primary" icon={Save}>Imprimir Lista</Button>
        </div>
      </Card>
    </div>
  );
};
