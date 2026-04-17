import { useState, useMemo } from 'react';
import { 
  PlayCircle, Fuel, Bike, Target, Zap, 
  Wallet, Settings, ShieldCheck, Gauge, 
  Megaphone, Cpu, Share2, TrendingUp, AlertCircle,
  Users, Handshake, Globe, Rocket, Layers,
  Clock, Activity, Database, ShieldAlert
} from 'lucide-react';
import { formatPrice } from '../utils/formatters';

type Dept = 'FINANCE' | 'OPERATIONS' | 'MARKETING' | 'TECH';

export default function SimulationsPage() {
  const [activeTab, setActiveTab] = useState<Dept>('FINANCE');
  const [isCalculating, setIsCalculating] = useState(false);
  const [report, setReport] = useState<any>(null);

  // --- ÉTATS : MARKETING (Gardé intact) ---
  const [mkt, setMkt] = useState({ 
    digBudget: 500000, digCAC: 1200, 
    tradBudget: 1000000, tradCAC: 3500 
  });

  // --- ÉTATS : FINANCE (Gardé intact) ---
  const [fin, setFin] = useState({ 
    newFleet: 20, partners: 2, 
    customerGrowth: 15, driverCommission: 20,
    opexRef: 5000000 
  });

  // --- ÉTATS : OPERATIONS (Nouveau) ---
  const [ops, setOps] = useState({
    avgWaitTime: 8,      // Temps d'approche en minutes
    incidentRate: 5,     // % de tricycles en panne/accident
    dailyRotation: 18    // Courses par jour par tricycle
  });

  // --- ÉTATS : TECH (Nouveau) ---
  const [tech, setTech] = useState({
    apiUnitCost: 65,     // Coût Google Maps + SMS / course
    serverLoad: 45,      // % de charge CPU
    techDebt: 12         // % de code non-optimisé
  });

  const runSimulation = () => {
    setIsCalculating(true);
    setTimeout(() => {
      let data = {};
      
      switch(activeTab) {
        case 'MARKETING':
          const digUsers = Math.floor(mkt.digBudget / mkt.digCAC);
          const tradUsers = Math.floor(mkt.tradBudget / mkt.tradCAC);
          const totalUsers = digUsers + tradUsers;
          const digWeight = (digUsers / totalUsers) * 100;
          data = {
            title: "Impact Mix Marketing",
            mainVal: totalUsers,
            subVal: `Digital: ${digWeight.toFixed(0)}% du volume`,
            label: "Nouveaux Utilisateurs / Mois",
            decision: mkt.digCAC < mkt.tradCAC 
              ? "DÉCISION : Scaler le Digital. Le traditionnel sert uniquement à la notoriété de zone." 
              : "DÉCISION : Le terrain (Trad) est plus rentable. Augmentez la présence à Adjamé/Yopougon."
          };
          break;

        case 'FINANCE':
          const fleetRevenue = (fin.newFleet * 15000 * 26);
          const scalabilityIndex = (fin.customerGrowth / (fin.newFleet * 0.5)).toFixed(1);
          const netProfit = (fleetRevenue * (fin.driverCommission / 100)) - (fin.opexRef / 10);
          data = {
            title: "Scalabilité & Rentabilité",
            mainVal: netProfit,
            subVal: `Indice de Scalabilité: ${scalabilityIndex}/10`,
            label: "Cash-flow Net Additionnel",
            decision: Number(scalabilityIndex) < 5 
              ? "ALERTE : Croissance trop lente par rapport à l'investissement flotte. Revoyez le taux d'occupation."
              : "CROISSANCE : Modèle scalable. Injectez de nouveaux partenaires pour dominer la zone."
          };
          break;

        case 'OPERATIONS':
          // Logique : Le taux d'annulation explose après 10 min d'attente à Abidjan
          const cancelRate = ops.avgWaitTime > 10 ? (ops.avgWaitTime - 10) * 9 + 5 : 5;
          const availability = 100 - ops.incidentRate;
          data = {
            title: "Fluidité & Disponibilité",
            mainVal: `${cancelRate}%`,
            subVal: `Disponibilité Flotte: ${availability}%`,
            label: "Taux d'annulation estimé",
            decision: cancelRate > 15 
              ? "DÉCISION : Temps d'approche critique. Recrutez des chauffeurs de zone pour réduire le rayon de recherche."
              : "DÉCISION : Fluidité optimale. Maintenez ce ratio pour maximiser la rétention client."
          };
          break;

        case 'TECH':
          // Logique : Stabilité = Inverse de la charge et de la dette technique
          const stability = 100 - (tech.serverLoad / 4) - tech.techDebt;
          const estMonthlyTrips = (fin.newFleet + 50) * ops.dailyRotation * 26; // Base 50 existants
          const apiBill = estMonthlyTrips * tech.apiUnitCost;
          data = {
            title: "Santé Infrastructure",
            mainVal: `${stability.toFixed(1)}%`,
            subVal: `Facture API : ${formatPrice(apiBill)}/mois`,
            label: "Indice de Stabilité Système",
            decision: tech.techDebt > 20 
              ? "ALERTE : Dette technique élevée. Risque de crash au prochain scaling. Priorisez le refactoring."
              : "STABILITÉ : Système robuste. Prêt pour supporter une montée en charge de x5."
          };
          break;
      }

      setReport(data);
      setIsCalculating(false);
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* HEADER EXÉCUTIF */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none"><Rocket size={200} /></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-2">
            <span className="px-3 py-1 bg-green-500 text-[10px] font-black rounded-full text-slate-900 uppercase">Premium AI Engine</span>
          </div>
          <h1 className="text-5xl font-black tracking-tighter">MESSAY <span className="text-green-500">STRATOS</span></h1>
          <p className="text-slate-400 font-medium">Cockpit de décision : Ops, Tech, Finance & Marketing</p>
        </div>
        
        <div className="flex flex-wrap p-1.5 bg-white/5 rounded-2xl backdrop-blur-xl border border-white/10">
          {[
            { id: 'FINANCE', icon: Wallet, label: 'Finance' },
            { id: 'MARKETING', icon: Megaphone, label: 'Marketing' },
            { id: 'OPERATIONS', icon: Bike, label: 'Ops' },
            { id: 'TECH', icon: Cpu, label: 'Tech' },
          ].map((t) => (
            <button key={t.id} onClick={() => {setActiveTab(t.id as Dept); setReport(null);}} className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all font-bold text-xs ${activeTab === t.id ? 'bg-green-600 text-white shadow-lg scale-105' : 'text-slate-400 hover:text-white'}`}>
              <t.icon size={16} />
              <span className="hidden lg:inline">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* PANEL CONFIGURATION */}
        <div className="lg:col-span-5 bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-xl space-y-10">
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter border-b pb-4 flex justify-between items-center">
            Leviers {activeTab}
            <Settings className="text-slate-200 animate-spin-slow" size={20} />
          </h2>

          <div className="space-y-10">
            {/* --- MARKETING --- */}
            {activeTab === 'MARKETING' && (
              <>
                <div className="space-y-6">
                  <div className="flex items-center justify-between"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center"><Globe className="mr-2 text-blue-500" size={14} /> Campagne Digital (Meta/TikTok)</label></div>
                  <input type="number" step="50000" value={mkt.digBudget} onChange={(e)=>setMkt({...mkt, digBudget: Number(e.target.value)})} className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl font-black text-xl" />
                </div>
                <div className="space-y-6">
                  <div className="flex items-center justify-between"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center"><Layers className="mr-2 text-orange-500" size={14} /> Campagne Traditionnelle (Street)</label></div>
                  <input type="number" step="50000" value={mkt.tradBudget} onChange={(e)=>setMkt({...mkt, tradBudget: Number(e.target.value)})} className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl font-black text-xl" />
                </div>
              </>
            )}

            {/* --- FINANCE --- */}
            {activeTab === 'FINANCE' && (
              <>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Injection Nouvelle Flotte (Nombre)</label>
                  <input type="range" min="0" max="100" value={fin.newFleet} onChange={(e)=>setFin({...fin, newFleet: Number(e.target.value)})} className="w-full accent-green-600" />
                  <p className="text-3xl font-black">+{fin.newFleet} Tricycles</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Nouv. Partenaires</label>
                    <input type="number" value={fin.partners} onChange={(e)=>setFin({...fin, partners: Number(e.target.value)})} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Croissance Client (%)</label>
                    <input type="number" value={fin.customerGrowth} onChange={(e)=>setFin({...fin, customerGrowth: Number(e.target.value)})} className="w-full p-4 bg-slate-50 border rounded-2xl font-bold text-green-600" />
                  </div>
                </div>
              </>
            )}

            {/* --- OPERATIONS --- */}
            {activeTab === 'OPERATIONS' && (
              <>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between">Temps d'attente client <span>{ops.avgWaitTime} min</span></label>
                  <input type="range" min="2" max="25" value={ops.avgWaitTime} onChange={(e)=>setOps({...ops, avgWaitTime: Number(e.target.value)})} className="w-full accent-blue-600" />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between">Taux de Pannes/Incidents <span className="text-red-500">{ops.incidentRate}%</span></label>
                  <input type="range" min="0" max="20" value={ops.incidentRate} onChange={(e)=>setOps({...ops, incidentRate: Number(e.target.value)})} className="w-full accent-red-500" />
                </div>
              </>
            )}

            {/* --- TECH --- */}
            {activeTab === 'TECH' && (
              <>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Coût API unitaire (Maps/SMS) FCFA</label>
                  <input type="number" value={tech.apiUnitCost} onChange={(e)=>setTech({...tech, apiUnitCost: Number(e.target.value)})} className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl font-black text-xl" />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between">Dette Technique <span className="text-orange-500">{tech.techDebt}%</span></label>
                  <input type="range" min="0" max="50" value={tech.techDebt} onChange={(e)=>setTech({...tech, techDebt: Number(e.target.value)})} className="w-full accent-orange-500" />
                </div>
              </>
            )}
          </div>

          <button onClick={runSimulation} disabled={isCalculating} className="w-full bg-slate-900 text-white py-7 rounded-[2.5rem] font-black text-xl hover:bg-green-600 transition-all shadow-2xl flex items-center justify-center space-x-3">
            {isCalculating ? <span className="animate-pulse">ANALYSE DU FLUX...</span> : <><PlayCircle /> <span>LANCER SIMULATION</span></>}
          </button>
        </div>

        {/* RESULTS PANEL */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          {report ? (
            <div className="bg-white h-full rounded-[4rem] border border-slate-100 shadow-2xl p-14 flex flex-col justify-between animate-in zoom-in-95 duration-500">
              <div className="space-y-4">
                <div className="inline-flex items-center px-4 py-2 bg-green-50 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest">Projection Stratégique</div>
                <h3 className="text-slate-400 text-xl font-bold">{report.title}</h3>
                <div className="text-7xl lg:text-8xl font-black text-slate-900 tracking-tighter">
                  {typeof report.mainVal === 'number' ? formatPrice(report.mainVal) : report.mainVal}
                </div>
                <p className="text-2xl font-bold text-slate-400 mt-4 underline decoration-green-500 decoration-8 underline-offset-8">
                  {report.subVal}
                </p>
                <div className="mt-6 flex items-center bg-slate-50 p-4 rounded-2xl w-fit text-sm font-bold text-slate-600">
                   <Activity size={16} className="mr-2 text-green-600" /> {report.label}
                </div>
              </div>

              {/* DÉCISION DG */}
              <div className="mt-12 p-8 bg-slate-900 rounded-[3rem] text-white relative group overflow-hidden border-l-8 border-green-500 shadow-2xl">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform">
                  <Handshake size={60} />
                </div>
                <h4 className="text-green-500 font-black text-[10px] uppercase mb-3 tracking-widest">Décision Executive Recommandée</h4>
                <p className="text-xl font-medium leading-relaxed">{report.decision}</p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 h-full rounded-[4rem] border-4 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center group">
               <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500"><Gauge className="text-slate-200" size={40} /></div>
               <h3 className="mt-8 text-3xl font-black text-slate-300 uppercase tracking-tighter">Moteur Stratégique</h3>
               <p className="mt-4 text-slate-400 max-w-sm mx-auto font-medium leading-relaxed">"Simulez l'impact d'une panne massive ou d'un pic de demande à Yopougon pour anticiper les décisions stratégiques."</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Composant icône manquant
const BarChart3 = ({className, size}: any) => <TrendingUp className={className} size={size} />;