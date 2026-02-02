import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, BookOpen, Lock, BookMarked } from 'lucide-react';

interface Book {
  id: string;
  title: string;
  description: string;
  cover_url: string | null;
  book_type: string;
  price_per_chapter: number;
  free_chapter_count: number;
  total_chapters: number;
}

interface Chapter {
  id: string;
  chapter_number: number;
  title: string;
  word_count: number;
}

interface BookDetailProps {
  bookId: string;
  onBack: () => void;
  onReadChapter: (bookId: string, chapterId: string) => void;
}

export default function BookDetail({ bookId, onBack, onReadChapter }: BookDetailProps) {
  const { user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [purchases, setPurchases] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookData();
  }, [bookId]);

  const fetchBookData = async () => {
    setLoading(true);
    try {
      const [bookResult, chaptersResult, purchasesResult] = await Promise.all([
        supabase.from('books').select('*').eq('id', bookId).maybeSingle(),
        supabase.from('chapters').select('*').eq('book_id', bookId).order('chapter_number'),
        supabase.from('purchases').select('chapter_id').eq('user_id', user?.id || '').eq('book_id', bookId),
      ]);

      if (bookResult.data) setBook(bookResult.data as Book);
      if (chaptersResult.data) setChapters(chaptersResult.data as Chapter[]);
      if (purchasesResult.data) {
        setPurchases(new Set(purchasesResult.data.map((p: any) => p.chapter_id)));
      }
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const isChapterUnlocked = (chapterNumber: number, chapterId: string) => {
    if (!book) return false;
    if (book.book_type === 'fully_free') return true;
    if (chapterNumber <= book.free_chapter_count) return true;
    return purchases.has(chapterId);
  };

  if (loading) return <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  if (!book) return <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center"><p className="text-neutral-600 dark:text-neutral-400">Book not found</p></div>;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Browse
        </button>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-8 mb-8">
          <div className="flex gap-8">
            <div className="w-48 flex-shrink-0">
              <div className="aspect-[3/4] bg-neutral-200 dark:bg-neutral-700 rounded-md flex items-center justify-center">
                {book.cover_url ? (
                  <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover rounded-md" />
                ) : (
                  <BookOpen className="w-16 h-16 text-neutral-400" />
                )}
              </div>
            </div>

            <div className="flex-1">
              <h1 className="text-3xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-2">
                {book.title}
              </h1>
              <p className="text-neutral-700 dark:text-neutral-300 mb-6">
                {book.description}
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 dark:bg-neutral-700 rounded-lg p-4">
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">Total Chapters</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">{book.total_chapters}</p>
                </div>
                <div className="bg-neutral-50 dark:bg-neutral-700 rounded-lg p-4">
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">Pricing</p>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    {book.book_type === 'fully_free' ? 'Free' : `${book.price_per_chapter} coins/ch`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-6">Chapters</h2>

          <div className="space-y-2">
            {chapters.map((chapter) => {
              const unlocked = isChapterUnlocked(chapter.chapter_number, chapter.id);
              return (
                <button
                  key={chapter.id}
                  onClick={() => unlocked && onReadChapter(bookId, chapter.id)}
                  disabled={!unlocked}
                  className={`w-full flex items-center justify-between p-4 rounded-lg transition-colors ${
                    unlocked
                      ? 'bg-neutral-50 dark:bg-neutral-700 hover:bg-neutral-100'
                      : 'bg-neutral-100 dark:bg-neutral-800 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-4 text-left">
                    <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{chapter.chapter_number}</span>
                    <div>
                      <h3 className="font-medium text-neutral-900 dark:text-neutral-100">{chapter.title}</h3>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">{chapter.word_count.toLocaleString()} words</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {unlocked ? (
                      <BookMarked className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    ) : (
                      <>
                        <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{book.price_per_chapter} coins</span>
                        <Lock className="w-5 h-5 text-neutral-400" />
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
