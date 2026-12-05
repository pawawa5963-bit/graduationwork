import { useState, useEffect, useCallback } from 'react';
import { ScryfallCard } from '../../types/card';
import {
  getCollectionCards,
  type CollectionRecord,
} from '../../api/getCollection';
import CardDetail from '../../components/CardDetail';
import { toScryfallCardFromRecord } from '../../utils/ToScryfallCardFromRecord';
import { PlusCircleIcon } from '@heroicons/react/16/solid';
import CardAddModal from '../../components/CardAddModal';
import { useAuth } from '../../lib/AuthContext';

const CollectionView = () => {
  const [records, setRecords] = useState<CollectionRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [addCard, setaddCard] = useState<boolean>(false);
  // 必要に応じて CardDetail を開くための状態
  const [selectedCard, setSelectedCard] = useState<ScryfallCard | null>(null);
  const [selecterdCardImage, setSelecterdCardImage] = useState<
    string | undefined
  >(undefined);
  const [jpCardType, setJpCardType] = useState<string | null>(null);
  const [JpOracleText, setJpOracleText] = useState<string | null>(null);
  const { user, loading } = useAuth();

  const loadCollection = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const rows = await getCollectionCards();
      setRecords(rows);
    } catch (error) {
      console.error('コレクション取得エラー:', error);
      setErrorMessage('コレクションの読み込みに失敗しました。');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCollection();
  }, [loadCollection, refreshKey]);

  // 新規追加・枚数更新が成功したときに呼ぶ
  const handleCollectionSaved = () => {
    setRefreshKey((prev) => prev + 1);
  };
  const modalBack = () => {
    setSelectedCard(null);
    setSelecterdCardImage(undefined);
  };
  if (loading) {
    return <p className="p-4">読み込み中...</p>;
  }

  if (!user) {
    return <p className="p-4">ログインしてください</p>;
  }
  return (
    <>
      <main className="mt-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-bold text-3xl">コレクション</h1>
        <div className="mt-4 flex justify-between items-center">
          <button
            type="button"
            className="flex items-center justify-center gap-3 text-base text-main border border-main p-2 hover:bg-main hover:text-white transition"
            onClick={() => setaddCard(true)}
          >
            <PlusCircleIcon className="size-6 shrink-0" />
            カードを追加する
          </button>
        </div>
        <div className="divider"></div>
        {errorMessage && (
          <p className="text-error text-sm font-medium mb-4">{errorMessage}</p>
        )}
        {isLoading ? (
          <p className="text-gray-500 text-sm">読み込み中...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 justify-items-center gap-4 mx-auto">
            {records.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedCard(toScryfallCardFromRecord(item));
                  setSelecterdCardImage(item.image_url);
                  setJpCardType(item.card_type);
                  setJpOracleText(item.printed_text);
                }}
                className="group text-left rounded-lg border border-base-300 p-1.5 hover:border-primary transition aspect-63/88 w-full max-w-59.5"
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={toScryfallCardFromRecord(item).name}
                    loading="lazy"
                    className="w-full h-auto rounded"
                  />
                ) : (
                  <div className="aspect-488/680 flex items-center justify-center bg-base-200 rounded text-xs p-2 text-center">
                    画像なし
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </main>
      {addCard && (
        <CardAddModal
          variant="collection"
          onClose={() => setaddCard(false)}
          onSaved={() => {
            handleCollectionSaved();
            setaddCard(false);
          }}
        />
      )}
      {selectedCard && (
        <CardDetail
          card={selectedCard}
          variant={'view'}
          modalBack={modalBack}
          detailImageUrl={selecterdCardImage}
          jp_card_type={jpCardType}
          jp_text={JpOracleText}
        />
      )}
    </>
  );
};

export default CollectionView;
