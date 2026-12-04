import { supabase } from '../lib/supabase';

export interface CollectionRecord {
  id: number | string;
  card_id: string;
  card_name: string | null;
  mana_cost: string | null;
  finish: string;
  language: string;
  set_code: string;
  version: string;
  quantity: number;
  created_at?: string;
}

export async function fetchCollectionCards(): Promise<CollectionRecord[]> {
  const { data, error } = await supabase
    .from('collection')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
