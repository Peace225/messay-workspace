import React from 'react';
// ✅ Utilisation d'icônes 100% standards et garanties
import { Smartphone, Globe, TrendingUp } from 'lucide-react';

export default function CampaignSection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-slate-800/40 p-8 rounded-[2.5rem] border border-slate-700/50">
        <h2 className="text-xl font-black text-white uppercase mb-6 flex items-center gap-3">
          <TrendingUp className="text-indigo-400" /> Publicités & Réseaux
        </h2>
        <div className="space-y-4">
          <CampaignCard title="Promo Ramadan 2026" platform="Instagram" reach="12.4k" budget="150k" />
          <CampaignCard title="Recrutement Chauffeurs" platform="Facebook" reach="8.2k" budget="50k" />
        </div>
      </div>
      <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 p-8 rounded-[2.5rem] border border-indigo-500/20">
        <h2 className="text-xl font-black text-white uppercase mb-4">Planning Éditorial</h2>
        <p className="text-sm text-slate-400 mb-6">Prochains posts prévus par le Community Manager.</p>
        <div className="p-4 bg-slate-900/50 rounded-2xl border border-white/5 text-xs font-bold text-indigo-300 italic">
          "Vidéo témoignage du chauffeur du mois - Lundi 10:00"
        </div>
      </div>
    </div>
  );
}

function CampaignCard({ title, platform, reach, budget }: any) {
  return (
    <div className="flex items-center justify-between p-5 bg-slate-900/50 rounded-2xl border border-white/5">
      <div className="flex items-center gap-4">
        {/* ✅ Remplacement par Smartphone et Globe */}
        {platform === 'Instagram' ? (
          <Smartphone className="text-pink-400" size={20} />
        ) : (
          <Globe className="text-blue-400" size={20} />
        )}
        <div>
          <p className="text-sm font-bold text-white">{title}</p>
          <p className="text-[10px] text-slate-500 uppercase">{platform}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs font-black text-indigo-400">{reach}</p>
        <p className="text-[10px] text-slate-500 font-bold">{budget} FCFA</p>
      </div>
    </div>
  );
}