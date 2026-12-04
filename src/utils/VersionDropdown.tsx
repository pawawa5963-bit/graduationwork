import { useState, useEffect, useRef } from 'react';
import type { ScryfallCard } from '../types/card';
import {
  fetchCardPrints,
  fetchSetIconsMap,
  formatPrintingVariantLabel,
} from '../api/FetchSetInfo';

interface VersionDropdownProps {
  card: ScryfallCard;
  activeCard: ScryfallCard;
  onSelect: (selectedCard: ScryfallCard) => void;
}

export function VersionDropdown({
  card,
  activeCard,
  onSelect,
}: VersionDropdownProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [printings, setPrintings] = useState<ScryfallCard[]>([card]);
  const [setIcons, setSetIcons] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setPrintings([card]);
    setIsOpen(false);

    const loadPrintingsAndIcons = async () => {
      setIsLoading(true);
      try {
        const list = card.prints_search_uri
          ? await fetchCardPrints(card.prints_search_uri)
          : [card];

        const targetList = list.length > 0 ? list : [card];
        if (cancelled) return;

        setPrintings(targetList);
        const icons = await fetchSetIconsMap(targetList);
        if (!cancelled) {
          setSetIcons(icons);
        }
      } catch (error) {
        console.error('バージョン一覧の取得エラー:', error);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadPrintingsAndIcons();
    return () => {
      cancelled = true;
    };
  }, [card]);

  // ドロップダウン外をクリックしたら閉じる
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const activeIconUrl = setIcons[activeCard.set.toLowerCase()];
  const activeSetLabel =
    activeCard.set_name ||
    (activeCard.set ? activeCard.set.toUpperCase() : 'セット不明');

  return (
    <div ref={containerRef} className="relative w-auto">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="btn btn-sm btn-outline w-full justify-between font-normal"
      >
        <span className="flex items-center gap-2 truncate min-w-0">
          <span className="truncate">
            {formatPrintingVariantLabel(activeCard)}
          </span>
          {activeIconUrl && (
            <img
              src={activeIconUrl}
              alt={activeSetLabel}
              className="w-4 h-4 shrink-0"
            />
          )}
          <span className="shrink-0 opacity-80">
            {activeSetLabel} ({activeCard.collector_number})
          </span>
        </span>
        <span className="text-xs ml-2 shrink-0">
          {isLoading ? '…' : isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <ul
          role="listbox"
          className="menu bg-base-100 border border-base-300 rounded-box shadow-xl max-h-60 overflow-y-auto w-full mt-1 absolute left-0 z-50 flex-nowrap p-1"
        >
          {printings.map((item) => {
            const isSelected = item.id === activeCard.id;
            const iconUrl = setIcons[item.set.toLowerCase()];

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-2 text-left text-xs py-2 px-2 rounded w-full ${
                    isSelected
                      ? 'bg-primary text-primary-content font-semibold'
                      : 'hover:bg-base-200'
                  }`}
                >
                  <span className="truncate min-w-0">
                    {formatPrintingVariantLabel(item)}
                  </span>
                  {iconUrl && (
                    <img
                      src={iconUrl}
                      alt={item.set_name}
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'invert' : ''
                      }`}
                    />
                  )}
                  <span className="shrink-0 opacity-85">
                    {item.set_name} ({item.collector_number})
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
