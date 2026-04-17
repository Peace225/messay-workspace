import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Shield, MoreHorizontal, Mail, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../utils/supabaseClient';

export default function TeamsPage() {
  const { userProfile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isCEO = userProfile?.direction === 'direction_generale';

  // --- CHARGEMENT DES COLLABORATEURS EN TEMPS RÉEL ---
  useEffect(() => {
    fetchTeam();

    const teamSubscription = supabase.channel('team_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchTeam();
      })
      .subscribe();

    return () => { supabase.removeChannel(teamSubscription); };
  }, []);

  const fetchTeam = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('nom_complet', { ascending: true });

    if (!error && data) {
      setTeamMembers(data);
    }
    setLoading(false);
  };

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER : Typographie adoucie */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-slate-900 text-white rounded-2xl shadow-lg">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Équipe Messay</h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Gestion des accès et habilitations</p>
          </div>
        </div>
        
        {isCEO && (
          <button className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl hover:bg-orange-600 transition-all active:scale-95 border-b-4 border-slate-800 hover:border-orange-700">
            <Plus size={18} /> Inviter un collaborateur
          </button>
        )}
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        
        {/* BARRE D'OUTILS TABLEAU */}
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Rechercher un membre (nom, email)..." 
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
             <span className="px-5 py-2.5 bg-slate-50 rounded-xl text-xs font-bold text-slate-600 uppercase tracking-widest border border-slate-200">
               {loading ? <Loader2 size={14} className="animate-spin inline mr-2" /> : null}
               {teamMembers.length} Membres
             </span>
          </div>
        </div>

        {/* TABLEAU */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Collaborateur</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Département</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Niveau d'Accès</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Statut</th>
                <th className="px-8 py-5 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamMembers
                .filter(m => 
                  (m.nom_complet && m.nom_complet.toLowerCase().includes(searchTerm.toLowerCase())) || 
                  (m.email && m.email.toLowerCase().includes(searchTerm.toLowerCase()))
                )
                .map((member) => (
                <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-900 text-white rounded-[1.2rem] flex items-center justify-center font-extrabold text-sm uppercase shadow-sm">
                        {member.nom_complet ? member.nom_complet.substring(0, 2) : member.email.substring(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{member.nom_complet || "Utilisateur sans nom"}</p>
                        <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5 mt-1">
                          <Mail size={12} /> {member.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-widest bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
                      {member.direction ? member.direction.replace('_', ' ') : 'Non assigné'}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-widest">
                      <Shield size={16} className={member.role === 'direction_generale' || member.role === 'Directeur' ? 'text-orange-500' : 'text-slate-400'} />
                      {member.role ? member.role.replace('_', ' ') : 'Membre'}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${member.status === 'Actif' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                      {member.status || 'Actif'}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                      <MoreHorizontal size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              
              {/* Message si aucun résultat */}
              {teamMembers.length > 0 && teamMembers.filter(m => (m.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) || m.email?.toLowerCase().includes(searchTerm.toLowerCase()))).length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-slate-500 font-medium italic">
                    Aucun collaborateur trouvé pour "{searchTerm}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}