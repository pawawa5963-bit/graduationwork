import { ScryfallCard } from '../types/card';

export async function FetchSearches(keyword: string): Promise<ScryfallCard[]> {
  const trimmed = keyword.trim();
  if (!trimmed) {
    return [];
  }

  const encodedQuery = encodeURIComponent(
    `(${trimmed} or t:${trimmed} or o:${trimmed})`,
  );
  const url = `https://api.scryfall.com/cards/search?q=${encodedQuery} lang:ja`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'MTGDeckBuilderApp/1.0',
    },
  });

  if (!response.ok) {
    throw new Error('該当するカードが見つかりません');
  }

  const data = await response.json();
  return data.data ?? [];
}
