
import React, { useState, useMemo } from 'react';
import { X, Search, Calendar, CreditCard, Tag, Filter, ArrowRight } from 'lucide-react';
import { Transaction, Theme } from '../types';
import { formatCurrency } from '../utils/parser';
import { PAYMENT_METHODS } from '../constants';

interface Props {
  transactions: Transaction[];
  categories: string[];
  theme: Theme;
  onClose: () => void;
}

export const SearchModal: React.FC<Props> = ({ transactions, categories, theme, onClose }) => {
  const [keyword, setKeyword] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedPayment, setSelectedPayment] = useState('전체');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');

  const isDark = theme === 'dark';

  const results = useMemo(() => {
    return transactions.filter(t => {
      const matchesKeyword = keyword === '' || 
        t.title.toLowerCase().includes(keyword.toLowerCase()) || 
        (t.memo && t.memo.toLowerCase().includes(keyword.toLowerCase()));
      const matchesStartDate = startDate === '' || t.date >= startDate;
      const matchesEndDate = endDate === '' || t.date <= endDate;
      const matchesMinAmount = minAmount === '' || t.amount >= parseInt(minAmount);
      const matchesMaxAmount = maxAmount === '' || t.amount <= parseInt(maxAmount);
      const matchesCategory = selectedCategory === '전체' || t.category === selectedCategory;
      const matchesPayment = selectedPayment === '전체' || t.paymentMethod === selectedPayment;
      const matchesType = typeFilter === 'all' || t.type === typeFilter;

      return matchesKeyword && matchesStartDate && matchesEndDate && 
             matchesMinAmount && matchesMaxAmount && matchesCategory && matchesPayment && matchesType;
    }).sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  }, [transactions, keyword, startDate, endDate, minAmount, maxAmount, selectedCategory, selectedPayment, typeFilter]);

  const resetFilters = () => {
    setKeyword('');
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
    setSelectedCategory('전체');
    setSelectedPayment('전체');
    setTypeFilter('all');
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-md h-[92%] sm:h-auto sm:max-h-[85vh] rounded-t-[32px] sm:rounded-[40px] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-10 duration-300 ${isDark ? 'bg-[#1E1E1E] text-white' : 'bg-white text-gray-800'}`}>
        
        <div className={`px-6 py-5 flex justify-between items-center border-b shrink-0 ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
          <div className="flex items-center gap-2">
            <Search size={18} className="text-yellow-500" />
            <h3 className="font-black text-[15px]">상세 내역 검색</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 text-gray-400">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
              <Filter size={10} /> 검색어
            </label>
            <div className={`flex items-center px-4 py-3 rounded-2xl border transition-all focus-within:ring-2 ring-yellow-400 ${isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
              <Search size={14} className="text-gray-400 mr-2" />
              <input 
                type="text" 
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="어디에 쓰셨나요?"
                className={`bg-transparent flex-1 text-[12px] font-bold outline-none placeholder:text-gray-400 ${isDark ? 'text-white' : 'text-gray-800'}`}
              />
              {keyword && <X size={14} className="text-gray-300 cursor-pointer" onClick={() => setKeyword('')} />}
            </div>
          </div>

          <div className="space-y-2">
             <div className="flex gap-2">
                {['all', 'income', 'expense'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setTypeFilter(type as any)}
                    className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all ${
                      typeFilter === type 
                        ? 'bg-yellow-400 text-gray-900 shadow-md shadow-yellow-400/20' 
                        : (isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-100 text-gray-400')
                    }`}
                  >
                    {type === 'all' ? '전체' : type === 'income' ? '수입' : '지출'}
                  </button>
                ))}
             </div>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
              <Calendar size={10} /> 기간 설정
            </label>
            <div className="flex items-center gap-2">
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`flex-1 px-4 py-3 rounded-2xl border text-[11px] font-bold outline-none ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-50 border-gray-100'}`}
              />
              <ArrowRight size={14} className="text-gray-300" />
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`flex-1 px-4 py-3 rounded-2xl border text-[11px] font-bold outline-none ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-50 border-gray-100'}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                <Tag size={10} /> 카테고리
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`w-full px-4 py-3 rounded-2xl border text-[11px] font-bold outline-none appearance-none ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-50 border-gray-100 text-gray-800'}`}
              >
                <option value="전체">전체 카테고리</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
                <CreditCard size={10} /> 결제수단
              </label>
              <select
                value={selectedPayment}
                onChange={(e) => setSelectedPayment(e.target.value)}
                className={`w-full px-4 py-3 rounded-2xl border text-[11px] font-bold outline-none appearance-none ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-50 border-gray-100 text-gray-800'}`}
              >
                <option value="전체">전체 결제수단</option>
                {PAYMENT_METHODS.map(pm => (
                  <option key={pm} value={pm}>{pm}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center gap-1.5">
              <CreditCard size={10} /> 금액대 (원)
            </label>
            <div className="flex items-center gap-2">
              <input 
                type="number" 
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                placeholder="최소"
                className={`flex-1 px-4 py-3 rounded-2xl border text-[11px] font-bold outline-none ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-50 border-gray-100'}`}
              />
              <span className="text-gray-300">~</span>
              <input 
                type="number" 
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                placeholder="최대"
                className={`flex-1 px-4 py-3 rounded-2xl border text-[11px] font-bold outline-none ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-50 border-gray-100'}`}
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between">
            <p className="text-[10px] font-bold text-gray-500">검색 결과 <span className="text-yellow-500">{results.length}</span>건</p>
            <button onClick={resetFilters} className="text-[10px] font-bold text-red-400 hover:text-red-500 transition-colors">필터 초기화</button>
          </div>

          <div className="space-y-2 pb-6">
            {results.length > 0 ? (
              results.map(item => (
                <div 
                  key={item.id} 
                  className={`p-4 rounded-2xl border transition-all hover:scale-[1.01] ${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-100'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[9px] font-black text-gray-400">{item.date} {item.time}</span>
                    <div className="flex gap-1">
                      {item.paymentMethod && (
                        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 ${isDark ? 'bg-yellow-400/20 text-yellow-500' : 'bg-gray-200 text-gray-600 shadow-sm'}`}>
                          <CreditCard size={8} /> {item.paymentMethod}
                        </span>
                      )}
                      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${isDark ? 'bg-white/10 text-gray-300' : 'bg-white text-gray-500 shadow-sm'}`}>
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2">
                       {item.image && <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-black/5"><img src={item.image} className="w-full h-full object-cover" /></div>}
                       <p className={`text-[12px] font-black truncate max-w-[150px] ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.title}</p>
                    </div>
                    <p className={`text-[13px] font-black tracking-tighter ${item.type === 'income' ? 'text-blue-500' : (isDark ? 'text-gray-200' : 'text-gray-900')}`}>
                      {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                    </p>
                  </div>
                  {item.memo && <p className="mt-2 text-[9px] text-gray-500 italic line-clamp-1">{item.memo}</p>}
                </div>
              ))
            ) : (
              <div className="py-20 flex flex-col items-center justify-center gap-3 opacity-30 text-center">
                <Search size={40} className={isDark ? 'text-gray-400' : 'text-gray-800'} />
                <p className={`text-[11px] font-bold italic leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>조건에 맞는 내역이 없어요.<br/>다른 키워드로 검색해보세요!</p>
              </div>
            )}
          </div>
        </div>

        <div className={`p-4 shrink-0 border-t ${isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
          <button
            onClick={onClose}
            className="w-full bg-yellow-400 text-gray-900 font-black py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform text-[13px]"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};
