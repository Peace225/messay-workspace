import React from 'react';
import { HeartHandshake, MapPin, Gift } from 'lucide-react';

export default function PartnerSection() {
  return (
    <div className="bg-slate-800/40 p-8 rounded-[2.5rem] border border-slate-700/50 shadow-2xl">
      <h2 className="text-xl font-black text-white uppercase mb-8 flex items-center gap-3">
        <HeartHandshake className="text-purple-400" /> Écosystème Partenaires
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <PartnerCard name="Boulangerie du Plateau" type="Cashback 5%" status="Actif" />
        <PartnerCard name="Station Shell" type="Réduction Carburant" status="Actif" />
        <PartnerCard name="Supermarché King" type="Offre Exclusive" status="En négo" />
      </div>
    </div>
  );
}

function PartnerCard({ name, type, status }: any) {
  return (
    <div className="p-6 bg-slate-900/50 rounded-3xl border border-white/5 hover:border-purple-500/50 transition-all group">
      <div className="p-3 bg-purple-500/10 text-purple-400 w-fit rounded-xl mb-4 group-hover:scale-110 transition-transform"><Gift size={20} /></div>
      <h3 className="text-sm font-black text-white uppercase mb-2">{name}</h3>
      <p className="text-xs font-bold text-indigo-400 mb-4">{type}</p>
      <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{status}</span>
    </div>
  );
}