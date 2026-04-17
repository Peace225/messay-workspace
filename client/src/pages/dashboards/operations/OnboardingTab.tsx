// src/pages/dashboards/operations/OnboardingTab.tsx
import React, { useState, useEffect } from 'react';
import { UserPlus, FileCheck, BookOpen, Loader2 } from 'lucide-react';
import { supabase } from '../../../utils/supabaseClient'; // L'import magique

export default function OnboardingTab() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    const { data, error } = await supabase
      .from('ops_candidates')
      .select('*')
      .order('progress', { ascending: false }); // Les plus avancés en premier

    if (!error && data) {
      setCandidates(data);
    }
    setLoading(false);
  };

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-orange-500" /></div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      
      {/* Étape 1 : Identification */}
      <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-xl">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
          <UserPlus size={24} />
        </div>
        <h3 className="text-xl font-extrabold uppercase tracking-tight mb-4">1. Identification</h3>
        <p className="text-sm text-slate-500 mb-6 line-clamp-3">Sourcing et sélection des profils répondant aux standards de moralité de Messay.</p>
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Dossiers en attente</p>
          <p className="text-3xl font-black text-slate-900 mt-1">{candidates.length + 12}</p>
        </div>
      </div>

      {/* Étape 2 : Vérification */}
      <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-xl">
        <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
          <FileCheck size={24} />
        </div>
        <h3 className="text-xl font-extrabold uppercase tracking-tight mb-4">2. Vérification</h3>
        <p className="text-sm text-slate-500 mb-6">Contrôle des permis, pièces d'identité et état technique.</p>
        
        {/* Liste dynamique des candidats en cours de vérification */}
        <div className="space-y-4">
          {candidates.map((candidate) => (
            <div key={candidate.id} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
               <div className="flex justify-between items-center mb-2">
                 <span className="font-bold text-sm text-slate-900">{candidate.full_name}</span>
                 <span className="text-xs font-black text-slate-400">{candidate.progress}%</span>
               </div>
               <div className="w-full bg-slate-200 rounded-full h-1.5">
                  <div 
                    className={`h-1.5 rounded-full ${candidate.progress > 50 ? 'bg-emerald-500' : 'bg-orange-500'}`}
                    style={{ width: `${candidate.progress}%` }}
                  ></div>
               </div>
            </div>
          ))}
        </div>
      </div>

      {/* Étape 3 : Formation */}
      <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col justify-between">
        <div>
          <div className="w-12 h-12 bg-white/10 text-white rounded-2xl flex items-center justify-center mb-6">
            <BookOpen size={24} />
          </div>
          <h3 className="text-xl font-extrabold uppercase tracking-tight mb-4">3. Formation</h3>
          <p className="text-sm text-slate-400 mb-6">Application "Messay Driver", code de la route et accueil client.</p>
        </div>
        <button className="w-full py-4 bg-orange-600 hover:bg-orange-500 rounded-xl text-xs font-bold uppercase tracking-widest transition-all mt-6">
          Planifier Session
        </button>
      </div>

    </div>
  );
}