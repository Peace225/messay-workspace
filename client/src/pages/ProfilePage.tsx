import React, { useState, useEffect, useRef } from 'react';
import { User, Mail, Shield, Key, Save, Loader2, Building, Phone, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { supabase } from '../utils/supabaseClient';

export default function ProfilePage() {
  const { userProfile, refreshProfile } = useAuth(); // On récupère refreshProfile pour la synchro
  const { showNotification } = useUI();
  
  // --- ÉTATS DU FORMULAIRE ---
  const [nomComplet, setNomComplet] = useState('');
  const [telephone, setTelephone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  
  // --- ÉTATS DE CHARGEMENT ---
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialisation des données au montage et lors des changements du profil global
  useEffect(() => {
    if (userProfile) {
      setNomComplet(userProfile.nom_complet || '');
      setTelephone(userProfile.telephone || '');
      // On ne met à jour l'avatar que si on n'est pas en train d'en uploader un nouveau localement
      if (!isUploading) {
        setAvatarUrl(userProfile.avatar_url || null);
      }
    }
  }, [userProfile, isUploading]);

  if (!userProfile) return null;

  const initiales = nomComplet 
    ? nomComplet.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'WK';

  // --- 1. UPLOAD DE LA PHOTO (SYNCHRO INSTANTANÉE) ---
  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) return;

      setIsUploading(true);
      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${userProfile.id}-${Date.now()}.${fileExt}`;

      // 1. Upload dans le storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // 2. URL Publique
      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      const newUrl = data.publicUrl;

      // 3. Update en base de données
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: newUrl })
        .eq('id', userProfile.id);

      if (updateError) throw updateError;

      // 4. SYNCHRONISATION DU CONTEXTE (Header, Sidebar, etc.)
      await refreshProfile(); 
      
      setAvatarUrl(newUrl);
      showNotification('Photo de profil mise à jour !', 'success');
      
    } catch (error: any) {
      showNotification(error.message || 'Erreur lors de l\'upload', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  // --- 2. SAUVEGARDE DES INFOS (NOM & TÉLÉPHONE) ---
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          nom_complet: nomComplet,
          telephone: telephone 
        })
        .eq('id', userProfile.id);

      if (error) throw error;
      
      // Mise à jour du contexte pour le Header
      await refreshProfile();
      
      showNotification("Profil mis à jour avec succès !", "success");
    } catch (error) {
      showNotification("Erreur lors de la sauvegarde", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // --- 3. CHANGEMENT DE MOT DE PASSE ---
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      showNotification("6 caractères minimum requis.", "error");
      return;
    }

    setIsPasswordSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      showNotification("Mot de passe mis à jour.", "success");
      setNewPassword('');
    } catch (error: any) {
      showNotification(error.message, "error");
    } finally {
      setIsPasswordSaving(false);
    }
  };

  return (
    <div className="p-8 space-y-10 animate-in fade-in duration-700 pb-20 bg-slate-50 min-h-screen text-slate-900">
      
      {/* HEADER PAGE */}
      <div className="flex items-center gap-4 mb-10">
        <div className="p-3.5 bg-slate-900 text-white rounded-2xl shadow-lg">
          <User size={24} />
        </div>
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight uppercase">Mon Profil</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Édition & Sécurité du compte</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* CARTE GAUCHE : PHOTO & STATUT */}
        <div className="lg:col-span-1">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-36 bg-gradient-to-br from-slate-800 to-slate-950"></div>
            
            <div className="relative z-10 flex flex-col items-center mt-16">
              <div className="relative group">
                <div className="w-32 h-32 bg-white p-2 rounded-[2.5rem] shadow-2xl mb-6 relative overflow-hidden border border-slate-100">
                  {avatarUrl ? (
                    <img 
                      key={avatarUrl} 
                      src={avatarUrl} 
                      alt="Avatar" 
                      className="w-full h-full object-cover rounded-[2rem]" 
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-orange-500 to-orange-600 rounded-[2rem] flex items-center justify-center text-white text-4xl font-extrabold">
                      {initiales}
                    </div>
                  )}
                  
                  <div 
                    className="absolute inset-2 rounded-[2rem] bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {isUploading ? <Loader2 className="animate-spin text-white" size={24} /> : <Camera className="text-white" size={24} />}
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest mt-1">Changer</span>
                  </div>
                </div>
                <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" />
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{nomComplet || 'Utilisateur'}</h2>
              <p className="text-sm font-bold text-slate-500 mb-6">{userProfile.email}</p>
              
              <span className="px-6 py-2 bg-orange-50 text-orange-700 border border-orange-200 font-extrabold text-[10px] uppercase tracking-widest rounded-xl">
                {userProfile.role?.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        {/* COLONNE DROITE : FORMULAIRES */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* INFOS GÉNÉRALES */}
          <div className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-sm">
            <h3 className="text-lg font-extrabold text-slate-900 uppercase tracking-widest mb-8 border-b border-slate-100 pb-5">Informations Générales</h3>
            <form onSubmit={handleSaveProfile} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Nom Complet</label>
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input type="text" value={nomComplet} onChange={(e) => setNomComplet(e.target.value)} className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" required />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Téléphone</label>
                  <div className="relative">
                    <Phone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="+225..." className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Unité / Département</label>
                <div className="relative">
                  <Building className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input type="text" value={userProfile.direction?.replace('_', ' ').toUpperCase() || 'NON ASSIGNÉ'} disabled className="w-full pl-14 pr-6 py-4 bg-slate-100 border border-slate-200 rounded-2xl font-extrabold text-sm text-slate-400 cursor-not-allowed" />
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-slate-50">
                <button type="submit" disabled={isSaving} className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-orange-600 transition-all shadow-xl active:scale-95 disabled:opacity-50">
                  {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />} Enregistrer
                </button>
              </div>
            </form>
          </div>

          {/* SÉCURITÉ */}
          <div className="bg-white p-12 rounded-[3rem] border border-slate-200 shadow-sm">
            <h3 className="text-lg font-extrabold text-slate-900 uppercase tracking-widest mb-8 border-b border-slate-100 pb-5 flex items-center gap-3">
              <Shield size={22} className="text-emerald-500" /> Sécurité d'accès
            </h3>
            <form onSubmit={handleUpdatePassword} className="space-y-6">
              <input type="text" name="username" autoComplete="username" value={userProfile.email} readOnly className="hidden" />

              <div className="space-y-3 max-w-md">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Nouveau mot de passe</label>
                <div className="relative">
                  <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:border-emerald-500 transition-all" />
                </div>
              </div>
              
              <button type="submit" disabled={isPasswordSaving} className="px-8 py-4 bg-slate-100 text-slate-900 border border-slate-200 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center gap-2">
                {isPasswordSaving ? <Loader2 size={16} className="animate-spin" /> : null} Mettre à jour le mot de passe
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}