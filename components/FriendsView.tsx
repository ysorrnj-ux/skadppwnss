
import React, { useState } from 'react';
import { Settings, User, ChevronDown, CreditCard, Landmark } from 'lucide-react';
import { FriendAccount, Theme, BotProfile } from '../types';
import { FriendManagementModal } from './FriendManagementModal';

interface Props {
  friends: FriendAccount[];
  onUpdateFriends: (friends: FriendAccount[]) => void;
  profile: BotProfile;
  theme: Theme;
  monthlyCheckCardUsage: number;
  monthlyCreditCardUsage: number;
  onEditProfile?: () => void;
}

export const FriendsView: React.FC<Props> = ({ 
  friends, 
  onUpdateFriends, 
  profile, 
  theme, 
  monthlyCheckCardUsage,
  monthlyCreditCardUsage,
  onEditProfile
}) => {
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const isDark = theme === 'dark';
  const isImageAvatar = profile.avatar.startsWith('http') || profile.avatar.startsWith('data:');

  const currentMonth = new Date().getMonth() + 1;

  return (
    <div className={`flex-1 flex flex-col transition-colors duration-300 ${isDark ? 'bg-[#1E1E1E]' : 'bg-white'}`}>
      {/* 상단 헤더 */}
      <div className="px-5 py-4 flex justify-between items-center">
        <h2 className={`text-[18px] font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>친구</h2>
        <div className={`flex gap-5 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
          <button 
            onClick={() => setIsManageModalOpen(true)} 
            className="p-1 hover:bg-black/5 rounded-full transition-colors"
            title="자산 관리"
          >
            <Settings size={20} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-6">
        {/* 내 프로필 섹션 */}
        <div 
          className={`px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-black/5 active:bg-black/10 transition-colors group`}
          onClick={onEditProfile}
        >
          <div className="flex items-center gap-4">
            <div className="w-[52px] h-[52px] rounded-[20px] flex items-center justify-center overflow-hidden bg-[#A0CDE1] shadow-inner transition-transform group-hover:scale-105">
               {isImageAvatar ? (
                 <img src={profile.avatar} className="w-full h-full object-cover" alt="profile" />
               ) : (
                 <span className="text-2xl">{profile.avatar}</span>
               )}
            </div>
            <div className="flex flex-col">
              <span className={`text-[14px] font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{profile.name}</span>
              <span className={`text-[10px] font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{profile.status}</span>
            </div>
          </div>
          <span className="text-[10px] font-medium text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">편집</span>
        </div>

        <div className={`h-[1px] mx-5 mb-2 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`} />

        {/* 자산 목록 섹션 */}
        <div className="px-5 py-3 flex justify-between items-center group cursor-pointer" onClick={() => setIsManageModalOpen(true)}>
          <span className={`text-[10.5px] font-medium ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
            자산 <span className="ml-1">{friends.length + 2}</span>
          </span>
          <ChevronDown size={14} className="text-gray-400" />
        </div>

        <div className="space-y-0.5">
          {/* 자동 합산 항목 (하나체크) - 수정 불가 안내를 위해 커서 기본값 */}
          <div className={`px-5 py-2.5 flex items-center justify-between opacity-80 cursor-default`}>
            <div className="flex items-center gap-3.5">
              <div className={`w-[40px] h-[40px] rounded-[14px] flex items-center justify-center bg-[#F2A7A7]`}>
                <CreditCard size={20} className="text-white opacity-70" />
              </div>
              <div className="flex flex-col">
                <span className={`text-[13px] font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{currentMonth}월 체크카드 사용</span>
                <span className="text-[8px] text-gray-400 font-medium">내역 자동 합산</span>
              </div>
            </div>
            <div className="flex items-baseline">
               <span className={`text-[15px] font-medium tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                 {monthlyCheckCardUsage.toLocaleString()}
               </span>
               <span className={`text-[11px] font-medium ml-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>원</span>
            </div>
          </div>

          {/* 자동 합산 항목 (하나신용) */}
          <div className={`px-5 py-2.5 flex items-center justify-between opacity-80 cursor-default`}>
            <div className="flex items-center gap-3.5">
              <div className={`w-[40px] h-[40px] rounded-[14px] flex items-center justify-center bg-[#A7B1F2]`}>
                <Landmark size={20} className="text-white opacity-70" />
              </div>
              <div className="flex flex-col">
                <span className={`text-[13px] font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{currentMonth}월 신용카드 사용</span>
                <span className="text-[8px] text-gray-400 font-medium">내역 자동 합산</span>
              </div>
            </div>
            <div className="flex items-baseline">
               <span className={`text-[15px] font-medium tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                 {monthlyCreditCardUsage.toLocaleString()}
               </span>
               <span className={`text-[11px] font-medium ml-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>원</span>
            </div>
          </div>

          {/* 수동 등록 자산 항목들 - 클릭 시 수정 가능 */}
          {friends.map((friend) => (
            <div 
              key={friend.id} 
              className={`px-5 py-2.5 flex items-center justify-between hover:bg-black/5 active:bg-black/10 transition-all cursor-pointer group`}
              onClick={() => setIsManageModalOpen(true)}
            >
              <div className="flex items-center gap-3.5">
                <div className={`w-[40px] h-[40px] rounded-[14px] flex items-center justify-center ${friend.avatarColor} group-hover:scale-105 transition-transform`}>
                  <User size={20} className="text-white opacity-70" />
                </div>
                <div className="flex flex-col">
                  <span className={`text-[13px] font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{friend.name}</span>
                  <span className="text-[8px] text-blue-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">클릭하여 수정</span>
                </div>
              </div>
              <div className="flex items-baseline">
                 <span className={`text-[15px] font-medium tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                   {friend.amount.toLocaleString()}
                 </span>
                 <span className={`text-[11px] font-medium ml-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>원</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isManageModalOpen && (
        <FriendManagementModal 
          friends={friends} 
          onSave={onUpdateFriends} 
          onClose={() => setIsManageModalOpen(false)}
          theme={theme}
        />
      )}
    </div>
  );
};
