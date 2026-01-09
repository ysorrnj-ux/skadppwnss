
import React, { useRef, useEffect, useState } from 'react';
import { Wallet, Trash2, Edit2, FileText, Camera, X, Maximize2, CreditCard } from 'lucide-react';
import { Transaction, BotProfile, FixedExpense, Theme } from '../types';
import { formatCurrency } from '../utils/parser';
import { FixedExpenseNotice } from './FixedExpenseNotice';
import { EditModal } from './EditModal';

interface Props {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, updated: Partial<Transaction>) => void;
  botProfile: BotProfile;
  fixedExpenses: FixedExpense[];
  onUpdateFixed: (expenses: FixedExpense[]) => void;
  theme: Theme;
  categories: string[];
  isAnalyzing?: boolean;
}

export const ChatView: React.FC<Props> = ({ 
    transactions, 
    onDelete, 
    onUpdate, 
    botProfile,
    fixedExpenses,
    onUpdateFixed,
    theme,
    categories,
    isAnalyzing = false
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<Transaction | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transactions, isAnalyzing]);

  const handleBubbleClick = (id: string) => {
    setSelectedId(selectedId === id ? null : id);
  };

  const grouped = transactions.reduce((acc: Record<string, Transaction[]>, curr) => {
    if (!acc[curr.date]) acc[curr.date] = [];
    acc[curr.date].push(curr);
    return acc;
  }, {});

  const dates = Object.keys(grouped).sort();
  const isImageAvatar = botProfile.avatar.startsWith('http') || botProfile.avatar.startsWith('data:');

  return (
    <div ref={scrollRef} className={`flex-1 overflow-y-auto px-4 py-4 space-y-6 scroll-smooth transition-colors duration-300 ${isDark ? 'bg-[#1E1E1E]' : 'bg-[#BACEE0]'}`}>
      <FixedExpenseNotice expenses={fixedExpenses} onUpdate={onUpdateFixed} theme={theme} />

      {dates.map((date) => (
        <div key={date} className="space-y-4">
          <div className="flex justify-center my-4">
            <span className={`text-[8.5px] px-3 py-1 rounded-full font-medium ${isDark ? 'bg-white/5 text-gray-400' : 'bg-black/10 text-white'}`}>
              {new Date(date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
            </span>
          </div>

          {grouped[date].map((item) => {
            const hasExtraText = item.title !== '사진 내역' || item.amount !== 0 || item.memo;
            const isBot = item.type === 'income';
            
            return (
              <div 
                key={item.id} 
                className={`flex gap-2 group animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both ${isBot ? 'flex-row' : 'flex-row-reverse'}`}
              >
                {isBot && (
                  <div className={`w-8 h-8 ${isDark ? 'bg-white/10' : 'bg-white'} rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm text-lg overflow-hidden mt-1`}>
                      {isImageAvatar ? (
                          <img src={botProfile.avatar} className="w-full h-full object-cover" alt="avatar" />
                      ) : (
                          <span className="text-xl">{botProfile.avatar}</span>
                      )}
                  </div>
                )}
                <div className={`flex flex-col gap-1.5 max-w-[85%] relative ${isBot ? 'items-start' : 'items-end'}`}>
                  {isBot && <span className={`text-[10px] ml-1 mb-0.5 font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{botProfile.name}</span>}
                  
                  {item.image && (
                    <div className={`flex items-end gap-1.5 ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div 
                        className="relative overflow-hidden rounded-[20px] border border-black/5 aspect-square w-full max-w-[220px] shadow-sm bg-black/5 cursor-pointer hover:opacity-95 transition-all group/img"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFullscreenImage(item.image!);
                        }}
                      >
                        <img src={item.image} className="w-full h-full object-cover" alt="attached" />
                        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                          <Maximize2 size={20} className="text-white drop-shadow-md" />
                        </div>
                      </div>
                      {!hasExtraText && (
                        <div className={`flex flex-col mb-1 shrink-0 ${isBot ? 'items-start' : 'items-end'}`}>
                          <span className={`text-[7.5px] font-medium whitespace-nowrap ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                            {item.time}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {(hasExtraText || !item.image) && (
                    <div className={`flex items-end gap-1.5 ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div className="relative flex items-center gap-1 group w-fit max-w-full">
                        {!isBot && selectedId === item.id && (
                          <div className="flex flex-col gap-1 mr-1 animate-in slide-in-from-right-2 duration-150">
                            <button 
                              onClick={(e) => { e.stopPropagation(); setEditTarget(item); }}
                              className={`p-1.5 rounded-full text-blue-500 shadow-sm ring-1 ring-black/5 ${isDark ? 'bg-[#2A2A2A]' : 'bg-white'}`}
                            >
                              <Edit2 size={10} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                              className={`p-1.5 rounded-full text-red-500 shadow-sm ring-1 ring-black/5 ${isDark ? 'bg-[#2A2A2A]' : 'bg-white'}`}
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        )}

                        <div 
                          onClick={() => handleBubbleClick(item.id)}
                          className={`p-3.5 shadow-sm relative transition-all cursor-pointer hover:opacity-95 active:scale-[0.98] min-w-[80px] w-fit ${
                            isBot 
                            ? `${isDark ? 'bg-[#333333] text-white' : 'bg-white text-gray-800'} rounded-tr-[18px] rounded-br-[18px] rounded-bl-[18px]` 
                            : `${isDark ? 'bg-[#FAE100] text-gray-900' : 'bg-[#FAE100] text-gray-900'} rounded-tl-[18px] rounded-br-[18px] rounded-bl-[18px]`
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                            <p className="font-medium text-[10.5px] leading-tight">{item.title}</p>
                            <div className="flex gap-1 flex-wrap">
                              {item.category && (
                                <div className={`text-[6.5px] font-medium px-1.5 py-0.5 rounded-md ${
                                  isBot 
                                    ? (isDark ? 'bg-white/10 text-gray-300' : 'bg-blue-50 text-blue-500') 
                                    : 'bg-black/5 text-gray-600'
                                }`}>
                                  {item.category}
                                </div>
                              )}
                              {item.paymentMethod && (
                                <div className={`text-[6.5px] font-medium px-1.5 py-0.5 rounded-md flex items-center gap-0.5 ${
                                  isDark ? 'bg-white/20 text-yellow-600' : 'bg-black/10 text-gray-700'
                                }`}>
                                  <CreditCard size={7} />
                                  {item.paymentMethod}
                                </div>
                              )}
                            </div>
                          </div>

                          {item.amount > 0 && (
                            <p className={`text-[12px] font-medium tracking-tighter ${isBot ? (isDark ? 'text-yellow-600' : 'text-blue-600') : 'text-gray-900'}`}>
                              {isBot ? '+' : '-'}{formatCurrency(item.amount)}
                            </p>
                          )}
                          
                          {item.memo && (
                            <div className={`mt-2.5 p-2 rounded-xl text-[8.5px] font-medium italic border leading-relaxed ${
                              isBot 
                                ? (isDark ? 'bg-white/5 border-white/5 text-gray-300' : 'bg-blue-50/50 border-blue-100 text-blue-800') 
                                : (isDark ? 'bg-black/5 border-black/5 text-gray-800' : 'bg-white/30 border-black/5 text-gray-800')
                            }`}>
                              {item.memo}
                            </div>
                          )}
                        </div>

                        {isBot && selectedId === item.id && (
                          <div className="flex flex-col gap-1 ml-1 animate-in slide-in-from-left-2 duration-150">
                            <button 
                              onClick={(e) => { e.stopPropagation(); setEditTarget(item); }}
                              className={`p-1.5 rounded-full text-blue-500 shadow-sm ring-1 ring-black/5 ${isDark ? 'bg-[#2A2A2A]' : 'bg-white'}`}
                            >
                              <Edit2 size={10} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                              className={`p-1.5 rounded-full text-red-500 shadow-sm ring-1 ring-black/5 ${isDark ? 'bg-[#2A2A2A]' : 'bg-white'}`}
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className={`flex flex-col mb-1 shrink-0 ${isBot ? 'items-start' : 'items-end'}`}>
                        <span className={`text-[7.5px] font-medium whitespace-nowrap ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                          {item.time}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {/* 타이핑 인디케이터 (봇이 분석 중일 때) */}
      {isAnalyzing && (
        <div className="flex gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className={`w-8 h-8 ${isDark ? 'bg-white/10' : 'bg-white'} rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm text-lg overflow-hidden`}>
            {isImageAvatar ? (
              <img src={botProfile.avatar} className="w-full h-full object-cover" alt="avatar" />
            ) : (
              <span className="text-xl">{botProfile.avatar}</span>
            )}
          </div>
          <div className="flex flex-col gap-1 items-start">
             <span className={`text-[10px] ml-1 mb-0.5 font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{botProfile.name}</span>
             <div className={`p-3.5 shadow-sm relative transition-all rounded-tr-[18px] rounded-br-[18px] rounded-bl-[18px] flex items-center gap-1 ${isDark ? 'bg-[#333333]' : 'bg-white'}`}>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
             </div>
          </div>
        </div>
      )}

      {fullscreenImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setFullscreenImage(null)}
        >
          <button 
            className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            onClick={() => setFullscreenImage(null)}
          >
            <X size={24} />
          </button>
          <div 
            className="w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={fullscreenImage} 
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300" 
              alt="fullscreen" 
            />
          </div>
        </div>
      )}

      {editTarget && (
        <EditModal 
          transaction={editTarget} 
          categories={categories}
          theme={theme}
          onClose={() => {
            setEditTarget(null);
            setSelectedId(null);
          }} 
          onSave={(id, updated) => {
            onUpdate(id, updated);
            setEditTarget(null);
            setSelectedId(null);
          }}
        />
      )}
    </div>
  );
};
