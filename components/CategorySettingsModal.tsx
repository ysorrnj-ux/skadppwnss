
import React, { useState } from 'react';
import { X, Plus, Trash2, Check } from 'lucide-react';
import { Theme } from '../types';

interface Props {
  categories: string[];
  onSave: (categories: string[]) => void;
  onClose: () => void;
  theme: Theme;
}

export const CategorySettingsModal: React.FC<Props> = ({ categories, onSave, onClose, theme }) => {
  const [list, setList] = useState<string[]>(categories);
  const [newCat, setNewCat] = useState('');

  const isDark = theme === 'dark';

  const addItem = () => {
    if (newCat.trim() && !list.includes(newCat.trim())) {
      setList([...list, newCat.trim()]);
      setNewCat('');
    }
  };

  const removeItem = (cat: string) => {
    if (cat === '수입' || cat === '기타') return; // Protect default categories
    setList(list.filter(item => item !== cat));
  };

  const handleSave = () => {
    onSave(list);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`${isDark ? 'bg-[#2A2A2A] text-white' : 'bg-white text-gray-800'} w-full max-w-sm rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]`}>
        <div className={`px-6 py-5 flex justify-between items-center border-b ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
          <h3 className="font-black">지출 카테고리 관리</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 overflow-y-auto space-y-2">
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="새 카테고리 이름"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addItem()}
              className={`flex-1 ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-100 text-gray-800'} border rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 ring-yellow-400`}
            />
            <button 
              onClick={addItem}
              className="bg-yellow-400 text-gray-900 px-4 py-2 rounded-xl font-black text-xs shadow-lg shadow-yellow-400/20 active:scale-95 transition-transform"
            >
              추가
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {list.map((cat) => (
              <div key={cat} className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-100'} border p-3 rounded-2xl flex items-center justify-between group transition-colors`}>
                <span className="text-xs font-black truncate pr-2">{cat}</span>
                {cat !== '수입' && cat !== '기타' && (
                  <button 
                    onClick={() => removeItem(cat)}
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className={`p-4 ${isDark ? 'bg-white/5' : 'bg-gray-50'} mt-auto`}>
          <button
            onClick={handleSave}
            className="w-full bg-yellow-400 text-gray-900 font-black py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all"
          >
            <Check size={18} />
            카테고리 설정 완료
          </button>
        </div>
      </div>
    </div>
  );
};
