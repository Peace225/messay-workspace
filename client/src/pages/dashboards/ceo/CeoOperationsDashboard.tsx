import React, { useState, useMemo, useEffect } from 'react';
import { 
  Truck, MapPin, Navigation, AlertTriangle, 
  Clock, BarChart3, Search, BatteryCharging, 
  Activity, ArrowUpRight, ChevronRight, Send, Briefcase, Plus, FileText,
  Users, ClipboardList, Loader2, X, CheckCircle
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

// --- TYPES ---
interface VehicleStatus {
  id: string;
  code: string; 
  driver: string;
  zone: string;
  battery: number;
  status: 'active' | 'idle' | 'maintenance' | 'offline';
}

interface Directive {
  id: string;
  title: string;
  content: string;
  type: string;
  target_dept: string;
  created_at: string;
  status: string;
}

export default function CeoOperationsDashboard() {
  const { userProfile } = useAuth();
  const { showNotification } = useUI();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [directives, setDirectives] = useState<Directive[]>([]);
  const [showDirectiveModal, setShowDirectiveModal] = useState(false); // Modal CEO -> Ops
  const [showReportModal, setShowReportModal] = useState(false);       // Modal Ops -> CEO
  const [isSending, setIsSending] = useState(false);

  const isCEO = userProfile?.direction === 'direction_generale';
  const isOpsManager = userProfile?.direction === 'operations_flotte';

  // --- CHARGEMENT DES DIRECTIVES (FLUX TEMPS RÉEL) ---
  useEffect(() => {
    const fetchDirectives = async () => {
      const { data } = await supabase
        .from('collaboration_hub')
        .select('*')
        .eq('department_id', 'operations_flotte')
        .order('created_at', { ascending: false })
        .limit(10);
      setDirectives(data || []);
    };
    fetchDirectives();

    const channel = supabase.channel('ops_communication')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'collaboration_hub' }, payload => {
        if (payload.new.department_id === 'operations_flotte') {
          setDirectives(prev => [payload.new as Directive, ...prev]);
        }
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // --- ENVOI DE DONNÉES (DIRECTIVE OU RAPPORT) ---
  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>, type: 'PROJET' | 'REPORT') => {
    e.preventDefault();
    setIsSending(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      const { error } = await supabase.from('collaboration_hub').insert([{
        title: formData.get('title'),
        content: formData.get('content'),
        type: type,
        target_dept: type === 'PROJET' ? formData.get('target_dept') : 'DIRECTION_GENERALE',
        department_id: 'operations_flotte',
        author_name: userProfile?.nom_complet || 'Utilisateur',
        status: 'pending'
      }]);

      if (error) throw error;
      showNotification(type === 'REPORT' ? "Rapport transmis au CEO" : "Directive envoyée", "success");
      setShowDirectiveModal(false);
      setShowReportModal(false);
    } catch (err) {
      showNotification("Erreur de transmission", "error");
    } finally {
      setIsSending(false);
    }
  };

  // --- FILTRAGE FLOTTE ---
  const MOCK_FLEET: VehicleStatus[] = [
    { id: '1', code: 'T-102', driver: 'Moussa B.', zone: 'Plateau-Dokui', battery: 85, status: 'active' },
    { id: '2', code: 'T-105', driver: 'Koffi A.', zone: 'Cocody Angré', battery: 12, status: 'idle' },
    { id: '3', code: 'T-108', driver: 'Yao K.', zone: 'Yopougon Maroc', battery: 45, status: 'maintenance' },
  ];

  const filteredFleet = useMemo(() => {
    return MOCK_FLEET.filter(unit => unit.code.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm]);

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50/50 min-h-screen">
      
      {/* 1. HEADER DE COMMANDEMENT : Plus clair et lisible */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 bg-orange-600 rounded-full animate-pulse shadow-[0_0_12px_rgba(234,88,12,0.4)]"></div>
            <span className="text-sm font-bold uppercase tracking-widest text-slate-500">Operations Control Center</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            LOGISTIQUE <span className="text-orange-600">& FLOTTE</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
           {/* SI CEO : BOUTON DIRECTIVE | SI OPS : BOUTON RAPPORT */}
           {isCEO ? (
             <button onClick={() => setShowDirectiveModal(true)} className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-sm font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95 border-b-4 border-slate-800">
               <Send size={18} /> Nouvelle Directive
             </button>
           ) : isOpsManager && (
             <button onClick={() => setShowReportModal(true)} className="flex items-center gap-3 px-8 py-4 bg-orange-600 text-white rounded-2xl text-sm font-bold uppercase tracking-widest shadow-xl hover:bg-orange-700 transition-all active:scale-95 border-b-4 border-orange-800">
               <FileText size={18} /> Envoyer Rapport CEO
             </button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* MONITORING LIVE */}
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <StatCard label="Tricycles Actifs" value="84" subValue="Flotte en course" icon={Truck} color="orange" progress={91} />
            <StatCard label="Chauffeurs Online" value="156" subValue="Réseau Messay" icon={Users} color="emerald" progress={88} />
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900 uppercase">Suivi de la Flotte</h3>
              <div className="relative w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Rechercher (Code, Zone)..." 
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all" 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                />
              </div>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs font-bold text-slate-600 uppercase tracking-widest border-b border-slate-200">
                <tr>
                  <th className="px-8 py-5">Code</th>
                  <th className="px-8 py-5">Opérateur</th>
                  <th className="px-8 py-5">Zone</th>
                  <th className="px-8 py-5 text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFleet.map((unit) => (
                  <tr key={unit.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-6 font-extrabold text-slate-900 text-lg">{unit.code}</td>
                    <td className="px-8 py-6 text-base font-bold text-slate-800">{unit.driver}</td>
                    <td className="px-8 py-6 text-sm text-slate-600 font-medium">{unit.zone}</td>
                    <td className="px-8 py-6 text-right"><StatusBadge status={unit.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SIDEBAR : FLUX DE COMMUNICATION */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl border-t-[8px] border-orange-600">
             <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-6">
               <h4 className="font-extrabold text-2xl flex items-center gap-3 uppercase tracking-tight">
                 <Briefcase size={24} className="text-orange-500" /> Flux Direction
               </h4>
               <div className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse shadow-[0_0_8px_orange]"></div>
             </div>
             
             <div className="space-y-5 max-h-[600px] overflow-y-auto pr-3 custom-scrollbar">
               {directives.map((dir) => (
                 <div key={dir.id} className={`p-6 bg-white/5 border border-white/10 rounded-[1.5rem] border-l-4 transition-all hover:bg-white/10 ${dir.type === 'REPORT' ? 'border-emerald-500' : 'border-orange-500'}`}>
                   <div className="flex justify-between items-start mb-4">
                      <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest ${dir.type === 'REPORT' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'}`}>
                        {dir.type}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{new Date(dir.created_at).toLocaleDateString()}</span>
                   </div>
                   <p className="text-lg font-bold text-white mb-2 leading-tight uppercase tracking-tight">{dir.title}</p>
                   <p className="text-sm text-slate-300 leading-relaxed italic font-medium">"{dir.content}"</p>
                 </div>
               ))}
               {directives.length === 0 && (
                 <div className="text-center py-10 text-slate-500 italic">Aucune communication en cours.</div>
               )}
             </div>
          </div>
        </div>
      </div>

      {/* --- MODAL : ENVOI RAPPORT (OPS VERS CEO) --- */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[300] flex items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-white w-full max-w-3xl rounded-[2.5rem] p-12 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowReportModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors"><X size={32} /></button>
            <h2 className="text-3xl font-extrabold text-slate-900 uppercase mb-8 tracking-tight">
              RAPPORT DE <span className="text-emerald-600">MISSION</span>
            </h2>
            
            <form onSubmit={(e) => handleSendMessage(e, 'REPORT')} className="space-y-8">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Objet du Rapport</label>
                <input name="title" required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-base text-slate-900 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all" placeholder="Ex: Clôture déploiement Zone Nord" />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Détails et Observations</label>
                <textarea name="content" rows={5} required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-base text-slate-900 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all resize-none" placeholder="Décrivez les résultats obtenus et les éventuels blocages..." />
              </div>

              <button disabled={isSending} className="w-full py-6 bg-slate-900 text-white rounded-[1.5rem] font-bold text-sm uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                {isSending ? <Loader2 className="animate-spin" /> : <><CheckCircle size={20} /> TRANSMETTRE AU DIRECTEUR GÉNÉRAL</>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL : ENVOI DIRECTIVE (CEO VERS OPS) --- */}
      {showDirectiveModal && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[300] flex items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-white w-full max-w-3xl rounded-[2.5rem] p-12 shadow-2xl relative border border-slate-200">
            <button onClick={() => setShowDirectiveModal(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors"><X size={32} /></button>
            <h2 className="text-3xl font-extrabold text-slate-900 uppercase mb-8 tracking-tight">
              DIRECTIVE <span className="text-orange-600">STRATÉGIQUE</span>
            </h2>
            
            <form onSubmit={(e) => handleSendMessage(e, 'PROJET')} className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Cible</label>
                  <select name="target_dept" className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 cursor-pointer transition-all">
                    <option value="FLOTTE">GESTION DE FLOTTE</option>
                    <option value="CHAUFFEURS">RÉSEAU CHAUFFEURS</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Niveau</label>
                  <select className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 cursor-pointer transition-all">
                    <option>🚨 URGENT</option>
                    <option>📅 NORMAL</option>
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Objet</label>
                <input name="title" required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-base text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="Ex: Audit du parc Angré" />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Instruction détaillée</label>
                <textarea name="content" rows={5} required className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-base text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all resize-none" placeholder="Instructions détaillées..." />
              </div>
              <button disabled={isSending} className="w-full py-6 bg-slate-900 text-white rounded-[1.5rem] font-bold text-sm uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50">
                {isSending ? <Loader2 className="animate-spin" /> : <><Send size={20} /> ENVOYER L'ORDRE</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SOUS-COMPOSANTS ---
function StatCard({ label, value, subValue, icon: Icon, color, progress }: any) {
  const colorClass = color === 'orange' ? 'text-orange-700 bg-orange-50 border-orange-100' : 'text-emerald-700 bg-emerald-50 border-emerald-100';
  const barClass = color === 'orange' ? 'bg-orange-500' : 'bg-emerald-500';
  
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all">
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-[1.2rem] ${colorClass}`}><Icon size={28} /></div>
        <div className="text-right">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{label}</p>
          <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
        </div>
      </div>
      <div className="flex justify-between text-xs font-bold text-slate-600 mb-3"><span>{subValue}</span><span>{progress}%</span></div>
      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200"><div className={`h-full ${barClass} transition-all duration-1000`} style={{ width: `${progress}%` }} /></div>
    </div>
  );
}

function StatusBadge({ status }: any) {
  const styles: any = { 
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200', 
    idle: 'bg-orange-50 text-orange-700 border-orange-200', 
    maintenance: 'bg-red-50 text-red-700 border-red-200', 
    offline: 'bg-slate-100 text-slate-600 border-slate-300' 
  };
  const labels: any = { active: 'En Course', idle: 'Disponible', maintenance: 'Atelier', offline: 'Inactif' };
  
  return <span className={`px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest border ${styles[status]}`}>{labels[status] || status}</span>;
}