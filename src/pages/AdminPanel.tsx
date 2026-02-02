import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { CheckCircle, XCircle, Eye, AlertCircle } from 'lucide-react';

export default function AdminPanel() {
  const [books, setBooks] = useState<any[]>([]);
  const [filter, setFilter] = useState<'submitted' | 'approved' | 'rejected'>('submitted');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooks();
  }, [filter]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('status', filter)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBooks((data || []) as any[]);
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const updateBookStatus = async (bookId: string, status: 'approved' | 'rejected' | 'published') => {
    try {
      await supabase.from('books').update({ status, published_at: status === 'published' ? new Date().toISOString() : null }).eq('id', bookId);
      fetchBooks();
    } catch (err) {
      console.error('Error:', err);
      alert('Failed to update book status');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-2">Admin Panel</h1>
        <p className="text-neutral-600 dark:text-neutral-400 mb-8">Review and moderate content submissions</p>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setFilter('submitted')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'submitted'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Pending Review
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'approved'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'rejected'
                ? 'bg-primary-600 text-white'
                : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Rejected
          </button>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-8">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
              <p className="text-neutral-600 dark:text-neutral-400">No books in this category</p>
            </div>
          ) : (
            <div className="space-y-4">
              {books.map((book: any) => (
                <div key={book.id} className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700 rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">{book.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                      <span>{book.total_chapters} chapters</span>
                      <span>•</span>
                      <span className="capitalize">{book.book_type.replace('_', ' ')}</span>
                      {book.book_type !== 'fully_free' && (
                        <>
                          <span>•</span>
                          <span>{book.price_per_chapter} coins/chapter</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="p-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 rounded" title="View Details">
                      <Eye className="w-5 h-5" />
                    </button>
                    {filter === 'submitted' && (
                      <>
                        <button
                          onClick={() => updateBookStatus(book.id, 'approved')}
                          className="p-2 text-green-600 dark:text-green-400 hover:bg-green-50 rounded"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => updateBookStatus(book.id, 'rejected')}
                          className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 rounded"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </>
                    )}
                    {filter === 'approved' && (
                      <button
                        onClick={() => updateBookStatus(book.id, 'published')}
                        className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded"
                      >
                        Publish
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
