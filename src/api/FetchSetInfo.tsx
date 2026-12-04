// api/FetchSetInfo.ts（または src/api/FetchSet.ts）
import type { ScryfallCard } from '../types/card';

export interface ScryfallSetInfo {
  code: string;
  name: string;
  icon_svg_uri: string;
}

const setCache = new Map<string, ScryfallSetInfo>();

/**
 * 指定セットコードのセット情報（名前・SVGアイコンURL）を取得（キャッシュあり）
 */
export async function fetchSetInfo(
  setCode: string,
): Promise<ScryfallSetInfo | null> {
  const normalized = setCode.toLowerCase();
  if (!normalized) return null;

  if (setCache.has(normalized)) {
    return setCache.get(normalized)!;
  }

  const response = await fetch(
    `https://api.scryfall.com/sets/${encodeURIComponent(normalized)}`,
    {
      headers: {
        'User-Agent': 'MTGDeckBuilderApp/1.0',
      },
    },
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const info: ScryfallSetInfo = {
    code: data.code,
    name: data.name,
    icon_svg_uri: data.icon_svg_uri,
  };

  setCache.set(normalized, info);
  return info;
}

/**
 * 印刷バージョン一覧に含まれるセットコードのアイコンURLをまとめて取得
 */
export async function fetchSetIconsMap(
  printings: ScryfallCard[],
): Promise<Record<string, string>> {
  const uniqueCodes = Array.from(
    new Set(printings.map((item) => item.set.toLowerCase())),
  );

  const entries = await Promise.all(
    uniqueCodes.map(async (code) => {
      const info = await fetchSetInfo(code);
      return [code, info?.icon_svg_uri ?? ''] as const;
    }),
  );

  return Object.fromEntries(entries);
}

/**
 * カードの全印刷バージョン一覧を取得
 */
export async function fetchCardPrints(
  printsSearchUri?: string,
): Promise<ScryfallCard[]> {
  if (!printsSearchUri) return [];

  const response = await fetch(printsSearchUri, {
    headers: {
      'User-Agent': 'MTGDeckBuilderApp/1.0',
    },
  });

  if (!response.ok) {
    throw new Error('収録セット一覧の取得に失敗しました');
  }

  const data = await response.json();
  return Array.isArray(data.data) ? data.data : [];
}

/**
 * 画像のような「カード名 (特殊仕様)」ラベルを生成
 */
export function formatPrintingVariantLabel(card: ScryfallCard): string {
  const tags: string[] = [];

  if (card.promo_types?.includes('prerelease')) {
    tags.push('Prerelease');
  }
  if (card.frame_effects?.includes('borderless')) {
    tags.push('Borderless');
  }
  if (card.frame_effects?.includes('showcase')) {
    tags.push('Showcase');
  }
  if (card.frame_effects?.includes('extendedart')) {
    tags.push('Extended Art');
  }
  if (card.promo_types?.includes('jpwalker') || card.lang === 'ja') {
    tags.push('Japanese Alternate Art');
  }

  return tags.length > 0 ? `${card.name} (${tags.join(', ')})` : card.name;
}
