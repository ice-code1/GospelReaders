import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Wallet as WalletIcon, Plus, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function Wallet() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddCoins, setShowAddCoins] = useState(false);
  const [amount, setAmount] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (user) fetchWalletData();
  }, [user]);

  const fetchWalletData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [walletResult, transactionsResult] = await Promise.all([
        supabase.from('wallet').select('balance').eq('user_id', user.id).maybeSingle(),
        supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
      ]);

      if (walletResult.data) setBalance(walletResult.data.balance);
      if (transactionsResult.data) setTransactions(transactionsResult.data);
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const addCoins = async () => {
    if (!user || !amount) return;
    const coins = parseFloat(amount);
    if (isNaN(coins) || coins <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setProcessing(true);
    try {
      await Promise.all([
        supabase.from('wallet').update({ balance: balance + coins }).eq('user_id', user.id),
        supabase.from('transactions').insert({
          user_id: user.id,
          transaction_type: 'coin_purchase',
          amount: coins,
          description: `Added ${coins} coins`,
        }),
      ]);

      setBalance(balance + coins);
      setAmount('');
      setShowAddCoins(false);
      fetchWalletData();
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to add coins');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-8">My Wallet</h1>

        <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between text-white">
            <div>
              <p className="text-primary-100 mb-2">Current Balance</p>
              <p className="text-5xl font-bold">{balance}</p>
              <p className="text-primary-100 mt-1">coins</p>
            </div>
            <WalletIcon className="w-20 h-20 text-primary-200 opacity-50" />
          </div>

          <button
            onClick={() => setShowAddCoins(true)}
            className="mt-6 w-full bg-white text-primary-600 font-medium py-3 px-6 rounded-lg hover:bg-primary-50 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Coins
          </button>
        </div>

        {showAddCoins && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-2xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-4">Add Coins</h2>
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">Amount (coins)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="1"
                  className="w-full px-4 py-3 border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAddCoins(false)} className="flex-1 px-4 py-2 border border-neutral-300 dark:border-neutral-600 text-neutral-700 dark:text-neutral-300 rounded-lg">
                  Cancel
                </button>
                <button onClick={addCoins} disabled={processing || !amount} className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg disabled:opacity-50">
                  {processing ? 'Processing...' : 'Add Coins'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-serif font-bold text-neutral-900 dark:text-neutral-100 mb-6">Transaction History</h2>
          {transactions.length === 0 ? (
            <p className="text-center py-8 text-neutral-600 dark:text-neutral-400">No transactions yet</p>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700 rounded-lg">
                  <div className="flex items-center gap-3">
                    {transaction.amount > 0 ? <ArrowUpRight className="w-5 h-5 text-green-500" /> : <ArrowDownRight className="w-5 h-5 text-red-500" />}
                    <p className="font-medium text-neutral-900 dark:text-neutral-100">{transaction.description || transaction.transaction_type}</p>
                  </div>
                  <span className={`font-bold ${transaction.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
