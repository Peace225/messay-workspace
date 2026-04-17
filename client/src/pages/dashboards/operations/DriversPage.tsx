import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Filter, ShieldCheck, 
  AlertCircle, Star, MoreHorizontal, UserPlus, 
  FileText, Ban, CheckCircle2, Loader2, X, Send,
  UploadCloud, CreditCard // Nouvelles icônes pour la CNI
} from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient';
import { useUI } from '../../../context/UIContext';

export default function DriversPage() {
  const { showNotification } = useUI();
  const [searchTerm, setSearchTerm] = useState('');
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // --- ÉTATS RECRUTEMENT (KYC) ---
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cniFile, setCniFile] = useState<File | null>(null); // Fichier image de la CNI
  const [newDriver, setNewDriver] = useState({
    full_name: '',
    phone: '',
    cni_number: '', // Nouveau champ
    zone_assignee: 'Abidjan Nord',
    vehicule_code: 'En attente'
  });

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('drivers_network')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDrivers(data);
    } else {
      // Fallback visuel si la table est vide ou erreur
      setDrivers([
        { id: '1', full_name: 'Moussa Bamba', phone: '+225 0102030405', zone_assignee: 'Plateau-Dokui', vehicule_code: 'T-102', kyc_status: 'valide', rating: 4.8, total_trips: 342 },
        { id: '2', full_name: 'Koffi Arnaud', phone: '+225 0506070809', zone_assignee: 'Cocody Angré', vehicule_code: 'T-105', kyc_status: 'valide', rating: 4.9, total_trips: 890 },
      ]);
    }
    setLoading(false);
  };

  // --- LOGIQUE D'ONBOARDING ---
  const handleRecruitDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let cniUrl = null;

      // 1. Upload de l'image CNI s'il y en a une
      if (cniFile) {
        const fileExt = cniFile.name.split('.').pop();
        const fileName = `${Date.now()}_${newDriver.full_name.replace(/\s+/g, '_')}.${fileExt}`;
        const filePath = `cni_documents/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('kyc_documents')
          .upload(filePath, cniFile);

        if (uploadError) throw uploadError;

        // Récupérer l'URL publique de l'image
        const { data: publicUrlData } = supabase.storage
          .from('kyc_documents')
          .getPublicUrl(filePath);
        
        cniUrl = publicUrlData.publicUrl;
      }

      // 2. Insertion du chauffeur dans la base de données
      const { error } = await supabase.from('drivers_network').insert([{
        full_name: newDriver.full_name,
        phone: newDriver.phone,
        cni_number: newDriver.cni_number,
        cni_document_url: cniUrl, // On sauvegarde le lien de l'image
        zone_assignee: newDriver.zone_assignee,
        vehicule_code: newDriver.vehicule_code,
        kyc_status: 'en_attente',
        rating: 0,
        total_trips: 0
      }]);

      if (error) throw error;

      showNotification("Dossier KYC créé avec succès", "success");
      
      // Reset complet du formulaire
      setShowAddModal(false);
      setNewDriver({ full_name: '', phone: '', cni_number: '', zone_assignee: 'Abidjan Nord', vehicule_code: 'En attente' });
      setCniFile(null);
      fetchDrivers();

    } catch (err) {
      console.error(err);
      showNotification("Erreur lors de la création du dossier", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredDrivers = drivers.filter(d => 
    d.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (d.cni_number && d.cni_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
    d.phone.includes(searchTerm)
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-slate-900 text-white rounded-2xl shadow-lg">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Réseau Chauffeurs</h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Onboarding & Gestion des partenaires</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-3 px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all active:scale-95">
            <Filter size={18} /> Filtrer
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-orange-600 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-orange-700 transition-all active:scale-95 border-b-4 border-orange-800"
          >
            <UserPlus size={18} /> Recruter Chauffeur
          </button>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Total Chauffeurs" value={drivers.length} icon={Users} color="blue" />
        <KPICard title="Dossiers en attente" value={drivers.filter(d => d.kyc_status === 'en_attente').length} icon={AlertCircle} color="orange" />
        <KPICard title="Profils Validés" value={drivers.filter(d => d.kyc_status === 'valide').length} icon={ShieldCheck} color="emerald" />
        <KPICard title="Comptes Suspendus" value={drivers.filter(d => d.kyc_status === 'suspendu').length} icon={Ban} color="red" />
      </div>

      {/* TABLEAU DES CHAUFFEURS */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        
        {/* BARRE DE RECHERCHE */}
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative w-full md:w-[400px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Rechercher par nom, téléphone ou CNI..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all outline-none"
            />
          </div>
          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-50 px-5 py-3 rounded-xl border border-slate-200">
            {filteredDrivers.length} Résultat(s)
          </div>
        </div>

        {/* LISTE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Chauffeur & CNI</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Tricycle & Zone</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Statut KYC</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Performance</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <Loader2 className="animate-spin text-orange-500 mx-auto mb-4" size={32} />
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Chargement du réseau...</p>
                  </td>
                </tr>
              ) : filteredDrivers.length === 0 ? (
                 <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-400 italic font-medium">
                    Aucun chauffeur trouvé.
                  </td>
                </tr>
              ) : filteredDrivers.map((driver) => (
                <tr key={driver.id} className="hover:bg-slate-50 transition-colors group">
                  
                  {/* IDENTITÉ & CNI */}
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-900 text-white rounded-[1.2rem] flex items-center justify-center font-extrabold text-sm uppercase shadow-sm">
                        {driver.full_name.substring(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{driver.full_name}</p>
                        <p className="text-[11px] font-bold text-slate-500 mt-1 flex items-center gap-2">
                          {driver.phone} 
                          {driver.cni_number && (
                            <>
                              <span className="w-1 h-1 bg-slate-300 rounded-full"></span> 
                              <span className="text-slate-400">CNI: {driver.cni_number}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* AFFECTATION */}
                  <td className="px-8 py-6">
                    <p className="text-sm font-extrabold text-slate-900 mb-1">{driver.vehicule_code}</p>
                    <p className="text-xs font-bold text-slate-500">{driver.zone_assignee}</p>
                  </td>

                  {/* STATUT LÉGAL (KYC) */}
                  <td className="px-8 py-6">
                    <KYCBadge status={driver.kyc_status} />
                  </td>

                  {/* PERFORMANCE */}
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 mb-1">
                      <Star size={16} className={driver.rating > 4.5 ? "text-orange-500 fill-orange-500" : "text-slate-300 fill-slate-300"} />
                      <span className="text-sm font-extrabold text-slate-900">{Number(driver.rating).toFixed(1)}</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{driver.total_trips} courses</p>
                  </td>

                  {/* BOUTONS D'ACTION */}
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          if (driver.cni_document_url) {
                            window.open(driver.cni_document_url, '_blank');
                          } else {
                            showNotification("Aucune CNI enregistrée pour ce chauffeur", "info");
                          }
                        }}
                        className={`p-2 rounded-xl transition-all ${driver.cni_document_url ? 'text-orange-600 bg-orange-50 hover:bg-orange-100' : 'text-slate-400 hover:bg-slate-100'}`}
                        title="Voir la CNI"
                      >
                        <CreditCard size={18} />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODAL DE RECRUTEMENT PREMIUM (Avec Upload CNI) --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[500] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-8 sm:p-10 shadow-2xl relative border border-slate-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <button 
              onClick={() => setShowAddModal(false)} 
              className="absolute top-6 right-6 p-2 bg-slate-100 text-slate-400 rounded-full hover:bg-slate-200 hover:text-slate-900 transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl">
                <ShieldCheck size={28} />
              </div>
              <div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight uppercase">
                  Dossier <span className="text-orange-600">KYC</span>
                </h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                  Identité & Sécurité du partenaire
                </p>
              </div>
            </div>

            <form onSubmit={handleRecruitDriver} className="space-y-6 mt-10">
              
              {/* INFOS PERSONNELLES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nom Complet</label>
                  <input 
                    type="text" required
                    value={newDriver.full_name}
                    onChange={(e) => setNewDriver({...newDriver, full_name: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-orange-500 focus:bg-white transition-all" 
                    placeholder="Ex: Youssouf Coulibaly" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Téléphone Actif</label>
                  <input 
                    type="tel" required
                    value={newDriver.phone}
                    onChange={(e) => setNewDriver({...newDriver, phone: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-orange-500 focus:bg-white transition-all" 
                    placeholder="+225 0102030405" 
                  />
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* IDENTITÉ NATIONALE (CNI) */}
              <div className="space-y-6 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                    <CreditCard size={14} /> Numéro CNI / Permis
                  </label>
                  <input 
                    type="text" required
                    value={newDriver.cni_number}
                    onChange={(e) => setNewDriver({...newDriver, cni_number: e.target.value.toUpperCase()})}
                    className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-900 tracking-widest uppercase outline-none focus:border-orange-500 transition-all placeholder:font-medium placeholder:tracking-normal" 
                    placeholder="Ex: C0000000000" 
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Photo de la Pièce (Recto)</label>
                  <label className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
                    cniFile ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-white hover:bg-slate-100 hover:border-orange-500'
                  }`}>
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                      {cniFile ? (
                        <>
                          <CheckCircle2 className="text-emerald-500 mb-2" size={32} />
                          <p className="text-xs font-bold text-emerald-700 uppercase tracking-widest">{cniFile.name}</p>
                          <p className="text-[10px] text-emerald-600/70 mt-1 font-bold">Document prêt pour l'envoi</p>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="text-slate-400 mb-3" size={32} />
                          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Cliquez pour importer l'image</p>
                          <p className="text-[10px] text-slate-400 mt-2 font-medium">Fichiers supportés : JPG, PNG ou PDF (Max 5MB)</p>
                        </>
                      )}
                    </div>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/jpeg, image/png, application/pdf" 
                      onChange={(e) => setCniFile(e.target.files?.[0] || null)} 
                    />
                  </label>
                </div>
              </div>

              {/* AFFECTATION */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Zone d'Affectation Initiale</label>
                <select 
                  value={newDriver.zone_assignee}
                  onChange={(e) => setNewDriver({...newDriver, zone_assignee: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none cursor-pointer focus:border-orange-500 focus:bg-white"
                >
                  <option value="Abidjan Nord">Abidjan Nord (Abobo, Anyama)</option>
                  <option value="Abidjan Sud">Abidjan Sud (Port-Bouët, Koumassi)</option>
                  <option value="Yopougon">Yopougon</option>
                  <option value="Cocody">Cocody (Angré, Riviera)</option>
                  <option value="Plateau">Plateau / Adjamé</option>
                </select>
              </div>

              <button 
                type="submit" disabled={isSubmitting}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-orange-600 transition-all shadow-xl flex items-center justify-center gap-3 mt-8 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />}
                {isSubmitting ? 'Traitement Sécurisé...' : 'Valider & Créer le Dossier'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SOUS-COMPOSANTS ---

function KPICard({ title, value, icon: Icon, color }: any) {
  const colors: Record<string, string> = {
    blue: 'text-blue-700 bg-blue-50 border-blue-100',
    orange: 'text-orange-700 bg-orange-50 border-orange-100',
    emerald: 'text-emerald-700 bg-emerald-50 border-emerald-100',
    red: 'text-red-700 bg-red-50 border-red-100'
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-5">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colors[color]}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
      </div>
    </div>
  );
}

function KYCBadge({ status }: { status: string }) {
  const config: Record<string, { label: string, classes: string, icon: any }> = {
    valide: { label: 'Validé', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    en_attente: { label: 'En attente', classes: 'bg-orange-50 text-orange-700 border-orange-200', icon: AlertCircle },
    suspendu: { label: 'Suspendu', classes: 'bg-red-50 text-red-700 border-red-200', icon: Ban },
  };

  const current = config[status] || config.en_attente;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-widest border ${current.classes}`}>
      <Icon size={12} strokeWidth={3} /> {current.label}
    </span>
  );
}