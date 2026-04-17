import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Vérification de sécurité pour s'assurer que les clés sont bien chargées
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Les variables d'environnement Supabase sont manquantes. Vérifiez le fichier .env.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);