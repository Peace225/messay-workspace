import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom'; // <-- Ajout de l'import
import { ShieldAlert, MessageSquare, BookOpen, LifeBuoy, Send, ExternalLink, Loader2 } from 'lucide-react';
import { supabase } from '../utils/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

export default function SupportPage() {
  const { userProfile } = useAuth();
  const { showNotification } = useUI();
  const navigate = useNavigate(); // <-- Initialisation de la navigation
  
  const formRef = useRef<HTMLDivElement>(null);
  const [typeProbleme, setTypeProbleme] = useState("Bug d'affichage (Dashboard)");
  const [criticite, setCriticite] = useState("Moyenne - Fonctionnalité altérée");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      showNotification("Veuillez décrire votre problème", "error");
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('collaboration_hub').insert([{
        title: `[TICKET SUPPORT] ${typeProbleme}`,
        content: `CRITICITÉ: ${criticite}\n\nDESCRIPTION:\n${description}`,
        type: 'HOTFIX',
        department_id: 'technique',
        author_name: userProfile?.nom_complet || userProfile?.email || 'Utilisateur',
        status: 'pending'
      }]);
      if (error) throw error;
      showNotification("Ticket transmis avec succès à l'équipe technique !", "success");
      setDescription("");
    } catch (error) {
      showNotification("Erreur lors de l'envoi du ticket de support.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCardClick = (actionType: string) => {
    if (actionType === 'bug') {
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (actionType === 'wiki') {
      // --> REDIRECTION VERS LA BASE DE CONNAISSANCES
      navigate('/wiki'); 
    } else if (actionType === 'urgence') {
      showNotification("Appel d'urgence IT : +225 00 00 00 00 00", "info");
    }
  };

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen">
      
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-10">
        <div className="p-3 bg-slate-900 text-white rounded-2xl shadow-lg">
          <ShieldAlert size={24} />
        </div>
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Centre d'Assistance</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Support technique et documentation</p>
        </div>
      </div>

      {/* CARTES D'ACTIONS RAPIDES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        <SupportCard 
          icon={BookOpen} 
          title="Base de Connaissances" 
          desc="Guides d'utilisation de l'ERP et procédures métiers." 
          action="Consulter le Wiki" 
          color="blue" 
          onClick={() => handleCardClick('wiki')}
        />
        <SupportCard 
          icon={MessageSquare} 
          title="Signaler un Bug" 
          desc="Ouvrir un ticket auprès de la Direction Technique." 
          action="Ouvrir un ticket" 
          color="orange" 
          onClick={() => handleCardClick('bug')}
        />
        <SupportCard 
          icon={LifeBuoy} 
          title="Contact IT Urgence" 
          desc="Ligne directe pour les pannes serveurs critiques." 
          action="Appeler l'astreinte" 
          color="red" 
          onClick={() => handleCardClick('urgence')}
        />
      </div>

      {/* FORMULAIRE DE TICKET RAPIDE (Code inchangé...) */}
      <div ref={formRef} className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl max-w-4xl scroll-mt-24">
        <h3 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight mb-8 border-b border-slate-100 pb-6">
          Créer un ticket de support
        </h3>
        
        <form onSubmit={handleSubmitTicket} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Type de problème</label>
              <select 
                value={typeProbleme}
                onChange={(e) => setTypeProbleme(e.target.value)}
                className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 cursor-pointer transition-all"
              >
                <option value="Bug d'affichage (Dashboard)">Bug d'affichage (Dashboard)</option>
                <option value="Problème de connexion">Problème de connexion</option>
                <option value="Erreur Base de données">Erreur Base de données</option>
                <option value="Demande d'évolution">Demande d'évolution</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Criticité</label>
              <select 
                value={criticite}
                onChange={(e) => setCriticite(e.target.value)}
                className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 cursor-pointer transition-all"
              >
                <option value="Basse">Basse - Gênant mais non bloquant</option>
                <option value="Moyenne">Moyenne - Fonctionnalité altérée</option>
                <option value="Haute">Haute - Blocage total d'un processus</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-widest ml-1">Description détaillée</label>
            <textarea 
              rows={5} 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-6 bg-slate-50 border border-slate-200 rounded-2xl font-medium text-base text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 resize-none transition-all" 
              placeholder="Veuillez décrire le problème rencontré et les étapes pour le reproduire..."
              required
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-10 py-5 bg-slate-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-orange-600 transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} 
            Soumettre le ticket à l'IT
          </button>
        </form>
      </div>
    </div>
  );
}

function SupportCard({ icon: Icon, title, desc, action, color, onClick }: any) {
  const colors: Record<string, string> = {
    blue: 'text-blue-600 bg-blue-50 border-blue-200',
    orange: 'text-orange-600 bg-orange-50 border-orange-200',
    red: 'text-red-600 bg-red-50 border-red-200',
  };

  return (
    <div 
      onClick={onClick}
      className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group cursor-pointer flex flex-col justify-between active:scale-95"
    >
      <div>
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${colors[color]}`}>
          <Icon size={24} />
        </div>
        <h4 className="text-lg font-extrabold text-slate-900 mb-2">{title}</h4>
        <p className="text-sm font-medium text-slate-500 leading-relaxed mb-6">{desc}</p>
      </div>
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-900 group-hover:text-orange-600 transition-colors">
        {action} <ExternalLink size={14} />
      </div>
    </div>
  );
}