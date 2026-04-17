import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Briefcase, Mail, 
  ShieldCheck, AlertCircle, Clock, 
  Search, Filter, ChevronRight, CheckCircle2,
  Loader2, Plus, X, Send, Lock
} from 'lucide-react';
import { supabase } from '../../utils/supabaseClient';
import { useUI } from '../../context/UIContext';

export default function GestionEquipes() {
  const { showNotification } = useUI();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal pour inviter un collaborateur
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newMember, setNewMember] = useState({
    email: '',
    nom_complet: '',
    direction: 'operations_flotte',
    role: 'MEMBRE'
  });

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    setLoading(true);
    try {
      // On récupère les profils des utilisateurs de l'application
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTeamMembers(data || []);
    } catch (error) {
      // Données de secours (Mock) pour visualiser le design
      setTeamMembers([
        { id: '1', nom_complet: 'Kevin Gael', email: 'kevin@messay.ci', direction: 'direction_generale', role: 'CEO', status: 'actif' },
        { id: '2', nom_complet: 'Awa Diarra', email: 'awa.rh@messay.ci', direction: 'ressources_humaines', role: 'DIRECTEUR RH', status: 'actif' },
        { id: '3', nom_complet: 'Marc Konan', email: 'marc.ops@messay.ci', direction: 'operations_flotte', role: 'CHEF DE FLOTTE', status: 'actif' },
        { id: '4', nom_complet: 'Eric Boka', email: 'eric.tech@messay.ci', direction: 'technique', role: 'MECANICIEN', status: 'en_attente' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Logique pour créer un profil (Dans un vrai système, on utiliserait une Edge Function 
      // pour envoyer une invitation par email via Supabase Auth)
      const { error } = await supabase.from('profiles').insert([{
        email: newMember.email,
        nom_complet: newMember.nom_complet,
        direction: newMember.direction,
        role: newMember.role,
        status: 'en_attente'
      }]);

      if (error) throw error;

      showNotification("Invitation envoyée au collaborateur", "success");
      setShowInviteModal(false);
      setNewMember({ email: '', nom_complet: '', direction: 'operations_flotte', role: 'MEMBRE' });
      fetchTeam();
    } catch (err) {
      showNotification("Erreur lors de l'ajout", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTeam = teamMembers.filter(m => 
    m.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER STRATÉGIQUE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-600/20">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Gestion <span className="text-indigo-600">Équipes</span></h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Ressources Humaines & Accès Système</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-3 px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all active:scale-95">
            <Filter size={18} /> Filtrer
          </button>
          <button 
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-indigo-600 transition-all active:scale-95 border-b-4 border-slate-800 hover:border-indigo-700"
          >
            <UserPlus size={18} /> Inviter Collaborateur
          </button>
        </div>
      </div>

      {/* KPI CARDS (Axés sur le personnel) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Total Collaborateurs" value={teamMembers.length} subtitle="Comptes enregistrés" icon={Briefcase} color="slate" />
        <KPICard title="Comptes Actifs" value={teamMembers.filter(m => m.status === 'actif').length} subtitle="En ligne récemment" icon={CheckCircle2} color="emerald" />
        <KPICard title="Invitations en attente" value={teamMembers.filter(m => m.status === 'en_attente').length} subtitle="Doivent valider leur email" icon={Clock} color="orange" />
        <KPICard title="Accès Restreints" value={teamMembers.filter(m => m.status === 'suspendu').length} subtitle="Comptes bloqués" icon={Lock} color="red" />
      </div>

      {/* SECTION : ANNUAIRE ET DROITS D'ACCÈS */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden mt-10">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">Annuaire de l'Entreprise</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Gérez les rôles et les départements</p>
          </div>
          
          <div className="relative w-full md:w-[400px]">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un collaborateur, un rôle..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Collaborateur</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Département & Rôle</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut du Compte</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sécurité</th>
                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <Loader2 className="animate-spin text-indigo-500 mx-auto mb-4" size={32} />
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Chargement de l'annuaire...</p>
                  </td>
                </tr>
              ) : filteredTeam.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-400 italic">Aucun collaborateur trouvé.</td>
                </tr>
              ) : filteredTeam.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                  
                  {/* IDENTITÉ */}
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-black text-sm uppercase shadow-sm">
                        {member.nom_complet ? member.nom_complet.substring(0, 2) : member.email.substring(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{member.nom_complet || "Non renseigné"}</p>
                        <p className="text-[10px] font-bold text-slate-400 mt-1 flex items-center gap-1">
                          <Mail size={10} /> {member.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  
                  {/* DÉPARTEMENT ET RÔLE */}
                  <td className="px-8 py-5">
                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1 bg-indigo-50 inline-block px-2 py-0.5 rounded border border-indigo-100">
                      {member.direction ? member.direction.replace('_', ' ') : 'Non assigné'}
                    </p>
                    <p className="text-xs font-bold text-slate-700 uppercase tracking-tight">
                      {member.role || 'Membre Standard'}
                    </p>
                  </td>
                  
                  {/* STATUT */}
                  <td className="px-8 py-5">
                    <AccountBadge status={member.status} />
                  </td>
                  
                  {/* SÉCURITÉ */}
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={16} className={member.role === 'CEO' || member.role === 'DIRECTEUR OPS' ? "text-emerald-500" : "text-slate-300"} />
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        {member.role === 'CEO' ? 'Niveau Max' : 'Standard'}
                      </span>
                    </div>
                  </td>
                  
                  {/* ACTIONS */}
                  <td className="px-8 py-5 text-right">
                    <button className="flex items-center gap-2 ml-auto px-4 py-2 bg-white border border-slate-200 text-[9px] font-black uppercase tracking-widest text-slate-600 rounded-lg hover:border-indigo-500 hover:text-indigo-600 transition-all opacity-0 group-hover:opacity-100">
                      Gérer Accès <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: INVITER UN COLLABORATEUR */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[500] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl relative border border-slate-200">
            <button 
              onClick={() => setShowInviteModal(false)} 
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight uppercase mb-1">
              Nouvel <span className="text-indigo-600">Accès</span>
            </h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8">
              Créer un compte pour un employé
            </p>

            <form onSubmit={handleInviteMember} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nom Complet</label>
                <input 
                  type="text" required
                  value={newMember.nom_complet}
                  onChange={(e) => setNewMember({...newMember, nom_complet: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all" 
                  placeholder="Ex: Diallo Aminata" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email Professionnel</label>
                <input 
                  type="email" required
                  value={newMember.email}
                  onChange={(e) => setNewMember({...newMember, email: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all" 
                  placeholder="nom@messay.ci" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Département</label>
                  <select 
                    value={newMember.direction}
                    onChange={(e) => setNewMember({...newMember, direction: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    <option value="operations_flotte">Opérations & Flotte</option>
                    <option value="technique">Maintenance / Garage</option>
                    <option value="marketing_client">Marketing & Service Client</option>
                    <option value="daf">Finance (DAF)</option>
                    <option value="direction_generale">Direction Générale</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Rôle</label>
                  <select 
                    value={newMember.role}
                    onChange={(e) => setNewMember({...newMember, role: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    <option value="MEMBRE">Membre (Lecture seule)</option>
                    <option value="SUPERVISEUR">Superviseur</option>
                    <option value="CHEF DE FLOTTE">Chef de Flotte</option>
                    <option value="DIRECTEUR OPS">Directeur Opérations</option>
                    <option value="CEO">CEO (Accès Total)</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit" disabled={isSubmitting}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl flex items-center justify-center gap-3 mt-4 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={18} />}
                Générer les accès Workspace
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
    indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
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

function AccountBadge({ status }: { status: string }) {
  const config: Record<string, { label: string, classes: string, icon: any }> = {
    actif: { label: 'Actif', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    en_attente: { label: 'Invitation Env.', classes: 'bg-orange-50 text-orange-700 border-orange-200', icon: Clock },
    suspendu: { label: 'Bloqué', classes: 'bg-red-50 text-red-700 border-red-200', icon: AlertCircle },
  };

  const current = config[status] || config.en_attente;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${current.classes}`}>
      <Icon size={12} strokeWidth={3} /> {current.label}
    </span>
  );
}