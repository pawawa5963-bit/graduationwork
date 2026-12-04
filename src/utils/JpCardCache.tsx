import type { ScryfallCard } from '../types/card';

export interface LocalizedCardAssets {
  name: string;
  typeLine: string;
  text: string;
  imageUrl?: string;
  backImageUrl?: string;
}

const jpCardCache = new Map<string, ScryfallCard | null>();

export function extractImageUrls(card: ScryfallCard): {
  front?: string;
  back?: string;
} {
  const front =
    card.image_uris?.normal ??
    card.image_uris?.large ??
    card.card_faces?.[0]?.image_uris?.normal ??
    card.card_faces?.[0]?.image_uris?.large;

  const back =
    card.card_faces?.[1]?.image_uris?.normal ??
    card.card_faces?.[1]?.image_uris?.large;

  return { front, back };
}

/**
 * 選択したカード（set / collector_number）の日本語版 ScryfallCard を取得
 */
export async function fetchJapaneseCard(
  targetCard: ScryfallCard,
): Promise<ScryfallCard | null> {
  if (targetCard.lang === 'ja') {
    return targetCard;
  }

  const cacheKey = `${targetCard.set.toLowerCase()}:${targetCard.collector_number}`;
  if (jpCardCache.has(cacheKey)) {
    return jpCardCache.get(cacheKey) ?? null;
  }

  if (!targetCard.set || !targetCard.collector_number) {
    jpCardCache.set(cacheKey, null);
    return null;
  }

  const url = `https://api.scryfall.com/cards/${encodeURIComponent(
    targetCard.set.toLowerCase(),
  )}/${encodeURIComponent(targetCard.collector_number)}/ja`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'MTGDeckBuilderApp/1.0',
    },
  });

  if (!response.ok) {
    jpCardCache.set(cacheKey, null);
    return null;
  }

  const jpCard: ScryfallCard = await response.json();
  jpCardCache.set(cacheKey, jpCard);
  return jpCard;
}
