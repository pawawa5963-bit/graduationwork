import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../lib/AuthContext';

const Header = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const getLinkClass = (path: string, exact = false) => {
    const isActive = exact ? pathname === path : pathname.startsWith(path);
    return isActive ? 'text-main' : 'text-white hover:text-gray-300';
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('ログアウトに失敗しました:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="h-20 p-8 bg-gray-800 bg-opacity-20">
      <nav className="flex justify-between items-center">
        <ul className="flex justify-items-center items-center gap-5 text-white">
          <li className="flex justify-items-center items-center font-bold text-xl">
            <Link to="/" className={getLinkClass('/', true)}>
              ホーム
            </Link>
          </li>
          <li className="flex justify-items-center items-center font-bold text-xl">
            <Link to="/deck-list" className={getLinkClass('/deck-list')}>
              デッキ構築
            </Link>
          </li>
          <li className="flex justify-items-center items-center font-bold text-xl">
            <Link to="/collection" className={getLinkClass('/collection')}>
              コレクション
            </Link>
          </li>
        </ul>
        <ul className="flex justify-between items-center gap-5 text-sm text-white">
          {loading ? null : user ? (
            <li className="flex justify-items-center items-center font-bold text-xl">
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="text-white hover:text-gray-300 cursor-pointer disabled:opacity-50"
              >
                {isLoggingOut ? 'ログアウト中...' : 'ログアウト'}
              </button>
            </li>
          ) : (
            <>
              <li className="flex justify-items-center items-center font-bold text-xl">
                <Link to="/signup" className={getLinkClass('/signup', true)}>
                  アカウント作成
                </Link>
              </li>
              <li className="flex justify-items-center items-center font-bold text-xl">
                <Link to="/login" className={getLinkClass('/login', true)}>
                  ログイン
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
};
export default Header;
