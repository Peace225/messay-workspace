import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Lock, Mail, Eye, EyeOff, 
  ArrowRight, Loader2, AlertCircle 
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient'; 

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      // 1. Authentification simple
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // 2. Redirection directe vers le Dashboard.
      navigate('/dashboard', { replace: true });

    } catch (err: any) {
      console.error("Echec :", err.message);
      
      // Gestion des messages d'erreur personnalisés
      if (err.message === "Invalid login credentials") {
        setError("Identifiants incorrects (Email ou Mot de passe).");
      } else if (err.message.includes("Email not confirmed")) {
        setError("Veuillez confirmer votre email avant de vous connecter.");
      } else {
        setError("Erreur réseau ou système. Réessayez.");
      }
    } finally {
      // 3. LA CORRECTION DU BUG INFINI :
      // On s'assure d'arrêter le spinner QUOI QU'IL ARRIVE
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* EFFETS DE FOND (GLOW) */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-600/5 blur-[120px] rounded-full" />

      <div className="w-full max-w-[450px] relative">
        
        {/* EN-TÊTE / LOGO */}
        <div className="text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="inline-flex w-16 h-16 bg-gradient-to-tr from-orange-400 to-orange-600 rounded-[2rem] items-center justify-center font-black text-3xl text-white shadow-2xl shadow-orange-500/20 mb-6">
            M
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
            MESSAY <span className="text-orange-500">WORKSPACE</span>
          </h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Accès Collaborateur Sécurisé</p>
        </div>

        {/* CARTE DE CONNEXION */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[3.5rem] shadow-2xl animate-in zoom-in-95 duration-500">
          
          {/* AFFICHAGE DES ERREURS */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 animate-shake">
              <AlertCircle size={18} className="shrink-0" />
              <p className="text-[11px] font-bold uppercase tracking-tight">{error}</p>
            </div>
          )}

          {/* FORMULAIRE */}
          <form onSubmit={handleLogin} className="space-y-6">
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email Professionnel</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-500 transition-colors" size={18} />
                <input 
                  type="email" 
                  name="email"
                  autoComplete="email"
                  required
                  placeholder="votre.nom@messay.ci"
                  className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white outline-none focus:ring-2 focus:ring-orange-500/20 focus:bg-white/10 transition-all placeholder:text-slate-700 shadow-inner"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clé d'Accès</label>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-500 transition-colors" size={18} />
                <input 
                  type={showPassword ? "text" : "password"} 
                  name="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-12 text-sm font-bold text-white outline-none focus:ring-2 focus:ring-orange-500/20 focus:bg-white/10 transition-all placeholder:text-slate-700 shadow-inner"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] text-white shadow-xl shadow-orange-500/20 hover:shadow-orange-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>Entrer dans le Hub <ArrowRight size={18} /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}