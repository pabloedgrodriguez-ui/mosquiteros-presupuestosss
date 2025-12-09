
import React, { useRef } from 'react';
import { FileText, Save, Upload, User, Building, Trash2 } from 'lucide-react';
import { Card, Button } from './UI';
import { Item, TabType, QuoteInfo } from '../types';

interface QuoteProps {
  items: Item[];
  totalPresupuesto: number;
  setActiveTab: (tab: TabType) => void;
  moneyFormatter: (val: number) => string;
  quoteInfo: QuoteInfo;
  setQuoteInfo: (info: QuoteInfo) => void;
}

export const Quote: React.FC<QuoteProps> = ({ items, totalPresupuesto, setActiveTab, moneyFormatter, quoteInfo, setQuoteInfo }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setQuoteInfo({ ...quoteInfo, companyLogo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-8 print:shadow-none print:border-none print:p-0">
        
        {/* ENCABEZADO PERSONALIZABLE */}
        <div className="flex flex-col md:flex-row justify-between mb-8 border-b-2 border-slate-800 pb-6 gap-6">
          
          {/* LOGO AREA */}
          <div className="w-full md:w-1/3 flex flex-col justify-center items-start">
             <div className="relative group">
                {quoteInfo.companyLogo ? (
                  <div className="relative">
                     <img src={quoteInfo.companyLogo} alt="Logo Empresa" className="h-20 md:h-24 object-contain" />
                     <button 
                       onClick={() => setQuoteInfo({...quoteInfo, companyLogo: null})}
                       className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity print:hidden"
                     >
                       <Trash2 size={12} />
                     </button>
                  </div>
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-48 h-20 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:border-blue-400 hover:text-blue-500 transition-colors bg-slate-50 print:hidden"
                  >
                    <Upload size={20} />
                    <span className="text-xs font-semibold mt-1">Subir Logo (Img)</span>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/png, image/jpeg, image/jpg" 
                  className="hidden" 
                />
             </div>
             
             {/* COMPANY NAME INPUT */}
             <div className="mt-2 w-full">
               <div className="flex items-center gap-2 print:hidden mb-1">
                  <Building size={12} className="text-slate-400" />
                  <span className="text-[10px] uppercase font-bold text-slate-400">Nombre de tu Empresa</span>
               </div>
               <input 
                 type="text" 
                 placeholder="NOMBRE DE TU EMPRESA" 
                 value={quoteInfo.companyName}
                 onChange={(e) => setQuoteInfo({...quoteInfo, companyName: e.target.value})}
                 className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-blue-500 outline-none font-bold text-lg text-slate-800 placeholder-slate-300 py-1 print:border-none print:text-xl print:p-0 uppercase"
               />
             </div>
          </div>

          {/* DOCUMENT INFO */}
          <div className="w-full md:w-1/3 text-right flex flex-col items-end justify-center">
             <h2 className="text-3xl font-bold text-slate-800 uppercase tracking-widest">Presupuesto</h2>
             <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 mt-2 print:bg-transparent print:border-none print:p-0 print:mt-0 print:text-right">
                <p className="text-xs text-slate-400 uppercase font-bold">Fecha de Emisión</p>
                <p className="text-slate-800 font-mono font-medium">{new Date().toLocaleDateString()}</p>
             </div>
          </div>
        </div>

        {/* CLIENT INFO SECTION */}
        <div className="mb-8 bg-slate-50 p-4 rounded-xl border border-slate-100 print:bg-transparent print:border-slate-200 print:rounded-none">
           <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-1 print:hidden">
                 <User size={14} className="text-blue-500" />
                 <span className="text-xs font-bold text-slate-400 uppercase">Datos del Cliente</span>
              </div>
              <div className="flex items-center gap-2">
                 <span className="text-sm font-bold text-slate-600 w-16 hidden print:block">Cliente:</span>
                 <input 
                    type="text" 
                    placeholder="Nombre del Cliente..." 
                    value={quoteInfo.clientName}
                    onChange={(e) => setQuoteInfo({...quoteInfo, clientName: e.target.value})}
                    className="flex-1 bg-white border border-slate-200 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-slate-800 font-medium placeholder-slate-300 print:bg-transparent print:border-none print:px-0 print:py-0 print:font-bold print:text-lg"
                 />
              </div>
           </div>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <FileText size={48} className="mx-auto mb-2 opacity-20" />
            <p>No hay items en el presupuesto actual.</p>
            <button onClick={() => setActiveTab('calculator')} className="text-blue-600 font-bold hover:underline mt-2">Ir a Calcular</button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-3 font-bold text-slate-700 pl-2">Cant.</th>
                    <th className="py-3 font-bold text-slate-700">Descripción</th>
                    <th className="py-3 font-bold text-slate-700">Medidas</th>
                    <th className="py-3 font-bold text-slate-700 text-right">Unitario</th>
                    <th className="py-3 font-bold text-slate-700 text-right pr-2">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors print:hover:bg-transparent">
                      <td className="py-3 font-bold text-slate-700 pl-2">{item.cantidad}</td>
                      <td className="py-3">
                        <span className="block font-bold text-slate-800">Mosquitero {item.tipo === 'fijo' ? 'Fijo' : 'Corredizo'}</span>
                        <span className="text-xs text-slate-500 uppercase">{item.linea} - {item.color}</span>
                      </td>
                      <td className="py-3 text-slate-600">{item.ancho} x {item.alto} mm</td>
                      <td className="py-3 text-right font-mono text-slate-600">{moneyFormatter(item.precio_unitario)}</td>
                      <td className="py-3 text-right font-mono font-bold text-slate-800 pr-2">{moneyFormatter(item.precio_total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-800">
                    <td colSpan={4} className="py-6 text-right font-bold text-slate-600 uppercase text-lg">Total Final</td>
                    <td className="py-6 text-right font-bold text-3xl text-slate-900 pr-2">{moneyFormatter(totalPresupuesto)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="mt-10 bg-slate-50 p-4 rounded-lg text-xs text-slate-500 text-center border border-slate-100 print:bg-transparent print:border-slate-200">
              <p>Presupuesto válido por 15 días. Sujeto a disponibilidad de stock y cambios en lista de precios.</p>
            </div>
            
            <div className="mt-6 flex justify-center print:hidden">
              <Button onClick={() => window.print()} variant="primary" icon={Save}>Imprimir / Guardar PDF</Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};
