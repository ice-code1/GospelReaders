import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, ChevronLeft, ChevronRight, Lock, Wallet } from 'lucide-react';

interface ChapterReaderProps {
  bookId: string;
  chapterId: string;
  onBack: () => void;
  onNavigateWallet: () => void;
}

export default function ChapterReader({ bookId, chapterId, onBack, onNavigateWallet }: ChapterReaderProps) {
  const { user } = useAuth();
  const [chapter, setChapter] = useState<any>(null);
  const [book, setBook] = useState<any>(null);
  const [allChapters, setAllChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [userBalance, setUserBalance] = useState(0);

  useEffect(() => {
    fetchData();
  }, [chapterId]);

  useEffect(() => {
    if (unlocked && chapter) {
      saveBookmark();
    }
  }, [unlocked, chapter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [chapterResult, bookResult, chaptersResult, purchaseResult, walletResult] = await Promise.all([
        supabase.from('chapters').select('*').eq('id', chapterId).maybeSingle(),
        supabase.from('books').select('*').eq('id', bookId).maybeSingle(),
        supabase.from('chapters').select('*').eq('book_id', bookId).order('chapter_number'),
        supabase.from('purchases').select('id').eq('user_id', user?.id || '').eq('chapter_id', chapterId).maybeSingle(),
        supabase.from('wallet').select('balance').eq('user_id', user?.id || '').maybeSingle(),
      ]);

      if (chapterResult.data) setChapter(chapterResult.data);
      if (bookResult.data) setBook(bookResult.data);
      if (chaptersResult.data) setAllChapters(chaptersResult.data);
      if (walletResult.data) setUserBalance(walletResult.data.balance);

      const isUnlocked =
        purchaseResult.data ||
        bookResult.data?.book_type === 'fully_free' ||
        (chapterResult.data && bookResult.data && chapterResult.data.chapter_number <= bookResult.data.free_chapter_count);

      setUnlocked(!!isUnlocked);
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const saveBookmark = async () => {
    if (!user || !chapter) return;
    try {
      await supabase.from('bookmarks').upsert({
        user_id: user.id,
        book_id: bookId,
        chapter_id: chapterId,
        scroll_position: 0,
        last_read_at: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error saving bookmark:', err);
    }
  };

  const purchaseChapter = async () => {
    if (!user || !book || !chapter) return;
    if (userBalance < book.price_per_chapter) {
      alert('Insufficient coins. Please add coins to your wallet.');
      return;
    }

    setPurchasing(true);
    try {
      const authorShare = book.price_per_chapter * 0.7;
      const platformShare = book.price_per_chapter * 0.3;

      await Promise.all([
        supabase.from('purchases').insert({
          user_id: user.id,
          chapter_id: chapter.id,
          book_id: book.id,
          coins_spent: book.price_per_chapter,
          author_share: authorShare,
          platform_share: platformShare,
        }),
        supabase.from('wallet').update({ balance: userBalance - book.price_per_chapter }).eq('user_id', user.id),
        supabase.from('transactions').insert({
          user_id: user.id,
          transaction_type: 'chapter_unlock',
          amount: -book.price_per_chapter,
          chapter_id: chapter.id,
          book_id: book.id,
          author_share: authorShare,
          platform_share: platformShare,
        }),
      ]);

      setUnlocked(true);
      setUserBalance(userBalance - book.price_per_chapter);
    } catch (error) {
      console.error('Purchase error:', error);
      alert('Failed to purchase chapter');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  if (!chapter || !book) return <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center"><p>Chapter not found</p></div>;

  const currentIndex = allChapters.findIndex((ch) => ch.id === chapter.id);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="sticky top-0 bg-white dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button onClick={onBack} className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <div className="flex items-center gap-4">
              <div className="text-sm text-neutral-600 dark:text-neutral-400">Font Size:</div>
              <button onClick={() => setFontSize(Math.max(14, fontSize - 2))} className="px-3 py-1 bg-neutral-100 dark:bg-neutral-700 rounded">
                A-
              </button>
              <button onClick={() => setFontSize(Math.min(24, fontSize + 2))} className="px-3 py-1 bg-neutral-100 dark:bg-neutral-700 rounded">
                A+
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {unlocked ? (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-4">{chapter.title}</h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{chapter.word_count.toLocaleString()} words</p>
            </div>

            <div className="prose prose-lg dark:prose-invert max-w-none mb-12 font-serif text-neutral-800 dark:text-neutral-200" style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}>
              {chapter.content.split('\n\n').map((paragraph: string, index: number) => (
                <p key={index} className="mb-6">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="flex justify-between pt-8 border-t border-neutral-200 dark:border-neutral-700">
              <button
                onClick={() => currentIndex > 0 && (window.location.hash = `#read/${bookId}/${allChapters[currentIndex - 1].id}`)}
                disabled={currentIndex === 0}
                className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-lg disabled:opacity-50"
              >
                <ChevronLeft className="w-5 h-5" />
                Previous Chapter
              </button>
              <button
                onClick={() => currentIndex < allChapters.length - 1 && (window.location.hash = `#read/${bookId}/${allChapters[currentIndex + 1].id}`)}
                disabled={currentIndex === allChapters.length - 1}
                className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg disabled:opacity-50"
              >
                Next Chapter
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <div className="max-w-2xl mx-auto text-center py-12">
            <Lock className="w-16 h-16 text-neutral-400 mx-auto mb-6" />
            <h2 className="text-3xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-4">Chapter Locked</h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-8">This chapter requires {book.price_per_chapter} coins to unlock.</p>

            <div className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-neutral-700 dark:text-neutral-300">Your Balance:</span>
                <span className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">{userBalance} coins</span>
              </div>
            </div>

            {userBalance >= book.price_per_chapter ? (
              <button onClick={purchaseChapter} disabled={purchasing} className="px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg">
                {purchasing ? 'Unlocking...' : 'Unlock Chapter'}
              </button>
            ) : (
              <button onClick={onNavigateWallet} className="flex items-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg mx-auto">
                <Wallet className="w-5 h-5" />
                Add Coins to Wallet
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
