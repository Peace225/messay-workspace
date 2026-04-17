import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { useAuth } from './AuthContext';
import { useUI } from './UIContext';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'bug' | 'alerte_flotte' | 'incident_client' | 'info';
  read: boolean;
  created_at: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  markAllAsRead: () => void;
  markAsRead: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const { session } = useAuth();
  const { showNotification } = useUI(); // Pour afficher aussi un Toast (Pop-up)

  useEffect(() => {
    if (!session) return;

    // 1. Écouter les nouveaux Bugs Techniques (tech_tickets)
    const bugSubscription = supabase
      .channel('bugs-channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tech_tickets' }, (payload) => {
        const newBug = payload.new;
        addNotification({
          title: 'Nouveau Ticket Technique',
          message: `Priorité ${newBug.priority.toUpperCase()} : ${newBug.title}`,
          type: 'bug'
        });
        showNotification(`Nouveau Bug: ${newBug.title}`, 'error'); // Pop-up visuel
      })
      .subscribe();

    // 2. Écouter les pannes de flotte (fleet_vehicles)
    const fleetSubscription = supabase
      .channel('fleet-channel')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'fleet_vehicles' }, (payload) => {
        const oldData = payload.old;
        const newData = payload.new;
        // Si le statut passe à "alerte" ou "au_garage"
        if (newData.status !== oldData.status && ['alerte', 'au_garage'].includes(newData.status)) {
          addNotification({
            title: `Alerte Flotte : ${newData.code}`,
            message: `Le véhicule est passé en statut : ${newData.status.replace('_', ' ')}`,
            type: 'alerte_flotte'
          });
          showNotification(`Alerte véhicule ${newData.code}`, 'warning');
        }
      })
      .subscribe();

    // 3. Écouter les incidents clients (customer_feedbacks)
    const feedbackSubscription = supabase
      .channel('feedback-channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'customer_feedbacks' }, (payload) => {
        const newFeedback = payload.new;
        if (newFeedback.type === 'incident') {
          addNotification({
            title: 'Incident Client Signalé',
            message: `Chauffeur concerné : ${newFeedback.driver_name}`,
            type: 'incident_client'
          });
        }
      })
      .subscribe();

    // Nettoyage lors de la déconnexion
    return () => {
      supabase.removeChannel(bugSubscription);
      supabase.removeChannel(fleetSubscription);
      supabase.removeChannel(feedbackSubscription);
    };
  }, [session]);

  // Fonction utilitaire pour ajouter une notif en haut de la liste
  const addNotification = (notif: Omit<AppNotification, 'id' | 'read' | 'created_at'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAllAsRead, markAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications doit être utilisé dans un NotificationProvider");
  return context;
};