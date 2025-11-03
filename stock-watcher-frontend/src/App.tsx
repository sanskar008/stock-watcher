import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';
import { API_BASE_URL } from './config';

interface Stock {
  _id: string;
  name: string;
  price: number;
  previousPrice?: number;
  createdAt: string;
  updatedAt: string;
}

const POPULAR_STOCKS = [
  // NSE symbols (kept ≤5 chars to satisfy backend validation)
  'TCS', 'INFY', 'SBIN', 'ITC', 'WIPRO', 'CIPLA', 'NTPC', 'ONGC', 'BPCL', 'IOC',
  'TITAN', 'TECHM', 'DABUR', 'IRCTC', 'BEL', 'BHEL', 'NHPC', 'PNB', 'CANBK', 'NMDC',
  'GAIL', 'OIL', 'LT', 'UPL', 'IDEA', 'ZEEL', 'UBL', 'INDUS', 'MUTHO', 'NAM',
];

function App() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const inputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchStocks(true);
    
    const interval = setInterval(() => {
      fetchStocks(false);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setIsInputFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredStocks = inputValue.trim()
    ? POPULAR_STOCKS.filter((stock) =>
        stock.toLowerCase().startsWith(inputValue.toLowerCase())
      ).slice(0, 10)
    : POPULAR_STOCKS.slice(0, 10);

  const handleStockSelect = (stockSymbol: string) => {
    setSelectedStock(stockSymbol);
    setShowConfirmModal(true);
    setIsInputFocused(false);
  };

  const handleConfirmAdd = async () => {
    if (!selectedStock) return;

    const trimmedName = selectedStock.trim().toUpperCase();

    if (!/^[A-Z]{1,5}$/.test(trimmedName)) {
      toast.error('Stock symbol must be 1-5 uppercase letters');
      setShowConfirmModal(false);
      setSelectedStock(null);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE_URL}/stocks`, {
        name: trimmedName,
      });
      setStocks([response.data.data, ...stocks]);
      setInputValue('');
      setShowConfirmModal(false);
      setSelectedStock(null);
      toast.success(`${trimmedName} added to watchlist`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add stock');
      console.error('Error adding stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAdd = () => {
    setShowConfirmModal(false);
    setSelectedStock(null);
  };

  const fetchStocks = async (showLoading = true) => {
    try {
      if (showLoading) {
        setFetching(true);
      }
      const response = await axios.get(`${API_BASE_URL}/stocks`);
      setStocks(response.data.data || []);
    } catch (error: any) {
      if (showLoading) {
        toast.error(error.response?.data?.message || 'Failed to fetch stocks');
      }
      console.error('Error fetching stocks:', error);
    } finally {
      if (showLoading) {
        setFetching(false);
      }
    }
  };

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) {
      toast.error('Please enter a stock symbol');
      return;
    }

    const trimmedName = inputValue.trim().toUpperCase();

    if (!/^[A-Z]{1,5}$/.test(trimmedName)) {
      toast.error('Stock symbol must be 1-5 uppercase letters');
      return;
    }

    setSelectedStock(trimmedName);
    setShowConfirmModal(true);
    setInputValue('');
  };

  const handleDeleteStock = async (name: string) => {
    try {
      setLoading(true);
      await axios.delete(`${API_BASE_URL}/stocks/${name}`);
      setStocks(stocks.filter((stock) => stock.name !== name));
      toast.success(`${name} removed from watchlist`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete stock');
      console.error('Error deleting stock:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Background SVG Pattern */}
      <div className="absolute inset-0 opacity-5">
        <svg
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#4f46e5"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Floating Shapes */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
      <div className="absolute top-40 right-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

      {/* Stock Chart SVG Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg
          className="absolute bottom-0 left-0 w-full h-64 opacity-10"
          viewBox="0 0 1200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,150 Q300,100 600,120 T1200,110"
            stroke="#4f46e5"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M0,150 Q300,100 600,120 T1200,110 L1200,200 L0,200 Z"
            fill="url(#gradient)"
            opacity="0.3"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#1f2937',
            border: '1px solid #e5e7eb',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            borderRadius: '12px',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <nav className="relative bg-white/80 backdrop-blur-lg border-b border-gray-200/50 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                  Stock Watcher
                </h1>
                <p className="text-xs text-gray-500">Track your investments</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600 font-medium">Live Prices</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form
          onSubmit={handleAddStock}
          className="mb-12 bg-white/70 backdrop-blur-xl rounded-2xl p-8 border border-white/50 shadow-xl shadow-indigo-100/50 relative z-50"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Add Stock to Watchlist</h2>
            <p className="text-gray-600 text-sm">Enter a stock symbol to track its price in real-time</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative" ref={inputRef}>
              <label
                htmlFor="stock-input"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Stock Symbol
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  id="stock-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value.toUpperCase())}
                  onFocus={() => setIsInputFocused(true)}
                  placeholder="e.g., TCS, INFY, SBIN"
                  maxLength={5}
                  className="w-full pl-12 pr-4 py-4 bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm hover:shadow-md"
                  disabled={loading}
                />
              </div>
              <AnimatePresence>
                {isInputFocused && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute z-[100] w-full mt-2 bg-white/95 backdrop-blur-xl border-2 border-gray-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto"
                  >
                    {filteredStocks.length > 0 ? (
                      filteredStocks.map((stock, idx) => (
                        <motion.button
                          key={stock}
                          type="button"
                          onClick={() => handleStockSelect(stock)}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.02 }}
                          className="w-full px-4 py-3 text-left hover:bg-gradient-to-r hover:from-indigo-50 hover:to-blue-50 transition-all flex items-center gap-3 group border-b border-gray-100 last:border-0"
                        >
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:scale-110 transition-transform">
                            {stock.charAt(0)}
                          </div>
                          <span className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{stock}</span>
                          <svg
                            className="ml-auto w-4 h-4 text-gray-400 group-hover:text-indigo-600 transition-colors"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </motion.button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-gray-500 text-sm">
                        <svg
                          className="mx-auto h-12 w-12 text-gray-400 mb-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        No stocks found
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="flex items-end">
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/60 flex items-center gap-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Adding...
                  </span>
                ) : (
                  'Add Stock'
                )}
              </motion.button>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Enter 1-5 uppercase letters (e.g., TCS, INFY, SBIN)
          </p>
        </form>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">
              Your Watchlist
            </h2>
            <p className="text-gray-600 text-sm">
              {stocks.length > 0
                ? `${stocks.length} stock${stocks.length !== 1 ? 's' : ''} being tracked`
                : 'No stocks in your watchlist yet'}
            </p>
          </div>
          {stocks.length > 0 && (
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-700 font-medium">Auto-updating</span>
            </div>
          )}
        </div>

        {fetching ? (
          <div className="flex flex-col justify-center items-center py-20">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-indigo-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-8 h-8 text-indigo-600 animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
            <p className="mt-4 text-gray-600 font-medium">Loading stocks...</p>
          </div>
        ) : stocks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 bg-white/70 backdrop-blur-xl rounded-2xl border border-white/50 shadow-xl"
          >
            <div className="mx-auto w-24 h-24 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full flex items-center justify-center mb-6">
              <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <p className="text-gray-800 text-xl font-semibold mb-2">Your watchlist is empty</p>
            <p className="text-gray-500 text-sm">
              Add your first stock symbol above to start tracking
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10">
            <AnimatePresence>
              {stocks.map((stock, index) => (
                <motion.div
                  key={stock._id}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="group relative bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-200/50 shadow-lg hover:shadow-2xl transition-all overflow-hidden"
                >
                  {/* Gradient Background Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-transparent to-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 transition-transform">
                            {stock.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                              {stock.name}
                            </h3>
                            <p className="text-xs text-gray-500 font-medium">NSE</p>
                          </div>
                        </div>
                        <div className="mb-3">
                          <div className="flex items-baseline gap-3 mb-1">
                            <span className="text-3xl font-bold text-gray-900">
                              ₹{typeof stock.price === 'number'
                                ? stock.price.toLocaleString('en-IN', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })
                                : '0.00'}
                            </span>
                            {stock.previousPrice && stock.previousPrice !== stock.price && (
                              <motion.span
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-sm font-bold ${
                                  stock.price > stock.previousPrice
                                    ? 'text-green-700 bg-green-100'
                                    : 'text-red-700 bg-red-100'
                                }`}
                              >
                                {stock.price > stock.previousPrice ? (
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                  </svg>
                                ) : (
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                                {Math.abs(
                                  ((stock.price - stock.previousPrice) /
                                    stock.previousPrice) *
                                    100
                                ).toFixed(2)}%
                              </motion.span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 font-medium">
                            {stock.previousPrice &&
                            stock.previousPrice !== stock.price
                              ? `Previous: ₹${(stock.previousPrice as number).toLocaleString('en-IN', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}`
                              : `Added ${new Date(stock.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}`}
                          </p>
                        </div>
                      </div>
                      <motion.button
                        onClick={() => handleDeleteStock(stock.name)}
                        disabled={loading}
                        whileHover={{ scale: 1.15, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all p-2 rounded-lg"
                        title="Remove stock"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </motion.button>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-2 text-indigo-600">
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                          />
                        </svg>
                        <span className="text-sm font-semibold">Live Tracking</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-xs text-gray-500 font-medium">Live</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && selectedStock && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCancelAdd}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[201] flex items-center justify-center p-4 pointer-events-none"
            >
              <div
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 pointer-events-auto border border-gray-200"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    {selectedStock.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">
                      Add {selectedStock}?
                    </h3>
                    <p className="text-gray-600 text-sm">
                      This stock will be added to your watchlist
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 mb-6 border border-indigo-100">
                  <p className="text-sm text-gray-700 font-medium mb-2">
                    Stock Details:
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 text-sm">Symbol:</span>
                    <span className="font-bold text-gray-900">{selectedStock}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-gray-600 text-sm">Exchange:</span>
                    <span className="font-medium text-gray-700">NSE</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <motion.button
                    onClick={handleCancelAdd}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    onClick={handleConfirmAdd}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin h-5 w-5"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Adding...
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Confirm Add
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
