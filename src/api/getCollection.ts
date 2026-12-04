import { supabase } from '../lib/supabase';

export interface CollectionRecord {
  id: number | string;
  card_id: string;
  card_name: string | null;
  mana_cost: string | null;
  card_type: string | null;
  finish: string;
  language: string;
  set_code: string;
  version: string;
  quantity: number;
  printed_text: string | null;
  base_card_type: string | null;
  image_url: string | undefined;
  created_at?: string;
}

export async function getCollectionCards(): Promise<CollectionRecord[]> {
  const { data, error } = await supabase
    .from('collection')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
