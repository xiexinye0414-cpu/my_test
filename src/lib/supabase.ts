import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.https://byzihwubgqivjzhazrmr.supabase.co;
const supabaseAnonKey = (import.meta as any).sb_publishable_dUZbVB1fAnZtUiZ_uUQWXg_GoXkS9dZ;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials are missing. Check your .env file.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);

export type MoodEntry = {
  id: string;
  user_id: string;
  mood_level: number; // 1 (Worst) to 5 (Best)
  note: string;
  created_at: string;
};
