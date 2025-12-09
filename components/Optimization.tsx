
import React, { useMemo } from 'react';
import { Scissors, LayoutGrid, Ruler, Save, Layers } from 'lucide-react';
import { Card, Button } from './UI';
import { Item, Prices } from '../types';

interface OptimizationProps {
  items: Item[];
  prices: Prices;
}

interface Cut {
  length: number;
  label: string; // ej: "#1 A" (Item 1 Ancho)
  originalItemIndex: number;
}

interface Bar {
  id: number;
  cuts: Cut[];
  remaining: number;
}

interface OptimizationGroup {
  materialName: string;
  bars: Bar[];
  efficiency: number;
  totalUsed: number;
  totalWaste: number;
}

interface FabricGroup {
  rollWidth: number;
  totalLinearMeters: number;
  items: { id: string, height: number, quantity: number }[];
}

export const Optimization: React.FC<OptimizationProps> = ({ items, prices }) => {
  
  // Extraer configuración de precios
  const BAR_LENGTH = prices.longitud_barra || 6000;
  const CUT_WIDTH = prices.ancho_sierra || 4;

  const { aluminumGroups, fabricGroups } = useMemo(() => {
    // --- ALUMINIO ---
    const groupedItems: Record<string, Cut[]> = {};

    items.forEach((item, index) => {
      const materialKey = `${item.linea} - ${item.color}`;
      if (!groupedItems[materialKey]) {
        groupedItems[materialKey] = [];
      }
      
      const itemId = `#${index + 1}`; 

      for (let i = 0; i < item.cantidad; i++) {
        // Cortes Ancho
        groupedItems[materialKey].push({ 
          length: item.ancho, 
          label: `${itemId} Ancho`,
          originalItemIndex: index
        });
        groupedItems[materialKey].push({ 
          length: item.ancho, 
          label: `${itemId} Ancho`,
          originalItemIndex: index
        });
        
        // Cortes Alto
        groupedItems[materialKey].push({ 
          length: item.alto, 
          label: `${itemId} Alto`,
          originalItemIndex: index
        });
        groupedItems[materialKey].push({ 
          length: item.alto, 
          label: `${itemId} Alto`,
          originalItemIndex: index
        });
      }
    });

    const aluResults: OptimizationGroup[] = [];
    Object.entries(groupedItems).forEach(([materialName, allCuts]) => {
      allCuts.sort((a, b) => b.length - a.length);

      const bars: Bar[] = [];
      allCuts.forEach(cut => {
        const requiredSpace = cut.length + CUT_WIDTH;
        let placed = false;
        for (let bar of bars) {
          if (bar.remaining >= requiredSpace) {
            bar.cuts.push(cut);
            bar.remaining -= requiredSpace;
            placed = true;
            break;
          }
        }
        if (!placed) {
          bars.push({
            id: bars.length + 1,
            cuts: [cut],
            remaining: BAR_LENGTH - requiredSpace
          });
        }
      });
      const totalUsed = bars.length * BAR_LENGTH;
      const totalWaste = bars.reduce((acc, bar) => acc + bar.remaining, 0);
      const efficiency = totalUsed > 0 ? ((totalUsed - totalWaste) / totalUsed) * 100 : 0;
      aluResults.push({ materialName, bars, efficiency, totalUsed, totalWaste });
    });

    // --- TELA ---
    const fabGroupsMap: Record<number, FabricGroup> = {};
    items.forEach((item, index) => {
      const rollW = item.detalles.rollo_ancho_elegido;
      if (!fabGroupsMap[rollW]) {
        fabGroupsMap[rollW] = { rollWidth: rollW, totalLinearMeters: 0, items: [] };
      }
      
      // Metros lineales = Alto del item + Margen configuración
      const linearPerUnit = item.detalles.metros_lineales_tela; 
      const totalForThisItem = linearPerUnit * item.cantidad;

      fabGroupsMap[rollW].totalLinearMeters += totalForThisItem;
      fabGroupsMap[rollW].items.push({
        id: `#${index + 1}`,
        height: item.alto,
        quantity: item.cantidad
      });
    });

    return { 
      aluminumGroups: aluResults, 
      fabricGroups: Object.values(fabGroupsMap).sort((a, b) => a.rollWidth - b.rollWidth)
    };
  }, [items, BAR_LENGTH, CUT_WIDTH, prices.margen_tela_largo]);

  if (items.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400">
        <LayoutGrid size={48} className="mx-auto mb-2 opacity-20" />
        <p>Agrega items al presupuesto para calcular los cortes.</p>
      </div>
    );
  }

  const totalBars = aluminumGroups.reduce((acc, g) => acc + g.bars.length, 0);

  return (
    <div className="space-y-8">
      {/* SECCIÓN ALUMINIO */}
      <Card className="p-6 border-indigo-100 print:shadow-none print:border-none print:p-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-indigo-100 pb-4 gap-4 print:border-slate-300">
          <div className="flex items-center gap-2 text-indigo-900 print:text-black">
            <Scissors size={20} />
            <h2 className="font-bold text-xl">Cortes de Aluminio</h2>
          </div>
          <div className="flex items-center gap-4 text-xs">
             <div className="flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-1 rounded print:bg-transparent print:text-slate-700">
               <Ruler size={14} />
               <span>Barra: <strong>{BAR_LENGTH}mm</strong></span>
             </div>
             <div className="flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-1 rounded print:bg-transparent print:text-slate-700">
               <Scissors size={14} />
               <span>Disco: <strong>{CUT_WIDTH}mm</strong></span>
             </div>
             <div className="bg-indigo-600 text-white px-3 py-1 rounded-full font-bold shadow-sm print:bg-slate-800 print:text-white print:border print:border-slate-800">
               Total Barras: {totalBars}
             </div>
          </div>
        </div>

        {aluminumGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="mb-10 last:mb-0 print:break-inside-avoid">
             <div className="flex items-center gap-3 mb-4 bg-slate-100 p-3 rounded-lg border-l-4 border-blue-500 print:bg-slate-50 print:border-slate-600">
                <h3 className="font-bold text-slate-800 uppercase tracking-wide">{group.materialName}</h3>
                <span className="text-xs font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-500 print:border-slate-400">
                   {group.bars.length} Barra{group.bars.length !== 1 ? 's' : ''}
                </span>
                <span className="text-xs ml-auto font-medium text-emerald-600 print:text-slate-700">
                   Uso: {group.efficiency.toFixed(1)}%
                </span>
             </div>

             <div className="space-y-4">
                {group.bars.map((bar) => (
                  <div key={bar.id} className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm print:shadow-none print:border-slate-300 print:break-inside-avoid">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-slate-600 text-sm">Barra #{bar.id}</span>
                      <span className="text-xs font-mono text-slate-400 print:text-slate-600">Sobran: {bar.remaining}mm</span>
                    </div>
                    
                    {/* Visual Bar Representation */}
                    <div className="flex w-full h-12 bg-slate-100 rounded-md overflow-hidden relative mb-3 ring-1 ring-slate-200 print:ring-slate-400 print:bg-slate-100 print:h-10">
                      {bar.cuts.map((cut, idx) => {
                        const widthPercent = (cut.length / BAR_LENGTH) * 100;
                        return (
                          <div 
                            key={idx}
                            style={{ width: `${widthPercent}%` }}
                            className="h-full bg-blue-500 border-r border-white/50 flex flex-col items-center justify-center text-white font-bold relative group hover:bg-blue-600 transition-colors cursor-help overflow-hidden print:bg-slate-700 print:text-white print:border-white"
                          >
                            <span className="text-[10px] leading-tight opacity-80 whitespace-nowrap">{cut.label}</span>
                            <span className="text-xs truncate px-1">{cut.length}</span>
                          </div>
                        );
                      })}
                      <div className="flex-1 h-full bg-stripes-gray opacity-20 print:opacity-40"></div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {bar.cuts.map((cut, idx) => (
                        <div key={idx} className="flex items-center px-2 py-1 rounded bg-slate-50 border border-slate-200 print:border-slate-300">
                            <span className="text-[10px] font-bold text-blue-600 mr-1.5 print:text-slate-800">{cut.label}:</span>
                            <span className="text-xs font-mono font-medium text-slate-600 print:text-slate-800">{cut.length}mm</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
             </div>
          </div>
        ))}
      </Card>

      {/* SECCIÓN TELA */}
      <Card className="p-6 border-emerald-100 print:shadow-none print:border-none print:p-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-emerald-100 pb-4 gap-4 print:border-slate-300">
          <div className="flex items-center gap-2 text-emerald-900 print:text-black">
            <Layers size={20} />
            <h2 className="font-bold text-xl">Compras de Tela</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {fabricGroups.map((group) => (
             <div key={group.rollWidth} className="bg-emerald-50 rounded-xl border border-emerald-100 p-4 print:bg-transparent print:border-slate-300 print:break-inside-avoid">
                <div className="flex justify-between items-center mb-3 pb-2 border-b border-emerald-200 print:border-slate-300">
                   <h3 className="font-bold text-emerald-900 print:text-black">Rollo {group.rollWidth / 1000} mts</h3>
                   <span className="bg-white text-emerald-700 font-mono font-bold px-3 py-1 rounded border border-emerald-200 print:border-slate-400 print:text-black">
                      Comprar: {group.totalLinearMeters.toFixed(2)} m
                   </span>
                </div>
                <div className="text-xs text-emerald-800 space-y-1 print:text-slate-600">
                   {group.items.map((item, idx) => (
                     <div key={idx} className="flex justify-between">
                        <span>Mosquitero {item.id} ({item.quantity}u)</span>
                        <span className="font-mono">Alto: {item.height}mm</span>
                     </div>
                   ))}
                </div>
                <div className="mt-3 pt-2 border-t border-emerald-200 text-[10px] text-emerald-600 text-center italic print:border-slate-200 print:text-slate-500">
                   Incluye margen de seguridad configurado.
                </div>
             </div>
           ))}
        </div>
      </Card>
      
      <div className="mt-8 pt-4 border-t border-slate-100 text-xs text-slate-400 print:text-slate-500">
          * Se descuentan {CUT_WIDTH}mm automáticos por cada corte de aluminio. <br/>
          * Los cálculos de tela incluyen un margen de seguridad vertical.
      </div>
      
      <div className="mt-6 flex justify-center print:hidden">
          <Button onClick={() => window.print()} variant="primary" icon={Save}>Imprimir PDF</Button>
      </div>
      
      <style>{`
        .bg-stripes-gray {
          background-image: linear-gradient(45deg, #000000 25%, transparent 25%, transparent 50%, #000000 50%, #000000 75%, transparent 75%, transparent);
          background-size: 8px 8px;
        }
      `}</style>
    </div>
  );
};
