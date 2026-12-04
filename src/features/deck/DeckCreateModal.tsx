import { useState } from 'react';
import { createDeck } from '../../api/decks';
import { XMarkIcon } from '@heroicons/react/20/solid';

export interface CreatedDeck {
  id: string;
  name: string;
  format: string;
  image_url?: string | null;
}

interface DeckCreateModalProps {
  onModalClose: () => void;
  onDeckCreated: (createdDeck: CreatedDeck) => void; // 保存完了後に一覧を再読み込みするためなどのコールバック
}

const DeckCreateModal = (props: DeckCreateModalProps) => {
  const [deckName, setDeckName] = useState('');
  const [format, setFormat] = useState('スタンダード');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const trimmedName = deckName.trim();
    if (!trimmedName) {
      alert('デッキ名を入力してください');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const createdDeck = await createDeck({
        name: trimmedName,
        format,
        imageUrl: null,
      });

      props.onDeckCreated(createdDeck);
      props.onModalClose();
    } catch (error) {
      console.error('デッキの作成に失敗しました:', error);
      setErrorMessage(
        'デッキの作成に失敗しました。通信状況を確認してください。',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog id="modal" className="modal" open>
      <div className="modal-box w-full max-w-md">
        <form>
          <div className="flex items-center justify-between">
            <h1 className="font-bold text-xl">デッキを作成する</h1>
            <button
              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
              onClick={props.onModalClose}
            >
              <XMarkIcon />
            </button>
          </div>
          <div className="divider"></div>
          <h3 className="font-bold text-sm">名前</h3>
          <input
            type="text"
            placeholder="デッキタイトル"
            className="input input-success mt-2 w-full"
            name="title"
            onChange={(e) => setDeckName(e.target.value)}
          />
          <h3 className="font-bold text-sm mt-5">フォーマット</h3>
          <select
            defaultValue="フォーマットを選択してください"
            className="select select-success mt-2"
            onChange={(e) => setFormat(e.target.value)}
          >
            <option>スタンダード</option>
            <option>パイオニア</option>
            <option>モダン</option>
            <option>レガシー</option>
            <option>ヴィンテージ</option>
            <option>統率者戦 / EDH</option>
          </select>

          {errorMessage && (
            <p className="text-xs text-error mt-2">{errorMessage}</p>
          )}
          <button
            className="btn btn-primary text-white mt-10 ml-auto"
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? '作成中...' : 'デッキ作成'}
          </button>
        </form>
      </div>
    </dialog>
  );
};

export default DeckCreateModal;
