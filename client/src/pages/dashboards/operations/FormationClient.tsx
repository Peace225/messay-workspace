import React, { useState, useEffect } from 'react';
import { 
  Smile, Star, MessageSquare, ShieldAlert, 
  Heart, TrendingUp, Search, Filter, 
  ChevronRight, PlayCircle, Loader2, Plus, X, Send
} from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function FormationClient() {
  const { showNotification } = useUI();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal d'ajout de retour client
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newFeedback, setNewFeedback] = useState({
    driver_name: '',
    rating: 5,
    comment: '',
    type: 'compliment' // compliment, incident, suggestion
  });

  // Modules statiques de formation (Savoir-être)
  const SOFT_SKILLS_MODULES = [
    { id: 1, title: "Standard d'Accueil Messay", duration: "20 min", type: "Vidéo", completionRate: 98 },
    { id: 2, title: "Gestion des Passagers Difficiles", duration: "45 min", type: "Interactif", completionRate: 64 },
    { id: 3, title: "Hygiène & Propreté du Tricycle", duration: "15 min", type: "Lecture", completionRate: 85 },
    { id: 4, title: "Utilisation de l'App Client", duration: "30 min", type: "Pratique", completionRate: 40 },
  ];

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('customer_feedbacks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFeedbacks(data || []);
    } catch (error) {
      // Fallback de démonstration si la table n'existe pas encore
      setFeedbacks([
        { id: '1', driver_name: 'Moussa Bamba', rating: 5, comment: "Chauffeur très poli et conduite prudente.", type: "compliment", date: "08 Avr 2026" },
        { id: '2', driver_name: 'Yao Paterne', rating: 2, comment: "Tricycle sale et musique trop forte.", type: "incident", date: "07 Avr 2026" },
        { id: '3', driver_name: 'Koffi Arnaud', rating: 4, comment: "Bonne course mais pas de monnaie sur 5000F.", type: "suggestion", date: "06 Avr 2026" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('customer_feedbacks').insert([{
        driver_name: newFeedback.driver_name,
        rating: newFeedback.rating,
        comment: newFeedback.comment,
        type: newFeedback.type,
        created_at: new Date().toISOString()
      }]);

      if (error) throw error;

      showNotification("Retour client enregistré", "success");
      setShowFeedbackModal(false);
      setNewFeedback({ driver_name: '', rating: 5, comment: '', type: 'compliment' });
      fetchFeedbacks();
    } catch (err) {
      showNotification("Erreur lors de l'enregistrement", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredFeedbacks = feedbacks.filter(f => 
    f.driver_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.comment.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-rose-600 text-white rounded-2xl shadow-lg shadow-rose-600/20">
            <Smile size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Accueil <span className="text-rose-600">Client</span></h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Savoir-être, Qualité & Résolution des conflits</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-3 px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all active:scale-95">
            <Filter size={18} /> Filtrer
          </button>
          <button 
            onClick={() => setShowFeedbackModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-rose-600 transition-all active:scale-95 border-b-4 border-slate-800 hover:border-rose-700"
          >
            <MessageSquare size={18} /> Saisir un Retour
          </button>
        </div>
      </div>

      {/* KPI CARDS (Axés sur la Satisfaction) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Note Moyenne" value="4.7/5" subtitle="Objectif: 4.8" icon={Star} color="amber" />
        <KPICard title="Avis Positifs" value="92%" subtitle="Sur les 30 derniers jours" icon={Heart} color="rose" />
        <KPICard title="Incidents Signalés" value="14" subtitle="Nécessitent un suivi" icon={ShieldAlert} color="red" />
        <KPICard title="Progression CSAT" value="+2.4%" subtitle="Par rapport au mois dernier" icon={TrendingUp} color="emerald" />
      </div>

      {/* SECTION 1 : CURRICULUM SAVOIR-ÊTRE */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Modules : Standards de Service</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SOFT_SKILLS_MODULES.map((module) => (
            <div key={module.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-rose-500/30 transition-all group cursor-pointer">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-rose-50 group-hover:text-rose-600 transition-colors">
                  <PlayCircle size={24} />
                </div>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 leading-tight mb-2 group-hover:text-rose-600 transition-colors">{module.title}</h3>
              <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">
                <span>{module.duration}</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span>{module.type}</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Taux d'achèvement</span>
                  <span className="text-xs font-black text-slate-900">{module.completionRate}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${module.completionRate}%` }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2 : RETOURS CLIENTS & INCIDENTS */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden mt-10">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Voix du Client (Feedbacks)</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Derniers avis et signalements</p>
          </div>
          
          <div className="relative w-full md:w-[400px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un chauffeur ou un mot-clé..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chauffeur</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Évaluation</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Commentaire Client</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Catégorie</th>
                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <Loader2 className="animate-spin text-rose-500 mx-auto mb-4" size={32} />
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Chargement des avis...</p>
                  </td>
                </tr>
              ) : filteredFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-400 italic">Aucun retour trouvé.</td>
                </tr>
              ) : filteredFeedbacks.map((feedback) => (
                <tr key={feedback.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <p className="text-sm font-extrabold text-slate-900">{feedback.driver_name}</p>
                    <p className="text-[10px] font-bold text-slate-400">{feedback.date || 'Récemment'}</p>
                  </td>
                  
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className={i < feedback.rating ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"} />
                      ))}
                    </div>
                  </td>
                  
                  <td className="px-8 py-5">
                    <p className="text-sm font-medium text-slate-700 max-w-md truncate" title={feedback.comment}>
                      "{feedback.comment}"
                    </p>
                  </td>
                  
                  <td className="px-8 py-5">
                    <FeedbackBadge type={feedback.type} />
                  </td>
                  
                  <td className="px-8 py-5 text-right">
                    <button className="flex items-center gap-2 ml-auto px-4 py-2 bg-white border border-slate-200 text-[9px] font-black uppercase tracking-widest text-slate-600 rounded-lg hover:border-rose-500 hover:text-rose-600 transition-all opacity-0 group-hover:opacity-100">
                      Ouvrir <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: AJOUTER UN RETOUR CLIENT */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button 
              onClick={() => setShowFeedbackModal(false)} 
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight uppercase mb-1">
              Saisir un <span className="text-rose-600">Retour Client</span>
            </h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">
              Enregistrement manuel via centre d'appel
            </p>

            <form onSubmit={handleSubmitFeedback} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Chauffeur concerné</label>
                <input 
                  type="text" required
                  value={newFeedback.driver_name}
                  onChange={(e) => setNewFeedback({...newFeedback, driver_name: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-rose-500 transition-all" 
                  placeholder="Ex: Youssouf Coulibaly" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Note (/5)</label>
                  <select 
                    value={newFeedback.rating}
                    onChange={(e) => setNewFeedback({...newFeedback, rating: Number(e.target.value)})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-amber-500 outline-none focus:border-rose-500 transition-all"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ Parfait</option>
                    <option value="4">⭐⭐⭐⭐ Très bien</option>
                    <option value="3">⭐⭐⭐ Correct</option>
                    <option value="2">⭐⭐ Médiocre</option>
                    <option value="1">⭐ Mauvais</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Catégorie</label>
                  <select 
                    value={newFeedback.type}
                    onChange={(e) => setNewFeedback({...newFeedback, type: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-rose-500 transition-all"
                  >
                    <option value="compliment">Compliment (Positif)</option>
                    <option value="suggestion">Suggestion (Neutre)</option>
                    <option value="incident">Incident (Négatif)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Commentaire du client</label>
                <textarea 
                  required rows={3}
                  value={newFeedback.comment}
                  onChange={(e) => setNewFeedback({...newFeedback, comment: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-medium outline-none focus:border-rose-500 transition-all resize-none" 
                  placeholder="Écrivez le message laissé par le client..." 
                />
              </div>

              <button 
                type="submit" disabled={isSubmitting}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-600 transition-all shadow-xl flex items-center justify-center gap-3 mt-4 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />}
                Valider et Archiver
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SOUS-COMPOSANTS ---

function KPICard({ title, value, subtitle, icon: Icon, color }: any) {
  const colors: Record<string, string> = {
    amber: 'text-amber-500 bg-amber-50 border-amber-100',
    rose: 'text-rose-500 bg-rose-50 border-rose-100',
    red: 'text-red-500 bg-red-50 border-red-100',
    emerald: 'text-emerald-500 bg-emerald-50 border-emerald-100'
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:shadow-lg transition-all">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center relative z-10 ${colors[color]} group-hover:scale-110 transition-transform`}>
        <Icon size={24} />
      </div>
      <div className="relative z-10">
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
        <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mt-1">{title}</p>
        <p className="text-[9px] font-bold text-slate-400 mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

function FeedbackBadge({ type }: { type: string }) {
  const config: Record<string, { label: string, classes: string }> = {
    compliment: { label: 'Compliment', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    suggestion: { label: 'Suggestion', classes: 'bg-blue-50 text-blue-700 border-blue-200' },
    incident: { label: 'Incident / Plaintes', classes: 'bg-red-50 text-red-700 border-red-200' },
  };

  const current = config[type] || config.suggestion;

  return (
    <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${current.classes}`}>
      {current.label}
    </span>
  );
}