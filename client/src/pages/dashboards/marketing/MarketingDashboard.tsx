import React, { useState } from 'react';
import { Megaphone, Users, HeartHandshake, Star, MessageSquare, Gift, TrendingUp, Plus } from 'lucide-react';
import CampaignSection from './components/CampaignSection';
import SupportSection from './components/SupportSection';
import PartnerSection from './components/PartnerSection';

export default function MarketingDashboard() {
  const [activeTab, setActiveTab] = useState<'marketing' | 'sav' | 'partners'>('marketing');

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-[#0a0f1c] min-h-screen text-slate-200">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl shadow-lg shadow-indigo-500/20">
            <Megaphone size={28} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight uppercase">
              Direction <span className="text-indigo-400">Marketing</span>
            </h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">Expérience Client & Croissance</p>
          </div>
        </div>
        <div className="flex gap-4">
           <button className="px-6 py-3 bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-indigo-400 transition-all">
             <Plus size={16} className="inline mr-2"/> Action Rapide
           </button>
        </div>
      </div>

      {/* KPI BAR */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Satisfaction" value="4.8/5" icon={Star} color="yellow" />
        <KPICard title="Tickets SAV" value="14" icon={MessageSquare} color="indigo" />
        <KPICard title="Communauté" value="12.4K" icon={Users} color="pink" />
        <KPICard title="Partenaires" value="28" icon={HeartHandshake} color="purple" />
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex space-x-2 bg-slate-900/80 p-1.5 rounded-2xl border border-white/5 w-fit">
        <button onClick={() => setActiveTab('marketing')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${activeTab === 'marketing' ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:text-white'}`}>Marketing & Com</button>
        <button onClick={() => setActiveTab('sav')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${activeTab === 'sav' ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:text-white'}`}>Service Client (SAV)</button>
        <button onClick={() => setActiveTab('partners')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all ${activeTab === 'partners' ? 'bg-indigo-500 text-white' : 'text-slate-500 hover:text-white'}`}>Partenariats</button>
      </div>

      {/* DYNAMIC CONTENT */}
      <div className="mt-6">
        {activeTab === 'marketing' && <CampaignSection />}
        {activeTab === 'sav' && <SupportSection />}
        {activeTab === 'partners' && <PartnerSection />}
      </div>
    </div>
  );
}

function KPICard({ title, value, icon: Icon, color }: any) {
  const colors: any = { indigo: 'text-indigo-400 bg-indigo-400/10', pink: 'text-pink-400 bg-pink-400/10', purple: 'text-purple-400 bg-purple-400/10', yellow: 'text-yellow-400 bg-yellow-400/10' };
  return (
    <div className="bg-slate-800/40 backdrop-blur-md p-6 rounded-[2rem] border border-slate-700/50 flex items-center gap-5">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colors[color]}`}><Icon size={24} /></div>
      <div><h3 className="text-3xl font-black text-white">{value}</h3><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p></div>
    </div>
  );
}