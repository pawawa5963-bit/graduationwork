import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../lib/supabase';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(
          'ログインに失敗しました。メールアドレスとパスワードを確認してください。',
        );
        return;
      }
      navigate('/', { replace: true });
    } catch (error) {
      console.error('ログインエラー:', error);
      setErrorMessage(
        '通信エラーが発生しました。時間をおいて再度お試しください。',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mt-10 mx-auto w-full max-w-md px-4">
      <h1 className="font-bold text-2xl mb-6">ログイン</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium mb-1"
          >
            メールアドレス
          </label>
          <input
            id="login-email"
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
            htmlFor="login-password"
            className="block text-sm font-medium mb-1"
          >
            パスワード
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input input-bordered w-full"
            placeholder="パスワードを入力"
          />
        </div>

        {errorMessage && (
          <p className="text-error text-sm font-medium">{errorMessage}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary w-full"
        >
          {isSubmitting ? 'ログイン中...' : 'ログイン'}
        </button>
      </form>

      <p className="text-sm mt-4 text-center">
        アカウントをお持ちでない方は{' '}
        <Link to="/signup" className="link link-primary font-medium">
          アカウント作成
        </Link>
      </p>
    </main>
  );
};

export default Login;
