
import React, { useState } from 'react';
import { X, Plus, Trash2, Check, UserCircle } from 'lucide-react';
import { FriendAccount, Theme } from '../types';

interface Props {
  friends: FriendAccount[];
  onSave: (friends: FriendAccount[]) => void;
  onClose: () => void;
  theme: Theme;
}

export const FriendManagementModal: React.FC<Props> = ({ friends, onSave, onClose, theme }) => {
  const [list, setList] = useState<FriendAccount[]>(friends);
  const isDark = theme === 'dark';

  const addItem = () => {
    const newItem: FriendAccount = {
      id: Date.now().toString(),
      name: '',
      amount: 0,
      avatarColor: 'bg-[#A0CDE1]'
    };
    setList([...list, newItem]);
  };

  const removeItem = (id: string) => {
    setList(list.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof FriendAccount, value: any) => {
    let processedValue = value;
    if (field === 'amount') {
      processedValue = value === '' ? 0 : parseInt(value);
    }
    setList(list.map(item => item.id === id ? { ...item, [field]: processedValue } : item));
  };

  const handleSave = () => {
    const validatedList = list.map(item => ({
      ...item,
      name: item.name.trim() || '이름 없음'
    }));
    onSave(validatedList);
    onClose();
  };

  const COLORS = ['bg-[#A0CDE1]', 'bg-[#F2A7A7]', 'bg-[#F2D7A7]', 'bg-[#A7F2B1]', 'bg-[#B1A7F2]'];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-sm rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200 ${isDark ? 'bg-[#2A2A2A] text-white' : 'bg-white text-gray-800'}`}>
        <div className={`px-8 py-6 flex justify-between items-center border-b ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
          <div>
            <h3 className="font-medium text-[17px]">자산 목록 관리</h3>
            <p className="text-[10px] text-gray-400 font-medium mt-0.5">내 자산 및 계좌를 관리하세요.</p>
          </div>
          <button onClick={onClose} className="p-2 -mr-2 text-gray-300 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-5 overflow-y-auto space-y-4">
          {list.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-gray-300 gap-3 opacity-60">
               <UserCircle size={48} strokeWidth={1} />
               <p className="text-[11px] font-medium">등록된 자산이 없습니다.</p>
            </div>
          ) : (
            list.map((item) => (
              <div key={item.id} className={`p-4 rounded-[28px] flex flex-col gap-3 relative border group transition-all ${isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                <button 
                  onClick={() => removeItem(item.id)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white text-red-500 rounded-full flex items-center justify-center shadow-sm border border-gray-100 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={14} />
                </button>

                <div className="flex gap-3 mr-6 items-end">
                  <div className="flex-1 space-y-1">
                    <label className="text-[9px] font-medium text-gray-400 uppercase tracking-widest ml-1">계좌/이름</label>
                    <input
                      type="text"
                      placeholder="예: 하나은행 잔액"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                      className={`w-full rounded-2xl px-4 py-3 text-[12px] font-medium outline-none border transition-all ${isDark ? 'bg-[#1E1E1E] border-white/10 focus:border-yellow-400' : 'bg-white border-gray-100 focus:border-yellow-400'}`}
                    />
                  </div>
                  <div className="flex gap-1 mb-2">
                    {COLORS.map(c => (
                      <button 
                        key={c}
                        onClick={() => updateItem(item.id, 'avatarColor', c)}
                        className={`w-5 h-5 rounded-full ${c} ${item.avatarColor === c ? 'ring-2 ring-yellow-400 ring-offset-1' : ''}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-medium text-gray-400 uppercase tracking-widest ml-1">잔액/금액 (원)</label>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="0"
                      value={item.amount === 0 ? '' : item.amount}
                      onChange={(e) => updateItem(item.id, 'amount', e.target.value)}
                      className={`w-full rounded-2xl px-4 py-3 text-[13px] font-medium outline-none border transition-all ${isDark ? 'bg-[#1E1E1E] border-white/10 focus:border-yellow-400' : 'bg-white border-gray-100 focus:border-yellow-400'}`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-medium text-gray-400">원</span>
                  </div>
                </div>
              </div>
            ))
          )}
          
          <button 
            onClick={addItem}
            className={`w-full py-5 border-2 border-dashed rounded-[28px] text-gray-400 flex flex-col items-center justify-center gap-1 transition-all ${isDark ? 'border-white/10 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-50'}`}
          >
            <Plus size={20} strokeWidth={1.5} />
            <span className="text-[10px] font-medium uppercase tracking-tighter">새 자산 항목 추가</span>
          </button>
        </div>

        <div className={`p-6 border-t ${isDark ? 'bg-[#1E1E1E] border-white/5' : 'bg-white border-gray-50'}`}>
          <button
            onClick={handleSave}
            className="w-full bg-[#FAE100] text-gray-900 font-medium py-4 rounded-2xl flex items-center justify-center gap-2 shadow-xl active:scale-[0.98] transition-all text-[14px]"
          >
            <Check size={18} strokeWidth={2} />
            저장 및 완료
          </button>
        </div>
      </div>
    </div>
  );
};
