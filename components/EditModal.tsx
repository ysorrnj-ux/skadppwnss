
import React, { useState, useRef } from 'react';
import { X, Check, FileText, Camera, Trash2, Image as ImageIcon, CreditCard } from 'lucide-react';
import { Transaction, Theme } from '../types';
import { compressImage } from '../utils/parser';
import { PAYMENT_METHODS } from '../constants';

interface Props {
  transaction: Transaction;
  categories: string[];
  theme: Theme;
  onSave: (id: string, updated: Partial<Transaction>) => void;
  onClose: () => void;
}

export const EditModal: React.FC<Props> = ({ transaction, categories, theme, onSave, onClose }) => {
  const [title, setTitle] = useState(transaction.title);
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [category, setCategory] = useState(transaction.category);
  const [paymentMethod, setPaymentMethod] = useState(transaction.paymentMethod || '');
  const [date, setDate] = useState(transaction.date);
  const [time, setTime] = useState(transaction.time);
  const [memo, setMemo] = useState(transaction.memo || '');
  const [image, setImage] = useState<string | undefined>(transaction.image);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDark = theme === 'dark';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(transaction.id, {
      title,
      amount: parseInt(amount) || 0,
      category,
      paymentMethod: paymentMethod || undefined,
      date,
      time,
      memo: memo.trim() || undefined,
      image: image
    });
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        const compressed = await compressImage(result);
        setImage(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-xs rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 ${isDark ? 'bg-[#2A2A2A] text-white' : 'bg-white text-gray-800'}`}>
        <div className={`px-6 py-4 flex justify-between items-center border-b ${isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
          <h3 className="text-[13px] font-black">내역 수정</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">사진 첨부</label>
            <div className="relative group">
              {image ? (
                <div className="relative rounded-2xl overflow-hidden border border-black/5 aspect-square bg-gray-100 max-w-[200px] mx-auto">
                  <img src={image} className="w-full h-full object-cover" alt="preview" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-md">
                      <Camera size={16} />
                    </button>
                    <button type="button" onClick={() => setImage(undefined)} className="p-2 bg-red-500/80 hover:bg-red-500 rounded-full text-white backdrop-blur-md">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all ${isDark ? 'border-white/10 bg-white/5 hover:bg-white/10 text-gray-500' : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-400'}`}
                >
                  <ImageIcon size={24} strokeWidth={1.5} />
                  <span className="text-[10px] font-bold">사진 추가하기</span>
                </button>
              )}
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1 ml-1">날짜</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full border-0 rounded-xl px-3 py-2.5 text-[11px] focus:ring-1 ring-yellow-400 outline-none font-bold ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-800'}`}
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1 ml-1">시간</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={`w-full border-0 rounded-xl px-3 py-2.5 text-[11px] focus:ring-1 ring-yellow-400 outline-none font-bold ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-800'}`}
              />
            </div>
          </div>

          <div>
            <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1 ml-1">항목명</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full border-0 rounded-xl px-4 py-2.5 text-[12px] focus:ring-1 ring-yellow-400 outline-none font-bold ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-800'}`}
              placeholder="항목을 입력하세요"
            />
          </div>

          <div>
            <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1 ml-1">금액 (원)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`w-full border-0 rounded-xl px-4 py-2.5 text-[12px] focus:ring-1 ring-yellow-400 outline-none font-normal ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-800'}`}
              placeholder="0"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1 ml-1">카테고리</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full border-0 rounded-xl px-4 py-2.5 text-[11px] focus:ring-1 ring-yellow-400 outline-none font-bold appearance-none ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-800'}`}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1 ml-1">결제수단</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={`w-full border-0 rounded-xl px-4 py-2.5 text-[11px] focus:ring-1 ring-yellow-400 outline-none font-bold appearance-none ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-800'}`}
              >
                <option value="">미지정</option>
                {PAYMENT_METHODS.map(pm => (
                  <option key={pm} value={pm}>{pm}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1 ml-1">메모</label>
            <div className="relative">
              <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className={`w-full border-0 rounded-xl px-4 py-3 text-[11px] focus:ring-1 ring-yellow-400 outline-none font-medium min-h-[80px] resize-none leading-relaxed ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-800'}`}
                placeholder="추가 내용을 입력하세요."
              />
              <FileText size={12} className="absolute right-3 bottom-3 text-gray-400/20" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#FAE100] text-gray-900 font-black py-4 rounded-[20px] flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all mt-2 text-[13px]"
          >
            <Check size={16} />
            수정 완료
          </button>
        </form>
      </div>
    </div>
  );
};
