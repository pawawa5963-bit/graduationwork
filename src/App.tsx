import { Routes, Route } from 'react-router';
import Header from './components/Header';
import Home from './features/home/HomeView';
import DeckList from './features/deck/DeckListView';
import DeckEdit from './features/deck/DeckEdit';
import CollectionView from './features/collection/CollectionView';
import Login from './components/Login';
import Signup from './components/Signup';
import { AuthProvider } from './lib/AuthContext';
import NotFoundView from './components/NotFoundView';
import './css/style.css';

const App = () => {
  return (
    <AuthProvider>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/deck-list" element={<DeckList />} />
        <Route path="/collection" element={<CollectionView />} />
        <Route path="/deck-list/:deckId" element={<DeckEdit />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<NotFoundView />} />
      </Routes>
    </AuthProvider>
  );
};
export default App;
