import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Book, DollarSign, Edit } from 'lucide-react';

export default function AuthorDashboard() {
  const { user } = useAuth();
  const [books, setBooks] = useState<any[]>([]);
  const [author, setAuthor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateBook, setShowCreateBook] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bookType, setBookType] = useState('fully_free');
  const [pricePerChapter, setPricePerChapter] = useState('0');
  const [freeChapterCount, setFreeChapterCount] = useState('0');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (user) fetchAuthorData();
  }, [user]);

  const fetchAuthorData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: authorData } = await supabase.from('authors').select('*').eq('user_id', user.id).maybeSingle();

      if (authorData) {
        setAuthor(authorData);
        const { data: booksData } = await supabase.from('books').select('*').eq('author_id', authorData.id).order('created_at', { ascending: false });
        if (booksData) setBooks(booksData);
      }
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const handleCreateBook = async () => {
    if (!title.trim() || !author) return;
    setCreating(true);
    try {
      await supabase.from('books').insert({
        author_id: author.id,
        title,
        description,
        book_type: bookType,
        price_per_chapter: parseFloat(pricePerChapter) || 0,
        free_chapter_count: parseInt(freeChapterCount) || 0,
        status: 'draft',
      });
      setShowCreateBook(false);
      setTitle('');
      setDescription('');
      fetchAuthorData();
    } catch (err) {
      console.error('Error:', err);
      alert('Failed to create book');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-2">Author Dashboard</h1>
            <p className="text-neutral-600 dark:text-neutral-400">Manage your books and track earnings</p>
          </div>
          <button
            onClick={() => setShowCreateBook(true)}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Book
          </button>
        </div>

        {author && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <Book className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                <h3 className="font-medium text-neutral-600 dark:text-neutral-400">Total Books</h3>
              </div>
              <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">{books.length}</p>
            </div>
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                <h3 className="font-medium text-neutral-600 dark:text-neutral-400">Chapter Earnings</h3>
              </div>
              <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">${author.total_earnings_chapters.toFixed(2)}</p>
            </div>
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <h3 className="font-medium text-neutral-600 dark:text-neutral-400">Ad Earnings</h3>
              </div>
              <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">${author.total_earnings_ads.toFixed(2)}</p>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-6">My Books</h2>
          {books.length === 0 ? (
            <div className="text-center py-12">
              <Book className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
              <p className="text-neutral-600 dark:text-neutral-400">No books yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {books.map((book: any) => (
                <div key={book.id} className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700 rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">{book.title}</h3>
                    <div className="flex items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                      <span className="capitalize">{book.status}</span>
                      <span>•</span>
                      <span>{book.total_chapters} chapters</span>
                    </div>
                  </div>
                  <button className="p-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded">
                    <Edit className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {showCreateBook && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-2xl w-full p-6">
              <h2 className="text-2xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-6">Create New Book</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Book Type</label>
                  <select
                    value={bookType}
                    onChange={(e) => setBookType(e.target.value)}
                    className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                  >
                    <option value="fully_free">Fully Free</option>
                    <option value="partially_paid">Partially Paid</option>
                    <option value="fully_paid">Fully Paid</option>
                  </select>
                </div>
                {bookType !== 'fully_free' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Price Per Chapter (coins)</label>
                      <input
                        type="number"
                        value={pricePerChapter}
                        onChange={(e) => setPricePerChapter(e.target.value)}
                        min="0"
                        step="0.01"
                        className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                      />
                    </div>
                    {bookType === 'partially_paid' && (
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Free Chapter Count</label>
                        <input
                          type="number"
                          value={freeChapterCount}
                          onChange={(e) => setFreeChapterCount(e.target.value)}
                          min="0"
                          className="w-full px-4 py-2 border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                        />
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowCreateBook(false)}
                  className="flex-1 px-4 py-2 border border-neutral-300 dark:border-neutral-600 text-neutral-700 dark:text-neutral-300 rounded-lg hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateBook}
                  disabled={creating}
                  className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create Book'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
