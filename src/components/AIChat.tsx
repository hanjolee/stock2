import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Trash2, KeyRound, Loader2 } from 'lucide-react';
import type { ChatMessage, Stock } from '../types';
import { getInvestmentConsultation } from '../api/gemini';

interface AIChatProps {
  apiKey: string;
  stocks: Stock[];
  chatHistory: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  onClearHistory: () => void;
  onNavigateToSettings: () => void;
}

export const AIChat: React.FC<AIChatProps> = ({
  apiKey,
  stocks,
  chatHistory,
  onAddMessage,
  onClearHistory,
  onNavigateToSettings
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  // Transform current portfolio into readable content for AI context
  const getPortfolioContextText = (): string => {
    if (stocks.length === 0) {
      return '현재 등록된 포트폴리오 주식 내역이 없습니다. 빈 상태입니다.';
    }

    const totalInvestment = stocks.reduce((sum, s) => sum + s.totalAmount, 0);
    const sectors: { [key: string]: number } = {};
    stocks.forEach((s) => {
      sectors[s.sector] = (sectors[s.sector] || 0) + s.totalAmount;
    });

    let context = `총 투자 금액: ${totalInvestment.toLocaleString()}원\n`;
    context += `주식 종목/내역 수: ${stocks.length}건\n\n`;
    
    context += `[섹터별 비중 구성]\n`;
    Object.entries(sectors).forEach(([sec, amt]) => {
      const percentage = totalInvestment > 0 ? ((amt / totalInvestment) * 100).toFixed(1) : '0';
      context += `- ${sec}: ${amt.toLocaleString()}원 (${percentage}%)\n`;
    });

    context += `\n[개별 주식 매수 내역 리스트]\n`;
    stocks.forEach((s, idx) => {
      context += `${idx + 1}. 분야: ${s.sector} | 매수일: ${s.purchaseDate} | 단가: ${s.purchasePrice.toLocaleString()}원 | 수량: ${s.quantity} | 총액: ${s.totalAmount.toLocaleString()}원\n`;
    });

    return context;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    if (!apiKey) {
      setErrorMsg('API 키가 설정되지 않았습니다. 설정 탭으로 이동하여 입력해 주세요.');
      return;
    }

    setErrorMsg(null);
    const userText = input.trim();
    setInput('');

    // Save user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    onAddMessage(userMessage);

    // Call Gemini API
    setLoading(true);
    try {
      const portfolioText = getPortfolioContextText();
      
      // Map chatHistory to Gemini API format (role: 'user' | 'model', parts: [{ text: string }])
      const apiHistory = chatHistory.map((msg) => ({
        role: msg.sender === 'user' ? ('user' as const) : ('model' as const),
        parts: [{ text: msg.text }]
      }));

      const responseText = await getInvestmentConsultation(
        apiKey,
        portfolioText,
        userText,
        apiHistory
      );

      // Save assistant message
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      onAddMessage(assistantMessage);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Gemini 상담 답변을 가져오는 도중 에러가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl backdrop-blur-md shadow-xl flex flex-col h-[650px] overflow-hidden transition-all duration-300">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-700/80 flex items-center justify-between bg-slate-900/20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/15 text-indigo-400 rounded-xl">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">AI 포트폴리오 상담소</h2>
            <p className="text-xs text-slate-400">Gemini (gemini-3-flash-preview) 기반 투자 자산 진단</p>
          </div>
        </div>

        {chatHistory.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700/50 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 rounded-lg text-xs transition-all border border-transparent hover:border-rose-500/20"
            title="대화 내역 비우기"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>비우기</span>
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
            <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400 border border-indigo-500/20 animate-pulse">
              <Bot className="w-8 h-8" />
            </div>
            <div className="max-w-md">
              <p className="text-slate-300 font-semibold text-base">포트폴리오 분석 대화를 시작해 보세요!</p>
              <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                현재 등록하신 자산 포트폴리오 정보가 Gemini AI에 자동으로 컨텍스트로 전달됩니다.
                "내 섹터별 다변화 수준이 어떤지 분석해줘", "위험 관리를 위해 어떻게 대응해야 할까?" 등 구체적인 상담이 가능합니다.
              </p>
            </div>
            {!apiKey && (
              <button
                onClick={onNavigateToSettings}
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded-xl text-xs hover:bg-amber-500/25 transition-all"
              >
                <KeyRound className="w-4 h-4" />
                <span>상담을 위해 API 키 설정하러 가기</span>
              </button>
            )}
          </div>
        ) : (
          chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`p-2 rounded-xl flex-shrink-0 ${
                  msg.sender === 'user' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className="max-w-[75%] space-y-1">
                <div
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600/90 text-slate-100 rounded-tr-none'
                      : 'bg-slate-900/90 text-slate-200 border border-slate-700/60 rounded-tl-none prose prose-invert max-w-none'
                  }`}
                  style={{ whiteSpace: 'pre-wrap' }}
                >
                  {msg.text}
                </div>
                <div
                  className={`text-[10px] text-slate-500 font-medium ${
                    msg.sender === 'user' ? 'text-right' : 'text-left'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl flex-shrink-0">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className="max-w-[70%]">
              <div className="bg-slate-900/90 border border-slate-700/60 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                <span>포트폴리오 데이터를 분석하여 실시간 투자 자문을 작성 중입니다...</span>
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs px-4 py-3 rounded-xl flex flex-col gap-2">
            <span>{errorMsg}</span>
            {!apiKey && (
              <button
                onClick={onNavigateToSettings}
                className="underline font-bold text-left hover:text-rose-200"
              >
                API 키 설정 페이지 이동 &rarr;
              </button>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSend} className="p-4 border-t border-slate-700/80 bg-slate-900/40 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={apiKey ? '포트폴리오에 대해 물어보세요...' : '먼저 설정을 통해 API 키를 저장해 주세요'}
          disabled={!apiKey || loading}
          className="flex-1 bg-slate-950/80 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 disabled:opacity-50 transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim() || !apiKey || loading}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-slate-700 text-white rounded-xl transition-all shadow-md shadow-indigo-900/20 hover:shadow-indigo-600/35"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
