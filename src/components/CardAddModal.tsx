import { useState, useEffect, useRef } from 'react';
import { FetchSearches } from '../api/FetchSearches.ts';
import { ScryfallCard } from '../types/card';
import { XMarkIcon } from '@heroicons/react/20/solid';
import CardDetail, { type CardDetailVariant } from './CardDetail.tsx';
// import { AdjustmentsHorizontalIcon } from '@heroicons/react/24/solid';
// import {} from '@heroicons/react/24/solid';

function getCardImageUrl(card: ScryfallCard): string | undefined {
  return card.image_uris?.normal ?? card.card_faces?.[0]?.image_uris?.normal;
}

interface CardAddModalProps {
  variant?: CardDetailVariant;
  onClose: () => void;
  onSaved?: () => void;
  deckId?: string;
}

const CardAddModal = (props: CardAddModalProps) => {
  const [keyword, setKeyword] = useState('');
  const [cards, setCards] = useState<ScryfallCard[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedCard, setSelectedCard] = useState<ScryfallCard | null>(null);
  const handleSearchText = () => {
    const currentValue = inputRef.current?.value ?? '';
    setKeyword(currentValue);
  };
  const modalBack = () => {
    setSelectedCard(null);
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 日本語入力（IME）の変換確定 Enter では検索しない
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.stopPropagation();
      handleSearchText();
    }
  };

  useEffect(() => {
    let progress = false;
    const timerId = setTimeout(async () => {
      try {
        const results = await FetchSearches(keyword);
        if (!progress) {
          setCards(results);
          console.log(results);
        }
      } catch (error) {
        if (!progress) {
          console.error('エラー:', error);
          setCards([]);
        }
      }
    }, 700);
    return () => {
      progress = true;
      clearTimeout(timerId);
    };
  }, [keyword]);
  if (selectedCard) {
    const detailImageUrl = getCardImageUrl(selectedCard);

    return (
      <CardDetail
        card={selectedCard}
        variant={props.variant}
        modalBack={modalBack}
        detailImageUrl={detailImageUrl}
        onSaved={props.onSaved}
        deckId={props.deckId}
      />
    );
  }
  return (
    <dialog id="my_modal_3" className="modal" open>
      <div className="modal-box h-[80vh] min-w-[80vw] py-0 overflow-y-auto">
        <form method="dialog">
          <div className="sticky top-0 z-10 bg-white py-5">
            <div className="flex items-center justify-between">
              <h1 className="font-bold text-xl">カードを追加する</h1>
              <button
                className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                onClick={props.onClose}
              >
                <XMarkIcon />
              </button>
            </div>
            <div className="divider"></div>
            <div className="flex items-center m-auto">
              <div className="join">
                <div>
                  <div>
                    <input
                      ref={inputRef}
                      className="input join-item  w-75 sm:w-100"
                      placeholder="カード名を入力してください"
                      onKeyDown={handleKeyDown}
                    />
                  </div>
                </div>
                <div className="indicator flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handleSearchText}
                    className="btn join-item flex items-center gap-4"
                  >
                    カードを検索
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="grid mt-8 gap-3 grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {cards.map((card) => {
              const imageUrl = getCardImageUrl(card);

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setSelectedCard(card)}
                  className="group text-left rounded-lg border border-base-300 p-1.5 aspect-63/88 w-full max-w-59.5 hover:bg-main/50 transition"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={card.name}
                      loading="lazy"
                      className="w-full h-auto rounded"
                    />
                  ) : (
                    <div className="aspect-488/680 flex items-center justify-center bg-base-200 rounded text-xs p-2 text-center">
                      画像なし
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default CardAddModal;
