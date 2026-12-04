import type { ScryfallCard } from '../types/card';

const SUPER_TYPES = ['Legendary', 'Snow', 'Basic', 'World'];

const PRIMARY_CARD_TYPES = [
  'Creature',
  'Planeswalker',
  'Battle',
  'Artifact',
  'Enchantment',
  'Sorcery',
  'Instant',
  'Land',
];

export function extractBaseCardType(
  card: Pick<ScryfallCard, 'type_line' | 'card_faces'>,
): string | null {
  const rawTypeLine = card.type_line ?? card.card_faces?.[0]?.type_line;
  if (!rawTypeLine) return null;

  // "—"（U+2014）、"–"（U+2013）、"-" の前側（タイプ側）を取得
  const beforeDash = rawTypeLine.split(/[—–-]/)[0]?.trim() ?? '';

  // スーパータイプを除去
  let cleaned = beforeDash;
  for (const superType of SUPER_TYPES) {
    cleaned = cleaned
      .replace(new RegExp(`\\b${superType}\\b`, 'gi'), '')
      .trim();
  }

  for (const enType of PRIMARY_CARD_TYPES) {
    if (new RegExp(`\\b${enType}\\b`, 'i').test(cleaned)) {
      return enType;
    }
  }

  return cleaned || null;
}
