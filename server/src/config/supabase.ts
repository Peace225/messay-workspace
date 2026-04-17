import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL as string;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY as string;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("⚠️ Variables d'environnement Supabase manquantes dans le fichier .env !");
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);