// src/pages/dashboards/operations/SupervisionTab.tsx
import React, { useState, useEffect } from 'react';
import { MapPin, Crosshair, Activity, Loader2 } from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient'; // Connexion à ta base

export default function SupervisionTab() {
  const [liveTrips, setLiveTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrips();

    // OPTIONNEL MAIS PUISSANT : Mise à jour en Temps Réel !
    // Si une course change dans Supabase, l'écran se met à jour tout seul.
    const channel = supabase.channel('trips_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ops_live_trips' }, () => {
        fetchTrips();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchTrips = async () => {
    const { data, error } = await supabase
      .from('ops_live_trips')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (!error && data) {
      setLiveTrips(data);
    }
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Maillage Géographique */}
      <div className="lg:col-span-8 bg-white p-6 rounded-[3rem] border border-slate-200 shadow-xl relative min-h-[500px] flex flex-col">
        <div className="flex items-center justify-between mb-6 px-4">
          <h3 className="text-lg font-extrabold uppercase tracking-tight flex items-center">
            <MapPin className="mr-2 text-orange-600" /> Maillage Géographique
          </h3>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-100 px-4 py-2 rounded-full">
            Déploiement Zones Fortes
          </span>
        </div>
        
        <div className="flex-1 bg-[#f8fafc] rounded-[2rem] border-2 border-dashed border-slate-200 relative flex items-center justify-center overflow-hidden">
          <div className="text-center z-10">
            <Crosshair size={48} className="mx-auto text-slate-300 mb-4 animate-[spin_10s_linear_infinite]" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Radar Temps Réel</p>
          </div>
          {/* Pings (Simulation GPS) */}
          <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-orange-500 rounded-full animate-ping"></div>
          <div className="absolute bottom-1/3 right-1/4 w-3 h-3 bg-emerald-500 rounded-full animate-ping" style={{ animationDelay: '500ms' }}></div>
        </div>
      </div>

      {/* Suivi en Temps Réel (Connecté à la Base de Données) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-[#0f172a] rounded-[2.5rem] p-8 text-white shadow-2xl border-t-[6px] border-orange-600 min-h-[500px]">
          <h3 className="text-lg font-bold uppercase tracking-tight mb-6 flex items-center">
            <Activity className="mr-3 text-orange-500" /> Suivi Temps Réel
          </h3>
          
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-orange-500" /></div>
          ) : (
            <div className="space-y-4">
              {liveTrips.map((trip) => (
                <div key={trip.id} className={`bg-white/5 border p-4 rounded-2xl ${trip.health === 'danger' ? 'border-red-500/50' : 'border-white/10'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-black text-orange-400 tracking-widest">{trip.reference}</span>
                    <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wider ${trip.health === 'danger' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                      {trip.status}
                    </span>
                  </div>
                  <p className="font-bold text-white text-sm">
                    {trip.health === 'danger' ? 'Intervention Requise' : 'Standard Respecté'}
                  </p>
                  <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                    <MapPin size={12} /> {trip.driver_name} • {trip.zone}
                  </p>
                </div>
              ))}
              
              {liveTrips.length === 0 && (
                <p className="text-center text-slate-500 text-sm italic py-4">Aucune course en cours</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}