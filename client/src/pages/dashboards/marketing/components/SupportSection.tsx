import React from 'react';
import { PhoneCall, ShieldAlert, PackageSearch, Clock } from 'lucide-react';

export default function SupportSection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-slate-800/40 p-8 rounded-[2.5rem] border border-slate-700/50">
        <h2 className="text-xl font-black text-white uppercase mb-6 flex items-center gap-3">
          <ShieldAlert className="text-red-500" /> Réclamations en cours
        </h2>
        <div className="space-y-4">
          <TicketRow client="Awa K." issue="Comportement Chauffeur" priority="Urgent" time="5m" />
          <TicketRow client="Moussa S." issue="Erreur de trajet" priority="Moyenne" time="1h" />
        </div>
      </div>
      <div className="bg-slate-800/40 p-8 rounded-[2.5rem] border border-slate-700/50">
        <h2 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-6 flex items-center gap-2">
          <PackageSearch size={18} /> Objets Trouvés
        </h2>
        <div className="space-y-3">
          <LostItem name="Clés de maison" status="En dépôt" />
          <LostItem name="iPhone 13" status="Restitué" />
        </div>
      </div>
    </div>
  );
}

function TicketRow({ client, issue, priority, time }: any) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
      <div className="flex items-center gap-4">
        <div className={`w-2 h-8 rounded-full ${priority === 'Urgent' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
        <div><p className="text-xs font-black text-slate-400 uppercase">{client}</p><p className="text-sm font-bold text-white">{issue}</p></div>
      </div>
      <div className="flex items-center gap-2 text-slate-500"><Clock size={14} /><span className="text-xs font-bold">{time}</span></div>
    </div>
  );
}

function LostItem({ name, status }: any) {
  return (
    <div className="p-3 bg-slate-900/30 rounded-xl border border-white/5 flex justify-between items-center">
      <p className="text-xs font-bold text-slate-300">{name}</p>
      <span className={`text-[8px] font-black uppercase px-2 py-1 rounded ${status === 'Restitué' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-500'}`}>{status}</span>
    </div>
  );
}