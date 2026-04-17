import React from 'react';
import { 
  BarChart3, TrendingUp, TrendingDown, 
  Calendar, Activity, ArrowUpRight, 
  Target, Zap, Clock 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MyAnalytics() {
  const { userProfile } = useAuth();

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-slate-900 text-orange-500 rounded-lg shadow-lg">
              <BarChart3 size={20} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Performance Intelligence</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">
            Bilans <span className="text-orange-600">Périodiques</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">
            Unité de monitoring : <span className="text-slate-900 font-bold uppercase">{userProfile?.direction?.replace('_', ' ')}</span>
          </p>
        </div>

        <div className="flex gap-3">
          <button className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-orange-500 transition-all shadow-sm">Exporter PDF</button>
          <button className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg">Filtrer les dates</button>
        </div>
      </div>

      {/* KPI PRINCIPAUX (H/M/A) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <KpiCard 
          label="Bilan Hebdomadaire" 
          value="94.2%" 
          trend="+5.2%" 
          isUp={true} 
          icon={Activity} 
          period="Semaine 14"
        />
        <KpiCard 
          label="Bilan Mensuel" 
          value="88.7%" 
          trend="+1.8%" 
          isUp={true} 
          icon={Target} 
          period="Avril 2026"
        />
        <KpiCard 
          label="Bilan Annuel" 
          value="91.0%" 
          trend="-2.4%" 
          isUp={false} 
          icon={Zap} 
          period="Objectif 2026"
        />
      </div>

      {/* SECTION DÉTAILLÉE : PERFORMANCE & HISTORIQUE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* GRAPHIQUE / PROGRESSION (LG: 8) */}
        <div className="lg:col-span-8 bg-white rounded-[3rem] p-10 border border-slate-200 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Indicateurs Clés de Performance</h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-4 py-2 rounded-full border border-slate-100 italic">Temps Réel</span>
          </div>

          <div className="space-y-8">
            <ProgressBar label="Productivité Équipe" value={85} color="bg-orange-600" />
            <ProgressBar label="Qualité de Service (CSAT)" value={92} color="bg-emerald-500" />
            <ProgressBar label="Disponibilité Flotte" value={78} color="bg-blue-600" />
            <ProgressBar label="Respect des Délais" value={64} color="bg-amber-500" />
          </div>
        </div>

        {/* HISTORIQUE / LOGS (LG: 4) */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-slate-900 rounded-[3rem] p-8 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
               <Clock size={200} />
            </div>
            
            <h3 className="text-xl font-bold uppercase mb-6 flex items-center gap-3 relative z-10">
              <Calendar size={20} className="text-orange-500" /> Historique
            </h3>

            <div className="space-y-6 relative z-10">
              {[
                { date: 'Hier', action: 'Bilan Hebdo Validé', status: 'Complété' },
                { date: '02 Avr', action: 'Rapport DAF Transmis', status: 'Archivé' },
                { date: '30 Mar', action: 'Audit Technique S13', status: 'Complété' }
              ].map((log, i) => (
                <div key={i} className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{log.date}</p>
                    <p className="text-xs font-bold">{log.action}</p>
                  </div>
                  <ArrowUpRight size={16} className="text-orange-500" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-orange-600 rounded-[2.5rem] p-8 text-white shadow-xl flex items-center gap-6">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
              <Target size={32} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase opacity-80">Objectif du mois</p>
              <p className="text-2xl font-black uppercase">95% de Succès</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// COMPOSANT : KPI CARD
function KpiCard({ label, value, trend, isUp, icon: Icon, period }: any) {
  return (
    <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
        <Icon size={80} />
      </div>
      
      <div className="flex items-center justify-between mb-6">
        <div className="p-4 bg-slate-50 text-slate-900 rounded-2xl group-hover:bg-orange-600 group-hover:text-white transition-all duration-500">
          <Icon size={24} />
        </div>
        <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black ${isUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trend}
        </div>
      </div>

      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-4xl font-black text-slate-900 tracking-tight mb-4">{value}</h3>
      
      <div className="flex items-center gap-2 text-slate-400 text-[9px] font-bold uppercase tracking-widest border-t border-slate-50 pt-4">
        <Calendar size={12} /> {period}
      </div>
    </div>
  );
}

// COMPOSANT : PROGRESS BAR
function ProgressBar({ label, value, color }: { label: string, value: number, color: string }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-end px-2">
        <span className="text-xs font-black text-slate-900 uppercase tracking-widest">{label}</span>
        <span className="text-sm font-black text-slate-900">{value}%</span>
      </div>
      <div className="h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-50 p-1">
        <div 
          className={`h-full ${color} rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(0,0,0,0.1)]`} 
          style={{ width: `${value}%` }}
        ></div>
      </div>
    </div>
  );
}