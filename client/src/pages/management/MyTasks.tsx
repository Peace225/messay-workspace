import React, { useEffect, useState, useMemo } from 'react';
import { 
  CheckSquare, Plus, Clock, AlertCircle, 
  Circle, CheckCircle2, MoreVertical, Filter,
  Calendar as CalendarIcon, User as UserIcon,
  Loader2, X, Send, Share2, Search, ArrowUpRight
} from 'lucide-react';
import { supabase } from '../../utils/supabaseClient';
import { useAuth } from '../../context/AuthContext';

export default function MyTasks() {
  const { userProfile } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTasks();
  }, [userProfile]);

  const fetchTasks = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('dept_tasks')
      .select('*')
      .eq('department_id', userProfile?.direction)
      .order('created_at', { ascending: false });
    setTasks(data || []);
    setLoading(false);
  };

  // Logique de filtrage et recherche
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesFilter = filter === 'all' || task.status === filter;
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, searchQuery]);

  const stats = useMemo(() => ({
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
  }), [tasks]);

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-50 text-red-600 border-red-100';
      case 'urgent': return 'bg-red-600 text-white border-red-600 animate-pulse';
      case 'low': return 'bg-slate-50 text-slate-500 border-slate-100';
      default: return 'bg-orange-50 text-orange-600 border-orange-100';
    }
  };

  const handleShare = (taskTitle: string) => {
    // Simulation de partage (copie lien ou notification)
    const shareText = `Mission Messay : ${taskTitle}. Consultable dans le Workspace.`;
    navigator.clipboard.writeText(shareText);
    alert("Lien de collaboration copié dans le presse-papier !");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* HEADER & ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-slate-900 text-orange-500 rounded-lg shadow-lg">
              <CheckSquare size={20} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Operations Control</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">
            Gestion des <span className="text-orange-600">Missions</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-4 bg-white border border-slate-200 text-slate-400 hover:text-slate-900 rounded-2xl transition-all shadow-sm">
            <Share2 size={20} />
          </button>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95 border-b-4 border-slate-800"
          >
            <Plus size={18} strokeWidth={3} /> Nouvelle Mission
          </button>
        </div>
      </div>

      {/* STATS DE PERFORMANCE RAPIDES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Missions" value={stats.total} color="slate" />
        <StatCard label="En attente" value={stats.pending} color="orange" />
        <StatCard label="Taux de complétion" value={`${Math.round((stats.completed / stats.total) * 100 || 0)}%`} color="emerald" />
      </div>

      {/* BARRE DE PILOTAGE : FILTRES & RECHERCHE */}
      <div className="bg-white p-4 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full lg:w-auto">
          {['all', 'pending', 'in_progress', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                filter === status 
                ? 'bg-slate-900 text-white shadow-lg' 
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              {status === 'all' ? 'Toutes' : status.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Rechercher une mission..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-medium outline-none focus:border-orange-500 transition-all"
          />
        </div>
      </div>

      {/* LISTE DES TÂCHES */}
      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="animate-spin text-orange-600" size={40} />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Synchronisation sécurisée...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <div className="p-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-300">
              <p className="text-slate-400 font-medium italic">Aucun résultat ne correspond à vos critères.</p>
            </div>
          ) : filteredTasks.map(task => (
            <div 
              key={task.id} 
              className="group bg-white p-6 rounded-[2.2rem] border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-5">
                <button className={`mt-1 transition-transform active:scale-90 ${task.status === 'completed' ? 'text-emerald-500' : 'text-slate-300 hover:text-orange-500'}`}>
                  {task.status === 'completed' ? <CheckCircle2 size={26} /> : <Circle size={26} />}
                </button>
                
                <div className="space-y-2">
                  <h3 className={`text-lg font-bold tracking-tight uppercase ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-3 py-1 rounded-md border text-[8px] font-black uppercase tracking-widest ${getPriorityStyle(task.priority)}`}>
                      {task.priority || 'Normal'}
                    </span>
                    <span className="flex items-center text-slate-400 text-[9px] font-bold uppercase tracking-widest">
                      <Clock size={12} className="mr-1.5" /> {task.due_date || 'ASAP'}
                    </span>
                    <span className="flex items-center text-slate-400 text-[9px] font-bold uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                      <UserIcon size={12} className="mr-1.5" /> {task.assigned_to_name || 'Équipe Ops'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t lg:border-t-0 pt-4 lg:pt-0">
                <button 
                  onClick={() => handleShare(task.title)}
                  className="flex items-center gap-2 px-4 py-2 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-orange-600 transition-all"
                >
                  <Share2 size={14} /> Partager
                </button>
                <div className="h-4 w-px bg-slate-200"></div>
                <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL SIMPLIFIÉE */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight uppercase mb-8">
              Définir une <span className="text-orange-600">Mission</span>
            </h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Intitulé</label>
                <input type="text" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-orange-500" placeholder="..." />
              </div>
              <button className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition-all">
                Lancer la mission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Composant utilitaire pour les Stats
function StatCard({ label, value, color }: { label: string, value: string | number, color: string }) {
  const colors: any = {
    slate: 'text-slate-900 bg-slate-50 border-slate-100',
    orange: 'text-orange-600 bg-orange-50 border-orange-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  };
  return (
    <div className={`p-6 rounded-[2rem] border ${colors[color]} shadow-sm`}>
      <p className="text-[9px] font-black uppercase tracking-[0.2em] mb-2 opacity-60">{label}</p>
      <div className="flex items-end justify-between">
        <h4 className="text-3xl font-black tracking-tighter">{value}</h4>
        <ArrowUpRight size={20} className="opacity-30" />
      </div>
    </div>
  );
}