import { DocumentPlusIcon } from '@heroicons/react/24/solid';
import { useNavigate } from 'react-router';
import DeckCreateModal, { type CreatedDeck } from './DeckCreateModal';
import { useState, useEffect, useCallback } from 'react';
import { getDecks } from '../../api/getDecks';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';

interface Deck {
  id: string;
  name: string;
  format: string;
  image_url: string | null;
  createdAt?: string;
}

const DeckListView = () => {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const loadDecks = useCallback(async () => {
    try {
      const list = await getDecks();
      setDecks(list);
    } catch (error) {
      console.error('デッキ一覧の取得に失敗しました:', error);
    }
  }, []);

  const handleDeleteDeck = async (
    e: React.MouseEvent<HTMLButtonElement>,
    deckId: string,
  ) => {
    e.stopPropagation();
    try {
      const { error } = await supabase.from('decks').delete().eq('id', deckId);

      if (error) throw error;

      // 削除後に一覧を再取得
      await loadDecks();
    } catch (error) {
      console.error('デッキの削除に失敗しました:', error);
    }
  };

  const onModalOpen = () => {
    setIsModalOpen(true);
  };
  const onModalClose = () => {
    setIsModalOpen(false);
  };

  const onDeckCreated = (createdDeck: CreatedDeck) => {
    navigate(`/deck-list/${createdDeck.id}`);
  };

  useEffect(() => {
    loadDecks();
  }, [loadDecks]);

  if (loading) {
    return <p className="p-4">読み込み中...</p>;
  }

  if (!user) {
    return <p className="p-4">ログインしてください</p>;
  }

  return (
    <main className="mt-10 mx-auto max max-w-5xl px-16 lg:px-0">
      <h1 className="font-bold text-3xl">デッキ一覧</h1>
      <div className="mt-4 flex justify-between items-center">
        <button
          type="button"
          className="flex gap-2 text-accent justify-center items-center text-xl pointer-events-auto"
          onClick={onModalOpen}
        >
          <DocumentPlusIcon className="w-4 h-4" />
          新しくデッキを作成する
        </button>
      </div>
      <div className="divider"></div>
      <div className="overflow-x-auto">
        {decks.length === 0 ? (
          <p className="text-gray-500">まだデッキが作成されていません。</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>デッキ名</th>
                <th>フォーマット</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {decks.map((deck) => {
                return (
                  <tr
                    key={deck.id}
                    role="button"
                    className="cursor-pointer hover"
                    onClick={() => navigate(`/deck-list/${deck.id}`)}
                  >
                    <td>{deck.name}</td>
                    <td>{deck.format}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs text-error"
                        onClick={(e) => handleDeleteDeck(e, deck.id)}
                      >
                        削除
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {isModalOpen && (
        <DeckCreateModal
          onModalClose={onModalClose}
          onDeckCreated={onDeckCreated}
        />
      )}
    </main>
  );
};

export default DeckListView;
