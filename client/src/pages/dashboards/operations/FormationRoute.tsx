import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Users, Award, PlayCircle, 
  CheckCircle2, AlertCircle, Clock, 
  Search, Filter, ChevronRight, FileText,
  BarChart, ShieldCheck, Loader2, Plus, X, Send, Presentation
} from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function FormationRoute() {
  const { showNotification } = useUI();
  
  // États des données
  const [searchTerm, setSearchTerm] = useState('');
  const [modules, setModules] = useState<any[]>([]);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // États du formulaire de saisie de score
  const [showEvalModal, setShowEvalModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newEval, setNewEval] = useState({
    driver_name: '',
    driver_id: '',
    score: 0,
  });

  // NOUVEAU : États du formulaire de création de module (Cours)
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [isSubmittingModule, setIsSubmittingModule] = useState(false);
  const [newModule, setNewModule] = useState({
    title: '',
    duration: '30 min',
    type: 'Vidéo + Quiz'
  });

  // --- CHARGEMENT DES DONNÉES DEPUIS SUPABASE ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Récupération des modules
      const { data: modulesData, error: modulesError } = await supabase
        .from('training_modules')
        .select('*')
        .order('created_at', { ascending: false });
      
      // 2. Récupération des évaluations des chauffeurs
      const { data: evalsData, error: evalsError } = await supabase
        .from('driver_evaluations')
        .select('*')
        .order('evaluation_date', { ascending: false });

      if (modulesError || evalsError) throw new Error("Erreur de connexion aux tables");

      setModules(modulesData || []);
      setEvaluations(evalsData || []);

    } catch (error) {
      console.warn("Utilisation des données de secours (Mock Data). Créez les tables dans Supabase !");
      // Fallback enrichi avec plein de nouveaux cours
      setModules([
        { id: 1, title: "Signalisation Routière (Base)", duration: "45 min", type: "Vidéo + Quiz", status: "actif", completion_rate: 92 },
        { id: 2, title: "Sécurité Spécifique Tricycles", duration: "60 min", type: "Vidéo + Quiz", status: "actif", completion_rate: 75 },
        { id: 3, title: "Éco-conduite et Gestion Carburant", duration: "30 min", type: "Interactif", status: "actif", completion_rate: 42 },
        { id: 4, title: "Conduite de Nuit et Intempéries", duration: "40 min", type: "Vidéo", status: "nouveau", completion_rate: 12 },
        { id: 5, title: "Règles de Priorité aux Carrefours", duration: "25 min", type: "Quiz", status: "actif", completion_rate: 88 },
        { id: 6, title: "Premiers Secours (Accidents)", duration: "90 min", type: "Pratique", status: "nouveau", completion_rate: 5 },
      ]);
      setEvaluations([
        { id: '1', driver_id: 'C102', driver_name: 'Moussa Bamba', score: 95, status: 'certifié', evaluation_date: '2026-04-05' },
        { id: '2', driver_id: 'C110', driver_name: 'Seydou Kone', score: 0, status: 'en_cours', evaluation_date: null },
        { id: '3', driver_id: 'C088', driver_name: 'Yao Paterne', score: 45, status: 'échoué', evaluation_date: '2026-04-02' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // --- SOUMISSION D'UN NOUVEAU SCORE ---
  const handleSubmitEval = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const status = newEval.score >= 80 ? 'certifié' : (newEval.score > 0 ? 'échoué' : 'en_cours');

    try {
      const { error } = await supabase.from('driver_evaluations').insert([{
        driver_name: newEval.driver_name,
        driver_id: newEval.driver_id || `C${Math.floor(Math.random() * 900) + 100}`,
        score: newEval.score,
        status: status,
        evaluation_date: new Date().toISOString().split('T')[0]
      }]);

      if (error) throw error;

      showNotification("Évaluation enregistrée avec succès", "success");
      setShowEvalModal(false);
      setNewEval({ driver_name: '', driver_id: '', score: 0 });
      fetchData(); 
    } catch (err) {
      showNotification("Erreur lors de l'enregistrement", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- NOUVEAU : CRÉATION D'UN MODULE DE COURS ---
  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingModule(true);

    try {
      const { error } = await supabase.from('training_modules').insert([{
        title: newModule.title,
        duration: newModule.duration,
        type: newModule.type,
        status: 'nouveau',
        completion_rate: 0
      }]);

      if (error) throw error;

      showNotification("Nouveau cours ajouté au catalogue !", "success");
      setShowModuleModal(false);
      setNewModule({ title: '', duration: '30 min', type: 'Vidéo + Quiz' });
      fetchData(); 
    } catch (err) {
      showNotification("Erreur lors de la création du cours", "error");
    } finally {
      setIsSubmittingModule(false);
    }
  };

  const filteredEvaluations = evaluations.filter(d => 
    d.driver_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (d.driver_id && d.driver_id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-600/20">
            <BookOpen size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Code de la <span className="text-emerald-600">Route</span></h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Formation & Certification des Chauffeurs</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          {/* BOUTON NOUVEAU COURS */}
          <button 
            onClick={() => setShowModuleModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm hover:border-emerald-500 hover:text-emerald-600 transition-all active:scale-95"
          >
            <Presentation size={18} /> Nouveau Module
          </button>
          <button 
            onClick={() => setShowEvalModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-emerald-600 transition-all active:scale-95 border-b-4 border-slate-800 hover:border-emerald-700"
          >
            <Plus size={18} /> Saisir un Score
          </button>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Chauffeurs Certifiés" value={evaluations.filter(e => e.status === 'certifié').length} subtitle="Validés" icon={Award} color="emerald" />
        <KPICard title="Total Évaluations" value={evaluations.length} subtitle="Enregistrées" icon={BarChart} color="blue" />
        <KPICard title="En attente / En cours" value={evaluations.filter(e => e.status === 'en_cours').length} subtitle="Modules assignés" icon={Clock} color="orange" />
        <KPICard title="Échecs récents" value={evaluations.filter(e => e.status === 'échoué').length} subtitle="Nécessitent un rattrapage" icon={AlertCircle} color="red" />
      </div>

      {/* SECTION 1 : CURRICULUM (Les Modules) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Curriculum de Formation</h2>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-200/50 px-3 py-1 rounded-lg">
            {modules.length} Cours disponibles
          </span>
        </div>
        
        {loading ? (
          <div className="flex justify-center p-10"><Loader2 className="animate-spin text-emerald-600" size={40} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <div key={module.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-emerald-500/30 transition-all group cursor-pointer">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-slate-50 text-slate-400 rounded-xl group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                    <PlayCircle size={24} />
                  </div>
                  {module.status === 'nouveau' && (
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest rounded-lg border border-blue-100">Nouveau</span>
                  )}
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 leading-tight mb-2 group-hover:text-emerald-600 transition-colors">{module.title}</h3>
                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">
                  <span className="flex items-center gap-1"><Clock size={12} /> {module.duration}</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span>{module.type}</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Taux d'achèvement global</span>
                    <span className="text-xs font-black text-slate-900">{module.completion_rate}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${module.completion_rate}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2 : SUIVI DES CHAUFFEURS */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden mt-10">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Suivi des Évaluations</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Résultats des tests du Code de la Route</p>
          </div>
          
          <div className="relative w-full md:w-[350px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un chauffeur..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chauffeur</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date d'Évaluation</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Score (sur 100)</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut Légal</th>
                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <Loader2 className="animate-spin text-emerald-500 mx-auto mb-4" size={32} />
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Chargement des dossiers...</p>
                  </td>
                </tr>
              ) : filteredEvaluations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-400 italic">Aucune évaluation trouvée.</td>
                </tr>
              ) : filteredEvaluations.map((driver) => (
                <tr key={driver.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center font-extrabold text-xs uppercase">
                        {driver.driver_name.substring(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{driver.driver_name}</p>
                        <p className="text-[10px] font-bold text-slate-400">{driver.driver_id}</p>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-8 py-5 text-xs font-bold text-slate-600">{driver.evaluation_date || '-'}</td>
                  
                  <td className="px-8 py-5">
                    {driver.status === 'en_cours' ? (
                      <span className="text-slate-400 text-xs font-bold italic">En attente</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-extrabold ${driver.score >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {driver.score}/100
                        </span>
                      </div>
                    )}
                  </td>
                  
                  <td className="px-8 py-5">
                    <StatusBadge status={driver.status} />
                  </td>
                  
                  <td className="px-8 py-5 text-right">
                    <button className="flex items-center gap-2 ml-auto px-4 py-2 bg-white border border-slate-200 text-[9px] font-black uppercase tracking-widest text-slate-600 rounded-lg hover:border-emerald-500 hover:text-emerald-600 transition-all opacity-0 group-hover:opacity-100">
                      Détails <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODAL 1 : SAISIR UN SCORE --- */}
      {showEvalModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowEvalModal(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors"><X size={24} /></button>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight uppercase mb-1">Saisir un <span className="text-emerald-600">Score</span></h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">Mise à jour du dossier chauffeur</p>

            <form onSubmit={handleSubmitEval} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nom du Chauffeur</label>
                <input 
                  type="text" required value={newEval.driver_name} onChange={(e) => setNewEval({...newEval, driver_name: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-emerald-500 transition-all" 
                  placeholder="Ex: Koffi Arnaud" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">ID (Optionnel)</label>
                  <input type="text" value={newEval.driver_id} onChange={(e) => setNewEval({...newEval, driver_id: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-emerald-500 transition-all" placeholder="Ex: C105" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Score (/100)</label>
                  <input type="number" required min="0" max="100" value={newEval.score} onChange={(e) => setNewEval({...newEval, score: Number(e.target.value)})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-emerald-600 outline-none focus:border-emerald-500 transition-all" />
                </div>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3 mt-4 disabled:opacity-50">
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />} Enregistrer le résultat
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2 : AJOUTER UN COURS --- */}
      {showModuleModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowModuleModal(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors"><X size={24} /></button>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight uppercase mb-1">Nouveau <span className="text-emerald-600">Cours</span></h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">Ajouter un module au curriculum</p>

            <form onSubmit={handleAddModule} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Titre du Cours</label>
                <input 
                  type="text" required value={newModule.title} onChange={(e) => setNewModule({...newModule, title: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-emerald-500 transition-all" 
                  placeholder="Ex: Gestion du stress au volant" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Durée</label>
                  <select value={newModule.duration} onChange={(e) => setNewModule({...newModule, duration: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-emerald-500 transition-all">
                    <option value="15 min">15 min</option>
                    <option value="30 min">30 min</option>
                    <option value="45 min">45 min</option>
                    <option value="60 min">1 Heure</option>
                    <option value="90 min">1 Heure 30</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Type</label>
                  <select value={newModule.type} onChange={(e) => setNewModule({...newModule, type: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-emerald-500 transition-all">
                    <option value="Vidéo + Quiz">Vidéo + Quiz</option>
                    <option value="Interactif">Interactif</option>
                    <option value="Lecture">Lecture</option>
                    <option value="Pratique">Pratique Terrain</option>
                  </select>
                </div>
              </div>
              <button type="submit" disabled={isSubmittingModule} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3 mt-4 disabled:opacity-50">
                {isSubmittingModule ? <Loader2 className="animate-spin" size={20} /> : <Plus size={18} />} Créer le Module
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
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    orange: 'text-orange-600 bg-orange-50 border-orange-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    red: 'text-red-600 bg-red-50 border-red-100'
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
      <div className={`absolute -right-6 -bottom-6 opacity-5 ${colors[color].split(' ')[0]}`}>
         <Icon size={100} />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string, classes: string, icon: any }> = {
    certifié: { label: 'Certifié', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: ShieldCheck },
    en_cours: { label: 'En attente', classes: 'bg-blue-50 text-blue-700 border-blue-200', icon: Clock },
    échoué: { label: 'Non Certifié', classes: 'bg-red-50 text-red-700 border-red-200', icon: AlertCircle },
  };

  const current = config[status] || config.en_cours;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${current.classes}`}>
      <Icon size={12} strokeWidth={3} /> {current.label}
    </span>
  );
}