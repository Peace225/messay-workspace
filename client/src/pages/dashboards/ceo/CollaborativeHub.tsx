import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileText, CheckSquare, Mail, Users, Lightbulb, Plus, 
  Clock, Briefcase, ChevronRight, X, Loader2, Send
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// --- CORRECTION DES CHEMINS (3 NIVEAUX : ../../../) ---
import { supabase } from '../../../utils/supabaseClient';
import { useAuth } from '../../../context/AuthContext';
import { useUI } from '../../../context/UIContext';

// --- TYPES ---
type InteractionType = 'REPORT' | 'TASK' | 'MISSION' | 'MAIL' | 'MEETING' | 'SUGGESTION';
type CollaborationStatus = 'pending' | 'in_progress' | 'completed' | 'urgent' | 'archived';

interface CollaborationItem {
  id: string;
  type: InteractionType;
  department_id: string;
  author_name: string;
  title: string;
  content: string;
  status: CollaborationStatus;
  created_at: string;
}

export default function CollaborativeHub() {
  const { userProfile } = useAuth();
  const { showNotification } = useUI();
  
  const [items, setItems] = useState<CollaborationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDept, setActiveDept] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const [newAction, setNewAction] = useState({
    title: '',
    content: '',
    type: 'MISSION' as InteractionType,
    status: 'pending' as CollaborationStatus
  });

  useEffect(() => {
    fetchCollaborations();
    const channel = supabase
      .channel('collaboration_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'collaboration_hub' }, 
        () => fetchCollaborations()
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchCollaborations = async () => {
    try {
      const { data, error } = await supabase
        .from('collaboration_hub')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setIsPublishing(true);
    try {
      const { error } = await supabase.from('collaboration_hub').insert([{
        ...newAction,
        department_id: userProfile.direction,
        author_name: userProfile.nom_complet,
        author_id: userProfile.id
      }]);
      if (error) throw error;
      showNotification("Action transmise au Hub avec succès", "success");
      setShowModal(false);
      setNewAction({ title: '', content: '', type: 'MISSION', status: 'pending' });
    } catch (err) {
      showNotification("Erreur lors de la publication", "error");
    } finally {
      setIsPublishing(false);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => activeDept === 'ALL' || item.department_id === activeDept);
  }, [items, activeDept]);

  const typeConfig: Record<InteractionType, { icon: LucideIcon; color: string; bg: string }> = {
    REPORT: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
    TASK: { icon: CheckSquare, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    MISSION: { icon: Briefcase, color: 'text-orange-600', bg: 'bg-orange-50' },
    MAIL: { icon: Mail, color: 'text-amber-600', bg: 'bg-amber-50' },
    MEETING: { icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    SUGGESTION: { icon: Lightbulb, color: 'text-yellow-600', bg: 'bg-yellow-50' }
  };

  if (loading) return (
    <div className="h-96 flex items-center justify-center">
      <Loader2 className="animate-spin text-orange-600" size={48} />
    </div>
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen text-slate-900">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
             <div className="w-3 h-3 bg-orange-600 rounded-full animate-pulse shadow-[0_0_12px_#ea580c]"></div>
             <span className="text-sm font-bold uppercase tracking-widest text-slate-500">War Room • Master Access</span>
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            CENTRAL <span className="text-orange-600">HUB</span>
          </h1>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-3 px-8 py-5 bg-slate-900 text-white rounded-2xl text-sm font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all transform active:scale-95 border-b-4 border-slate-800"
        >
          <Plus size={20} strokeWidth={3} /> Publier une Action
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* FLUX D'ACTIVITÉ */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* SÉLECTEUR DE DÉPARTEMENT */}
          <div className="flex bg-white p-3 rounded-[2.5rem] border border-slate-200 shadow-xl overflow-x-auto gap-3 no-scrollbar">
            {['ALL', 'OPERATIONS_FLOTTE', 'TECHNIQUE', 'MARKETING_CLIENT', 'DAF'].map(d => (
              <button 
                key={d}
                onClick={() => setActiveDept(d)}
                className={`px-8 py-4 rounded-2xl text-xs font-bold transition-all whitespace-nowrap tracking-widest uppercase ${
                  activeDept === d ? 'bg-orange-600 text-white shadow-lg scale-105' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {d.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* LISTE DES INTERACTIONS */}
          <div className="space-y-6">
            {filteredItems.length === 0 ? (
              <div className="p-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-300">
                <p className="text-slate-400 font-medium text-lg italic">Aucune donnée transmise pour ce département.</p>
              </div>
            ) : filteredItems.map((item) => {
              const Config = typeConfig[item.type];
              const Icon = Config.icon;
              return (
                <div key={item.id} className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl hover:shadow-2xl hover:border-orange-500/20 transition-all group relative overflow-hidden animate-in slide-in-from-bottom-4">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center space-x-6">
                      <div className={`p-5 ${Config.bg} ${Config.color} rounded-2xl group-hover:bg-orange-600 group-hover:text-white transition-all duration-500 shadow-sm`}>
                        <Icon size={28} />
                      </div>
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{item.type}</span>
                          <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
                          <span className="text-xs font-bold text-orange-600 uppercase tracking-widest bg-orange-50 px-3 py-1 rounded-lg border border-orange-100">
                            {item.department_id.replace('_', ' ')}
                          </span>
                        </div>
                        <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">{item.title}</h3>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="px-5 py-2 bg-slate-100 rounded-xl text-[11px] font-bold uppercase tracking-widest text-slate-600 border border-slate-200">
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-600 font-medium leading-relaxed mb-8 text-lg border-l-4 border-orange-500/20 pl-6 italic">
                    "{item.content}"
                  </p>

                  <div className="flex items-center justify-between pt-8 border-t border-slate-100">
                    <div className="flex items-center space-x-5">
                      <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shadow-lg border border-slate-800 uppercase">
                        {item.author_name.substring(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 uppercase tracking-tight mb-1">{item.author_name}</p>
                        <p className="text-xs font-medium text-slate-500 flex items-center">
                          <Clock size={14} className="mr-2 text-slate-400" /> {new Date(item.created_at).toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <button className="flex items-center space-x-2 text-slate-400 hover:text-orange-600 font-bold text-xs tracking-widest transition-all uppercase">
                      <span>AUDIT COMPLET</span>
                      <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* COLONNE DROITE : RÉUNIONS & PERFORMANCE */}
        <div className="lg:col-span-4 space-y-10">
          <div className="bg-white rounded-[3rem] p-10 text-slate-900 shadow-xl border border-slate-200 relative overflow-hidden group">
            <h3 className="text-xl font-extrabold mb-8 flex items-center tracking-tight uppercase border-b border-slate-100 pb-6">
              <Clock size={24} className="mr-4 text-orange-600" /> AGENDA DIRECTION
            </h3>
            <div className="space-y-5">
              <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-orange-500/20 transition-all cursor-pointer">
                <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-2">Urgent • Demain 10:00</p>
                <p className="font-extrabold text-lg text-slate-900 tracking-tight uppercase">Point Stratégique Zone Nord</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- MODAL DE SOUMISSION --- */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-3xl rounded-[3rem] p-12 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 text-slate-400 hover:text-slate-900 transition-colors">
              <X size={32} />
            </button>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase mb-10">
              TRANSMETTRE <span className="text-orange-500">ACTION</span>
            </h2>
            
            <form className="space-y-8" onSubmit={handlePublish}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Catégorie</label>
                      <select 
                        value={newAction.type}
                        onChange={(e) => setNewAction({...newAction, type: e.target.value as InteractionType})}
                        className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.5rem] font-bold text-sm text-slate-900 outline-none focus:border-orange-500 transition-all cursor-pointer"
                      >
                        <option value="MISSION">🎯 MISSION STRATÉGIQUE</option>
                        <option value="REPORT">📊 RAPPORT D'AUDIT</option>
                        <option value="SUGGESTION">💡 SUGGESTION D'AMÉLIORATION</option>
                      </select>
                  </div>
                  <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">État Initial</label>
                      <select 
                        value={newAction.status}
                        onChange={(e) => setNewAction({...newAction, status: e.target.value as CollaborationStatus})}
                        className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.5rem] font-bold text-sm text-slate-900 outline-none focus:border-orange-500 transition-all cursor-pointer"
                      >
                        <option value="pending">EN ATTENTE</option>
                        <option value="urgent">🚨 URGENT</option>
                        <option value="in_progress">EN COURS DE TRAITEMENT</option>
                      </select>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Titre de l'action stratégique</label>
                  <input 
                    type="text" 
                    value={newAction.title}
                    onChange={(e) => setNewAction({...newAction, title: e.target.value})}
                    placeholder="Ex: Optimisation des flux zone SUD..." 
                    className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.5rem] font-bold text-lg text-slate-900 outline-none focus:border-orange-500 transition-all placeholder:text-slate-400" 
                    required
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Note opérationnelle détaillée</label>
                  <textarea 
                    rows={5} 
                    value={newAction.content}
                    onChange={(e) => setNewAction({...newAction, content: e.target.value})}
                    className="w-full p-6 bg-slate-50 border border-slate-200 rounded-[1.5rem] font-medium text-lg text-slate-700 outline-none focus:border-orange-500 transition-all resize-none leading-relaxed placeholder:text-slate-400" 
                    placeholder="Décrivez les objectifs et les résultats attendus avec précision..."
                    required
                  ></textarea>
                </div>

                <button 
                  disabled={isPublishing}
                  className="w-full bg-slate-900 text-white py-6 rounded-[1.5rem] font-extrabold text-sm uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-xl flex items-center justify-center gap-4 active:scale-95 disabled:opacity-50 mt-4"
                >
                  {isPublishing ? <Loader2 className="animate-spin" size={24} /> : <><Send size={22} /> DIFFUSER DANS LE HUB CENTRAL</>}
                </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}