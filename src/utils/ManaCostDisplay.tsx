// ManaCostDisplay.tsx
import { useEffect, useState, useMemo } from 'react';

interface ManaCostDisplayProps {
  manaCost?: string;
}

type SymbolMap = Map<string, string>;

let cachedSymbolMap: SymbolMap | null = null;
let inflightPromise: Promise<SymbolMap> | null = null;
function loadSymbologyMap(): Promise<SymbolMap> {
  if (cachedSymbolMap) {
    return Promise.resolve(cachedSymbolMap);
  }
  if (inflightPromise) {
    return inflightPromise;
  }

  inflightPromise = fetch('https://api.scryfall.com/symbology')
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Symbology fetch failed: ${res.status}`);
      }
      return res.json();
    })
    .then((json) => {
      const nextMap = new Map<string, string>();
      for (const item of json.data ?? []) {
        if (item.symbol && item.svg_uri) {
          nextMap.set(item.symbol, item.svg_uri);
        }
      }
      cachedSymbolMap = nextMap;
      return nextMap;
    })
    .catch((err) => {
      console.error(err);
      return new Map<string, string>();
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function ManaCostDisplay({ manaCost }: ManaCostDisplayProps) {
  const [symbolMap, setSymbolMap] = useState<SymbolMap>(
    () => cachedSymbolMap ?? new Map<string, string>(),
  );
  const [isLoaded, setIsLoaded] = useState<boolean>(() =>
    Boolean(cachedSymbolMap),
  );

  useEffect(() => {
    if (cachedSymbolMap) {
      setSymbolMap(cachedSymbolMap);
      setIsLoaded(true);
      return;
    }

    let cancelled = false;
    loadSymbologyMap().then((nextMap) => {
      if (cancelled) return;
      setSymbolMap(nextMap);
      setIsLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const tokens = useMemo(() => manaCost?.match(/\{[^}]+\}/g) ?? [], [manaCost]);

  if (tokens.length === 0) return null;

  return (
    <span className="inline-flex items-center gap-1 align-middle min-h-4">
      {tokens.map((token, index) => {
        const svgUrl = symbolMap.get(token);

        if (!isLoaded || !svgUrl) {
          if (!isLoaded) {
            return (
              <span
                key={`${token}-${index}`}
                className="w-4 h-4 inline-block rounded-full bg-base-300"
                aria-hidden="true"
              />
            );
          }

          return (
            <span key={`${token}-${index}`} className="text-xs font-mono">
              {token}
            </span>
          );
        }

        return (
          <img
            key={`${token}-${index}`}
            src={svgUrl}
            alt={token}
            decoding="sync"
            className="w-4 h-4 inline-block shrink-0"
          />
        );
      })}
    </span>
  );
}
