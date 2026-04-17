import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, Search, LogOut, ChevronDown, 
  LayoutGrid, Settings2, Users, ShieldAlert,
  RefreshCw, Bug, AlertTriangle, MessageSquare, Check // Nouvelles icônes pour les notifs
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext.tsx'; // <-- Import du Contexte
import { supabase } from '../utils/supabaseClient';

export default function Header() {
  const [activeMenu, setActiveMenu] = useState<boolean>(false);
  const [showNotifMenu, setShowNotifMenu] = useState<boolean>(false); // État pour le menu Notif
  
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null); // Réf pour fermer le menu Notif au clic extérieur
  
  const { userProfile, signOut } = useAuth();
  const { notifications, unreadCount, markAllAsRead } = useNotifications(); // <-- Utilisation du Hook
  const navigate = useNavigate();

  // --- FERMETURE DES MENUS AU CLIC EXTÉRIEUR ---
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Ferme le menu profil
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(false);
      }
      // Ferme le menu notification
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- LOGIQUE DE DÉCONNEXION & CHANGEMENT DE RÔLE ROBUSTE ---
  const handleSignOut = async () => {
    try {
      setActiveMenu(false);
      
      if (signOut) {
        await signOut();
      } else {
        await supabase.auth.signOut();
      }
      
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace('/');
      
    } catch (error) {
      console.error("Erreur critique lors de la déconnexion:", error);
      localStorage.clear();
      sessionStorage.clear();
      window.location.replace('/');
    }
  };

  const handleNavigate = (path: string) => {
    setActiveMenu(false); 
    navigate(path);
  };

  if (!userProfile) {
    return <div className="h-24 bg-[#0f172a] border-b border-white/5 animate-pulse w-full" />;
  }

  const nameParts = userProfile.nom_complet?.trim().split(' ') || [userProfile.email];
  const initiales = nameParts.length > 1 
    ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase() 
    : nameParts[0].substring(0, 2).toUpperCase();

  return (
    <header className="h-24 bg-[#0f172a] border-b border-white/5 flex items-center justify-between px-10 sticky top-0 z-[100] backdrop-blur-xl">
      
      {/* GAUCHE : UNITÉ ACTIVE */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-4 px-5 py-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all cursor-pointer group">
          <div className="p-2.5 bg-orange-600 rounded-xl text-white shadow-lg shadow-orange-600/30 group-hover:scale-110 transition-transform">
            <LayoutGrid size={20} />
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest leading-none mb-1.5">Unité Active</p>
            <p className="text-sm font-extrabold text-white uppercase tracking-tight">
              {userProfile.direction ? userProfile.direction.replace('_', ' ') : 'Messay Hub'}
            </p>
          </div>
        </div>
      </div>

      {/* CENTRE : RECHERCHE */}
      <div className="hidden lg:block flex-1 max-w-xl mx-12">
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher sur Messay Workspace..."
            className="w-full pl-14 pr-6 py-3.5 bg-[#1e293b]/40 border border-slate-700/50 rounded-2xl text-sm font-medium text-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all outline-none placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* DROITE : ACTIONS & PROFIL */}
      <div className="flex items-center space-x-6">
        
        {/* NOUVEAU : SYSTÈME DE NOTIFICATIONS */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className={`p-3.5 rounded-2xl transition-all relative ${showNotifMenu ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <Bell size={22} className={unreadCount > 0 ? "animate-pulse text-orange-400" : ""} />
            {unreadCount > 0 && (
              <span className="absolute top-3.5 right-3.5 w-4 h-4 flex items-center justify-center text-[8px] font-black text-white bg-red-500 border-2 border-[#0f172a] rounded-full shadow-[0_0_10px_#ef4444]">
                {unreadCount}
              </span>
            )}
          </button>

          {/* DROPDOWN NOTIFICATIONS */}
          {showNotifMenu && (
            <div className="absolute right-0 mt-4 w-80 bg-[#1e293b] border border-white/10 rounded-[2rem] shadow-2xl py-3 animate-in fade-in zoom-in-95 duration-200 z-[200] backdrop-blur-2xl">
              <div className="px-6 py-3 border-b border-white/5 flex justify-between items-center mb-2">
                <p className="text-xs font-extrabold text-white uppercase tracking-widest">Centre d'alertes</p>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-[9px] font-black text-orange-500 uppercase hover:text-orange-400">Tout marquer lu</button>
                )}
              </div>

              <div className="max-h-[350px] overflow-y-auto custom-scrollbar px-2 space-y-1">
                {notifications.length === 0 ? (
                  <div className="px-6 py-8 text-center">
                    <Check className="mx-auto text-emerald-500 mb-2 opacity-50" size={32} />
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Aucune alerte active</p>
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div key={notif.id} className={`p-4 rounded-2xl flex gap-4 transition-all ${notif.read ? 'opacity-50' : 'bg-white/5'}`}>
                      <div className="shrink-0 mt-1">
                        {notif.type === 'bug' && <Bug size={18} className="text-cyan-500" />}
                        {notif.type === 'alerte_flotte' && <AlertTriangle size={18} className="text-orange-500" />}
                        {notif.type === 'incident_client' && <MessageSquare size={18} className="text-red-500" />}
                        {notif.type === 'info' && <Bell size={18} className="text-blue-500" />}
                      </div>
                      <div>
                        <p className={`text-xs font-bold ${notif.read ? 'text-slate-400' : 'text-slate-200'}`}>{notif.title}</p>
                        <p className="text-[10px] text-slate-500 mt-1 font-medium">{notif.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-white/10 mx-2"></div>

        {/* MENU PROFIL */}
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setActiveMenu(!activeMenu)}
            className={`flex items-center space-x-4 p-1.5 pr-4 rounded-2xl transition-all border ${activeMenu ? 'bg-white/10 border-white/20' : 'border-transparent hover:bg-white/5'}`}
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-[1.2rem] overflow-hidden bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-white font-black text-sm shadow-xl shadow-orange-600/20 border-2 border-white/5">
                {userProfile.avatar_url && userProfile.avatar_url.trim() !== "" ? (
                  <img 
                    src={userProfile.avatar_url} 
                    alt="Profil" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                       (e.target as HTMLImageElement).style.display = 'none';
                       (e.target as HTMLImageElement).parentElement!.innerText = initiales;
                    }}
                  />
                ) : (
                  initiales
                )}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-[3px] border-[#0f172a] rounded-full shadow-lg"></div>
            </div>
            
            <div className="text-left hidden md:block">
              <p className="text-sm font-black text-white leading-none mb-1.5 truncate max-w-[130px]">
                {userProfile.nom_complet || "Utilisateur"}
              </p>
              <span className="text-[9px] font-black text-orange-400 uppercase tracking-[0.15em] bg-orange-500/10 px-2.5 py-1 rounded-lg border border-orange-500/20">
                {userProfile.role ? userProfile.role.replace('_', ' ') : 'MEMBRE'}
              </span>
            </div>
            
            <ChevronDown size={16} className={`text-slate-500 transition-transform duration-500 ${activeMenu ? 'rotate-180 text-white' : ''}`} />
          </button>

          {/* DROPDOWN MENU PROFIL */}
          {activeMenu && (
            <div className="absolute right-0 mt-4 w-72 bg-[#1e293b] border border-white/10 rounded-[2.5rem] shadow-2xl py-5 animate-in fade-in zoom-in-95 duration-200 z-[200] backdrop-blur-2xl">
              <div className="px-7 py-4 border-b border-white/5 mb-3">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1.5">Connecté en tant que</p>
                <p className="text-xs font-bold text-slate-200 truncate">{userProfile.email}</p>
              </div>

              <div className="px-3 space-y-1.5">
                <MenuButton icon={Settings2} label="Paramètres Profil" onClick={() => handleNavigate('/profile')} />
                <MenuButton icon={Users} label="Gestion d'Équipe" onClick={() => handleNavigate('/teams')} />
                <MenuButton icon={ShieldAlert} label="Support IT" onClick={() => handleNavigate('/support')} />
                
                <MenuButton icon={RefreshCw} label="Changer de Rôle" onClick={handleSignOut} />
              </div>

              <div className="h-px bg-white/5 my-5 mx-7"></div>

              <div className="px-4">
                <button 
                  onClick={handleSignOut}
                  className="w-full flex items-center px-5 py-4 text-[10px] font-black text-red-400 bg-red-500/5 hover:bg-red-500 hover:text-white rounded-2xl transition-all uppercase tracking-widest group cursor-pointer"
                >
                  <LogOut size={16} className="mr-4 group-hover:-translate-x-1 transition-transform" /> 
                  Quitter la session
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// Composant utilitaire
function MenuButton({ icon: Icon, label, onClick }: { icon: any, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center px-5 py-3.5 text-[10px] font-black text-slate-400 hover:text-white hover:bg-white/5 rounded-2xl transition-all tracking-[0.1em] uppercase"
    >
      <Icon size={18} className="mr-4 text-orange-500" /> {label}
    </button>
  );
}