import React, { useState, useEffect } from 'react';
import { 
  Database, Activity, Cpu, AlertCircle, 
  RefreshCw, Zap, Terminal, Globe, 
  Server, ShieldCheck, ChevronRight, Plus, 
  Send, Code2, HardDrive, Loader2, X, TerminalSquare
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

// --- TYPES ---
interface TechDirective {
  id: string;
  title: string;
  content: string;
  type: 'HOTFIX' | 'FEATURE' | 'DEPLOIMENT';
  created_at: string;
  status: 'pending' | 'deployed';
  author_name: string;
}

export default function TechnicalDashboard() {
  const { userProfile } = useAuth();
  const { showNotification } = useUI();
  
  const [directives, setDirectives] = useState<TechDirective[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const isCEO = userProfile?.direction === 'direction_generale';

  // --- 1. CHARGEMENT & REALTIME (TEMPS RÉEL) ---
  useEffect(() => {
    const fetchTechFlow = async () => {
      const { data } = await supabase
        .from('collaboration_hub')
        .select('*')
        .eq('department_id', 'technique')
        .order('created_at', { ascending: false })
        .limit(8);
      setDirectives(data || []);
    };

    fetchTechFlow();

    // Abonnement au flux technique en direct
    const channel = supabase.channel('tech_realtime_sync')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'collaboration_hub',
        filter: "department_id=eq.technique" 
      }, payload => {
        setDirectives(prev => [payload.new as TechDirective, ...prev]);
        if (payload.new.author_name !== userProfile?.nom_complet) {
          showNotification("Alerte Système : Nouvelle entrée technique", "info");
        }
      }).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userProfile?.nom_complet, showNotification]);

  // --- 2. ENVOI D'ORDRE TECHNIQUE ---
  const handleSendTechOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);
    const formData = new FormData(e.currentTarget);

    try {
      const { error } = await supabase.from('collaboration_hub').insert([{
        title: formData.get('title'),
        content: formData.get('content'),
        type: formData.get('type'),
        department_id: 'technique',
        author_name: userProfile?.nom_complet || 'Directeur Général',
        status: 'pending'
      }]);

      if (error) throw error;
      showNotification("Ordre technique transmis au département", "success");
      setShowModal(false);
    } catch (err) {
      showNotification("Erreur de transmission réseau", "error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER DE COMMANDEMENT : Typographie claire et lisible */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 bg-orange-600 rounded-full animate-pulse shadow-[0_0_12px_rgba(234,88,12,0.6)]"></div>
            <span className="text-sm font-bold uppercase tracking-widest text-slate-500">Core Engine Monitoring</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            INFRASTRUCTURE <span className="text-orange-600">& NODES</span>
          </h1>
        </div>
        
        {isCEO && (
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-sm font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all transform active:scale-95 border-b-4 border-slate-800 hover:border-orange-700"
          >
            <Code2 size={20} /> Transmettre Priorité Dev
          </button>
        )}
      </div>

      {/* MÉTRIQUES CLÉS (TRÈS LISIBLES) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <TechStat icon={Database} label="DB Connections" value="124" trend="Stable" color="blue" />
        <TechStat icon={Activity} label="Latency" value="158ms" trend="-12%" color="orange" />
        <TechStat icon={Server} label="Load" value="24%" trend="Optimal" color="emerald" />
        <TechStat icon={AlertCircle} label="Errors" value="0.02%" trend="Critical" color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* FLUX DE TRAVAIL & SYNC (GAUCHE) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-[#0f172a] rounded-[3rem] p-12 text-white shadow-2xl border-t-[8px] border-orange-600">
            <div className="flex items-center justify-between mb-10 border-b border-white/10 pb-8">
              <h3 className="text-3xl font-extrabold tracking-tight uppercase">Directives <span className="text-orange-500">& Sync</span></h3>
              <div className="flex items-center gap-3 bg-white/10 px-5 py-2.5 rounded-full">
                 <div className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse"></div>
                 <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Temps Réel Actif</span>
              </div>
            </div>

            <div className="space-y-6 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
              {directives.length > 0 ? directives.map((dir) => (
                <div key={dir.id} className="p-8 bg-white/5 border border-white/10 rounded-[1.5rem] hover:bg-white/10 transition-all group animate-in slide-in-from-left-4">
                  <div className="flex justify-between items-start mb-5">
                    <span className={`text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider ${dir.type === 'HOTFIX' ? 'bg-red-600 text-white' : 'bg-orange-600 text-white'}`}>
                      {dir.type}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{new Date(dir.created_at).toLocaleString()}</span>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-3 uppercase tracking-tight group-hover:text-orange-500 transition-colors leading-tight">{dir.title}</h4>
                  <p className="text-base text-slate-300 leading-relaxed font-medium border-l-2 border-orange-500/40 pl-5 italic">"{dir.content}"</p>
                  <div className="pt-5 mt-5 border-t border-white/5 flex items-center justify-between">
                     <span className="text-[11px] font-bold text-slate-500 uppercase">Auteur : {dir.author_name}</span>
                     <span className={`text-[11px] font-extrabold px-3 py-1 rounded-lg ${dir.status === 'deployed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400 animate-pulse'}`}>
                       {dir.status === 'deployed' ? '✓ DÉPLOYÉ' : '○ EN DÉVELOPPEMENT'}
                     </span>
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 opacity-30 italic text-slate-400">Aucun flux technique en cours...</div>
              )}
            </div>
          </div>
        </div>

        {/* TERMINAL & CONSOLE (DROITE) */}
        <div className="lg:col-span-5 bg-[#050508] rounded-[3rem] border border-white/10 p-8 shadow-2xl flex flex-col h-[780px]">
          <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-orange-500/50" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
              <span className="ml-4 text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">Master_System_Logs</span>
            </div>
            <TerminalSquare size={20} className="text-slate-800" />
          </div>
          
          <div className="flex-1 font-mono text-sm overflow-y-auto space-y-4 px-2 no-scrollbar">
            <LogLine time="16:20:01" type="info" msg="Supabase: Edge Function 'auth-hook' invoked successfully" />
            <LogLine time="16:22:45" type="warn" msg="DB: Slow query detected on 'dashboard_users' select" />
            <LogLine time="16:25:12" type="error" msg="Sync_Fail: WebSocket handshake failed for Node_Cocody" />
            <LogLine time="16:28:00" type="info" msg="System: PostGIS geofencing cluster refreshed" />
            <div className="animate-pulse text-orange-500 font-extrabold text-lg">_</div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <div className="flex items-center space-x-4 bg-white/5 rounded-2xl px-6 py-5 border border-white/10 focus-within:border-orange-500 transition-all">
              <Terminal size={20} className="text-orange-500" />
              <input 
                type="text" 
                placeholder="Entrer commande noyau..." 
                className="bg-transparent border-none outline-none text-sm text-slate-200 w-full font-mono placeholder:text-slate-600"
              />
            </div>
          </div>
        </div>
      </div>

      {/* MODAL : Agrandie et ultra-lisible */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[600] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-3xl rounded-[3rem] p-12 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors">
              <X size={32} />
            </button>
            <h2 className="text-3xl font-extrabold text-slate-900 uppercase mb-10 tracking-tight">
              PRIORITÉ <span className="text-orange-600">SYSTÈME</span>
            </h2>
            
            <form onSubmit={handleSendTechOrder} className="space-y-8">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Type d'intervention</label>
                <select name="type" className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.2rem] font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 cursor-pointer transition-all">
                  <option value="HOTFIX">🔥 HOTFIX (RÉSOLUTION IMMÉDIATE)</option>
                  <option value="FEATURE">🚀 DÉVELOPPEMENT NOUVELLE FONCTION</option>
                  <option value="DEPLOIMENT">📦 DÉPLOIEMENT PRODUCTION</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Objet du Ticket</label>
                <input name="title" required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.2rem] font-bold text-lg text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="Ex: Optimisation Redis Cluster" />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Spécifications techniques</label>
                <textarea name="content" rows={5} required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.2rem] font-medium text-lg text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all resize-none" placeholder="Instructions détaillées pour l'équipe..." />
              </div>

              <button disabled={isSending} className="w-full mt-4 py-6 bg-slate-950 text-white rounded-[1.2rem] font-bold text-sm uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                {isSending ? <Loader2 className="animate-spin" /> : <><Send size={20} /> TRANSMETTRE AU NOYAU DEV</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SOUS-COMPOSANTS ---

