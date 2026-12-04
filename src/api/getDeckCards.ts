import { supabase } from '../lib/supabase';

export interface DeckCardRecord {
  id: number;
  deck_id: string;
  card_id: string;
  card_name: string | null;
  mana_cost: string | null;
  card_type: string | null;
  board: 'main' | 'side';
  finish: string;
  language: string;
  set_code: string;
  version?: string;
  quantity: number;
  printed_text: string | null;
  base_card_type: string | null;
  imageUrl?: string | null;
  created_at?: string;
}

export async function getDeckCards(deckId: string): Promise<DeckCardRecord[]> {
  const { data, error } = await supabase
    .from('deck_cards')
    .select('*')
    .eq('deck_id', deckId);

  if (error) {
    throw error;
  }

  return data ?? [];
}
