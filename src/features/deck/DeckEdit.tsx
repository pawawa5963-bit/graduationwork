import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router';
import { supabase } from '../../lib/supabase';
import { getDeckCards, type DeckCardRecord } from '../../api/getDeckCards';
import { updateDeckCardQuantity, updateDeckCardBoard } from '../../api/decks';
import { PlusCircleIcon } from '@heroicons/react/16/solid';
import { DeckCardListView } from './DeckCardListView';
import type { ScryfallCard } from '../../types/card';
import CardAddModal from '../../components/CardAddModal';
import CardDetail from '../../components/CardDetail';

interface DeckRecord {
  id: string;
  name: string;
  format: string;
  image_url: string | null;
}

const buildFallbackScryfallCard = (record: DeckCardRecord): ScryfallCard => {
  const withSnakeCase = record as DeckCardRecord & {
    image_url?: string | null;
  };
  const imgUrl = record.imageUrl ?? withSnakeCase.image_url ?? undefined;

  return {
    id: record.card_id,
    name: record.card_name ?? '',
    printed_name: record.card_name ?? undefined,
    type_line: record.card_type ?? undefined,
    printed_type_line: record.card_type ?? undefined,
    oracle_text: record.printed_text ?? undefined,
    printed_text: record.printed_text ?? undefined,
    collector_number: record.version ?? undefined,
    image_uris: imgUrl
      ? { normal: imgUrl, large: imgUrl, png: imgUrl, art_crop: imgUrl }
      : undefined,
  } as ScryfallCard;
};

const DeckEdit = () => {
  const { deckId } = useParams<{ deckId: string }>();
  const [deckCards, setDeckCards] = useState<DeckCardRecord[]>([]);
  const [targetDeck, setTargetDeck] = useState<DeckRecord | null>(null);
  const [isloading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOepn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedDeckCard, setSelectedDeckCard] =
    useState<DeckCardRecord | null>(null);
  const [detailCard, setDetailCard] = useState<ScryfallCard | null>(null);
  const loadDeckCards = useCallback(async () => {
    if (!deckId) {
      setErrorMessage('デッキIDが見つかりません。');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const cards = await getDeckCards(deckId);
      setDeckCards(cards);
    } catch (error) {
      console.error('デッキカードの取得に失敗しました:', error);
      setErrorMessage('デッキカードの読み込みに失敗しました。');
    } finally {
      setIsLoading(false);
    }
  }, [deckId]);

  useEffect(() => {
    loadDeckCards();
  }, [loadDeckCards]);

  useEffect(() => {
    if (!deckId) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    const fetchDeck = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('decks')
        .select('*')
        .eq('id', deckId)
        .single();

      if (!cancelled) {
        if (error) {
          console.error('デッキ情報の取得に失敗しました:', error);
          setTargetDeck(null);
        } else {
          setTargetDeck(data);
        }
        setIsLoading(false);
      }
    };

    fetchDeck();

    return () => {
      cancelled = true;
    };
  }, [deckId]);

  useEffect(() => {
    if (!selectedDeckCard) {
      setDetailCard(null);
      return;
    }

    let cancelled = false;
    const fallback = buildFallbackScryfallCard(selectedDeckCard);
    setDetailCard(fallback);

    const fetchCardDetail = async () => {
      try {
        const res = await fetch(
          `https://api.scryfall.com/cards/${encodeURIComponent(selectedDeckCard.card_id)}`,
        );
        if (!res.ok) {
          throw new Error(`Scryfall API error: ${res.status}`);
        }
        const data: ScryfallCard = await res.json();
        if (!cancelled) {
          setDetailCard(data);
        }
      } catch (error) {
        console.error('カード詳細データの取得に失敗しました:', error);
      }
    };

    fetchCardDetail();

    return () => {
      cancelled = true;
    };
  }, [selectedDeckCard]);

  if (!targetDeck) {
    return <div className="p-4">デッキが見つかりませんでした。</div>;
  }

  const handleUpdateQuantity = async (cardId: number, nextQuantity: number) => {
    setErrorMessage(null);

    try {
      await updateDeckCardQuantity(cardId, nextQuantity);
      await loadDeckCards();
    } catch (error) {
      console.error('デッキカードの枚数更新に失敗しました:', error);
      setErrorMessage('枚数の更新または削除に失敗しました。');
    }
  };

  const handleMoveBoard = async (
    cardId: number,
    nextBoard: 'main' | 'side',
  ) => {
    setErrorMessage(null);

    try {
      await updateDeckCardBoard(cardId, nextBoard);
      await loadDeckCards();
    } catch (error) {
      console.error('ボードの移動に失敗しました:', error);
      setErrorMessage('メインボード／サイドボードの移動に失敗しました。');
    }
  };
  const handleSelectCard = (card: DeckCardRecord) => {
    setSelectedDeckCard(card);
  };

  const modalBack = () => {
    setSelectedDeckCard(null);
  };
  return (
    <main className="mt-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <h1 className="font-bold text-3xl">デッキ構築画面</h1>
      <div className="flex items-center justify-between mt-5">
        <h2 className="font-bold text-2xl">デッキ名：{targetDeck.name}</h2>
        <div className="flex justify-between items-center">
          <button
            type="button"
            className="flex items-center justify-center gap-3 text-base text-main border border-main p-2 hover:bg-main hover:text-white transition"
            onClick={() => setIsModalOepn(true)}
          >
            <PlusCircleIcon className="size-6 shrink-0" />
            カードを追加する
          </button>
        </div>
      </div>
      <div className="divider"></div>
      {errorMessage && <p className="text-error mt-4">{errorMessage}</p>}
      {isloading ? (
        <p className="text-gray-500 mt-4">読み込み中...</p>
      ) : !targetDeck ? (
        <p className="text-error mt-4">デッキが見つかりませんでした。</p>
      ) : deckCards.length === 0 ? (
        <p className="text-gray-500 mt-4">
          このデッキにはまだカードがありません。
        </p>
      ) : (
        <>
          <DeckCardListView
            cards={deckCards}
            onSelectCard={handleSelectCard}
            onUpdateQuantity={handleUpdateQuantity}
            onMoveBoard={handleMoveBoard}
          />
        </>
      )}
      {isModalOpen && (
        <CardAddModal
          variant={'deck'}
          onClose={() => setIsModalOepn(false)}
          deckId={deckId}
          onSaved={loadDeckCards}
        />
      )}
      {selectedDeckCard && detailCard && (
        <CardDetail
          card={detailCard}
          variant="view"
          deckId={deckId}
          modalBack={modalBack}
          onSaved={async () => {
            await loadDeckCards();
          }}
          detailImageUrl={
            selectedDeckCard.imageUrl ??
            (selectedDeckCard as DeckCardRecord & { image_url?: string | null })
              .image_url ??
            undefined
          }
        />
      )}
    </main>
  );
};
export default DeckEdit;
