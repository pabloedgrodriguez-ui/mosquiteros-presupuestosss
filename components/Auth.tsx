
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { Card, Button } from './UI';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { APP_LOGO_URL } from '../constants';

export const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setMessage({ text: 'Registro exitoso! Por favor inicia sesión.', type: 'success' });
        setIsSignUp(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      let errorMsg = error.message || 'Error de autenticación';
      
      // Mensajes más amigables para errores comunes
      if (errorMsg.includes('Invalid login credentials')) errorMsg = 'Email o contraseña incorrectos.';
      if (errorMsg.includes('apikey')) errorMsg = 'Error de configuración: API Key inválida.';
      
      setMessage({ text: errorMsg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center flex flex-col items-center">
        <img 
          src={APP_LOGO_URL} 
          alt="ARISTA ESTUDIO" 
          className="h-20 mb-4 object-contain" 
        />
        <p className="text-slate-500">Gestiona tus presupuestos en la nube</p>
      </div>

      <Card className="w-full max-w-md p-8 shadow-lg border-blue-50">
        <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
          {isSignUp ? 'Crear Cuenta' : 'Iniciar Sesión'}
        </h2>

        {message && (
          <div className={`mb-4 p-3 rounded-lg text-sm font-medium flex items-start gap-2 ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
            <div className="mt-0.5"><AlertCircle size={16} /></div>
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="tu@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          <Button 
            className="w-full py-3 mt-4" 
            disabled={loading}
            icon={isSignUp ? UserPlus : LogIn}
          >
            {loading ? 'Procesando...' : (isSignUp ? 'Registrarse' : 'Ingresar')}
          </Button>
        </form>

        <div className="mt-6 text-center border-t border-slate-100 pt-4">
          <button 
            onClick={() => { setIsSignUp(!isSignUp); setMessage(null); }}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            {isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate gratis'}
          </button>
        </div>
      </Card>
      
      <p className="mt-8 text-xs text-slate-400">
        &copy; {new Date().getFullYear()} ARISTA ESTUDIO
      </p>
    </div>
  );
};
