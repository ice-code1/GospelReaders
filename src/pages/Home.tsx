import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { BookOpen, Clock } from 'lucide-react';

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

interface HomeProps {
  onBookSelect: (bookId: string) => void;
}

export default function Home({ onBookSelect }: HomeProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'free' | 'paid'>('all');

  useEffect(() => {
    fetchBooks();
  }, [filter]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('books')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (filter === 'free') {
        query = query.eq('book_type', 'fully_free');
      } else if (filter === 'paid') {
        query = query.in('book_type', ['partially_paid', 'fully_paid']);
      }

      const { data, error } = await query;
      if (error) throw error;
      setBooks((data || []) as Book[]);
    } catch (err) {
      console.error('Error fetching books:', err);
    }
    setLoading(false);
  };

  const getBookTypeLabel = (book: Book) => {
    if (book.book_type === 'fully_free') return 'Free';
    if (book.book_type === 'fully_paid') return `${book.price_per_chapter} coins/chapter`;
    return `First ${book.free_chapter_count} free`;
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-4">
            Discover Christian Literature
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-2xl">
            Explore inspiring novels and transformative non-fiction from Christian authors.
          </p>
        </div>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            All Books
          </button>
          <button
            onClick={() => setFilter('free')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'free'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Free Books
          </button>
          <button
            onClick={() => setFilter('paid')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'paid'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Premium Books
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400">No books found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <button
                key={book.id}
                onClick={() => onBookSelect(book.id)}
                className="bg-white dark:bg-neutral-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 text-left"
              >
                <div className="aspect-[3/4] bg-neutral-200 dark:bg-neutral-700 rounded-md mb-4 flex items-center justify-center">
                  {book.cover_url ? (
                    <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover rounded-md" />
                  ) : (
                    <BookOpen className="w-16 h-16 text-neutral-400" />
                  )}
                </div>

                <h3 className="text-lg font-serif font-semibold text-neutral-900 dark:text-neutral-100 mb-1 line-clamp-2">
                  {book.title}
                </h3>

                <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3 line-clamp-2">
                  {book.description}
                </p>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {book.total_chapters} chapters
                  </span>
                  <span className="font-medium text-primary-600 dark:text-primary-400">
                    {getBookTypeLabel(book)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
