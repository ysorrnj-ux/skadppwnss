
import React, { useState } from 'react';
import { X, Plus, Trash2, Check, CalendarDays, CreditCard } from 'lucide-react';
import { FixedExpense } from '../types';
import { formatCurrency } from '../utils/parser';
import { PAYMENT_METHODS } from '../constants';

interface Props {
  expenses: FixedExpense[];
  onSave: (expenses: FixedExpense[]) => void;
  onClose: () => void;
}

export const FixedExpenseModal: React.FC<Props> = ({ expenses, onSave, onClose }) => {
  const [list, setList] = useState<FixedExpense[]>(expenses);

  const addItem = () => {
    const newItem: FixedExpense = {
      id: Date.now().toString(),
      title: '',
      amount: 0,
      day: 1,
      paymentMethod: ''
    };
    setList([...list, newItem]);
  };

  const removeItem = (id: string) => {
    setList(list.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof FixedExpense, value: any) => {
    let processedValue = value;
    if (field === 'day' || field === 'amount') {
      processedValue = value === '' ? 0 : parseInt(value);
    }
    setList(list.map(item => item.id === id ? { ...item, [field]: processedValue } : item));
  };

  const handleSave = () => {
    const validatedList = list.map(item => ({
      ...item,
      day: Math.max(1, Math.min(31, item.day || 1)),
      title: item.title.trim() || '이름 없는 항목',
      paymentMethod: item.paymentMethod || undefined
    }));
    onSave(validatedList);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        <div className="px-8 py-6 flex justify-between items-center border-b border-gray-100">
          <div>
            <h3 className="font-black text-[17px] text-gray-900">고정 지출 관리</h3>
            <p className="text-[10px] text-gray-400 font-bold mt-0.5">매달 정기적으로 나가는 돈을 관리하세요.</p>
          </div>
          <button onClick={onClose} className="p-2 -mr-2 text-gray-300 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-5 overflow-y-auto space-y-4">
          {list.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-gray-300 gap-3 opacity-60">
               <CalendarDays size={48} strokeWidth={1.5} />
               <p className="text-[11px] font-bold">등록된 고정 지출이 없습니다.</p>
            </div>
          ) : (
            list.map((item) => (
              <div key={item.id} className="bg-gray-50/80 p-4 rounded-[28px] flex flex-col gap-3 relative border border-gray-100/50 group transition-all hover:bg-white hover:shadow-md hover:shadow-black/5">
                <button 
                  onClick={() => removeItem(item.id)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white text-red-500 rounded-full flex items-center justify-center shadow-sm border border-gray-100 hover:bg-red-50 hover:border-red-100 transition-all opacity-0 group-hover:opacity-100"
                  title="삭제"
                >
                  <Trash2 size={14} />
                </button>

                <div className="flex gap-2 mr-6">
                  <div className="flex-1 space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">지출 항목</label>
                    <input
                      type="text"
                      placeholder="예: 월세, 구독료"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, 'title', e.target.value)}
                      className="w-full bg-white rounded-2xl px-4 py-3 text-[12px] font-black outline-none border border-gray-100 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/10 transition-all"
                    />
                  </div>
                  
                  <div className="w-24 space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">이체일</label>
                    <div className="relative flex items-center">
                      <input
                        type="number"
                        value={item.day === 0 ? '' : item.day}
                        onChange={(e) => updateItem(item.id, 'day', e.target.value)}
                        placeholder="1"
                        className="w-full bg-white rounded-2xl px-4 py-3 text-[12px] font-black outline-none border border-gray-100 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/10 transition-all text-center"
                        min="1"
                        max="31"
                      />
                      <span className="absolute right-3 text-[10px] font-bold text-gray-400 pointer-events-none">일</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">금액 (원)</label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="0"
                        value={item.amount === 0 ? '' : item.amount}
                        onChange={(e) => updateItem(item.id, 'amount', e.target.value)}
                        className="w-full bg-white rounded-2xl px-4 py-3 text-[13px] font-black outline-none border border-gray-100 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/10 transition-all"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-bold text-gray-400">원</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                      <CreditCard size={10} /> 결제수단
                    </label>
                    <select
                      value={item.paymentMethod || ''}
                      onChange={(e) => updateItem(item.id, 'paymentMethod', e.target.value)}
                      className="w-full bg-white rounded-2xl px-4 py-3 text-[12px] font-black outline-none border border-gray-100 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/10 transition-all appearance-none"
                    >
                      <option value="">미지정</option>
                      {PAYMENT_METHODS.map(pm => (
                        <option key={pm} value={pm}>{pm}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
          
          <button 
            onClick={addItem}
            className="w-full py-5 border-2 border-dashed border-gray-100 rounded-[28px] text-gray-400 flex flex-col items-center justify-center gap-1 hover:bg-gray-50 hover:border-gray-200 transition-all active:scale-[0.98]"
          >
            <Plus size={20} strokeWidth={2.5} />
            <span className="text-[10px] font-black uppercase tracking-tighter">새 고정 지출 추가</span>
          </button>
        </div>

        <div className="p-6 bg-white border-t border-gray-50">
          <button
            onClick={handleSave}
            className="w-full bg-gray-900 text-white font-black py-4.5 rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-gray-200 active:scale-[0.98] transition-all text-[14px]"
          >
            <Check size={18} strokeWidth={3} />
            설정 완료 및 저장
          </button>
        </div>
      </div>
    </div>
  );
};