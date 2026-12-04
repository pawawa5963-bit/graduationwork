interface ScryfallImageUris {
  small: string;
  normal: string;
  large: string;
  png?: string;
}

export type CardFinish = 'nonfoil' | 'foil' | 'etched' | string;

export interface ScryfallCardFace {
  name: string;
  printed_name?: string;
  mana_cost?: string;
  type_line?: string;
  printed_type_line?: string;
  oracle_text?: string;
  printed_text?: string;
  image_uris?: ScryfallImageUris;
}

export interface ScryfallCard {
  id: string;
  oracle_id?: string;
  name: string;
  printed_name?: string;
  lang: string;
  set: string;
  set_name: string;
  set_type?: string;
  collector_number: string;
  type_line: string;
  printed_type_line?: string;
  oracle_text?: string;
  printed_text?: string;
  mana_cost?: string;
  cmc?: number;
  rarity?: string;
  prints_search_uri?: string;

  // ホイル・加工情報
  foil?: boolean;
  nonfoil?: boolean;
  finishes?: CardFinish[];

  // バージョン・特殊仕様の識別情報
  promo?: boolean;
  promo_types?: string[];
  frame?: string;
  frame_effects?: string[];
  border_color?: string;
  full_art?: boolean;

  image_uris?: ScryfallImageUris | null;
  card_faces?: ScryfallCardFace[];
}
