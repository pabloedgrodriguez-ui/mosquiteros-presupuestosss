
import React, { useState, useEffect } from 'react';
import { Calculator as CalculatorIcon, Settings, FileText, Scissors, Package, History, LogOut, Save, Loader } from 'lucide-react';
import { DEFAULT_PRICES, APP_LOGO_URL } from './constants';
import { Prices, Item, TabType, QuoteInfo, DatabaseQuote } from './types';
import { Calculator } from './components/Calculator';
import { Settings as SettingsView } from './components/Settings';
import { Quote } from './components/Quote';
import { Optimization } from './components/Optimization';
import { Materials } from './components/Materials';
import { Auth } from './components/Auth';
import { supabase } from './supabaseClient';
import { Card, Button } from './components/UI';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Estados de la aplicación
  const [activeTab, setActiveTab] = useState<TabType>('calculator');
  const [prices, setPrices] = useState<Prices>(DEFAULT_PRICES);
  const [items, setItems] = useState<Item[]>([]);
  
  // Historial y Base de Datos
  const [history, setHistory] = useState<DatabaseQuote[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [savingQuote, setSavingQuote] = useState(false);
  
  const [quoteInfo, setQuoteInfo] = useState<QuoteInfo>({
    clientName: '',
    companyName: '',
    companyLogo: null
  });

  // --- EFECTOS DE SESIÓN ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // --- EFECTOS DE CARGA DE DATOS ---
  useEffect(() => {
    if (session && activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab, session]);

  const fetchHistory = async () => {
    if (!session) return;
    setLoadingHistory(true);
    const { data, error } = await supabase
      .from('quotes')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setHistory(data as DatabaseQuote[]);
    } else {
      console.error("Error fetching history:", error);
    }
    setLoadingHistory(false);
  };

  const handleSaveToCloud = async () => {
    if (!session || items.length === 0) return;
    setSavingQuote(true);

    const totalPresupuesto = items.reduce((sum, item) => sum + item.precio_total, 0);

    const { error } = await supabase.from('quotes').insert({
      user_id: session.user.id,
      client_name: quoteInfo.clientName || 'Cliente Sin Nombre',
      company_name: quoteInfo.companyName,
      total_price: totalPresupuesto,
      items_json: items,
      quote_info_json: quoteInfo
    });

    setSavingQuote(false);

    if (!error) {
      alert('Presupuesto guardado en la nube correctamente.');
      setActiveTab('history');
    } else {
      alert('Error al guardar: ' + error.message);
    }
  };

  const handleLoadFromHistory = (quote: DatabaseQuote) => {
    if (confirm('¿Cargar este presupuesto? Se reemplazará lo que tienes actualmente en pantalla.')) {
      setItems(quote.items_json);
      setQuoteInfo(quote.quote_info_json);
      setActiveTab('quote');
    }
  };

  const handleDeleteHistory = async (id: number) => {
    if (confirm('¿Eliminar este presupuesto del historial?')) {
      const { error } = await supabase.from('quotes').delete().eq('id', id);
      if (!error) {
        fetchHistory();
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // --- MANEJO DE ITEMS LOCAL ---
  const handleAddItem = (newItem: Item) => {
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id: number) => {
    setItems(items.filter(i => i.id !== id));
  };

  const totalPresupuesto = items.reduce((sum, item) => sum + item.precio_total, 0);

  const moneyFormatter = (val: number) => 
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }).format(val);

  const NavItem = ({ id, icon: Icon, label, mobile = false }: { id: TabType, icon: any, label: string, mobile?: boolean }) => {
    const isActive = activeTab === id;
    
    if (mobile) {
      return (
        <button 
          onClick={() => setActiveTab(id)} 
          className={`flex flex-col items-center p-2 rounded-lg transition-colors w-16 ${isActive ? 'text-blue-600 bg-blue-50' : 'text-slate-400'}`}
        >
          <Icon size={20} />
          <span className="text-[10px] font-bold mt-1 truncate w-full text-center">{label}</span>
        </button>
      );
    }

    return (
      <button 
        onClick={() => setActiveTab(id)} 
        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all shadow-sm text-left w-full ${isActive ? 'bg-blue-600 text-white shadow-blue-200 translate-x-2' : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}
      >
        <Icon size={20} /> {label}
        {id === 'quote' && items.length > 0 && <span className="ml-auto bg-white/20 text-xs py-0.5 px-2 rounded-full">{items.length}</span>}
      </button>
    );
  };

  // RENDER CONDICIONAL: LOGIN vs APP
  if (loadingSession) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-400">Cargando...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-24 md:pb-0 flex flex-col print:bg-white print:pb-0">
      
      {/* HEADER */}
      <header className="bg-white text-slate-800 p-4 shadow-md sticky top-0 z-50 print:hidden flex-shrink-0 border-b border-slate-200">
        <div className="max-w-6xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-2">
            {/* LOGO EMPRESA */}
            <img 
              src={APP_LOGO_URL} 
              alt="ARISTA ESTUDIO" 
              className="h-10 md:h-12 object-contain" 
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
               <p className="text-xs text-slate-400 uppercase font-semibold">Total Presupuesto</p>
               <p className="text-xl font-bold font-mono text-blue-600">{moneyFormatter(totalPresupuesto)}</p>
            </div>
            <button onClick={handleLogout} className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg text-slate-500 transition-colors" title="Cerrar Sesión">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* LAYOUT CONTAINER */}
      <div className="flex-1 max-w-6xl mx-auto w-full flex items-start gap-6 p-4 print:p-0 print:block">
        
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden md:flex flex-col gap-2 w-56 sticky top-24 print:hidden flex-shrink-0">
           <NavItem id="calculator" icon={CalculatorIcon} label="Calcular" />
           <NavItem id="quote" icon={FileText} label="Detalle" />
           <NavItem id="materials" icon={Package} label="Materiales" />
           <NavItem id="optimization" icon={Scissors} label="Optimización" />
           <NavItem id="history" icon={History} label="Historial Cloud" />
           <div className="my-2 border-t border-slate-200 mx-2"></div>
           <NavItem id="settings" icon={Settings} label="Configuración" />
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 w-full min-w-0 print:w-full">
          {activeTab === 'calculator' && (
            <Calculator 
              prices={prices} 
              items={items} 
              onAddItem={handleAddItem} 
              onRemoveItem={handleRemoveItem}
              moneyFormatter={moneyFormatter}
            />
          )}
          
          {activeTab === 'settings' && (
            <SettingsView prices={prices} setPrices={setPrices} />
          )}
          
          {activeTab === 'quote' && (
            <div>
              <Quote 
                items={items} 
                totalPresupuesto={totalPresupuesto} 
                setActiveTab={setActiveTab}
                moneyFormatter={moneyFormatter}
                quoteInfo={quoteInfo}
                setQuoteInfo={setQuoteInfo}
              />
              {/* Botón Guardar en Nube dentro de Quote */}
              <div className="mt-4 flex justify-center print:hidden">
                 <Button 
                    onClick={handleSaveToCloud} 
                    disabled={items.length === 0 || savingQuote}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200"
                 >
                   {savingQuote ? <Loader className="animate-spin" size={18} /> : <Save size={18} />}
                   {savingQuote ? 'Guardando...' : 'Guardar en Historial Cloud'}
                 </Button>
              </div>
            </div>
          )}

          {activeTab === 'optimization' && (
            <Optimization items={items} prices={prices} />
          )}

          {activeTab === 'materials' && (
            <Materials items={items} prices={prices} />
          )}

          {activeTab === 'history' && (
             <div className="space-y-6">
                <Card className="p-6">
                   <div className="flex items-center gap-2 mb-6 text-slate-800 border-b border-slate-100 pb-4">
                      <History size={20} />
                      <h2 className="font-bold text-lg">Historial de Presupuestos</h2>
                   </div>
                   
                   {loadingHistory ? (
                     <div className="text-center py-10 text-slate-400">Cargando presupuestos...</div>
                   ) : history.length === 0 ? (
                     <div className="text-center py-10 text-slate-400">No tienes presupuestos guardados aún.</div>
                   ) : (
                     <div className="grid grid-cols-1 gap-4">
                        {history.map((quote) => (
                           <div key={quote.id} className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row justify-between items-center hover:shadow-md transition-shadow">
                              <div className="flex-1 mb-3 sm:mb-0 w-full sm:w-auto">
                                 <h3 className="font-bold text-slate-800">{quote.client_name || 'Sin nombre'}</h3>
                                 <p className="text-xs text-slate-500">
                                    {new Date(quote.created_at).toLocaleDateString()} - {new Date(quote.created_at).toLocaleTimeString()}
                                 </p>
                                 <p className="text-sm text-slate-600 mt-1">
                                    {quote.items_json.length} items - <span className="font-bold text-green-600">{moneyFormatter(quote.total_price)}</span>
                                 </p>
                              </div>
                              <div className="flex gap-2">
                                 <Button variant="secondary" onClick={() => handleLoadFromHistory(quote)} className="text-xs py-1 px-3">
                                    Cargar
                                 </Button>
                                 <Button variant="danger" onClick={() => handleDeleteHistory(quote.id)} className="text-xs py-1 px-3">
                                    Eliminar
                                 </Button>
                              </div>
                           </div>
                        ))}
                     </div>
                   )}
                </Card>
             </div>
          )}
        </main>

      </div>

      {/* MOBILE NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 flex justify-around p-2 z-50 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] print:hidden">
        <NavItem id="calculator" icon={CalculatorIcon} label="Calcular" mobile />
        <NavItem id="quote" icon={FileText} label="Detalle" mobile />
        <NavItem id="materials" icon={Package} label="Mat." mobile />
        <NavItem id="history" icon={History} label="Hist." mobile />
        <NavItem id="settings" icon={Settings} label="Costos" mobile />
      </nav>

    </div>
  );
}
