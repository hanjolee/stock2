import React, { useState } from 'react';
import { Key, Save, Eye, EyeOff, CheckCircle2, ShieldAlert } from 'lucide-react';

interface SettingsProps {
  apiKey: string;
  onSaveApiKey: (key: string) => void;
}

export const Settings: React.FC<SettingsProps> = ({ apiKey, onSaveApiKey }) => {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(keyInput.trim());
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 backdrop-blur-md shadow-xl transition-all duration-300">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
          <Key className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">API 설정</h2>
          <p className="text-xs text-slate-400">Gemini AI 모델 연동을 위한 개인 설정을 관리합니다.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Gemini API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AI 분석을 위해 Gemini API Key를 입력하세요"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 pr-12 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-amber-400/90 bg-amber-500/5 px-3 py-2 rounded-lg border border-amber-500/10">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>키는 브라우저 Local Storage에만 안전하게 보관됩니다.</span>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/20"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>저장 완료</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>저장하기</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
