import { useState, useEffect } from 'react';

// const [isComposing, setIsComposing] = useState(false); // IME変換中フラグ

interface CardSearchProps {
  onSelectCard: (cardName: string) => void;
}

const CardSearch = ({ onSelectCard }: CardSearchProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const [keyword, setKeyword] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const InputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setKeyword(e.target.value);
  };

  useEffect(() => {
    if (keyword.trim().length < 3) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const fetchSuggestions = async () => {
      try {
        const encodedQuery = encodeURIComponent(
          `(${keyword} or t:${keyword} or o:${keyword})is:commander`,
        );
        // Scryfallのオートコンプリート用エンドポイント
        const url = `https://api.scryfall.com/cards/autocomplete?q=${encodedQuery} lang:ja`;

        const response = await fetch(url, {
          headers: {
            'User-Agent': 'MTGDeckBuilderApp/1.0',
          },
        });

        if (!response.ok) {
          throw new Error('候補の取得に失敗しました');
        }

        const data = await response.json();

        // ScryfallのオートコンプリートAPIは、文字列の配列を `data.data` で返します
        setSuggestions(data.data);
        setIsOpen(true); // 候補が見つかったらドロップダウンを開く
      } catch (error) {
        console.error('エラー:', error);
        setSuggestions([]);
      }
    };

    // デバウンス
    // エンドポイント	用途	レート制限（上限）	最低リクエスト間隔
    // /cards/autocomplete	公式の予測変換（英語カード名のみ最大20件）	1秒あたり 10回	100ms（0.1秒）以上
    // /cards/search	条件付き検索（日本語検索や統率者絞り込みに必須）	1秒あたり 2回	500ms（0.5秒）以上
    const timerId = setTimeout(() => {
      fetchSuggestions();
    }, 300);

    // クリーンアップ関数（次の入力があったら前のタイマーをキャンセル）
    return () => clearTimeout(timerId);
  }, [keyword]);
  // 候補のカード名がクリックされたときの処理
  const handleSelectSuggestion = (selectedName: string) => {
    setKeyword(selectedName); // 入力欄を選択した名前に書き換える
    onSelectCard(selectedName);
    setIsOpen(false); // ドロップダウンを閉じる
  };
  return (
    <>
      <input
        type="text"
        value={keyword}
        className="input input-bordered mt-2"
        onChange={InputChange}
        placeholder="カード名を入力 (例: 始祖ドラゴン)"
      />
      {isOpen && suggestions.length > 0 && (
        <ul
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: '#fff',
            border: '1px solid #ccc',
            listStyle: 'none',
            padding: 0,
            margin: 0,
            maxHeight: '200px',
            overflowY: 'auto',
            zIndex: 10,
          }}
        >
          {suggestions.map((name, index) => (
            <li
              key={index}
              onClick={() => handleSelectSuggestion(name)}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                borderBottom: '1px solid #eee',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = '#f0f0f0')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = '#fff')
              }
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default CardSearch;
