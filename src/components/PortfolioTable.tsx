import React from 'react';
import { Edit2, Trash2, TrendingUp, Info } from 'lucide-react';
import type { Stock } from '../types';

interface PortfolioTableProps {
  stocks: Stock[];
  onStartEdit: (stock: Stock) => void;
  onDeleteStock: (id: string) => void;
}

export const PortfolioTable: React.FC<PortfolioTableProps> = ({
  stocks,
  onStartEdit,
  onDeleteStock
}) => {
  const totalInvestment = stocks.reduce((acc, stock) => acc + stock.totalAmount, 0);

  return (
    <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl backdrop-blur-md shadow-xl overflow-hidden transition-all duration-300">
      <div className="p-6 border-b border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span>나의 포트폴리오</span>
          </h2>
          <p className="text-xs text-slate-400">등록한 주식 매수 내역 및 섹터별 포트폴리오를 관리합니다.</p>
        </div>
        
        {/* Short Summary Card inside header */}
        <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl px-4 py-2 flex items-center justify-between sm:justify-start gap-4">
          <span className="text-xs text-slate-400 font-medium">총 투자 금액</span>
          <span className="text-base font-bold text-emerald-400">
            {totalInvestment.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">원</span>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        {stocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="p-3 bg-slate-700/20 text-slate-500 rounded-full mb-3">
              <Info className="w-6 h-6" />
            </div>
            <p className="text-slate-400 text-sm font-medium">아직 등록된 주식 매수 내역이 없습니다.</p>
            <p className="text-slate-500 text-xs mt-1">왼쪽 폼을 이용해 첫 번째 주식을 추가해 보세요!</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-700/50 bg-slate-900/40 text-slate-300 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">분야 / 섹터</th>
                <th className="px-6 py-4">매수 일자</th>
                <th className="px-6 py-4 text-right">매수 단가</th>
                <th className="px-6 py-4 text-right">수량</th>
                <th className="px-6 py-4 text-right">총 매수금액</th>
                <th className="px-6 py-4 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300 text-sm">
              {stocks.map((stock) => (
                <tr
                  key={stock.id}
                  className="hover:bg-slate-700/20 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/10">
                      {stock.sector}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">
                    {stock.purchaseDate}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-medium">
                    {stock.purchasePrice.toLocaleString()} <span className="text-xs text-slate-500">원</span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-slate-400">
                    {stock.quantity.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-slate-200">
                    {stock.totalAmount.toLocaleString()} <span className="text-xs text-slate-400">원</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onStartEdit(stock)}
                        className="p-1.5 bg-slate-700 hover:bg-indigo-600 hover:text-white rounded-lg text-slate-300 transition-all"
                        title="수정"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteStock(stock.id)}
                        className="p-1.5 bg-slate-700 hover:bg-rose-600 hover:text-white rounded-lg text-slate-300 transition-all"
                        title="삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-900/60 font-bold border-t border-slate-700">
                <td colSpan={4} className="px-6 py-4 text-right text-slate-300 text-sm uppercase">
                  포트폴리오 합계
                </td>
                <td className="px-6 py-4 text-right font-mono text-base text-emerald-400">
                  {totalInvestment.toLocaleString()} <span className="text-xs text-slate-400 font-normal">원</span>
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
};
