import React, { useState, useEffect } from 'react';
import { 
  Server, Code, Database, Activity, 
  Bug, GitPullRequest, Cpu, AlertTriangle, 
  CheckCircle2, Clock, Search, Filter, 
  ChevronRight, Plus, X, Send, Loader2,
  Smartphone, Map, BarChart4, Terminal, HardDrive, Wifi
} from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function TechnicalDashboard() {
  const { showNotification } = useUI();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<any[]>([]);
  const [liveLogs, setLiveLogs] = useState<string[]>([
    "[SYSTEM] Initialisation des services... OK",
    "[DB] Connexion au cluster primaire... OK"
  ]);

  // Modal de signalement de Bug / Ticket
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    department: 'Dev Logiciel',
    priority: 'moyenne',
    description: '',
    assignee: 'Non assigné'
  });

  // --- DONNÉES DE SUPERVISION AVANCÉES (MOCK) ---
  const SYSTEMS_HEALTH = [
    { id: 1, name: "App Client (iOS/Android)", status: "operationnel", uptime: "99.9%", ping: "42ms", cpu: 32, ram: 45, icon: Smartphone },
    { id: 2, name: "App Chauffeur", status: "operationnel", uptime: "99.8%", ping: "38ms", cpu: 28, ram: 40, icon: Map },
    { id: 3, name: "Moteur de Pricing (Data)", status: "degrade", uptime: "98.5%", ping: "150ms", cpu: 85, ram: 92, icon: BarChart4 },
    { id: 4, name: "API Principale & Serveurs", status: "operationnel", uptime: "99.9%", ping: "25ms", cpu: 45, ram: 60, icon: Server },
  ];

  useEffect(() => {
    fetchTickets();

    // Simulation de logs en temps réel
    const logMessages = [
      "[INFO] Requête POST /api/v1/rides (200 OK)",
      "[WARN] Latence détectée sur le noeud Data-3",
      "[INFO] Synchronisation GPS terminée",
      "[ERROR] Timeout sur le service de paiement externe",
      "[INFO] Déploiement du patch UI réussi"
    ];
    
    const interval = setInterval(() => {
      setLiveLogs(prev => {
        const newLogs = [...prev, `${new Date().toLocaleTimeString()} ${logMessages[Math.floor(Math.random() * logMessages.length)]}`];
        return newLogs.slice(-8); // Garde les 8 derniers logs
      });
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tech_tickets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      setTickets([
        { id: 'TKT-1042', title: 'Bug affichage carte (App Chauffeur)', department: 'Dev Logiciel', priority: 'haute', status: 'en_cours', assignee: 'Dev Full Stack', date: '08 Avr' },
        { id: 'TKT-1043', title: 'Ajustement algorithme surge pricing', department: 'Data & Analyse', priority: 'moyenne', status: 'ouvert', assignee: 'Data Analyst', date: '08 Avr' },
        { id: 'TKT-1040', title: 'Refonte UI Dashboard Operations', department: 'Dev Logiciel', priority: 'faible', status: 'resolu', assignee: 'UI/UX Designer', date: '05 Avr' },
        { id: 'TKT-1039', title: 'Latence Serveur de base de données', department: 'Support Technique', priority: 'critique', status: 'resolu', assignee: 'CTO', date: '04 Avr' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('tech_tickets').insert([{
        title: newTicket.title,
        department: newTicket.department,
        priority: newTicket.priority,
        description: newTicket.description,
        assignee: newTicket.assignee,
        status: 'ouvert'
      }]);

      if (error) throw error;

      showNotification("Ticket technique créé", "success");
      setShowTicketModal(false);
      setNewTicket({ title: '', department: 'Dev Logiciel', priority: 'moyenne', description: '', assignee: 'Non assigné' });
      fetchTickets();
    } catch (err) {
      showNotification("Erreur de création du ticket", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTickets = tickets.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-[#0a0f1c] min-h-screen text-slate-200">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-gradient-to-br from-cyan-400 to-blue-600 text-white rounded-2xl shadow-lg shadow-cyan-500/20 relative overflow-hidden">
            <Cpu size={28} strokeWidth={2} className="relative z-10" />
            <div className="absolute inset-0 bg-white/20 blur-md animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight uppercase">
              Direction <span className="text-cyan-400">Technique</span>
            </h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Supervision • Ingénierie • Déploiements</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-3 px-8 py-4 bg-slate-800/50 backdrop-blur-md text-white border border-slate-700/50 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-slate-700 hover:border-slate-500 transition-all active:scale-95">
            <GitPullRequest size={18} /> Déploiements CI/CD
          </button>
          <button 
            onClick={() => setShowTicketModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-cyan-500 text-slate-900 rounded-2xl text-xs font-black uppercase tracking-widest shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:bg-cyan-400 transition-all active:scale-95"
          >
            <Bug size={18} /> Signaler un Bug
          </button>
        </div>
      </div>

      {/* KPI CARDS (Glassmorphism) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Uptime Global" value="99.9%" subtitle="Disponibilité cible: 99.99%" icon={Activity} color="cyan" />
        <KPICard title="Tickets Ouverts" value={tickets.filter(t => t.status !== 'resolu').length} subtitle="Dans le backlog actif" icon={Bug} color="orange" />
        <KPICard title="Requêtes / min" value="4,250" subtitle="Trafic cluster principal" icon={Database} color="blue" />
        <KPICard title="Alertes Actives" value="1" subtitle="Nécessite intervention" icon={AlertTriangle} color="red" />
      </div>

      {/* SECTION 1 : ÉTAT DES SYSTÈMES & SERVEURS */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-white uppercase tracking-tight flex items-center gap-3">
            <Server className="text-cyan-400" /> État des Noeuds & Infrastructure
          </h2>
          <span className="flex items-center gap-2 text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-400/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Monitoring En Ligne
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SYSTEMS_HEALTH.map((system) => (
            <div key={system.id} className="bg-slate-800/40 backdrop-blur-xl p-6 rounded-[2rem] border border-slate-700/50 shadow-lg hover:border-cyan-500/50 transition-all relative overflow-hidden group">
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className={`p-3 rounded-xl transition-colors ${
                  system.status === 'operationnel' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20 animate-pulse'
                }`}>
                  <system.icon size={24} />
                </div>
                <StatusBadge status={system.status} />
              </div>
              
              <h3 className="text-sm font-black text-white uppercase tracking-tight mb-5 relative z-10">{system.name}</h3>
              
              {/* Jauges Serveur (NOUVEAU) */}
              <div className="space-y-3 mb-5 relative z-10">
                <div>
                  <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase mb-1">
                    <span className="flex items-center gap-1"><Cpu size={10}/> CPU</span>
                    <span>{system.cpu}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${system.cpu > 80 ? 'bg-red-500' : 'bg-cyan-500'}`} style={{ width: `${system.cpu}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase mb-1">
                    <span className="flex items-center gap-1"><HardDrive size={10}/> RAM</span>
                    <span>{system.ram}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${system.ram > 80 ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${system.ram}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-end border-t border-slate-700/50 pt-4 relative z-10">
                <div>
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Uptime</p>
                  <p className="text-sm font-black text-emerald-400">{system.uptime}</p>
                </div>
                <div className="text-right flex flex-col items-end">
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1"><Wifi size={10}/> Ping</p>
                  <p className="text-sm font-black text-slate-300">{system.ping}</p>
                </div>
              </div>

              {/* Effet fond Cyber */}
              <div className="absolute -right-12 -bottom-12 opacity-[0.02] text-cyan-400 group-hover:scale-110 transition-transform duration-700">
                <Code size={150} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2 : SPLIT LAYOUT (TICKETS & LOGS) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
        
        {/* COLONNE GAUCHE (2/3) : TICKET TRACKER */}
        <div className="lg:col-span-2 bg-slate-800/40 backdrop-blur-xl rounded-[2.5rem] border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-white uppercase tracking-tight flex items-center gap-2">
                <GitPullRequest size={20} className="text-cyan-400" /> Backlog & Sprints
              </h2>
            </div>
            <div className="relative w-full sm:w-[250px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Chercher un ticket..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-slate-700 rounded-xl text-xs font-bold text-white focus:ring-1 focus:ring-cyan-500 outline-none placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-slate-900/40 border-b border-slate-700/50">
                <tr>
                  <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">ID & Sujet</th>
                  <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Priorité</th>
                  <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">État</th>
                  <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Assigné</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-700/20 transition-colors cursor-pointer group">
                    <td className="px-6 py-4">
                      <p className="text-[10px] font-black text-cyan-500 uppercase tracking-widest mb-1">{ticket.id}</p>
                      <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{ticket.title}</p>
                    </td>
                    <td className="px-6 py-4"><PriorityBadge priority={ticket.priority} /></td>
                    <td className="px-6 py-4"><TicketStatus status={ticket.status} /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-slate-700 text-slate-300 rounded-full flex items-center justify-center font-black text-[9px] uppercase border border-slate-600">
                          {ticket.assignee.substring(0, 2)}
                        </div>
                        <span className="text-[11px] font-bold text-slate-400">{ticket.assignee}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* COLONNE DROITE (1/3) : LIVE LOGS (NOUVEAU) */}
        <div className="bg-[#050914] rounded-[2.5rem] border border-slate-700/50 shadow-2xl flex flex-col overflow-hidden relative">
          <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 z-10">
            <h2 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Terminal size={14} className="text-emerald-500" /> Terminal Live
            </h2>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          </div>
          <div className="p-5 flex-1 font-mono text-[10px] leading-relaxed text-slate-400 space-y-2 z-10 h-[300px] overflow-y-auto custom-scrollbar">
            {liveLogs.map((log, idx) => (
              <div key={idx} className={`${log.includes('ERROR') ? 'text-red-400' : log.includes('WARN') ? 'text-orange-400' : 'text-emerald-400/80'}`}>
                {log}
              </div>
            ))}
            <div className="animate-pulse text-slate-600">_</div>
          </div>
          {/* Effet lueur Terminal */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-emerald-500/5 blur-[80px] pointer-events-none"></div>
        </div>

      </div>

      {/* --- MODAL : CRÉER UN TICKET (Glassmorphism) --- */}
      {showTicketModal && (
        <div className="fixed inset-0 bg-[#0a0f1c]/80 backdrop-blur-md z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-slate-800/90 backdrop-blur-xl w-full max-w-xl rounded-[2.5rem] p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative border border-slate-600">
            <button onClick={() => setShowTicketModal(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white transition-colors bg-slate-700/50 rounded-full"><X size={20} /></button>
            <h2 className="text-2xl font-extrabold text-white tracking-tight uppercase mb-1 flex items-center gap-3">
              <Bug className="text-cyan-400" /> Nouveau Ticket
            </h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 border-b border-slate-700 pb-4">Signaler une anomalie au support N3</p>

            <form onSubmit={handleCreateTicket} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sujet / Erreur</label>
                <input 
                  type="text" required value={newTicket.title} onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                  className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-2xl font-bold text-white outline-none focus:border-cyan-500 transition-all placeholder:text-slate-600" 
                  placeholder="Ex: Crash sur l'écran de paiement..." 
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Périmètre</label>
                  <select value={newTicket.department} onChange={(e) => setNewTicket({...newTicket, department: e.target.value})} className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-2xl font-bold text-slate-300 outline-none focus:border-cyan-500 transition-all cursor-pointer">
                    <option value="Dev Logiciel">Application Mobile</option>
                    <option value="Data & Analyse">Base de Données / Algo</option>
                    <option value="Support Technique">Serveurs / Infrastructure</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sévérité</label>
                  <select value={newTicket.priority} onChange={(e) => setNewTicket({...newTicket, priority: e.target.value})} className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-2xl font-bold text-slate-300 outline-none focus:border-cyan-500 transition-all cursor-pointer">
                    <option value="faible">Mineure (UI/UX)</option>
                    <option value="moyenne">Moyenne (Bug non bloquant)</option>
                    <option value="haute">Haute (Bloquant partiel)</option>
                    <option value="critique">Critique (Crash Production)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Détails (Logs, URL, Comportement)</label>
                <textarea 
                  required rows={4} value={newTicket.description} onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                  className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-2xl font-mono text-sm text-white outline-none focus:border-cyan-500 transition-all resize-none placeholder:text-slate-600" 
                  placeholder="Stacktrace ou étapes pour reproduire..." 
                />
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] flex items-center justify-center gap-3 mt-6 disabled:opacity-50">
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />} Soumettre le ticket
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// --- SOUS-COMPOSANTS UTILES ---

function KPICard({ title, value, subtitle, icon: Icon, color }: any) {
  const colors: Record<string, string> = {
    cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-500/20',
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    red: 'text-red-400 bg-red-500/10 border-red-500/20'
  };

  return (
    <div className="bg-slate-800/40 backdrop-blur-md p-6 rounded-[2rem] border border-slate-700/50 shadow-lg flex items-center gap-5 relative overflow-hidden group hover:bg-slate-800/60 transition-colors">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colors[color]} shadow-inner`}>
        <Icon size={24} />
      </div>
      <div>
        <h3 className="text-3xl font-black text-white tracking-tight drop-shadow-md">{value}</h3>
        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-1">{title}</p>
        <p className="text-[9px] font-bold text-slate-500 mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const isOk = status === 'operationnel';
  return (
    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border backdrop-blur-sm ${
      isOk ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-orange-500/20 text-orange-300 border-orange-500/30'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isOk ? 'bg-emerald-400 animate-pulse shadow-[0_0_5px_#34d399]' : 'bg-orange-400'}`}></span>
      {isOk ? 'Opérationnel' : 'Dégradé'}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const config: Record<string, { label: string, classes: string }> = {
    faible: { label: 'Faible', classes: 'bg-slate-700/50 text-slate-400 border-slate-600' },
    moyenne: { label: 'Moyenne', classes: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
    haute: { label: 'Haute', classes: 'bg-orange-500/10 text-orange-400 border-orange-500/30' },
    critique: { label: 'Critique', classes: 'bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_10px_rgba(248,113,113,0.3)] animate-pulse' },
  };
  const current = config[priority] || config.faible;
  return (
    <span className={`inline-block px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${current.classes}`}>
      {current.label}
    </span>
  );
}

function TicketStatus({ status }: { status: string }) {
  const config: Record<string, { label: string, classes: string, icon: any }> = {
    ouvert: { label: 'Ouvert', classes: 'text-orange-400', icon: AlertTriangle },
    en_cours: { label: 'En Dev', classes: 'text-cyan-400', icon: Code },
    resolu: { label: 'Déployé', classes: 'text-emerald-400', icon: CheckCircle2 },
  };
  const current = config[status] || config.ouvert;
  const Icon = current.icon;
  return (
    <span className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${current.classes}`}>
      <Icon size={12} strokeWidth={3} /> {current.label}
    </span>
  );
}