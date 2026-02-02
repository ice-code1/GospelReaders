import { BookOpen, Moon, Sun, User, LogOut, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const { profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="bg-white dark:bg-neutral-800 border-b border-neutral-200 dark:border-neutral-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-xl font-serif font-bold text-neutral-900 dark:text-neutral-100"
            >
              <BookOpen className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              Christian Reader
            </button>

            <div className="hidden md:flex gap-6">
              <button
                onClick={() => onNavigate('home')}
                className={`font-medium transition-colors ${
                  currentPage === 'home'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                Browse Books
              </button>

              {profile?.role === 'author' && (
                <button
                  onClick={() => onNavigate('author')}
                  className={`font-medium transition-colors ${
                    currentPage === 'author'
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  My Books
                </button>
              )}

              {profile?.role === 'admin' && (
                <button
                  onClick={() => onNavigate('admin')}
                  className={`font-medium transition-colors ${
                    currentPage === 'admin'
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  Admin Panel
                </button>
              )}

              <button
                onClick={() => onNavigate('library')}
                className={`font-medium transition-colors ${
                  currentPage === 'library'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                My Library
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('wallet')}
              className="flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
            >
              <DollarSign className="w-4 h-4" />
              <span className="font-medium">Wallet</span>
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100 dark:bg-neutral-700 rounded-lg">
                <User className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {profile?.display_name}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  ({profile?.role})
                </span>
              </div>

              <button
                onClick={signOut}
                className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
