import { supabase } from '../lib/supabase';
import type { ScryfallCard } from '../types/card';

export interface UpsertCollectionCardInput {
  card: ScryfallCard;
  quantity: number;
  finish: string;
  language: string;
  version?: string;
  imageUrl?: string | null;
  card_type: string | null;
  printed_text: string | null;
  base_card_type: string | null;
}

export async function addOrIncrementCollectionCard(
  props: UpsertCollectionCardInput,
) {
  const version = props.version ?? props.card.collector_number ?? '';
  const cardName =
    props.card.printed_name ??
    props.card.card_faces?.[0]?.printed_name ??
    props.card.name;
  const manaCost =
    props.card.mana_cost ?? props.card.card_faces?.[0]?.mana_cost ?? null;

  // 1. 同一条件（カードID・ホイル・言語・セット・バージョン）の既存レコードを検索
  const { data: existing, error: selectError } = await supabase
    .from('collection')
    .select('id, quantity,card_type,image_url,printed_text, base_card_type')
    .eq('card_id', props.card.id)
    .eq('finish', props.finish)
    .eq('language', props.language)
    .eq('set_code', props.card.set)
    .maybeSingle();

  if (selectError) {
    throw selectError;
  }

  // 2. 一致するものがあれば枚数を加算（UPDATE）
  if (existing) {
    const nextQuantity = (existing.quantity ?? 0) + props.quantity;
    const { data: updated, error: updateError } = await supabase
      .from('collection')
      .update({ quantity: nextQuantity })
      .eq('id', existing.id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }
    return { action: 'updated' as const, record: updated };
  }

  // 3. 1つでも異なれば新規レコードを追加（INSERT）
  const { data: inserted, error: insertError } = await supabase
    .from('collection')
    .insert({
      card_id: props.card.id,
      card_name: cardName,
      mana_cost: manaCost,
      finish: props.finish,
      language: props.language,
      set_code: props.card.set,
      card_type: props.card.printed_type_line,
      printed_text: props.printed_text ?? null,
      base_card_type: props.base_card_type ?? null,
      image_url: props.imageUrl,
      version,
      quantity: props.quantity,
    })
    .select()
    .single();

  if (insertError) {
    throw insertError;
  }

  return { action: 'inserted' as const, record: inserted };
}
