// src/pages/dashboards/operations/SecurityMaintenanceTab.tsx
import React from 'react';
import { ShieldAlert, Siren, Wrench } from 'lucide-react';

export default function SecurityMaintenanceTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      
      {/* Maintenance & Sécurité Proactive */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-extrabold uppercase tracking-tight text-slate-900">
            Contrôle <span className="text-orange-600">Technique</span>
          </h3>
          <span className="p-3 bg-slate-100 text-slate-600 rounded-2xl"><Wrench size={24} /></span>
        </div>
        <p className="text-sm text-slate-500 mb-6 border-l-4 border-orange-500 pl-4 italic">
          "Éviter toute interruption de service pour défaillance mécanique."
        </p>
        <div className="space-y-4">
           <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-2xl flex justify-between items-center">
             <span className="font-bold text-slate-900 text-sm">Flotte Conforme</span>
             <span className="text-emerald-600 font-black">94%</span>
           </div>
           <div className="p-5 bg-orange-50 border border-orange-100 rounded-2xl flex justify-between items-center">
             <span className="font-bold text-slate-900 text-sm">Vérification Équipements de Sécurité</span>
             <span className="text-xs font-bold bg-orange-200 text-orange-800 px-3 py-1 rounded">En cours</span>
           </div>
        </div>
      </div>

      {/* Gestion des Incidents (Intervention Rapide) */}
      <div className="bg-red-50 p-10 rounded-[3rem] border border-red-100 shadow-xl">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-extrabold uppercase tracking-tight text-red-900">
            Unité d'Intervention <span className="text-red-600">Rapide</span>
          </h3>
          <span className="p-3 bg-red-600 text-white rounded-2xl animate-pulse"><Siren size={24} /></span>
        </div>
        
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-red-200 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-black text-red-600 tracking-widest uppercase">Alerte GPS - Excès de vitesse</span>
              <span className="text-[10px] font-bold text-slate-400">Il y a 2 min</span>
            </div>
            <p className="font-bold text-slate-900 text-sm">Tricycle TR-088 - Zone Cocody</p>
            <button className="mt-4 w-full py-2 bg-red-100 text-red-700 font-bold text-xs uppercase rounded hover:bg-red-200 transition-colors">
              Déclencher Intervention
            </button>
          </div>
          
          <div className="bg-white p-5 rounded-2xl border border-slate-200 opacity-60">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-black text-slate-600 tracking-widest uppercase">Panne Signalée</span>
              <span className="text-[10px] font-bold text-slate-400">Il y a 1h</span>
            </div>
            <p className="font-bold text-slate-900 text-sm">Tricycle TR-012 (Résolu)</p>
          </div>
        </div>
      </div>
      
    </div>
  );
}