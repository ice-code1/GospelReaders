import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { BookMarked, BookOpen } from 'lucide-react';

interface LibraryProps {
  onReadChapter: (bookId: string, chapterId: string) => void;
}

export default function Library({ onReadChapter }: LibraryProps) {
  const { user } = useAuth();
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchLibrary();
  }, [user]);

  const fetchLibrary = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .select('book_id, chapter_id, last_read_at, books(id, title, cover_url), chapters(id, title, chapter_number)')
        .eq('user_id', user.id)
        .order('last_read_at', { ascending: false });

      if (error) throw error;
      setBooks((data || []) as any[]);
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  if (loading) return <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-2">My Library</h1>
        <p className="text-neutral-600 dark:text-neutral-400 mb-8">Continue reading your bookmarked books</p>

        {books.length === 0 ? (
          <div className="text-center py-12">
            <BookMarked className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400">Your library is empty</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((bookmark: any) => {
              const book = bookmark.books;
              const chapter = bookmark.chapters;
              return (
                <div key={book.id} className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6">
                  <div className="aspect-[3/4] bg-neutral-200 dark:bg-neutral-700 rounded-md mb-4 flex items-center justify-center">
                    {book.cover_url ? (
                      <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover rounded-md" />
                    ) : (
                      <BookOpen className="w-16 h-16 text-neutral-400" />
                    )}
                  </div>
                  <h3 className="text-lg font-serif font-semibold text-neutral-900 dark:text-neutral-100 mb-2 line-clamp-2">{book.title}</h3>
                  {chapter && (
                    <div className="mb-4">
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">Last read: Chapter {chapter.chapter_number}</p>
                      <p className="text-sm text-neutral-500 dark:text-neutral-500 line-clamp-1">{chapter.title}</p>
                    </div>
                  )}
                  <button
                    onClick={() => chapter && onReadChapter(book.id, chapter.id)}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Continue Reading
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
