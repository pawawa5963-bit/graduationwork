import { Link } from 'react-router';

const NotFoundView = () => {
  return (
    <main className="min-h-[calc(100dvh-80px)] flex flex-col items-center justify-center p-6 text-center">
      <p className="text-5xl font-bold text-base-content/30 mb-2">404</p>
      <h1 className="text-xl font-bold mb-2">ページが見つかりませんでした</h1>
      <p className="text-sm text-base-content/70 mb-6">
        URLが間違っているか、ページが移動・削除された可能性があります。
      </p>
      <Link to="/" className="btn btn-primary">
        ホームへ戻る
      </Link>
    </main>
  );
};

export default NotFoundView;
