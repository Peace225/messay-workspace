import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, AlertOctagon, Activity, FileWarning, 
  Stethoscope, HardHat, Plus, Send, X, 
  Loader2, ChevronRight, Siren, CheckCircle2
} from 'lucide-react';
// CORRECTION : On remonte de 3 niveaux (../../../)
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function QHSEDashboard() {
  const { userProfile } = useAuth();
  const { showNotification } = useUI();
  
  const [metrics, setMetrics] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [directives, setDirectives] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const isCEO = userProfile?.direction === 'direction_generale';

  useEffect(() => {
    fetchInitialQHSE();

    // Abonnement temps réel
    const qhseSubscription = supabase.channel('qhse_war_room')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'qhse_metrics' }, () => fetchMetrics())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'live_incidents' }, (payload) => {
        setIncidents(prev => [payload.new, ...prev.slice(0, 4)]);
        if (payload.new.severity === 'critique') {
          showNotification(`ALERTE CRITIQUE : ${payload.new.incident_type} à ${payload.new.zone}`, "error");
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'collaboration_hub' }, (payload) => {
        if (payload.new.department_id === 'securite_qhse') {
          setDirectives(prev => [payload.new, ...prev]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(qhseSubscription); };
  }, []);

  const fetchInitialQHSE = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchMetrics(), fetchIncidents(), fetchDirectives()]);
    } catch (error) {
      console.error("Erreur de chargement QHSE:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = async () => {
    const { data } = await supabase.from('qhse_metrics').select('*').order('label');
    setMetrics(data || []);
  };

  const fetchIncidents = async () => {
    const { data } = await supabase.from('live_incidents').select('*').order('created_at', { ascending: false }).limit(5);
    setIncidents(data || []);
  };

  const fetchDirectives = async () => {
    const { data } = await supabase.from('collaboration_hub').select('*').eq('department_id', 'securite_qhse').order('created_at', { ascending: false }).limit(5);
    setDirectives(data || []);
  };

  const handleSendQHSEOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);
    const formData = new FormData(e.currentTarget);

    try {
      const { error } = await supabase.from('collaboration_hub').insert([{
        title: formData.get('title'),
        content: formData.get('content'),
        type: formData.get('type'),
        department_id: 'securite_qhse',
        author_name: userProfile?.nom_complet || 'Direction Générale',
        status: 'pending'
      }]);

      if (error) throw error;
      
      showNotification("Directive de sécurité transmise au département", "success");
      setShowModal(false);
    } catch (error: any) {
      showNotification("Erreur lors de l'envoi de la directive", "error");
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-orange-600 mb-4" size={48} />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Connexion au centre QHSE...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER SÉCURITÉ */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse shadow-[0_0_12px_#dc2626]"></div>
            <span className="text-sm font-bold uppercase tracking-[0.1em] text-slate-500">Safety & Compliance Center</span>
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            SÉCURITÉ <span className="text-orange-600">& QHSE</span>
          </h1>
        </div>
        
        {isCEO && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95">
            <ShieldCheck size={18} /> Ordonner un Audit
          </button>
        )}
      </div>

      {/* MÉTRIQUES QHSE */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <MetricCard label="Taux de Conformité" value="94.2%" trend="Stable" icon={ShieldCheck} color="emerald" />
        <MetricCard label="Incidents (7j)" value="03" trend="-2%" icon={AlertOctagon} color="orange" />
        <MetricCard label="Audits Flotte" value="12" trend="En cours" icon={HardHat} color="blue" />
        <MetricCard label="Alertes Critiques" value="00" trend="Zéro" icon={Siren} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* LIAISON DG - QHSE (GAUCHE - 7 COL) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-[#0f172a] rounded-[3rem] p-10 text-white shadow-2xl border-t-[8px] border-orange-600">
            <div className="flex items-center justify-between mb-10 border-b border-white/10 pb-8">
              <h3 className="text-2xl font-bold uppercase tracking-tight">Directives <span className="text-orange-500">Prévention</span></h3>
              <div className="flex items-center gap-3 bg-red-500/10 px-5 py-2.5 rounded-full border border-red-500/20">
                 <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></div>
                 <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Protocoles Actifs</span>
              </div>
            </div>

            <div className="space-y-6 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
              {directives.length > 0 ? directives.map((dir) => (
                <div key={dir.id} className="p-8 bg-white/5 border border-white/10 rounded-[1.5rem] hover:bg-white/10 transition-all group">
                  <div className="flex justify-between items-start mb-5">
                    <span className={`text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider ${dir.type === 'AUDIT_URGENT' ? 'bg-red-600 text-white' : 'bg-white text-slate-900'}`}>
                      {dir.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{new Date(dir.created_at).toLocaleString()}</span>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-3 uppercase tracking-tight group-hover:text-orange-400 transition-colors leading-tight">{dir.title}</h4>
                  <p className="text-base text-slate-300 leading-relaxed border-l-2 border-orange-500/40 pl-5 italic">"{dir.content}"</p>
                </div>
              )) : (
                <div className="text-center text-slate-500 py-10 italic">Aucune directive de sécurité en cours.</div>
              )}
            </div>
          </div>
        </div>

        {/* INCIDENTS ET SOS EN DIRECT (DROITE - 5 COL) */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-8 border-b border-slate-100 pb-6 flex items-center justify-between">
              Live SOS & Incidents
              <Siren size={18} className="text-red-500 animate-pulse" />
            </h3>
            
            <div className="space-y-5">
              {incidents.length > 0 ? incidents.map((inc) => (
                <div key={inc.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-red-500/30 transition-all">
                   <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full ${inc.severity === 'critique' ? 'bg-red-600 animate-pulse' : inc.severity === 'majeur' ? 'bg-orange-500' : 'bg-yellow-500'}`} />
                        <span className="text-sm font-bold text-slate-900 uppercase">{inc.incident_type}</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">{new Date(inc.created_at).toLocaleTimeString()}</span>
                   </div>
                   <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-600">{inc.driver_name}</span>
                      <span className="font-bold text-slate-800 bg-slate-200 px-2 py-1 rounded">{inc.zone}</span>
                   </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-10 text-emerald-500">
                  <CheckCircle2 size={40} className="mb-3 opacity-50" />
                  <p className="text-sm font-bold uppercase tracking-widest">Aucun incident signalé</p>
                </div>
              )}
            </div>
          </div>
          
          {/* ÉTAT DES CONTRÔLES */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
             <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6 flex items-center justify-between border-b border-slate-50 pb-4">
               Contrôles Réglementaires <FileWarning size={20} className="text-slate-400" />
             </h3>
             <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-xs font-bold text-slate-700 uppercase">Visites Techniques (Vignettes)</span>
                  <span className="text-sm font-bold text-emerald-600">À JOUR (98%)</span>
                </div>
                <div className="flex justify-between items-center bg-orange-50 p-4 rounded-xl border border-orange-100">
                  <span className="text-xs font-bold text-orange-800 uppercase">Permis Chauffeurs</span>
                  <span className="text-sm font-bold text-orange-600">3 EXPIRATIONS DÉTECTÉES</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* MODAL CEO : ENVOI DIRECTIVE SÉCURITÉ */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[700] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors"><X size={28} /></button>
            <h2 className="text-3xl font-extrabold text-slate-900 uppercase mb-8 tracking-tight">
              DIRECTIVE <span className="text-red-600">SÉCURITÉ</span>
            </h2>
            <form onSubmit={handleSendQHSEOrder} className="space-y-6">
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Niveau d'intervention</label>
                <select name="type" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all">
                  <option value="AUDIT_URGENT">🚨 AUDIT D'URGENCE (FLOTTE/ZONE)</option>
                  <option value="DIRECTIVE_SECURITE">🛡️ NOUVELLE DIRECTIVE SÉCURITÉ</option>
                  <option value="RAPPEL_CONFORMITE">📋 RAPPEL DE CONFORMITÉ</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Sujet de l'alerte / Audit</label>
                <input name="title" required className="w-full p-5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-base text-slate-900 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all" placeholder="Ex: Inspection des freins Zone Yopougon" />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Protocole à appliquer</label>
                <textarea name="content" rows={4} required className="w-full p-5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-base text-slate-900 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all resize-none" placeholder="Détails de l'inspection demandée..." />
              </div>
              <button disabled={isSending} className="w-full py-5 bg-slate-900 text-white rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-red-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                {isSending ? <Loader2 className="animate-spin" /> : <><Send size={20} /> DÉCLENCHER LE PROTOCOLE</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SOUS-COMPOSANT ---
function MetricCard({ label, value, trend, icon: Icon, color }: any) {
  const colors: any = {
    emerald: 'text-emerald-700 bg-emerald-100',
    orange: 'text-orange-700 bg-orange-100',
    blue: 'text-blue-700 bg-blue-100',
    red: 'text-red-700 bg-red-100',
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all">
      <div className="flex items-center justify-between mb-6">
        <div className={`p-4 rounded-xl ${colors[color]}`}><Icon size={24} /></div>
        <span className={`text-[11px] font-bold uppercase tracking-widest ${colors[color].split(' ')[0]}`}>{trend}</span>
      </div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
    </div>
  );
}