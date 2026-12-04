import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../lib/supabase';

const Signup = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);
    setInfoMessage(null);

    if (password.length < 6) {
      setErrorMessage('パスワードは6文字以上で入力してください。');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('確認用パスワードが一致しません。');
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(`アカウント作成に失敗しました：${error.message}`);
        return;
      }

      // メール確認が不要な設定の場合は即セッションが発行される
      if (data.session) {
        navigate('/deck-list');
        return;
      }

      setInfoMessage(
        '確認メールを送信しました。メール内のリンクから登録を完了してください。',
      );
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('サインアップエラー:', error);
      setErrorMessage(
        '通信エラーが発生しました。時間をおいて再度お試しください。',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mt-10 mx-auto w-full max-w-md px-4">
      <h1 className="font-bold text-2xl mb-6">アカウント作成</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="signup-email"
            className="block text-sm font-medium mb-1"
          >
            メールアドレス
          </label>
          <input
            id="signup-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input input-bordered w-full"
            placeholder="example@example.com"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium mb-1"
          >
            パスワード（6文字以上）
          </label>
          <input
            id="signup-password"
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input input-bordered w-full"
            placeholder="6文字以上のパスワード"
          />
        </div>

        <div>
          <label
            htmlFor="signup-confirm-password"
            className="block text-sm font-medium mb-1"
          >
            パスワード（確認）
          </label>
          <input
            id="signup-confirm-password"
            type="password"
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input input-bordered w-full"
            placeholder="もう一度入力してください"
          />
        </div>

        {errorMessage && (
          <p className="text-error text-sm font-medium">{errorMessage}</p>
        )}

        {infoMessage && (
          <p className="text-success text-sm font-medium">{infoMessage}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary w-full"
        >
          {isSubmitting ? '登録中...' : 'アカウント作成'}
        </button>
      </form>

      <p className="text-sm mt-4 text-center">
        すでにアカウントをお持ちの方は{' '}
        <Link to="/login" className="link link-primary font-medium">
          ログイン
        </Link>
      </p>
    </main>
  );
};

export default Signup;
