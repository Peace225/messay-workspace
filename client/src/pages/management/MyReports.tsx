import React, { useState } from 'react';
import { 
  FileText, Send, Save, CheckCircle2, 
  AlertCircle, Loader2, Calendar, ShieldCheck 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../utils/supabaseClient';

export default function MyReports() {
  const { userProfile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  const [report, setReport] = useState({ 
    title: '', 
    content: '', 
    type: 'HEBDO',
    priority: 'NORMAL' 
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report.title || !report.content) return;

    setIsSubmitting(true);
    setStatus('idle');

    try {
      const { error } = await supabase.from('dept_reports').insert([{
        ...report,
        department_id: userProfile?.direction,
        author_id: userProfile?.id,
        author_name: userProfile?.nom_complet
      }]);

      if (error) throw error;
      
      setStatus('success');
      setReport({ title: '', content: '', type: 'HEBDO', priority: 'NORMAL' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
              <FileText size={20} />
            </div>
            <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Intelligence Unit</span>
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">
            Rédiger un <span className="text-orange-600">Rapport</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">
            Direction : <span className="text-slate-900 font-bold uppercase">{userProfile?.direction?.replace('_', ' ')}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
           <div className="text-right">
             <p className="text-[10px] font-bold text-slate-400 uppercase">Auteur actif</p>
             <p className="text-sm font-bold text-slate-900">{userProfile?.nom_complet}</p>
           </div>
           <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-xs">
             {userProfile?.nom_complet?.substring(0,2).toUpperCase()}
           </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COLONNE DE GAUCHE : ÉDITEUR */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Titre du document</label>
              <input 
                type="text" 
                required
                value={report.title}
                placeholder="Ex: Analyse des performances logistiques S14..." 
                className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-lg text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 transition-all placeholder:text-slate-300"
                onChange={(e) => setReport({...report, title: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Contenu du rapport</label>
              <textarea 
                required
                rows={12} 
                value={report.content}
                placeholder="Détaillez ici les faits, les chiffres clés et les recommandations..." 
                className="w-full p-8 bg-slate-50 border border-slate-100 rounded-[2rem] outline-none focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 transition-all resize-none leading-relaxed text-slate-700 font-medium placeholder:text-slate-300"
                onChange={(e) => setReport({...report, content: e.target.value})}
              ></textarea>
            </div>
          </div>
        </div>

        {/* COLONNE DE DROITE : PARAMÈTRES & VALIDATION */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <ShieldCheck size={120} />
            </div>

            <h3 className="text-xl font-bold tracking-tight uppercase">Paramètres</h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type de Rapport</label>
                <select 
                  className="w-full p-4 bg-white/10 border border-white/10 rounded-xl text-sm font-bold outline-none focus:bg-white/20 transition-all"
                  value={report.type}
                  onChange={(e) => setReport({...report, type: e.target.value})}
                >
                  <option value="HEBDO" className="text-slate-900">Journalier / Hebdo</option>
                  <option value="MENSUEL" className="text-slate-900">Bilan Mensuel</option>
                  <option value="INCIDENT" className="text-slate-900">Rapport d'Incident</option>
                  <option value="NOTE" className="text-slate-900">Note de Service</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Niveau d'Urgence</label>
                <div className="flex gap-2">
                  {['NORMAL', 'IMPORTANT', 'CRITIQUE'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setReport({...report, priority: p})}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${
                        report.priority === p 
                        ? 'bg-orange-600 text-white' 
                        : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10">
              <button 
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-3 transition-all active:scale-95 ${
                  status === 'success' 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-white text-slate-900 hover:bg-orange-500 hover:text-white'
                }`}
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : status === 'success' ? (
                  <><CheckCircle2 size={20} /> Transmis !</>
                ) : (
                  <><Send size={18} /> Valider & Envoyer</>
                )}
              </button>

              {status === 'error' && (
                <p className="mt-4 text-center text-red-400 text-[10px] font-bold uppercase flex items-center justify-center gap-2">
                  <AlertCircle size={14} /> Erreur de transmission
                </p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-[2rem] p-6 border border-slate-200 flex items-center gap-4">
            <div className="p-3 bg-slate-50 rounded-xl text-slate-400">
              <Calendar size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Date de dépôt</p>
              <p className="text-xs font-bold text-slate-900">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}