import React, { useState } from 'react';
import { 
  Activity, Route, Users, Banknote, TrendingUp, 
  TrendingDown, Map as MapIcon, Clock, Filter, ChevronRight 
} from 'lucide-react';

// --- TYPES ---
interface KPI {
  id: string;
  title: string;
  value: string;
  trend: string;
  isPositive: boolean;
  icon: React.ElementType;
  color: string;
  bg: string;
}

export default function DashboardPage() {
  // --- ÉTATS (STATES) ---
  const [view, setView] = useState<'today' | 'history'>('today');
  const [isManaging, setIsManaging] = useState(false);
  const [activeAlert, setActiveAlert] = useState<string | null>(null);

  // --- DONNÉES DYNAMIQUES (Simulation) ---
  const kpis: KPI[] = view === 'today' ? [
    { id: '1', title: "Courses du jour", value: "1 240", trend: "+12%", isPositive: true, icon: Route, color: "text-blue-600", bg: "bg-blue-50" },
    { id: '2', title: "Chiffre d'Affaires", value: "850 000 FCFA", trend: "+8%", isPositive: true, icon: Banknote, color: "text-emerald-600", bg: "bg-emerald-50" },
    { id: '3', title: "Chauffeurs Actifs", value: "145", trend: "-2%", isPositive: false, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
    { id: '4', title: "Temps d'attente", value: "4m 30s", trend: "-15%", isPositive: true, icon: Activity, color: "text-orange-600", bg: "bg-orange-50" },
  ] : [
    { id: '1', title: "Total Hebdomadaire", value: "8 560", trend: "+5%", isPositive: true, icon: Route, color: "text-blue-600", bg: "bg-blue-50" },
    { id: '2', title: "CA Hebdomadaire", value: "5 420 000 FCFA", trend: "+2%", isPositive: true, icon: Banknote, color: "text-emerald-600", bg: "bg-emerald-50" },
    { id: '3', title: "Moy. Chauffeurs", value: "138", trend: "+10%", isPositive: true, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
    { id: '4', title: "Moy. Attente", value: "5m 12s", trend: "+4%", isPositive: false, icon: Activity, color: "text-orange-600", bg: "bg-orange-50" },
  ];

  return (
    <div className="relative space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
      
      {/* 1. HEADER & FILTRE DE TEMPS */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-slate-800 tracking-tight leading-none italic">MESSAY <span className="text-green-600">LIVE</span></h1>
          <p className="text-slate-500 font-medium">Analyse des flux opérationnels - Abidjan</p>
        </div>
        
        {/* BOUTONS DE FILTRE DYNAMIQUE */}
        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
           <button 
            onClick={() => setView('today')}
            className={`px-5 py-2.5 text-xs font-black rounded-xl transition-all ${view === 'today' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
           >
             AUJOURD'HUI
           </button>
           <button 
            onClick={() => setView('history')}
            className={`px-5 py-2.5 text-xs font-black rounded-xl transition-all ${view === 'history' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
           >
             HISTORIQUE
           </button>
        </div>
      </div>

      {/* 2. GRILLE DES KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => (
          <div key={kpi.id} className="group bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 cursor-default">
            <div className="flex justify-between items-start mb-6">
              <div className={`p-4 rounded-2xl ${kpi.bg} ${kpi.color} group-hover:scale-110 transition-all duration-500`}>
                <kpi.icon size={26} strokeWidth={2.5} />
              </div>
              <div className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-[10px] font-black ${kpi.isPositive ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                {kpi.isPositive ? <TrendingUp size={12} strokeWidth={3} /> : <TrendingDown size={12} strokeWidth={3} />}
                <span>{kpi.trend}</span>
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">{kpi.title}</p>
            <h3 className="text-3xl font-black text-slate-800 tracking-tight">{kpi.value}</h3>
          </div>
        ))}
      </div>

      {/* 3. ZONE CENTRALE & ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* CARTE (Visualisation) */}
        <div className="lg:col-span-8 bg-white p-5 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[500px] flex flex-col group">
           <div className="flex items-center justify-between mb-4 px-3">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center">
                <MapIcon size={18} className="mr-2 text-green-500" />
                Zones de Chalandise
              </h3>
              <button className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-green-600 transition-colors">
                <Filter size={18} />
              </button>
           </div>
           <div className="relative flex-1 w-full bg-slate-50 border border-slate-100 rounded-[2rem] flex items-center justify-center">
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Connecté au flux temps réel...</p>
           </div>
        </div>

        {/* SIDEBAR ACTIONS */}
        <div className="lg:col-span-4 space-y-6">
           {/* BOUTON D'ACTION PRINCIPAL */}
           <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
              <div className="relative z-10">
                <h4 className="text-xl font-black mb-2">MESSAY <span className="text-green-500">PRO</span></h4>
                <p className="text-slate-400 text-sm mb-8">Gérez les attributions des tricycles et les zones de déploiement.</p>
                
                <button 
                  onClick={() => setIsManaging(!isManaging)}
                  className="w-full py-4 bg-green-500 hover:bg-green-400 text-slate-900 font-black rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center space-x-2"
                >
                  <span>{isManaging ? "FERMER LA CONSOLE" : "GÉRER LA FLOTTE"}</span>
                  <ChevronRight size={18} className={isManaging ? "rotate-90 transition-transform" : ""} />
                </button>
              </div>
           </div>

           {/* ALERTES INTERACTIVES */}
           <div className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-6">Flux Collaboratif</h4>
              <div className="space-y-3">
                 {['MAJ v2.4.0', 'Maintenance T-04', 'Audit Hebdomadaire'].map((alert) => (
                   <button 
                    key={alert}
                    onClick={() => setActiveAlert(alert)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${activeAlert === alert ? 'bg-green-50 border-green-200 shadow-inner' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-slate-300'}`}
                   >
                     <span className={`text-xs font-bold ${activeAlert === alert ? 'text-green-700' : 'text-slate-700'}`}>{alert}</span>
                     <div className={`w-1.5 h-1.5 rounded-full ${activeAlert === alert ? 'bg-green-500 animate-ping' : 'bg-slate-300'}`} />
                   </button>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* 4. MODAL / OVERLAY DE GESTION (S'affiche quand on clique sur Gérer) */}
      {isManaging && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsManaging(false)} />
          <div className="relative bg-white w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl border border-white">
            <h2 className="text-3xl font-black text-slate-800 mb-4 tracking-tight underline decoration-green-500 decoration-4 underline-offset-8">Console de Gestion</h2>
            <p className="text-slate-500 mb-8">Sélectionnez une unité pour modifier son statut opérationnel.</p>
            <div className="grid grid-cols-2 gap-4 mb-10 italic font-medium">
               <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-slate-400">Section Tricycles</div>
               <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-slate-400">Section Chauffeurs</div>
            </div>
            <button 
              onClick={() => setIsManaging(false)}
              className="px-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all"
            >
              FERMER LA CONSOLE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}