import React, { useState, useEffect } from 'react';
import { getDepartments, submitReport } from '../services/api';

import type { Department } from '../types';

// On définit les propriétés (props) attendues par ce composant
interface ReportFormProps {
  onReportAdded: () => void; // Fonction appelée pour rafraîchir la liste après un ajout
}

export default function ReportForm({ onReportAdded }: ReportFormProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  
  // L'état local du formulaire
  const [formData, setFormData] = useState({
    department_id: '',
    title: '',
    score: 50,
    content_notes: ''
  });

  // Au chargement du composant, on récupère la liste des départements depuis le Back-end
  useEffect(() => {
    const fetchDeps = async () => {
      const data = await getDepartments();
      setDepartments(data);
    };
    fetchDeps();
  }, []);

  // Fonction déclenchée à la soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // On envoie les données formatées à l'API
      await submitReport({
        department_id: formData.department_id,
        title: formData.title,
        performance_score: formData.score,
        content: { notes: formData.content_notes }
      });
      
      // On vide le formulaire après succès
      setFormData({ department_id: '', title: '', score: 50, content_notes: '' });
      
      // On prévient la page parente qu'un rapport a été ajouté
      onReportAdded(); 
    } catch (error) {
      console.error(error);
      alert('❌ Erreur lors de la soumission du rapport. Vérifie que ton serveur backend tourne.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-slate-800 mb-4">Soumettre un Rapport</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Sélection du département */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Département</label>
          <select 
            required
            className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-white"
            value={formData.department_id}
            onChange={(e) => setFormData({...formData, department_id: e.target.value})}
          >
            <option value="" disabled>Sélectionner un département...</option>
            {departments.map(dep => (
              <option key={dep.id} value={dep.id}>{dep.name}</option>
            ))}
          </select>
        </div>

        {/* Titre du rapport */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Titre du rapport</label>
          <input 
            type="text" required placeholder="Ex: Bilan journalier - Zone Yopougon"
            className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />
        </div>

        {/* Score de performance */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">
            Score de performance <span className="font-bold text-green-600">({formData.score}/100)</span>
          </label>
          <input 
            type="range" min="0" max="100" 
            className="w-full accent-green-500"
            value={formData.score}
            onChange={(e) => setFormData({...formData, score: parseInt(e.target.value)})}
          />
        </div>

        {/* Notes / Contenu */}
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Remarques / Chiffres clés</label>
          <textarea 
            required rows={4} placeholder="Détails des opérations, pannes, réunions..."
            className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
            value={formData.content_notes}
            onChange={(e) => setFormData({...formData, content_notes: e.target.value})}
          ></textarea>
        </div>

        {/* Bouton de soumission */}
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-slate-900 text-white font-bold py-3 rounded-lg hover:bg-green-600 transition-colors disabled:bg-slate-400 flex justify-center items-center"
        >
          {loading ? (
            <span className="animate-pulse">Envoi en cours...</span>
          ) : (
            'Envoyer le rapport'
          )}
        </button>
      </form>
    </div>
  );
}