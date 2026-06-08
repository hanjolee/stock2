import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit3, X, Coins, Layers, Calendar, Calculator } from 'lucide-react';
import type { Stock } from '../types';

interface StockFormProps {
  onAddStock: (stock: Omit<Stock, 'id' | 'totalAmount'>) => void;
  onEditStock: (id: string, stock: Omit<Stock, 'id' | 'totalAmount'>) => void;
  editingStock: Stock | null;
  onCancelEdit: () => void;
}

const SECTOR_SUGGESTIONS = [
  'IT / 기술',
  '금융 / 은행',
  '바이오 / 헬스케어',
  '에너지 / 친환경',
  '소비재 / 유통',
  '반도체',
  '자동차 / 모빌리티',
  '기타'
];

export const StockForm: React.FC<StockFormProps> = ({
  onAddStock,
  onEditStock,
  editingStock,
  onCancelEdit
}) => {
  const [sector, setSector] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [quantity, setQuantity] = useState('');

  // Handle editing state sync
  useEffect(() => {
    if (editingStock) {
      setSector(editingStock.sector);
      setPurchaseDate(editingStock.purchaseDate);
      setPurchasePrice(editingStock.purchasePrice.toString());
      setQuantity(editingStock.quantity.toString());
    } else {
      resetForm();
    }
  }, [editingStock]);

  const resetForm = () => {
    setSector('');
    setPurchaseDate(new Date().toISOString().split('T')[0]);
    setPurchasePrice('');
    setQuantity('');
  };

  // Set default date if empty
  useEffect(() => {
    if (!purchaseDate) {
      setPurchaseDate(new Date().toISOString().split('T')[0]);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sector || !purchaseDate || !purchasePrice || !quantity) return;

    const stockData = {
      sector,
      purchaseDate,
      purchasePrice: parseFloat(purchasePrice),
      quantity: parseFloat(quantity),
    };

    if (editingStock) {
      onEditStock(editingStock.id, stockData);
    } else {
      onAddStock(stockData);
      resetForm();
    }
  };

  const calculatedTotal =
    purchasePrice && quantity
      ? (parseFloat(purchasePrice) * parseFloat(quantity)).toLocaleString()
      : '0';

  return (
    <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 backdrop-blur-md shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            {editingStock ? <Edit3 className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100">
              {editingStock ? '매수 정보 수정' : '매수 기록 추가'}
            </h2>
            <p className="text-xs text-slate-400">
              {editingStock ? '선택한 주식의 상세 기록을 변경합니다.' : '새로운 주식 매수 내역을 추가합니다.'}
            </p>
          </div>
        </div>
        {editingStock && (
          <button
            onClick={onCancelEdit}
            className="p-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 transition-colors"
            title="수정 취소"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Sector Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            분야 / 섹터
          </label>
          <div className="relative">
            <input
              type="text"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="예: IT, 반도체, 금융 등 직접 입력"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              required
            />
            <Layers className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
          </div>
          {/* Quick sector selector chips */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {SECTOR_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSector(s)}
                className={`text-[11px] px-2 py-1 rounded-md border transition-all ${
                  sector === s
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700/60 hover:text-slate-200 hover:border-slate-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Date Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            매수 일자
          </label>
          <div className="relative">
            <input
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
              required
            />
            <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
          </div>
        </div>

        {/* Price & Quantity Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              매수 단가 (원/$)
            </label>
            <div className="relative">
              <input
                type="number"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                placeholder="0"
                min="0"
                step="any"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                required
              />
              <Coins className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              매수 수량
            </label>
            <div className="relative">
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0"
                min="0"
                step="any"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                required
              />
              <Calculator className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
            </div>
          </div>
        </div>

        {/* Calculated Total Display */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-3 flex justify-between items-center text-sm">
          <span className="text-slate-400 font-medium">예상 총 매수금액</span>
          <span className="font-bold text-slate-200 text-lg">
            {calculatedTotal} <span className="text-xs text-slate-400 font-normal">원</span>
          </span>
        </div>

        {/* Submit Actions */}
        <div className="flex gap-2.5 pt-2">
          {editingStock && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="flex-1 py-2.5 border border-slate-700 hover:border-slate-600 active:bg-slate-900 text-slate-300 text-sm font-semibold rounded-xl transition-all"
            >
              취소
            </button>
          )}
          <button
            type="submit"
            className="flex-[2] py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-emerald-900/20 hover:shadow-emerald-600/35"
          >
            {editingStock ? '수정 완료' : '매수 기록 등록'}
          </button>
        </div>
      </form>
    </div>
  );
};
