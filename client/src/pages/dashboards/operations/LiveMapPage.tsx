import React, { useState, useEffect } from 'react';
import { 
  Map, Navigation, Search, AlertTriangle, 
  BatteryCharging, Zap, MapPin, Truck, 
  Crosshair, Radio, ShieldAlert, Loader2 
} from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

// Fausse base de données pour la démo visuelle immédiate
const MOCK_LOCATIONS = [
  { id: '1', vehicle_code: 'T-102', driver_name: 'Moussa B.', zone: 'Plateau-Dokui', x: 45, y: 30, speed: 42, battery: 85, status: 'en_mouvement' },
  { id: '2', vehicle_code: 'T-105', driver_name: 'Koffi A.', zone: 'Cocody Angré', x: 60, y: 40, speed: 0, battery: 12, status: 'a_larret' },
  { id: '3', vehicle_code: 'T-108', driver_name: 'Yao P.', zone: 'Yopougon', x: 25, y: 65, speed: 55, battery: 64, status: 'en_mouvement' },
  { id: '4', vehicle_code: 'T-112', driver_name: 'Seydou K.', zone: 'Abobo', x: 35, y: 20, speed: 0, battery: 45, status: 'sos' },
  { id: '5', vehicle_code: 'T-115', driver_name: 'Amadou D.', zone: 'Marcory', x: 55, y: 75, speed: 30, battery: 92, status: 'en_mouvement' },
];

