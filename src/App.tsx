import { useState, useEffect } from 'react';
import { LayoutDashboard, MessageSquareCode, Settings as SettingsIcon, Coins, Wallet } from 'lucide-react';
import type { Stock, ChatMessage } from './types';
import { StockForm } from './components/StockForm';
import { PortfolioTable } from './components/PortfolioTable';
import { AIChat } from './components/AIChat';
import { Settings } from './components/Settings';

export default function App() {
  // Tab control
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'settings'>('dashboard');

  // Persistence logic using local storage
  const [stocks, setStocks] = useState<Stock[]>(() => {
    try {
      const saved = localStorage.getItem('ai_portfolio_stocks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('ai_portfolio_gemini_key') || '';
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('ai_portfolio_chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [editingStock, setEditingStock] = useState<Stock | null>(null);

  // Sync state to Local Storage
  useEffect(() => {
    localStorage.setItem('ai_portfolio_stocks', JSON.stringify(stocks));
  }, [stocks]);

  useEffect(() => {
    localStorage.setItem('ai_portfolio_gemini_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem('ai_portfolio_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Handle additions
  const handleAddStock = (newStock: Omit<Stock, 'id' | 'totalAmount'>) => {
    const totalAmount = newStock.purchasePrice * newStock.quantity;
    const stockWithId: Stock = {
      ...newStock,
      id: Date.now().toString(),
      totalAmount,
    };
    setStocks((prev) => [...prev, stockWithId]);
  };

  // Handle edits
  const handleEditStock = (id: string, updatedFields: Omit<Stock, 'id' | 'totalAmount'>) => {
    const totalAmount = updatedFields.purchasePrice * updatedFields.quantity;
    setStocks((prev) =>
      prev.map((stock) =>
        stock.id === id ? { ...stock, ...updatedFields, totalAmount } : stock
      )
    );
    setEditingStock(null);
  };

  // Handle delete
  const handleDeleteStock = (id: string) => {
    if (window.confirm('정말 이 매수 내역을 삭제하시겠습니까?')) {
      setStocks((prev) => prev.filter((stock) => stock.id !== id));
      if (editingStock?.id === id) {
        setEditingStock(null);
      }
    }
  };

  // Chat message additions
  const handleAddChatMessage = (newMsg: ChatMessage) => {
    setChatHistory((prev) => [...prev, newMsg]);
  };

  const handleClearChatHistory = () => {
    if (window.confirm('대화 기록을 모두 비우시겠습니까?')) {
      setChatHistory([]);
    }
  };

  // Calculations for dashboard summary
  const totalInvestment = stocks.reduce((sum, s) => sum + s.totalAmount, 0);
  const stockCount = stocks.length;
  const sectorCount = new Set(stocks.map((s) => s.sector.trim())).size;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/35 selection:text-white">
      {/* Dynamic Glassmorphic Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-slate-950/75 border-b border-slate-800/80 px-6 py-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/30 text-white animate-pulse">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white m-0 sm:text-2xl leading-none">
                AI Crew Portfolio
              </h1>
              <p className="text-[11px] text-slate-400 font-medium mt-1">주식 가계부 & AI 포트폴리오 상담 어시스턴트</p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>포트폴리오</span>
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 ${
                activeTab === 'chat'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <MessageSquareCode className="w-4 h-4" />
              <span>AI 투자상담</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 ${
                activeTab === 'settings'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
              <span>설정</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Portfolio Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex items-center justify-between shadow-xl">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">총 투자 금액</span>
                  <div className="text-2xl font-bold text-emerald-400 mt-1.5">
                    {totalInvestment.toLocaleString()} <span className="text-sm text-slate-400 font-normal">원</span>
                  </div>
                </div>
                <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-2xl">
                  <Coins className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex items-center justify-between shadow-xl">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">보유 주식 수</span>
                  <div className="text-2xl font-bold text-indigo-400 mt-1.5">{stockCount} <span className="text-sm text-slate-400 font-normal">건</span></div>
                </div>
                <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-2xl">
                  <Wallet className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex items-center justify-between shadow-xl">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">보유 섹터 수</span>
                  <div className="text-2xl font-bold text-amber-400 mt-1.5">{sectorCount} <span className="text-sm text-slate-400 font-normal">개</span></div>
                </div>
                <div className="p-4 bg-amber-500/10 text-amber-400 rounded-2xl">
                  <LayoutDashboard className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Form + Ledger Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-1">
                <StockForm
                  onAddStock={handleAddStock}
                  onEditStock={handleEditStock}
                  editingStock={editingStock}
                  onCancelEdit={() => setEditingStock(null)}
                />
              </div>
              <div className="lg:col-span-2">
                <PortfolioTable
                  stocks={stocks}
                  onStartEdit={setEditingStock}
                  onDeleteStock={handleDeleteStock}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto">
            <AIChat
              apiKey={apiKey}
              stocks={stocks}
              chatHistory={chatHistory}
              onAddMessage={handleAddChatMessage}
              onClearHistory={handleClearChatHistory}
              onNavigateToSettings={() => setActiveTab('settings')}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-xl mx-auto">
            <Settings apiKey={apiKey} onSaveApiKey={setApiKey} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} AI Crew Portfolio Tracker. Designed with React + TypeScript + Tailwind v4 & Gemini API.</p>
      </footer>
    </div>
  );
}
