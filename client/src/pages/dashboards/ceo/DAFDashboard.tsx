import React, { useState, useEffect } from 'react';
import { 
  Wallet, TrendingUp, CreditCard, PieChart, 
  ArrowUpRight, ArrowDownRight, DollarSign, 
  Plus, Send, Briefcase, FileCheck, X, 
  Loader2, ChevronRight, Landmark, Receipt
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function DAFDashboard() {
  const { userProfile } = useAuth();
  const { showNotification } = useUI();
  
  const [metrics, setMetrics] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [directives, setDirectives] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const isCEO = userProfile?.direction === 'direction_generale';

  useEffect(() => {
    fetchInitialFinance();

    const financeSubscription = supabase.channel('finance_war_room')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'finance_metrics' }, () => fetchMetrics())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'daily_collections' }, (payload) => {
        setCollections(prev => [payload.new, ...prev.slice(0, 4)]);
        showNotification("Nouvel encaissement tricycle enregistré", "success");
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'collaboration_hub' }, (payload) => {
        if (payload.new.department_id === 'daf') {
          setDirectives(prev => [payload.new, ...prev]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(financeSubscription); };
  }, []);

  const fetchInitialFinance = async () => {
    setLoading(true);
    await Promise.all([fetchMetrics(), fetchCollections(), fetchDirectives()]);
    setLoading(false);
  };

  const fetchMetrics = async () => {
    const { data } = await supabase.from('finance_metrics').select('*').order('label');
    setMetrics(data || []);
  };

  const fetchCollections = async () => {
    const { data } = await supabase.from('daily_collections').select('*').order('created_at', { ascending: false }).limit(5);
    setCollections(data || []);
  };

  const fetchDirectives = async () => {
    const { data } = await supabase.from('collaboration_hub').select('*').eq('department_id', 'daf').order('created_at', { ascending: false }).limit(5);
    setDirectives(data || []);
  };

  const handleSendFinanceOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);
    const formData = new FormData(e.currentTarget);

    const { error } = await supabase.from('collaboration_hub').insert([{
      title: formData.get('title'),
      content: formData.get('content'),
      type: formData.get('type'),
      department_id: 'daf',
      author_name: userProfile?.nom_complet || 'Direction Générale',
      status: 'pending'
    }]);

    if (!error) {
      showNotification("Directive financière transmise au DAF", "success");
      setShowModal(false);
    }
    setIsSending(false);
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-orange-600" size={48} /></div>;

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER : Plus élégant et épuré */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 bg-emerald-600 rounded-full animate-pulse shadow-[0_0_12px_#10b981]"></div>
            <span className="text-sm font-bold uppercase tracking-[0.1em] text-slate-500">Financial Management Control</span>
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            TRÉSORERIE <span className="text-orange-600">& REVENUS</span>
          </h1>
        </div>
        
        {isCEO && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95">
            <Plus size={18} /> Nouvelle Instruction DAF
          </button>
        )}
      </div>

      {/* MÉTRIQUES : Adoucies pour la lecture */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {metrics.map((m) => (
          <div key={m.id} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all">
             <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{m.label}</p>
             <div className="flex items-end justify-between">
                <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  {new Intl.NumberFormat('fr-FR').format(m.current_amount)} <span className="text-sm font-semibold text-slate-400">FCFA</span>
                </h3>
                <span className={`text-xs font-bold px-3 py-1 rounded-lg ${m.trend_percent.includes('+') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  {m.trend_percent}
                </span>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* LIAISON DG - DAF */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-[#0f172a] rounded-[3rem] p-10 text-white shadow-2xl border-t-[8px] border-orange-600">
            <div className="flex items-center justify-between mb-10 border-b border-white/10 pb-8">
              <h3 className="text-2xl font-bold uppercase tracking-tight">Directives <span className="text-orange-500">CEO</span></h3>
              <div className="flex items-center gap-3 bg-emerald-500/10 px-5 py-2.5 rounded-full border border-emerald-500/20">
                 <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                 <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Flux Sécurisé</span>
              </div>
            </div>

            <div className="space-y-6 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
              {directives.map((dir) => (
                <div key={dir.id} className="p-8 bg-white/5 border border-white/10 rounded-[1.5rem] hover:bg-white/10 transition-all group">
                  <div className="flex justify-between items-start mb-5">
                    <span className="text-[10px] font-bold bg-white text-slate-900 px-4 py-1.5 rounded-full uppercase tracking-wider">{dir.type}</span>
                    <span className="text-xs text-slate-400 font-medium">{new Date(dir.created_at).toLocaleString()}</span>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-3 uppercase tracking-tight group-hover:text-orange-400 transition-colors leading-tight">{dir.title}</h4>
                  <p className="text-base text-slate-300 leading-relaxed border-l-2 border-orange-500/40 pl-5 italic">"{dir.content}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ENCAISSEMENTS LIVE */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] mb-8 border-b border-slate-100 pb-6 text-center">Flux de Collecte Direct</h3>
            <div className="space-y-5">
              {collections.map((col) => (
                <div key={col.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-orange-500/30 transition-all">
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center font-bold text-sm shadow-md">
                        {col.zone_name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-900 uppercase leading-none mb-1.5">{col.zone_name}</p>
                        <p className="text-[11px] font-medium text-slate-500 uppercase tracking-tight">{col.trips_count} Courses validées</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-base font-extrabold text-orange-600">+{new Intl.NumberFormat('fr-FR').format(col.collected_amount)} F</p>
                      <p className="text-[10px] font-bold text-emerald-600 uppercase">Sync Live</p>
                   </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* STATUT DES COMPTES */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
             <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6 flex items-center justify-between border-b border-slate-50 pb-4">Système de Règlement <Landmark size={20} className="text-slate-400" /></h3>
             <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                  <span className="text-xs font-bold text-slate-600 uppercase">Compte NSIA Bank</span>
                  <span className="text-sm font-bold text-emerald-600">OPÉRATIONNEL</span>
                </div>
                <div className="flex justify-between items-center bg-orange-50 p-4 rounded-xl">
                  <span className="text-xs font-bold text-orange-800 uppercase">Orange Money Biz</span>
                  <span className="text-sm font-bold text-orange-600">TRANSMISSION ACTIVE</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* MODAL : Adoucie également */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[700] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors"><X size={28} /></button>
            <h2 className="text-3xl font-extrabold text-slate-900 uppercase mb-8 tracking-tight">
              ORDRE <span className="text-emerald-600">FINANCIER</span>
            </h2>
            <form onSubmit={handleSendFinanceOrder} className="space-y-6">
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Type de mission DAF</label>
                <select name="type" className="w-full p-5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none focus:border-orange-500">
                  <option value="AUDIT">🔍 AUDIT COMPTABLE IMMÉDIAT</option>
                  <option value="OBJECTIF">📈 OBJECTIF CHIFFRE D'AFFAIRES</option>
                  <option value="NOTE_FRAIS">📉 RÉDUCTION DES CHARGES OPS</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Objet de la Directive</label>
                <input name="title" required className="w-full p-5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-base text-slate-900 outline-none focus:border-orange-500" placeholder="Ex: Revue des encaissements Zone Nord" />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Instructions précises</label>
                <textarea name="content" rows={4} required className="w-full p-5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-base text-slate-900 outline-none focus:border-orange-500 resize-none" placeholder="Détails de l'instruction..." />
              </div>
              <button disabled={isSending} className="w-full py-5 bg-slate-900 text-white rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                {isSending ? <Loader2 className="animate-spin" /> : <><Send size={20} /> DIFFUSER À LA FINANCE</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}