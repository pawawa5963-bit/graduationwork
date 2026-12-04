import { useMemo, useState } from 'react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';

import type { DeckCardRecord } from '../../api/getDeckCards';

interface DeckCardListProps {
  cards: DeckCardRecord[];
  onSelectCard?: (card: DeckCardRecord) => void;
  onUpdateQuantity?: (cardId: number, nextQuantity: number) => void;
  onMoveBoard?: (cardId: number, nextBoard: 'main' | 'side') => void;
}

// const BOARD_CONFIG: { key: string; label: string }[] = [
//   { key: 'main', label: 'メイン' },
//   { key: 'side', label: 'サイドボード' },
// ];

// 表示順とラベルの定義
const TYPE_CONFIG: { key: string; label: string }[] = [
  { key: 'Creature', label: 'クリーチャー' },
  { key: 'Planeswalker', label: 'プレインズウォーカー' },
  { key: 'Instant', label: 'インスタント' },
  { key: 'Sorcery', label: 'ソーサリー' },
  { key: 'Artifact', label: 'アーティファクト' },
  { key: 'Enchantment', label: 'エンチャント' },
  { key: 'Land', label: '土地' },
  { key: 'Battle', label: 'バトル' },
];

const getCardPreviewUrl = (card: DeckCardRecord): string | undefined => {
  const recordWithSnakeCase = card as DeckCardRecord & {
    image_url?: string | null;
  };
  return (
    card.imageUrl ||
    recordWithSnakeCase.image_url ||
    (card.card_id
      ? `https://api.scryfall.com/cards/${card.card_id}?format=image&version=normal`
      : undefined)
  );
};

export const DeckCardListView = ({
  cards,
  onSelectCard,
  onUpdateQuantity,
  onMoveBoard,
}: DeckCardListProps) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [hoveredCard, setHoveredCard] = useState<DeckCardRecord | null>(null);

  const { mainCards, sideCards, sideTotalCount } = useMemo(() => {
    const main: DeckCardRecord[] = [];
    const side: DeckCardRecord[] = [];

    for (const card of cards) {
      if (card.board === 'side') {
        side.push(card);
      } else {
        main.push(card);
      }
    }
    const sortByName = (a: DeckCardRecord, b: DeckCardRecord) =>
      (a.card_name || '').localeCompare(b.card_name || '', 'ja');
    main.sort(sortByName);
    side.sort(sortByName);

    return {
      mainCards: main,
      sideCards: side,
      sideTotalCount: side.reduce((sum, c) => sum + c.quantity, 0),
    };
  }, [cards]);
  // カードタイプ分け
  const groupedSections = useMemo(() => {
    const map = new Map<string, DeckCardRecord[]>();

    for (const card of mainCards) {
      const rawType = card.base_card_type ?? 'Other';
      const normalizedKey =
        TYPE_CONFIG.find((t) =>
          rawType.toLowerCase().includes(t.key.toLowerCase()),
        )?.key ?? 'Other';

      const list = map.get(normalizedKey) ?? [];
      list.push(card);
      map.set(normalizedKey, list);
    }

    return TYPE_CONFIG.map((cfg) => {
      const items = map.get(cfg.key) ?? [];
      items.sort((a, b) =>
        (a.card_name || '').localeCompare(b.card_name || '', 'ja'),
      );
      const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

      return {
        ...cfg,
        items,
        totalCount,
      };
    }).filter((section) => section.items.length > 0);
  }, [mainCards]);

  const toggleSection = (key: string) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const renderCardRow = (card: DeckCardRecord) => (
    <li
      key={card.id}
      className="flex items-center justify-between py-1.5 px-1 hover:bg-base-200/60 transition text-sm group"
    >
      {/* 左側：枚数 ＋ カード名 */}
      <button
        type="button"
        onClick={() => onSelectCard?.(card)}
        onMouseEnter={() => setHoveredCard(card)}
        className="flex items-center gap-2.5 text-left min-w-0 flex-1"
      >
        <span className="w-4 text-right font-medium text-base-content/80 shrink-0">
          {card.quantity}
        </span>
        <span className="truncate hover:underline">{card.card_name}</span>
      </button>

      {/* 右側：画像のような丸型アクションアイコン */}
      <div className="flex items-center gap-1.5 shrink-0 ml-2">
        {/* 枚数変更・メニュー用ドロップダウン（DaisyUI） */}
        <div className="dropdown dropdown-end">
          <div
            tabIndex={0}
            role="button"
            className="w-5 h-5 rounded-full border border-base-300 flex items-center justify-center text-base-content/50 hover:text-base-content hover:border-base-content/40"
          >
            <ChevronDownIcon className="w-3.5 h-3.5" />
          </div>
          <ul
            tabIndex={0}
            className="dropdown-content menu bg-base-100 rounded-box z-20 w-32 p-1 shadow border border-base-200 text-xs"
          >
            <li>
              <button
                type="button"
                onClick={() => onUpdateQuantity?.(card.id, card.quantity + 1)}
              >
                +1枚増やす
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onUpdateQuantity?.(card.id, card.quantity - 1)}
              >
                -1枚減らす
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() =>
                  onMoveBoard?.(
                    card.id,
                    card.board === 'side' ? 'main' : 'side',
                  )
                }
              >
                {card.board === 'side' ? 'メインへ移動' : 'サイドへ移動'}
              </button>
            </li>
            <li>
              <button
                type="button"
                className="text-error"
                onClick={() => onUpdateQuantity?.(card.id, 0)}
              >
                デッキから削除
              </button>
            </li>
          </ul>
        </div>
      </div>
    </li>
  );

  const isSideClosed = !!collapsed.side;
  const previewUrl = hoveredCard
    ? getCardPreviewUrl(hoveredCard)
    : cards.length > 0
      ? getCardPreviewUrl(cards[0])
      : undefined;
  return (
    <div className="flex items-start gap-5">
      {previewUrl && (
        <div className="hidden md:block pointer-events-none">
          <div className="bg-base-100 border border-base-300 rounded-xl shadow-xl p-2 w-56">
            <img
              src={previewUrl}
              alt={'カードイラスト'}
              className="w-full h-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
      <div className="columns-1 md:columns-2 gap-8 mt-6">
        {groupedSections.map((section) => {
          const isClosed = !!collapsed[section.key];

          return (
            <section key={section.key} className="break-inside-avoid mb-6">
              <button
                type="button"
                onClick={() => toggleSection(section.key)}
                className="w-full flex items-center gap-1.5 pb-1.5 border-b border-base-300 font-bold text-sm text-base-content hover:text-primary transition"
              >
                <span>
                  {section.label} ({section.totalCount})
                </span>
                <ChevronDownIcon
                  className={`w-4 h-4 transition-transform ${
                    isClosed ? '-rotate-90' : ''
                  }`}
                />
              </button>

              {!isClosed && (
                <ul className="divide-y divide-base-200">
                  {section.items.map(renderCardRow)}
                  {}
                </ul>
              )}
            </section>
          );
        })}
        {sideCards.length > 0 && (
          <section className="max-w-md">
            <button
              type="button"
              onClick={() => toggleSection('side')}
              className="w-full flex items-center gap-1.5 pb-1.5 border-b border-base-300 font-bold text-sm text-base-content hover:text-primary transition"
            >
              <span>サイドボード ({sideTotalCount})</span>
              <ChevronDownIcon
                className={`w-4 h-4 transition-transform ${
                  isSideClosed ? '-rotate-90' : ''
                }`}
              />
            </button>

            {!isSideClosed && (
              <ul className="divide-y divide-base-200">
                {sideCards.map(renderCardRow)}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
