export interface ScryfallCardSymbol {
  object: 'card_symbol';
  symbol: string;
  svg_uri: string | null;
  english: string;
  represents_mana: boolean;
}

type SymbolMap = Map<string, string>;

let symbolMapCache: Map<string, string> | null = null;
let inflightPromise: Promise<SymbolMap> | null = null;

/**
 * /symbology から { [symbol]: svg_uri } の Map を取得（キャッシュ付き）
 */
export async function fetchSymbologyMap(): Promise<SymbolMap> {
  if (symbolMapCache) {
    return symbolMapCache;
  }
  if (inflightPromise) {
    return inflightPromise;
  }

  inflightPromise = (async () => {
    const response = await fetch('https://api.scryfall.com/symbology', {
      headers: {
        'User-Agent': 'MTGDeckBuilderApp/1.0',
      },
    });

    if (!response.ok) {
      throw new Error('シンボロジー情報の取得に失敗しました');
    }

    const json: { data?: ScryfallCardSymbol[] } = await response.json();
    const map = new Map<string, string>();

    for (const item of json.data ?? []) {
      if (item.symbol && item.svg_uri) {
        map.set(item.symbol, item.svg_uri);
      }
    }

    symbolMapCache = map;
    return map;
  })();

  try {
    return await inflightPromise;
  } finally {
    inflightPromise = null;
  }
}
