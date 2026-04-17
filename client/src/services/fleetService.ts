import { supabase } from '../utils/supabaseClient'; // Ton client Supabase
import { VehicleStatus } from '../types';

export const fleetService = {
  // Récupérer l'état initial de la flotte
  async getInitialFleet() {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('code', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  // S'abonner aux mises à jour en TEMPS RÉEL (Realtime)
  subscribeToFleetChanges(callback: (payload: any) => void) {
    return supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'vehicles' },
        (payload) => callback(payload)
      )
      .subscribe();
  }
};