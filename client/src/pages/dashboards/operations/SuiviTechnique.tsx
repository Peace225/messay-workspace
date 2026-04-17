import React, { useState, useEffect } from 'react';
import { 
  Truck, Wrench, AlertTriangle, CheckCircle2, 
  Search, Filter, Activity, Gauge, 
  AlertCircle, ChevronRight, Plus, X, Send, Loader2, PenTool
} from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function SuiviTechnique() {
  const { showNotification } = useUI();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [fleet, setFleet] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal pour signaler une panne
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newIssue, setNewIssue] = useState({
    vehicle_code: '',
    issue_type: 'mécanique',
    description: '',
    severity: 'moyenne'
  });

  useEffect(() => {
    fetchFleet();
  }, []);

  const fetchFleet = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('fleet_vehicles')
        .select('*')
        .order('last_maintenance', { ascending: true });

      if (error) throw error;
      setFleet(data || []);
    } catch (error) {
      // Données de secours (Mock) si la table n'existe pas encore
      setFleet([
        { id: '1', code: 'T-102', driver_name: 'Moussa Bamba', mileage: 12450, status: 'en_service', last_maintenance: '2026-03-15', next_maintenance_km: 15000 },
        { id: '2', code: 'T-105', driver_name: 'Koffi Arnaud', mileage: 14800, status: 'alerte', last_maintenance: '2026-01-20', next_maintenance_km: 15000 },
        { id: '3', code: 'T-088', driver_name: 'Yao Paterne', mileage: 8900, status: 'au_garage', last_maintenance: '2026-04-01', next_maintenance_km: 10000 },
        { id: '4', code: 'T-112', driver_name: 'Non Assigné', mileage: 0, status: 'neuf', last_maintenance: '-', next_maintenance_km: 1000 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReportIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Mettre à jour le statut du véhicule
      const newStatus = newIssue.severity === 'critique' ? 'au_garage' : 'alerte';
      
      const { error: updateError } = await supabase
        .from('fleet_vehicles')
        .update({ status: newStatus })
        .eq('code', newIssue.vehicle_code);

      // 2. Créer un ticket de maintenance (Optionnel pour plus tard)
      // await supabase.from('maintenance_tickets').insert([...])

      if (updateError) throw updateError;

      showNotification("Incident technique signalé avec succès", "success");
      setShowIssueModal(false);
      setNewIssue({ vehicle_code: '', issue_type: 'mécanique', description: '', severity: 'moyenne' });
      fetchFleet();
    } catch (err) {
      showNotification("Erreur lors du signalement", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredFleet = fleet.filter(v => 
    v.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.driver_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/20">
            <Wrench size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Suivi <span className="text-blue-600">Technique</span></h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">État de la flotte & Maintenance</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-3 px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all active:scale-95">
            <Filter size={18} /> Filtrer
          </button>
          <button 
            onClick={() => setShowIssueModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-blue-600 transition-all active:scale-95 border-b-4 border-slate-800 hover:border-blue-700"
          >
            <AlertTriangle size={18} /> Signaler Panne
          </button>
        </div>
      </div>

      {/* KPI CARDS (Axés sur le matériel) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Total Flotte" value={fleet.length} subtitle="Tricycles enregistrés" icon={Truck} color="slate" />
        <KPICard title="En Service" value={fleet.filter(f => f.status === 'en_service' || f.status === 'neuf').length} subtitle="Opérationnels" icon={CheckCircle2} color="emerald" />
        <KPICard title="Alertes (Révision)" value={fleet.filter(f => f.status === 'alerte').length} subtitle="Maintenance préventive" icon={Gauge} color="orange" />
        <KPICard title="Au Garage" value={fleet.filter(f => f.status === 'au_garage').length} subtitle="Immobilisés" icon={PenTool} color="red" />
      </div>

      {/* SECTION : INVENTAIRE ET ETAT DE LA FLOTTE */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden mt-10">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Inventaire Technique</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Kilométrage et santé des véhicules</p>
          </div>
          
          <div className="relative w-full md:w-[400px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher par code tricycle (ex: T-102)..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Véhicule & Assignation</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kilométrage</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Santé (Statut)</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dernière Maintenance</th>
                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <Loader2 className="animate-spin text-blue-500 mx-auto mb-4" size={32} />
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Diagnostic de la flotte...</p>
                  </td>
                </tr>
              ) : filteredFleet.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-400 italic">Aucun véhicule trouvé.</td>
                </tr>
              ) : filteredFleet.map((vehicle) => {
                // Calcul du pourcentage d'usure avant prochaine révision
                const wearPercentage = vehicle.next_maintenance_km > 0 
                  ? Math.min(100, Math.round((vehicle.mileage / vehicle.next_maintenance_km) * 100))
                  : 0;
                  
                return (
                  <tr key={vehicle.id} className="hover:bg-slate-50 transition-colors group">
                    
                    {/* VÉHICULE */}
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-900 text-white rounded-[1.2rem] flex items-center justify-center font-black shadow-sm">
                          <Truck size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">{vehicle.code}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Conduit par : {vehicle.driver_name}</p>
                        </div>
                      </div>
                    </td>
                    
                    {/* KILOMÉTRAGE & USURE */}
                    <td className="px-8 py-5">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-sm font-extrabold text-slate-900">{vehicle.mileage.toLocaleString()} km</span>
                        <span className="text-[9px] font-black text-slate-400">{wearPercentage}% usure</span>
                      </div>
                      <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${wearPercentage > 90 ? 'bg-red-500' : wearPercentage > 75 ? 'bg-orange-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${wearPercentage}%` }}
                        ></div>
                      </div>
                    </td>
                    
                    {/* STATUT */}
                    <td className="px-8 py-5">
                      <FleetBadge status={vehicle.status} />
                    </td>
                    
                    {/* MAINTENANCE */}
                    <td className="px-8 py-5">
                      <p className="text-sm font-bold text-slate-700">{vehicle.last_maintenance}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Prochaine à {vehicle.next_maintenance_km.toLocaleString()} km</p>
                    </td>
                    
                    {/* ACTIONS */}
                    <td className="px-8 py-5 text-right">
                      <button className="flex items-center gap-2 ml-auto px-4 py-2 bg-white border border-slate-200 text-[9px] font-black uppercase tracking-widest text-slate-600 rounded-lg hover:border-blue-500 hover:text-blue-600 transition-all opacity-0 group-hover:opacity-100">
                        Carnet Entretien <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: SIGNALER UNE PANNE */}
      {showIssueModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button 
              onClick={() => setShowIssueModal(false)} 
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight uppercase mb-1">
              Signaler un <span className="text-blue-600">Incident Technique</span>
            </h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">
              Alerte maintenance et immobilisation
            </p>

            <form onSubmit={handleReportIssue} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Code Tricycle</label>
                  <input 
                    type="text" required
                    value={newIssue.vehicle_code}
                    onChange={(e) => setNewIssue({...newIssue, vehicle_code: e.target.value.toUpperCase()})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 tracking-widest uppercase outline-none focus:border-blue-500 transition-all placeholder:font-medium placeholder:tracking-normal" 
                    placeholder="Ex: T-105" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Sévérité</label>
                  <select 
                    value={newIssue.severity}
                    onChange={(e) => setNewIssue({...newIssue, severity: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all cursor-pointer"
                  >
                    <option value="faible">Faible (Roule toujours)</option>
                    <option value="moyenne">Moyenne (Alerte Check-up)</option>
                    <option value="critique">Critique (Immobilisation)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Type de Panne</label>
                <select 
                  value={newIssue.issue_type}
                  onChange={(e) => setNewIssue({...newIssue, issue_type: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all cursor-pointer"
                >
                  <option value="mécanique">Problème Moteur / Mécanique</option>
                  <option value="pneus">Pneumatique (Crevaison, Usure)</option>
                  <option value="freins">Système de Freinage</option>
                  <option value="electrique">Électrique / Batterie</option>
                  <option value="carrosserie">Carrosserie / Accident</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Description des symptômes</label>
                <textarea 
                  required rows={3}
                  value={newIssue.description}
                  onChange={(e) => setNewIssue({...newIssue, description: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-medium outline-none focus:border-blue-500 transition-all resize-none" 
                  placeholder="Décrivez le bruit, la fuite ou le comportement suspect du véhicule..." 
                />
              </div>

              <button 
                type="submit" disabled={isSubmitting}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl flex items-center justify-center gap-3 mt-4 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <AlertTriangle size={18} />}
                Déclarer l'incident au garage
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SOUS-COMPOSANTS ---

function KPICard({ title, value, subtitle, icon: Icon, color }: any) {
  const colors: Record<string, string> = {
    slate: 'text-slate-600 bg-slate-100 border-slate-200',
    blue: 'text-blue-600 bg-blue-50 border-blue-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    orange: 'text-orange-600 bg-orange-50 border-orange-100',
    red: 'text-red-600 bg-red-50 border-red-100'
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-5 relative overflow-hidden group hover:shadow-lg transition-all">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center relative z-10 ${colors[color]} group-hover:scale-110 transition-transform`}>
        <Icon size={24} />
      </div>
      <div className="relative z-10">
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
        <p className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mt-1">{title}</p>
        <p className="text-[9px] font-bold text-slate-400 mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

function FleetBadge({ status }: { status: string }) {
  const config: Record<string, { label: string, classes: string, icon: any }> = {
    neuf: { label: 'Neuf / Rôdage', classes: 'bg-blue-50 text-blue-700 border-blue-200', icon: CheckCircle2 },
    en_service: { label: 'Opérationnel', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: Activity },
    alerte: { label: 'À Réviser', classes: 'bg-orange-50 text-orange-700 border-orange-200', icon: Gauge },
    au_garage: { label: 'Au Garage', classes: 'bg-red-50 text-red-700 border-red-200', icon: Wrench },
  };

  const current = config[status] || config.en_service;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${current.classes}`}>
      <Icon size={12} strokeWidth={3} /> {current.label}
    </span>
  );
}