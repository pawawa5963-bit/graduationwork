import { supabase } from '../lib/supabase';

export interface DeckRecord {
  id: string;
  name: string;
  format: string;
  image_url: string | null;
  created_at?: string;
}

export async function getDecks(): Promise<DeckRecord[]> {
  const { data, error } = await supabase
    .from('decks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
