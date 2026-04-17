// src/pages/dashboards/operations/OperationsDashboard.tsx
import React, { useState, useEffect } from 'react';
import { 
  MapPin, Users, ShieldAlert, 
  UserX, Wallet, Loader2, Clock, AlertTriangle, LogOut
} from 'lucide-react';

import { supabase } from '../../../utils/supabaseClient';
import { useAuth } from '../../../context/AuthContext';

import SupervisionTab from './SupervisionTab';
import OnboardingTab from './OnboardingTab';
import SecurityMaintenanceTab from './SecurityMaintenanceTab';

export default function OperationsDashboard() {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<any[]>([]);

  // 1. DÉFINITION INTELLIGENTE DE L'ONGLET PAR DÉFAUT
  // Si c'est le Chef de Flotte, on le fait atterrir directement sur la Maintenance !
  const [activeTab, setActiveTab] = useState<'SUPERVISION' | 'ONBOARDING' | 'SECURITE'>(
    userProfile?.role === 'CHEF DE FLOTTE' ? 'SECURITE' : 'SUPERVISION'
  );

  useEffect(() => {
    fetchKpis();
  }, []);

  const fetchKpis = async () => {
    const { data, error } = await supabase.from('ops_kpi_metrics').select('*');
    if (!error && data) {
      setKpis(data);
    }
    setLoading(false);
  };

  const handleSwitchRole = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = '/'; 
    } catch (error) {
      window.location.href = '/';
    }
  };

  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-orange-600 mb-4" size={48} />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Initialisation Terrain...</p>
      </div>
    );
  }

  const getKpiIcon = (label: string) => {
    if (label.includes('Attente')) return Clock;
    if (label.includes('Annulation')) return AlertTriangle;
    return Users;
  };

  // 2. FILTRAGE DYNAMIQUE DES ONGLETS
  const allTabs = [
    { id: 'SUPERVISION', label: 'Supervision & Performance', icon: MapPin },
    { id: 'ONBOARDING', label: 'Onboarding Conducteurs', icon: Users },
    { id: 'SECURITE', label: 'Sécurité & Maintenance', icon: ShieldAlert }
  ];

  const visibleTabs = allTabs.filter(tab => {
    // Si on est sur l'onglet Onboarding ET que le rôle est Chef de Flotte, on le cache !
    if (tab.id === 'ONBOARDING' && userProfile?.role === 'CHEF DE FLOTTE') {
      return false;
    }
    return true;
  });

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen text-slate-900">
      
      {/* HEADER : AUTORITÉS ET POUVOIRS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm font-bold uppercase tracking-[0.1em] text-slate-500">Direction des Opérations</span>
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            OPÉRATIONS <span className="text-orange-600">& TERRAIN</span>
          </h1>
        </div>
        
        {/* BOUTONS D'ACTIONS RAPIDES */}
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={handleSwitchRole}
            className="flex items-center gap-3 px-6 py-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm hover:bg-red-600 hover:text-white transition-all"
          >
            <LogOut size={18} /> Changer de rôle
          </button>

          {/* On pourrait aussi cacher ces boutons au Chef de Flotte si nécessaire ! */}
          <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm hover:border-orange-500 hover:text-orange-600 transition-all">
            <UserX size={18} /> Bloquer Chauffeur
          </button>
          <button className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95">
            <Wallet size={18} /> Frais Logistiques
          </button>
        </div>
      </div>

      {/* LES KPI OFFICIELS MESSAY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {kpis.map((kpi) => (
          <MetricCard 
            key={kpi.id}
            label={kpi.label} 
            value={kpi.value} 
            subValue={kpi.target} 
            icon={getKpiIcon(kpi.label)} 
            color={kpi.status === 'good' ? (kpi.label.includes('Attente') ? 'blue' : 'emerald') : 'red'} 
            status={kpi.status}
          />
        ))}
      </div>

      {/* LES AXES STRATÉGIQUES (Onglets Filtrés) */}
      <div className="flex bg-white p-3 rounded-[2.5rem] border border-slate-200 shadow-sm overflow-x-auto gap-3 no-scrollbar w-fit">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-3 px-8 py-4 rounded-2xl text-xs font-bold transition-all whitespace-nowrap tracking-widest uppercase ${
                activeTab === tab.id 
                  ? 'bg-slate-900 text-white shadow-lg scale-105' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon size={16} className={activeTab === tab.id ? 'text-orange-500' : ''} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* CONTENU DES AXES */}
      <div className="animate-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'SUPERVISION' && <SupervisionTab />}
        {activeTab === 'ONBOARDING' && <OnboardingTab />}
        {activeTab === 'SECURITE' && <SecurityMaintenanceTab />}
      </div>
    </div>
  );
}

function MetricCard({ label, value, subValue, icon: Icon, color, status }: any) {
  const colors: any = {
    emerald: 'text-emerald-600 bg-emerald-100',
    orange: 'text-orange-600 bg-orange-100',
    blue: 'text-blue-600 bg-blue-100',
    red: 'text-red-600 bg-red-100',
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all">
      <div className="flex items-center justify-between mb-6">
        <div className={`p-4 rounded-xl ${colors[color]}`}>
          <Icon size={24} />
        </div>
        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${status === 'good' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600'}`}>
          {subValue}
        </span>
      </div>
      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
    </div>
  );
}