export default function LiveMapPage() {
  const { showNotification } = useUI();
  const [locations, setLocations] = useState<any[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Remplacer par un vrai fetch Supabase plus tard
    setTimeout(() => {
      setLocations(MOCK_LOCATIONS);
      setLoading(false);
    }, 800);

    // Simulation d'abonnement temps réel
    const channel = supabase.channel('gps_tracking')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicle_locations' }, (payload) => {
        // Logique de mise à jour des positions
        if (payload.new.status === 'sos') {
          showNotification(`ALERTE SOS : Tricycle ${payload.new.vehicle_code}`, "error");
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [showNotification]);

  const filteredLocations = locations.filter(loc => 
    loc.vehicle_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loc.zone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse shadow-[0_0_12px_#3b82f6]"></div>
            <span className="text-sm font-bold uppercase tracking-widest text-slate-500">Live Telemetry & Tracking</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight uppercase">
            Radar <span className="text-blue-600">Flotte</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white px-5 py-3 rounded-2xl border border-slate-200 shadow-sm gap-3">
            <Radio size={20} className="text-emerald-500 animate-pulse" />
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Signal GPS</p>
              <p className="text-sm font-extrabold text-slate-900">Synchronisé</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 h-[750px]">
        
        {/* LA CARTE (RADAR GRID) - GAUCHE 8 COLONNES */}
        <div className="lg:col-span-8 bg-[#0f172a] rounded-[3rem] border-t-[8px] border-blue-600 shadow-2xl relative overflow-hidden flex flex-col">
          
          {/* Outils sur la carte */}
          <div className="absolute top-8 left-8 right-8 z-20 flex justify-between items-center pointer-events-none">
            <div className="bg-slate-900/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 flex items-center gap-4 pointer-events-auto shadow-xl">
              <Search size={20} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Rechercher code, zone..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none text-white text-sm font-bold outline-none placeholder:text-slate-500 w-48 focus:w-64 transition-all"
              />
            </div>
            
            <div className="bg-slate-900/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 flex items-center gap-6 pointer-events-auto shadow-xl">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                 <span className="text-xs font-bold text-white uppercase tracking-widest">Actif</span>
               </div>
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
                 <span className="text-xs font-bold text-white uppercase tracking-widest">SOS</span>
               </div>
            </div>
          </div>

          {/* SIMULATION DE CARTE (Grille + Marqueurs) */}
          <div className="flex-1 relative w-full h-full bg-[#0b1120]" 
               style={{ 
                 backgroundImage: `linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)`,
                 backgroundSize: '40px 40px' 
               }}>
            
            {/* Effet Radar */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-blue-500/20 rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-blue-500/30 rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_20px_#3b82f6]"></div>

            {/* Marqueurs des véhicules */}
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 size={48} className="text-blue-500 animate-spin" />
              </div>
            ) : (
              filteredLocations.map(loc => (
                <button 
                  key={loc.id}
                  onClick={() => setSelectedVehicle(loc)}
                  className={`absolute group transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 hover:z-50 ${selectedVehicle?.id === loc.id ? 'z-40 scale-125' : 'z-10 hover:scale-110'}`}
                  style={{ top: `${loc.y}%`, left: `${loc.x}%` }}
                >
                  <div className="relative flex flex-col items-center">
                    {/* Tooltip Hover */}
                    <div className="absolute bottom-full mb-3 bg-white px-4 py-2 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-200 pointer-events-none">
                      <p className="text-sm font-extrabold text-slate-900">{loc.vehicle_code}</p>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{loc.zone}</p>
                    </div>
                    
                    {/* Point sur la carte */}
                    <div className="relative">
                      {loc.status === 'sos' && <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75 scale-150"></div>}
                      <div className={`w-6 h-6 rounded-full border-2 border-[#0f172a] shadow-lg flex items-center justify-center ${
                        loc.status === 'sos' ? 'bg-red-500' : 
                        loc.status === 'en_mouvement' ? 'bg-emerald-500' : 'bg-orange-500'
                      }`}>
                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* TÉLÉMÉTRIE & ALERTES - DROITE 4 COLONNES */}
        <div className="lg:col-span-4 flex flex-col gap-8 h-full">
          
          {/* VEHICULE SÉLECTIONNÉ */}
          <div className="bg-white rounded-[3rem] border border-slate-200 shadow-xl p-10 flex-shrink-0">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest mb-6 border-b border-slate-100 pb-4 flex items-center gap-3">
              <Crosshair size={20} className="text-blue-500" /> Cible Suivie
            </h3>
            
            {selectedVehicle ? (
              <div className="space-y-8 animate-in slide-in-from-right-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">{selectedVehicle.vehicle_code}</h2>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1 flex items-center gap-2">
                      <MapPin size={14} /> {selectedVehicle.zone}
                    </p>
                  </div>
                  <span className={`px-4 py-2 rounded-xl text-[10px] font-extrabold uppercase tracking-widest ${
                    selectedVehicle.status === 'sos' ? 'bg-red-100 text-red-700 border border-red-200' :
                    selectedVehicle.status === 'en_mouvement' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                    'bg-orange-100 text-orange-700 border border-orange-200'
                  }`}>
                    {selectedVehicle.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                      <Zap size={16} /> <span className="text-[10px] font-bold uppercase tracking-widest">Vitesse</span>
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900">{selectedVehicle.speed} <span className="text-sm text-slate-500">km/h</span></p>
                  </div>
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                      <BatteryCharging size={16} className={selectedVehicle.battery < 20 ? 'text-red-500' : 'text-emerald-500'} /> 
                      <span className="text-[10px] font-bold uppercase tracking-widest">Batterie</span>
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900">{selectedVehicle.battery}%</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Pilote Assigné</p>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-extrabold text-xs uppercase shadow-sm">
                      {selectedVehicle.driver_name.substring(0, 2)}
                    </div>
                    <p className="text-base font-extrabold text-slate-900">{selectedVehicle.driver_name}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center">
                <Map size={48} className="mx-auto text-slate-200 mb-4" />
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Sélectionnez un point sur le radar pour afficher la télémétrie</p>
              </div>
            )}
          </div>

          {/* ALERTES ACTIVES */}
          <div className="bg-[#1e293b] rounded-[3rem] p-10 flex-1 shadow-2xl border border-white/5 overflow-hidden flex flex-col">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-widest mb-6 border-b border-white/10 pb-4 flex items-center gap-3">
              <ShieldAlert size={20} className="text-red-500" /> Alertes Réseau
            </h3>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {locations.filter(l => l.status === 'sos' || l.battery < 20).map(alert => (
                <div key={`alert-${alert.id}`} className={`p-5 rounded-2xl border ${alert.status === 'sos' ? 'bg-red-500/10 border-red-500/30' : 'bg-orange-500/10 border-orange-500/30'} flex items-start gap-4`}>
                  <AlertTriangle size={24} className={alert.status === 'sos' ? 'text-red-500' : 'text-orange-500'} />
                  <div>
                    <h4 className={`text-sm font-extrabold uppercase tracking-tight mb-1 ${alert.status === 'sos' ? 'text-red-400' : 'text-orange-400'}`}>
                      {alert.status === 'sos' ? 'SOS Déclenché' : 'Batterie Faible'}
                    </h4>
                    <p className="text-xs font-bold text-slate-300">
                      Véhicule <span className="text-white">{alert.vehicle_code}</span> ({alert.zone})
                    </p>
                  </div>
                </div>
              ))}
              {locations.filter(l => l.status === 'sos' || l.battery < 20).length === 0 && (
                <div className="text-center py-10 opacity-50">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">Aucune alerte critique</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}