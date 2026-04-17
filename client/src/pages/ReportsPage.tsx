import React, { useState } from 'react';
import { 
  BarChart3, TrendingUp, Download, Calendar, 
  DollarSign, MapPin, ArrowUpRight, Activity, 
  CreditCard, PieChart, CheckCircle2 
} from 'lucide-react';
import { useUI } from '../context/UIContext';

export default function ReportsPage() {
  const { showNotification } = useUI();
  const [timeframe, setTimeframe] = useState('Ce Mois');
  const [isExporting, setIsExporting] = useState(false);

  // --- DONNÉES SIMULÉES (À relier à Supabase plus tard) ---
  const kpis = {
    revenue: 14580000,
    trips: 24350,
    avgBasket: 600,
    growth: '+18.4%'
  };

  const weeklyRevenue = [
    { day: 'Lun', amount: 450000, height: '45%' },
    { day: 'Mar', amount: 520000, height: '52%' },
    { day: 'Mer', amount: 480000, height: '48%' },
    { day: 'Jeu', amount: 610000, height: '61%' },
    { day: 'Ven', amount: 850000, height: '85%' },
    { day: 'Sam', amount: 1100000, height: '100%' },
    { day: 'Dim', amount: 950000, height: '90%' },
  ];

  const topZones = [
    { name: 'Plateau-Dokui', revenue: 4250000, trips: 7083, trend: 'up' },
    { name: 'Yopougon Maroc', revenue: 3800000, trips: 6333, trend: 'up' },
    { name: 'Cocody Angré', revenue: 3100000, trips: 5166, trend: 'stable' },
    { name: 'Abobo Baoulé', revenue: 2400000, trips: 4000, trend: 'down' },
  ];

  // --- SIMULATION EXPORT PDF/EXCEL ---
  const handleExport = () => {
    setIsExporting(true);
    showNotification("Génération du rapport financier en cours...", "info");
    setTimeout(() => {
      setIsExporting(false);
      showNotification("Rapport exporté avec succès (PDF)", "success");
    }, 2000);
  };

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER BI */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-slate-900 text-white rounded-2xl shadow-lg">
            <BarChart3 size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Business <span className="text-orange-600">Intelligence</span></h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Analyses, Revenus & Croissance</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm gap-2">
            <Calendar size={18} className="text-slate-400" />
            <select 
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-slate-900 uppercase tracking-widest outline-none cursor-pointer"
            >
              <option>Aujourd'hui</option>
              <option>Cette Semaine</option>
              <option>Ce Mois</option>
              <option>Ce Trimestre</option>
            </select>
          </div>

          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95 disabled:opacity-50 border-b-4 border-slate-800 hover:border-orange-700"
          >
            <Download size={18} className={isExporting ? "animate-bounce" : ""} /> 
            {isExporting ? "Génération..." : "Exporter Rapport"}
          </button>
        </div>
      </div>

      {/* KPIs MASSIFS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Chiffre d'Affaires Global" value={`${new Intl.NumberFormat('fr-FR').format(kpis.revenue)} F`} trend={kpis.growth} icon={DollarSign} color="emerald" />
        <KPICard title="Volume de Courses" value={new Intl.NumberFormat('fr-FR').format(kpis.trips)} trend="+12%" icon={Activity} color="orange" />
        <KPICard title="Panier Moyen / Course" value={`${kpis.avgBasket} F`} trend="+2%" icon={CreditCard} color="blue" />
        <KPICard title="Taux de Conversion" value="84.2%" trend="+5.4%" icon={PieChart} color="pink" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* GRAPHIQUE PRINCIPAL (CSS PUR) - 8 COLONNES */}
        <div className="lg:col-span-8 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-12 border-b border-slate-100 pb-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Revenus Hebdomadaires</h3>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Évolution des encaissements tricycles</p>
            </div>
            <div className="flex items-center gap-3 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
              <TrendingUp size={18} className="text-emerald-600" />
              <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-widest">Tendance Positive</span>
            </div>
          </div>

          {/* GRAPHIQUE EN BARRES CSS */}
          <div className="flex-1 flex items-end justify-between gap-4 h-64 mt-auto">
            {weeklyRevenue.map((data, index) => (
              <div key={index} className="flex flex-col items-center gap-4 w-full group cursor-pointer">
                {/* Info bulle au survol */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg mb-2 whitespace-nowrap shadow-lg">
                  {new Intl.NumberFormat('fr-FR').format(data.amount)} F
                </div>
                
                {/* La Barre */}
                <div className="w-full bg-slate-100 rounded-t-xl rounded-b-md relative overflow-hidden flex items-end h-full">
                  <div 
                    className={`w-full rounded-t-xl transition-all duration-1000 ease-out ${index === 5 ? 'bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)]' : 'bg-slate-800 group-hover:bg-slate-700'}`} 
                    style={{ height: data.height }}
                  >
                    {/* Effet de brillance interne */}
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/10"></div>
                  </div>
                </div>
                
                {/* Label du jour */}
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">{data.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* TOP ZONES - 4 COLONNES */}
        <div className="lg:col-span-4 bg-[#0f172a] rounded-[3rem] p-10 shadow-2xl border-t-[8px] border-emerald-500 flex flex-col">
          <h3 className="text-xl font-extrabold text-white uppercase tracking-tight mb-8 border-b border-white/10 pb-6 flex items-center gap-3">
            <MapPin size={24} className="text-emerald-500" /> Top Performances Zones
          </h3>

          <div className="space-y-6 flex-1">
            {topZones.map((zone, index) => (
              <div key={index} className="bg-white/5 border border-white/10 p-6 rounded-[1.5rem] hover:bg-white/10 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-sm">
                      {index + 1}
                    </div>
                    <h4 className="text-sm font-extrabold text-white uppercase tracking-wide">{zone.name}</h4>
                  </div>
                  <ArrowUpRight size={18} className={zone.trend === 'up' ? 'text-emerald-500' : zone.trend === 'down' ? 'text-red-500' : 'text-slate-500'} />
                </div>
                
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Chiffre d'Affaires</p>
                    <p className="text-xl font-black text-emerald-400">{new Intl.NumberFormat('fr-FR').format(zone.revenue)} <span className="text-xs">F</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Courses</p>
                    <p className="text-sm font-bold text-white">{new Intl.NumberFormat('fr-FR').format(zone.trips)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* SECTION SECONDAIRE : OBJECTIFS */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm mt-10">
         <div className="flex flex-col md:flex-row items-center justify-between gap-6">
           <div>
             <h3 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Objectif Mensuel (Target Q2)</h3>
             <p className="text-sm font-medium text-slate-500 mt-1">Avancement vers le seuil de rentabilité fixé par la Direction.</p>
           </div>
           <div className="text-right">
             <p className="text-3xl font-black text-slate-900">85%</p>
             <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-md inline-block mt-1">En bonne voie</p>
           </div>
         </div>
         
         <div className="mt-8 h-6 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner border border-slate-200">
           <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 relative" style={{ width: '85%' }}>
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9InBhdHRlcm4iIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTAgNDBMNDAgMEgwdjQweiIgZmlsbD0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjIpIiAvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNwYXR0ZXJuKSIgLz48L3N2Zz4=')] opacity-30"></div>
           </div>
         </div>
      </div>

    </div>
  );
}

// --- SOUS-COMPOSANT KPI ---
function KPICard({ title, value, trend, icon: Icon, color }: any) {
  const colors: Record<string, string> = {
    emerald: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    orange: 'text-orange-700 bg-orange-50 border-orange-100',
    blue: 'text-blue-700 bg-blue-50 border-blue-100',
    pink: 'text-pink-700 bg-pink-50 border-pink-100',
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between h-48">
      <div className="flex items-start justify-between">
        <div className={`p-4 rounded-2xl ${colors[color]}`}>
          <Icon size={24} />
        </div>
        <span className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-widest ${trend.startsWith('+') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {trend}
        </span>
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">{title}</p>
        <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
      </div>
    </div>
  );
}