import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../utils/supabaseClient';
import type { Session } from '@supabase/supabase-js';

// --- INTERFACE UTILISATEUR ---
export interface UserProfile {
  id: string;
  email: string;
  nom_complet: string;
  direction: string;
  role: string;
  avatar_url?: string;
  telephone?: string;
}

interface AuthContextType {
  session: Session | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // --- 1. FONCTION DE RÉCUPÉRATION DU PROFIL ---
  const fetchUserProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles') 
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          console.warn("Profil inexistant pour cet ID, attente d'initialisation...");
          setUserProfile(null);
        } else {
          throw error;
        }
      } else {
        setUserProfile(data);
      }
    } catch (error) {
      console.error("Erreur critique lors de la récupération du profil:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // --- 2. RAFRAICHISSEMENT MANUEL ---
  const refreshProfile = useCallback(async () => {
    const { data: { session: currentSession } } = await supabase.auth.getSession();
    if (currentSession?.user) {
      await fetchUserProfile(currentSession.user.id);
    }
  }, [fetchUserProfile]);

 // --- 3. CYCLE DE VIE DE L'AUTHENTIFICATION ---
  useEffect(() => {
    let isMounted = true; // Flag pour contrer le double-rendu de React StrictMode

    const initializeAuth = async () => {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (error) throw error;

        // On ne met à jour le state QUE si le composant est toujours "monté"
        if (isMounted) {
          setSession(initialSession);
          if (initialSession?.user) {
            await fetchUserProfile(initialSession.user.id);
          } else {
            setLoading(false);
          }
        }
      } catch (error) {
        console.error("Erreur de session Supabase:", error);
        if (isMounted) setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (!isMounted) return; // Sécurité anti-fuite de mémoire

      setSession(currentSession);
      
      if (currentSession?.user) {
        await fetchUserProfile(currentSession.user.id);
      } else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    // Fonction de nettoyage exécutée quand le composant se démonte
    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [fetchUserProfile]);

  // --- 4. LA DÉCONNEXION ROBUSTE (Centralisée ici) ---
  const signOut = async () => {
    try {
      setLoading(true); // Optionnel, mais fige l'UI pendant l'opération
      
      // 1. Déconnexion Supabase
      await supabase.auth.signOut();
      
    } catch (error) {
      console.error("Erreur lors de la déconnexion Supabase:", error);
    } finally {
      // 2. Nettoyage TOTAL de la mémoire locale du navigateur
      setUserProfile(null);
      setSession(null);
      localStorage.clear();
      sessionStorage.clear();
      
      // 3. Redirection forcée (Détruit l'arbre React et empêche le bouton "Retour")
      window.location.replace('/');
    }
  };

  // --- 5. MÉMOÏSATION DU CONTEXTE ---
  const value = useMemo(() => ({
    session,
    userProfile,
    loading,
    signOut,
    refreshProfile
  }), [session, userProfile, loading, refreshProfile]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans un AuthProvider");
  return context;
};