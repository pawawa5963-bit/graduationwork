import type { ScryfallCard } from '../types/card';
import type { CollectionRecord } from '../api/getCollection';

export function toScryfallCardFromRecord(
  record: CollectionRecord,
): ScryfallCard {
  const fallbackName = record.card_name ?? record.card_id;
  const fallbackTypeLine = record.card_type ?? 'Card';
  const normalizedFinish = record.finish.toLowerCase();

  return {
    id: record.card_id,
    name: fallbackName,
    printed_name: record.card_name ?? undefined,
    lang: record.language || 'ja',
    set: record.set_code,
    set_name: record.set_code.toUpperCase(),
    collector_number: record.version,
    type_line: fallbackTypeLine,
    printed_type_line: record.card_type ?? undefined,
    mana_cost: record.mana_cost ?? undefined,

    // ホイル・加工情報の補完
    foil: normalizedFinish === 'foil' || normalizedFinish === 'etched',
    nonfoil: normalizedFinish !== 'foil',

    // 画像URLの補完
    image_uris: record.image_url
      ? {
          small: record.image_url,
          normal: record.image_url,
          large: record.image_url,
          png: record.image_url,
        }
      : null,
  };
}
