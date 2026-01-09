
import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Bell, Info, Settings2, CreditCard } from 'lucide-react';
import { FixedExpense, Theme } from '../types';
import { formatCurrency } from '../utils/parser';
import { FixedExpenseModal } from './FixedExpenseModal';

interface Props {
  expenses: FixedExpense[];
  onUpdate: (expenses: FixedExpense[]) => void;
  theme: Theme;
}

export const FixedExpenseNotice: React.FC<Props> = ({ expenses, onUpdate, theme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isDark = theme === 'dark';
  const totalFixed = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <>
      <div className={`sticky top-2 z-30 mx-3 mb-4 transition-all duration-300 rounded-2xl shadow-lg border overflow-hidden ${isDark ? 'bg-[#2A2A2A]/90 border-white/5 backdrop-blur-md' : 'bg-white/95 border-white/50 backdrop-blur-md'}`}>
        <div 
          className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-yellow-400 rounded-full flex items-center justify-center shadow-sm">
              <Bell size={14} className="text-gray-900" />
            </div>
            <div className="flex flex-col">
              <span className={`text-[11px] font-black ${isDark ? 'text-white' : 'text-gray-800'}`}>고정 지출 알림</span>
              <span className={`text-[10px] font-bold ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>이번 달 총 {formatCurrency(totalFixed)} 예정</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button 
                onClick={(e) => {
                    e.stopPropagation();
                    setIsModalOpen(true);
                }}
                className={`p-1.5 rounded-lg transition-all ${isDark ? 'text-gray-500 hover:text-white hover:bg-white/5' : 'text-gray-300 hover:text-gray-600 hover:bg-gray-100'}`}
             >
                <Settings2 size={16} />
             </button>
             <div className="text-gray-400">
                {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
             </div>
          </div>
        </div>
        
        {isOpen && (
          <div className="px-4 pb-4 pt-1 animate-in slide-in-from-top-2 duration-200">
            {expenses.length === 0 ? (
                <p className={`text-[11px] text-center py-4 italic font-medium ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>관리 중인 고정 지출이 없습니다.</p>
            ) : (
                <div className="flex flex-col gap-1.5 mb-2 max-h-[400px] overflow-y-auto scrollbar-hide">
                  {expenses.map((expense) => (
                    <div key={expense.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50/50 border-gray-100 shadow-sm'}`}>
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span className={`text-[9px] w-7 text-center py-0.5 rounded-md font-black shrink-0 ${isDark ? 'bg-[#1E1E1E] text-gray-400' : 'bg-white border border-gray-100 text-gray-500'}`}>
                          {expense.day}일
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className={`font-black text-[11px] truncate leading-tight ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
                            {expense.title}
                          </span>
                          {expense.paymentMethod && (
                            <span className={`text-[8px] flex items-center gap-1 mt-0.5 truncate font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                              <CreditCard size={9} /> {expense.paymentMethod}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0 ml-2">
                        <span className="font-bold text-red-500 text-[11px] tracking-tighter">
                          {expense.amount > 0 ? formatCurrency(expense.amount) : '금액미정'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
            )}
            <div className={`flex items-start gap-1.5 mt-1 text-[8.5px] p-2 rounded-xl leading-snug ${isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>
              <Info size={10} className="mt-0.5 shrink-0" />
              <span>고정 지출 내역은 설정에서 언제든지 수정할 수 있습니다.</span>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <FixedExpenseModal 
          expenses={expenses} 
          onClose={() => setIsModalOpen(false)} 
          onSave={onUpdate}
        />
      )}
    </>
  );
};
