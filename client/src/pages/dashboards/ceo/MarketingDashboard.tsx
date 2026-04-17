import React, { useState, useEffect } from 'react';
import { 
  Users, Target, Share2, Heart, Plus, 
  Send, Megaphone, X, Loader2, Star
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function MarketingDashboard() {
  const { userProfile } = useAuth();
  const { showNotification } = useUI();
  
  // États pour les données réelles
  const [metrics, setMetrics] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [directives, setDirectives] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const isCEO = userProfile?.direction === 'direction_generale';

  useEffect(() => {
    fetchInitialData();

    // --- ABONNEMENT TEMPS RÉEL GLOBAL ---
    const marketingSubscription = supabase.channel('marketing_war_room')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'marketing_metrics' }, () => fetchMetrics())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'marketing_channels' }, () => fetchChannels())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'customer_reviews' }, (payload) => {
        setReviews(prev => [payload.new, ...prev.slice(0, 2)]);
        showNotification("Nouveau feedback client reçu !", "info");
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'collaboration_hub' }, (payload) => {
        if (payload.new.department_id === 'marketing_client') {
          setDirectives(prev => [payload.new, ...prev]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(marketingSubscription); };
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    await Promise.all([fetchMetrics(), fetchChannels(), fetchReviews(), fetchDirectives()]);
    setLoading(false);
  };

  const fetchMetrics = async () => {
    const { data } = await supabase.from('marketing_metrics').select('*').order('updated_at', { ascending: false });
    setMetrics(data || []);
  };

  const fetchChannels = async () => {
    const { data } = await supabase.from('marketing_channels').select('*').order('reach', { ascending: false });
    setChannels(data || []);
  };

  const fetchReviews = async () => {
    const { data } = await supabase.from('customer_reviews').select('*').order('created_at', { ascending: false }).limit(3);
    setReviews(data || []);
  };

  const fetchDirectives = async () => {
    const { data } = await supabase.from('collaboration_hub').select('*').eq('department_id', 'marketing_client').order('created_at', { ascending: false }).limit(5);
    setDirectives(data || []);
  };

  const handleSendAction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);
    const formData = new FormData(e.currentTarget);

    const { error } = await supabase.from('collaboration_hub').insert([{
      title: formData.get('title'),
      content: formData.get('content'),
      type: formData.get('type'),
      department_id: 'marketing_client',
      author_name: userProfile?.nom_complet || 'Direction Générale',
      status: 'pending'
    }]);

    if (!error) {
      showNotification("Demande stratégique envoyée au Marketing", "success");
      setShowModal(false);
    }
    setIsSending(false);
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="animate-spin text-orange-600" size={48} />
    </div>
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER : Lisible et Premium */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 bg-orange-600 rounded-full animate-pulse shadow-[0_0_12px_#ea580c]"></div>
            <span className="text-sm font-bold uppercase tracking-widest text-slate-500">Growth Command Center</span>
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            MARKETING <span className="text-orange-600">& EXPÉRIENCE</span>
          </h1>
        </div>
        
        {isCEO && (
          <button onClick={() => setShowModal(true)} className="flex items-center gap-3 px-8 py-4 bg-slate-950 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95 border-b-4 border-slate-800 hover:border-orange-700">
            <Megaphone size={18} /> Initier une Campagne
          </button>
        )}
      </div>

      {/* MÉTRIQUES RÉELLES */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {metrics.map((m) => (
          <div key={m.id} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all">
             <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{m.label}</p>
             <div className="flex items-end justify-between">
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{m.current_value}</h3>
                <span className="text-emerald-600 font-bold text-sm px-2 py-1 bg-emerald-50 rounded-lg">{m.growth_rate}</span>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* INBOX STRATÉGIQUE (GAUCHE) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-[#0f172a] rounded-[3rem] p-12 text-white shadow-2xl border-t-[8px] border-orange-600">
            <h3 className="text-2xl font-bold tracking-tight uppercase mb-10 border-b border-white/10 pb-6 flex items-center justify-between">
              <span>Liaison <span className="text-orange-500">DG - Marketing</span></span>
              <span className="text-xs font-bold bg-white/10 px-4 py-2 rounded-full text-slate-300">Flux En Direct</span>
            </h3>
            
            <div className="space-y-6">
              {directives.map((dir) => (
                <div key={dir.id} className="p-8 bg-white/5 border border-white/10 rounded-[1.5rem] hover:bg-white/10 transition-all group">
                  <div className="flex justify-between items-start mb-5">
                    <span className="text-xs font-bold bg-white text-slate-900 px-4 py-1.5 rounded-full uppercase tracking-wider">{dir.type}</span>
                    <span className="text-xs text-slate-400 font-medium">{new Date(dir.created_at).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-xl font-bold text-white mb-3 uppercase group-hover:text-orange-400 transition-colors">{dir.title}</h4>
                  <p className="text-base text-slate-300 leading-relaxed font-medium border-l-2 border-orange-500/40 pl-5 italic">"{dir.content}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* PERFORMANCE & AVIS (DROITE) */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-8 border-b border-slate-100 pb-4 text-center">Impact des Canaux</h3>
            <div className="space-y-8">
              {channels.map((ch) => (
                <div key={ch.id} className="space-y-3">
                  <div className="flex justify-between items-end">
                    <p className="text-sm font-bold text-slate-900">{ch.name}</p>
                    <p className="text-sm font-extrabold text-orange-600">{(ch.reach / 1000).toFixed(1)}k reach</p>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div className={`h-full rounded-full ${ch.color_code} transition-all duration-1000`} style={{ width: `${ch.conversion_rate}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
             <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-8 flex items-center justify-between border-b border-slate-50 pb-4">
               Voix des Clients <Heart size={18} className="text-pink-500" />
             </h3>
             <div className="space-y-5">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-bold text-slate-900 uppercase">{rev.user_name}</span>
                      <div className="flex gap-1 text-orange-500">
                         {[...Array(rev.rating)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">"{rev.comment}"</p>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      {/* MODAL CEO : Repensée pour une saisie ultra-confortable */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[600] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-3xl rounded-[2.5rem] p-12 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors">
              <X size={32} />
            </button>
            <h2 className="text-3xl font-extrabold text-slate-900 uppercase mb-10 tracking-tight">
              BESOIN <span className="text-orange-600">MARKETING</span>
            </h2>
            
            <form onSubmit={handleSendAction} className="space-y-8">
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Type de demande</label>
                <select name="type" className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.2rem] font-bold text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all cursor-pointer">
                  <option value="STRATEGIE">📐 PLAN STRATÉGIQUE (LONG TERME)</option>
                  <option value="COM_URGENTE">🔥 ACTION COMM OPÉRATIONNELLE (COURT TERME)</option>
                  <option value="ANALYSE">📊 DEMANDE D'ANALYSE DE MARCHÉ</option>
                </select>
              </div>
              
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Objectif principal de l'action</label>
                <input name="title" required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.2rem] font-bold text-lg text-slate-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all" placeholder="Ex: Lancement de la campagne de parrainage Q3..." />
              </div>
              
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Briefing détaillé (Directives CEO)</label>
                <textarea name="content" rows={5} required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.2rem] font-medium text-lg text-slate-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all resize-none" placeholder="Décrivez les cibles visées, le message central et les attentes..." />
              </div>
              
              <button disabled={isSending} className="w-full mt-4 py-6 bg-slate-950 text-white rounded-[1.2rem] font-bold text-sm uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                {isSending ? <Loader2 className="animate-spin" /> : <><Send size={20} /> DIFFUSER LA DIRECTIVE AU DÉPARTEMENT</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}