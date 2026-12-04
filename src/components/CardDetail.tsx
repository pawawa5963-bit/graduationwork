import { useState, useEffect } from 'react';
import { ScryfallCard } from '../types/card';
import { ManaCostDisplay } from '../utils/ManaCostDisplay';
import { CardQuantitySelect } from '../utils/CardQuantitySelect';
import { VersionDropdown } from '../utils/VersionDropdown';
import { addOrIncrementCollectionCard } from '../api/collection';
import { addCardToDeck } from '../api/decks';
import { fetchJapaneseCard, extractImageUrls } from '../utils/JpCardCache';
import { ChevronLeftIcon } from '@heroicons/react/16/solid';
import { XMarkIcon } from '@heroicons/react/20/solid';
import { extractBaseCardType } from '../utils/extractCardType';
export type CardDetailVariant = 'collection' | 'deck' | 'view';

interface CardDetailProps {
  card: ScryfallCard;
  variant?: CardDetailVariant;
  modalBack: () => void;
  detailImageUrl: string | undefined;
  onAddToDeck?: (card: ScryfallCard) => void;
  jp_text?: string | null | undefined;
  jp_card_type?: string | null;
  onSaved?: () => void;
  deckId?: string;
}

const CardDetail = (props: CardDetailProps) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeCard, setActiveCard] = useState<ScryfallCard>(props.card);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [displayedCard, setDisplayedCard] = useState<ScryfallCard>(props.card);
  const [displayedImageUrl, setDisplayedImageUrl] = useState<
    string | undefined
  >(extractImageUrls(props.card).front ?? props.detailImageUrl);
  const [isSwitchingVersion, setIsSwitchingVersion] = useState<boolean>(false);

  const handleDirectAddToCollection = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      await addOrIncrementCollectionCard({
        card: activeCard,
        quantity: quantity,
        finish: 'nonfoil',
        language: 'ja',
        version: activeCard.collector_number ?? '',
        imageUrl: displayedImageUrl,
        card_type: displayTypeLine,
        printed_text: displayText,
        base_card_type: extractBaseCardType(activeCard),
      });

      setQuantity(1);
      props.onSaved?.();
    } catch (error) {
      console.error('コレクション追加エラー:', error);
      setErrorMessage(
        'コレクションへの追加に失敗しました。入力内容や通信状況を確認してください。',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDirectAddToDeck = async () => {
    if (isSubmitting) return;
    if (!props.deckId) {
      console.warn('deckId がありません');
      setErrorMessage('対象のデッキが指定されていません。');
      return;
    }

    setIsSubmitting(true);

    try {
      await addCardToDeck({
        card: activeCard,
        deckId: props.deckId ?? '',
        quantity: quantity,
        finish: 'nonfoil',
        language: 'ja',
        board: 'main',
        version: activeCard.collector_number ?? '',
        imageUrl: displayedImageUrl,
        card_type: displayTypeLine,
        printed_text: displayText,
        base_card_type: extractBaseCardType(activeCard),
      });

      console.log('addCardToDeck 完了');
      setQuantity(1);
      props.onSaved?.();
    } catch (error) {
      console.error('デッキ追加エラー:', error);
      setErrorMessage(
        'デッキへの追加に失敗しました。入力内容や通信状況を確認してください。',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    setActiveCard(props.card);
  }, [props.card]);

  useEffect(() => {
    let cancelled = false;

    const syncCardWithJapanese = async () => {
      setIsSwitchingVersion(true);
      try {
        // 日本語版を取得（なければ null が返る想定）
        const jpCard = await fetchJapaneseCard(activeCard);
        if (cancelled) return;

        // 日本語版が取れればそれを優先、なければ選択中のカード（英語版など）を使う
        const resolvedCard = jpCard ?? activeCard;
        const resolvedImageUrl =
          extractImageUrls(resolvedCard).front ??
          extractImageUrls(activeCard).front ??
          props.detailImageUrl;

        setDisplayedCard(resolvedCard);
        setDisplayedImageUrl(resolvedImageUrl);
      } catch (error) {
        if (cancelled) return;
        console.error('バージョン切り替え時の日本語版取得エラー:', error);

        // エラー時もフォールバックとして選択中カードを表示
        setDisplayedCard(activeCard);
        setDisplayedImageUrl(
          extractImageUrls(activeCard).front ?? props.detailImageUrl,
        );
      } finally {
        if (!cancelled) {
          setIsSwitchingVersion(false);
        }
      }
    };

    syncCardWithJapanese();

    return () => {
      cancelled = true;
    };
  }, [activeCard, props.detailImageUrl]);
  const targetCard = displayedCard ?? activeCard;

  const manaCostToShow = targetCard.mana_cost ?? activeCard.mana_cost;
  const displayName =
    activeCard.printed_name ??
    activeCard.card_faces?.[0]?.printed_name ??
    activeCard.name;

  const displayText: string =
    props.variant === 'view'
      ? (props.jp_text ?? '')
      : (targetCard.printed_text ??
        targetCard.card_faces?.[0]?.printed_text ??
        targetCard.oracle_text ??
        targetCard.card_faces?.[0]?.oracle_text ??
        '');
  const typeSourceCard = displayedCard ?? activeCard ?? props.card;

  const displayTypeLine: string =
    props.variant === 'view'
      ? (props.jp_card_type ?? '')
      : (typeSourceCard.printed_type_line ??
        typeSourceCard.card_faces?.[0]?.printed_type_line ??
        activeCard.printed_type_line ??
        activeCard.card_faces?.[0]?.printed_type_line ??
        props.card.printed_type_line ??
        props.card.card_faces?.[0]?.printed_type_line ??
        typeSourceCard.type_line ??
        typeSourceCard.card_faces?.[0]?.type_line ??
        props.card.type_line ??
        '');

  return (
    <dialog id="my_modal_3" className="modal" open>
      <div className="modal-box p-4">
        <form>
          {props.variant === 'view' && (
            <button
              type="button"
              className="btn btn-sm btn-ghost flex items-center justify-center absolute top-4 left-2"
              onClick={props.modalBack}
            >
              <ChevronLeftIcon className="w-4" />
              一覧に戻る
            </button>
          )}
          <h1 className="font-bold text-xl mx-auto flex justify-center">
            カード詳細
          </h1>
          <button
            onClick={props.modalBack}
            className="btn btn-sm btn-circle btn-ghost absolute top-2 right-2"
          >
            <XMarkIcon />
          </button>
          <div className="divider"></div>
          <div>
            <img
              src={displayedImageUrl}
              alt={displayName}
              className="w-48 h-auto rounded shadow mx-auto"
            />
            <h2 className="font-bold mt-4">{props.card.printed_name}</h2>
            <div className="flex items-center gap-4 mt-2">
              <p className="text-xs  ">{displayTypeLine}</p>
              {isSwitchingVersion ? (
                <div className="h-6 w-28 skeleton rounded" />
              ) : (
                <ManaCostDisplay manaCost={manaCostToShow} />
              )}{' '}
            </div>
            <p className="text-xs mt-2">{displayText}</p>
            <div className="flex gap-2 mt-2 items-center">
              <p className="text-xs">枚数:</p>
              <CardQuantitySelect value={quantity} onChange={setQuantity} />
            </div>
            <div className="flex gap-2 mt-2 items-center">
              <p className="text-xs">セット名:</p>
              <VersionDropdown
                card={props.card}
                activeCard={activeCard}
                onSelect={(selected) => setActiveCard(selected)}
              />{' '}
            </div>

            {props.variant === 'collection' && (
              <button
                type="button"
                className="btn btn-primary btn-sm mt-4"
                disabled={isSubmitting}
                onClick={handleDirectAddToCollection}
              >
                コレクションへ追加
              </button>
            )}
            {props.variant === 'deck' && (
              <button
                type="button"
                className="btn btn-primary btn-sm mt-4"
                disabled={isSubmitting}
                onClick={handleDirectAddToDeck}
              >
                デッキへ追加
              </button>
            )}
            {errorMessage && (
              <p className="text-xs text-error font-medium">{errorMessage}</p>
            )}
          </div>
        </form>
      </div>
    </dialog>
  );
};

export default CardDetail;
