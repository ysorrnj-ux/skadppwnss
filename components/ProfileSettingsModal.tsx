
import React, { useState, useRef } from 'react';
import { X, Check, Camera, Upload } from 'lucide-react';
import { BotProfile } from '../types';

interface Props {
  profile: BotProfile;
  onSave: (profile: BotProfile) => void;
  onClose: () => void;
}

const AVATAR_OPTIONS = [
  '🤖', '🐥', '🦁', '🦊', '🐻', '🐰', '🐼', '🐨', '🐯', '🐙'
];

export const ProfileSettingsModal: React.FC<Props> = ({ profile, onSave, onClose }) => {
  const [name, setName] = useState(profile.name);
  const [status, setStatus] = useState(profile.status);
  const [avatar, setAvatar] = useState(profile.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    onSave({ name, status, avatar });
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const isImageAvatar = avatar.startsWith('http') || avatar.startsWith('data:image');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95">
        <div className="px-6 py-5 flex justify-between items-center border-b border-gray-100">
          <h3 className="font-black text-gray-800">봇 프로필 설정</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 flex flex-col items-center gap-6 max-h-[70vh] overflow-y-auto">
          <div className="relative cursor-pointer group" onClick={triggerFileInput}>
            <div className="w-24 h-24 bg-gray-50 rounded-[32px] flex items-center justify-center text-5xl shadow-inner overflow-hidden">
              {isImageAvatar ? (
                <img src={avatar} className="w-full h-full object-cover" alt="avatar" />
              ) : (
                avatar
              )}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-[32px]">
                <Upload size={24} className="text-white" />
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white transition-transform group-hover:scale-110">
              <Camera size={14} />
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          <div className="w-full space-y-3">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">아이콘 선택</label>
            <div className="grid grid-cols-5 gap-2 w-full">
              {AVATAR_OPTIONS.map(opt => (
                <button
                  key={opt}
                  onClick={() => setAvatar(opt)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${
                    avatar === opt ? 'bg-yellow-400 scale-110 shadow-md ring-2 ring-yellow-200' : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  {opt}
                </button>
              ))}
              <button
                onClick={triggerFileInput}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 transition-all ${
                  isImageAvatar ? 'bg-blue-100 text-blue-500 ring-2 ring-blue-200' : 'bg-gray-50 hover:bg-gray-100'
                }`}
                title="사진첩에서 선택"
              >
                <Upload size={18} />
              </button>
            </div>
          </div>

          <div className="w-full space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">봇 이름</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 border-0 rounded-2xl px-5 py-4 text-sm font-black focus:ring-2 ring-yellow-400 outline-none transition-all"
                placeholder="봇의 이름을 입력하세요"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">상태 메시지</label>
              <input
                type="text"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-gray-50 border-0 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-2 ring-yellow-400 outline-none transition-all"
                placeholder="상태 메시지를 입력하세요"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-50">
          <button
            onClick={handleSave}
            className="w-full bg-[#FAE100] text-gray-900 font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#ebd400] transition-colors shadow-lg shadow-yellow-100"
          >
            <Check size={18} />
            저장하기
          </button>
        </div>
      </div>
    </div>
  );
};