function TechStat({ icon: Icon, label, value, trend, color }: any) {
  const themes: Record<string, string> = {
    blue: 'text-blue-700 bg-blue-50 border-blue-100',
    orange: 'text-orange-700 bg-orange-50 border-orange-100',
    emerald: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    red: 'text-red-700 bg-red-50 border-red-100'
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all">
      <div className="flex items-center justify-between mb-8">
        <div className={`p-4 rounded-2xl ${themes[color]}`}><Icon size={28} /></div>
        <span className={`text-[11px] font-extrabold uppercase tracking-widest ${themes[color].split(' ')[0]}`}>{trend}</span>
      </div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">{label}</p>
      <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
    </div>
  );
}

function LogLine({ time, type, msg }: { time: string, type: 'info' | 'warn' | 'error', msg: string }) {
  const colors = { 
    info: 'text-blue-400', 
    warn: 'text-orange-500 font-bold', 
    error: 'text-red-500 font-bold underline' 
  };
  return (
    <div className="flex space-x-5 leading-relaxed border-b border-white/5 pb-4 items-start text-sm">
      <span className="text-slate-600 shrink-0 font-bold">[{time}]</span>
      <span className={`${colors[type]} shrink-0 uppercase w-16`}>{type}</span>
      <span className="text-slate-200 font-medium">{msg}</span>
    </div>
  );
}