import { supabase } from '../lib/supabase';
import type { ScryfallCard } from '../types/card';

export interface CreateDeckInput {
  name: string;
  format: string;
  imageUrl?: string | null;
}

export async function createDeck(props: CreateDeckInput) {
  const { data, error } = await supabase
    .from('decks')
    .insert({
      name: props.name.trim(),
      format: props.format,
      image_url: props.imageUrl ?? null,
    })
    .select()
    .single();
  if (error) {
    throw error;
  }
  return data;
}

export interface AddCardToDeckInput {
  deckId: string;
  card: ScryfallCard;
  quantity: number;
  board: 'main' | 'side';
  finish: string;
  language: string;
  version?: string;
  imageUrl?: string | null;
  card_type: string | null;
  printed_text: string | null;
  base_card_type: string | null;
}

export async function addCardToDeck(props: AddCardToDeckInput) {
  const cardName =
    props.card.printed_name ??
    props.card.card_faces?.[0]?.printed_name ??
    props.card.name;
  const version = props.version ?? props.card.collector_number ?? '';
  const manaCost =
    props.card.mana_cost ?? props.card.card_faces?.[0]?.mana_cost ?? null;
  // 同じデッキ内で同一カード・同一board・同一finishが既にあるか確認
  console.log('addCardToDeck input:', {
    cardId: props.card.id,
    cardName: props.card.name,
    quantity: props.quantity,
    board: props.board,
  });
  const { data: existing, error: selectError } = await supabase
    .from('deck_cards')
    .select('id, quantity')
    .eq('deck_id', props.deckId)
    .eq('card_id', props.card.id)
    .eq('board', props.board)
    .eq('finish', props.finish)
    .maybeSingle();

  if (selectError) {
    throw selectError;
  }

  if (existing) {
    const { data: updated, error: updateError } = await supabase
      .from('deck_cards')
      .update({ quantity: existing.quantity + props.quantity })
      .eq('id', existing.id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    return { action: 'updated' as const, record: updated };
  }

  const { data: inserted, error: insertError } = await supabase
    .from('deck_cards')
    .insert({
      deck_id: props.deckId,
      card_id: props.card.id,
      card_name: cardName,
      mana_cost: manaCost,
      quantity: props.quantity,
      board: props.board,
      finish: props.finish,
      language: props.language,
      set_code: props.card.set,
      card_type: props.card.printed_type_line,
      printed_text: props.printed_text ?? null,
      base_card_type: props.base_card_type ?? null,
      imageUrl: props.imageUrl,
      version,
    })
    .select()
    .single();

  if (insertError) {
    throw insertError;
  }

  return { action: 'inserted' as const, record: inserted };
}

export async function updateDeckCardQuantity(
  deckCardId: number,
  nextQuantity: number,
) {
  if (nextQuantity <= 0) {
    const { error } = await supabase
      .from('deck_cards')
      .delete()
      .eq('id', deckCardId);

    if (error) {
      throw error;
    }

    return { action: 'deleted' as const };
  }

  const { data, error } = await supabase
    .from('deck_cards')
    .update({ quantity: nextQuantity })
    .eq('id', deckCardId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return { action: 'updated' as const, record: data };
}

export async function updateDeckCardBoard(
  deckCardId: number,
  nextBoard: 'main' | 'side',
) {
  const { data, error } = await supabase
    .from('deck_cards')
    .update({ board: nextBoard })
    .eq('id', deckCardId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
