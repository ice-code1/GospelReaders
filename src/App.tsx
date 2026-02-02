import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Login from './pages/Login';
import Home from './pages/Home';
import BookDetail from './pages/BookDetail';
import ChapterReader from './pages/ChapterReader';
import Wallet from './pages/Wallet';
import Library from './pages/Library';
import AuthorDashboard from './pages/AuthorDashboard';
import AdminPanel from './pages/AdminPanel';
import Navigation from './components/Navigation';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <>
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />

      {selectedChapterId && selectedBookId ? (
        <ChapterReader
          bookId={selectedBookId}
          chapterId={selectedChapterId}
          onBack={() => {
            setSelectedChapterId(null);
            setCurrentPage('home');
          }}
          onNavigateWallet={() => setCurrentPage('wallet')}
        />
      ) : selectedBookId ? (
        <BookDetail
          bookId={selectedBookId}
          onBack={() => setSelectedBookId(null)}
          onReadChapter={(bookId, chapterId) => {
            setSelectedBookId(bookId);
            setSelectedChapterId(chapterId);
          }}
        />
      ) : (
        <>
          {currentPage === 'home' && (
            <Home onBookSelect={(bookId) => setSelectedBookId(bookId)} />
          )}
          {currentPage === 'wallet' && <Wallet />}
          {currentPage === 'library' && (
            <Library
              onReadChapter={(bookId, chapterId) => {
                setSelectedBookId(bookId);
                setSelectedChapterId(chapterId);
              }}
            />
          )}
          {currentPage === 'author' && <AuthorDashboard />}
          {currentPage === 'admin' && <AdminPanel />}
        </>
      )}
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
