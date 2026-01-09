
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Search, 
  Settings, 
  Send,
  MessageSquare,
  BarChart2,
  MoreHorizontal,
  Camera,
  X,
  FileText,
  Sun,
  Moon,
  List,
  Download,
  Upload,
  FolderInput,
  User,
  Bell,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  Bot
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, ActiveTab, BotProfile, FixedExpense, Theme, FriendAccount, TransactionType } from './types.ts';
import { 
  INITIAL_TRANSACTIONS, 
  INITIAL_FIXED_EXPENSES, 
  CATEGORIES, 
  INITIAL_FRIENDS, 
  DEFAULT_BOT_PROFILE 
} from './constants.ts';
import { parseChatInput, compressImage, formatCurrency } from './utils/parser.ts';
import { storage } from './utils/storage.ts';
import { ChatView } from './components/ChatView.tsx';
import { StatsView } from './components/StatsView.tsx';
import { FriendsView } from './components/FriendsView.tsx';
import { ProfileSettingsModal } from './components/ProfileSettingsModal.tsx';
import { CategorySettingsModal } from './components/CategorySettingsModal.tsx';
import { SearchModal } from './components/SearchModal.tsx';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isBotMode, setIsBotMode] = useState(false); 
  
  const [theme, setTheme] = useState<Theme>(() => storage.load<Theme>('yejun_theme', 'light'));
  const [transactions, setTransactions] = useState<Transaction[]>(() => 
    storage.load<Transaction[]>('yejun_transactions', INITIAL_TRANSACTIONS)
  );
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>(() => 
    storage.load<FixedExpense[]>('yejun_fixedExpenses', INITIAL_FIXED_EXPENSES)
  );
  const [friends, setFriends] = useState<FriendAccount[]>(() => 
    storage.load<FriendAccount[]>('yejun_friends', INITIAL_FRIENDS)
  );
  const [categories, setCategories] = useState<string[]>(() => 
    storage.load<string[]>('yejun_categories', CATEGORIES)
  );
  const [botProfile, setBotProfile] = useState<BotProfile>(() => 
    storage.load<BotProfile>('yejun_profile', DEFAULT_BOT_PROFILE)
  );

  const currentMonth = new Date().toISOString().slice(0, 7); 
  
  const monthlyCheckCardUsage = useMemo(() => {
    return transactions
      .filter(t => 
        t.date.startsWith(currentMonth) && 
        t.type === 'expense' && 
        (t.paymentMethod?.includes('체크') || t.paymentMethod === '하나체크')
      )
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, currentMonth]);

  const monthlyCreditCardUsage = useMemo(() => {
    return transactions
      .filter(t => 
        t.date.startsWith(currentMonth) && 
        t.type === 'expense' && 
        (t.paymentMethod?.includes('신용') || t.paymentMethod === '하나신용')
      )
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, currentMonth]);

  useEffect(() => {
    storage.save('yejun_transactions', transactions);
    storage.save('yejun_fixedExpenses', fixedExpenses);
    storage.save('yejun_friends', friends);
    storage.save('yejun_categories', categories);
    storage.save('yejun_profile', botProfile);
    storage.save('yejun_theme', theme);
  }, [transactions, fixedExpenses, friends, categories, botProfile, theme]);

  const [inputValue, setInputValue] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [pendingMemo, setPendingMemo] = useState('');
  const [isMemoOpen, setIsMemoOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  
  const transactionFileInputRef = useRef<HTMLInputElement>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const memoTextareaRef = useRef<HTMLTextAreaElement>(null);

  const isDark = theme === 'dark';

  const generateMonthlySummary = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const thisMonthTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
    const expense = thisMonthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const income = thisMonthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    
    const summaryText = `📊 ${month}월 가계부 중간 정리\n\n💰 총 지출: ${formatCurrency(expense)}\n💵 총 수입: ${formatCurrency(income)}\n💳 카드 사용: ${formatCurrency(monthlyCheckCardUsage + monthlyCreditCardUsage)}\n\n고정 지출 내역도 잊지 마세요! ✨`;
    
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'income',
      category: '',
      title: `${month}월 요약 리포트`,
      amount: 0,
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true }),
      memo: summaryText
    };

    setTransactions(prev => [...prev, newTransaction]);
  };

  const handleSend = async () => {
    if (!inputValue.trim() && !pendingImage) return;
    
    setIsAnalyzing(true);
    let finalParsed = parseChatInput(inputValue, categories);

    if (pendingImage) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const base64Data = pendingImage.split(',')[1];
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [
            {
              parts: [
                { inlineData: { data: base64Data, mimeType: 'image/jpeg' } },
                { text: `이 사진은 가계부 영수증이나 은행 이체 내역 캡처본이야. 정보를 추출해줘. JSON 형식으로. 카테고리는 ${categories.join(', ')} 중 하나.` }
              ]
            }
          ],
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                amount: { type: Type.NUMBER },
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                paymentMethod: { type: Type.STRING },
                date: { type: Type.STRING },
                time: { type: Type.STRING },
                type: { type: Type.STRING }
              }
            }
          }
        });

        const aiResult = JSON.parse(response.text || '{}');
        finalParsed = { ...finalParsed, ...aiResult };
      } catch (error) {
        console.error("AI Analysis failed:", error);
      }
    }

    const now = new Date();
    const finalType: TransactionType = isBotMode ? 'income' : (finalParsed.type || 'expense');
    
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: finalType,
      category: isBotMode ? '' : (finalParsed.category || (finalType === 'income' ? '수입' : '기타')),
      paymentMethod: finalParsed.paymentMethod || undefined,
      title: finalParsed.title || (isBotMode ? '메모 정리' : (pendingImage ? '사진 내역' : '미지정 항목')),
      amount: finalParsed.amount || 0,
      date: finalParsed.date || now.toISOString().split('T')[0], 
      time: finalParsed.time || now.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true }),
      image: pendingImage || undefined,
      memo: inputValue.includes('\n') ? inputValue : (pendingMemo || finalParsed.memo)
    };
    
    setTransactions(prev => [...prev, newTransaction].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.time.localeCompare(b.time);
    }));
    
    setInputValue('');
    setPendingImage(null);
    setPendingMemo('');
    setIsBotMode(false); 
    setIsMemoOpen(false);
    setIsAnalyzing(false);
  };

  const exportData = () => {
    const data = {
      transactions,
      fixedExpenses,
      friends,
      categories,
      botProfile,
      theme,
      version: '1.0'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yejun_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(transactions.map(t => ({
      날짜: t.date,
      시간: t.time,
      유형: t.type === 'income' ? '수입' : '지출',
      항목: t.title,
      금액: t.amount,
      카테고리: t.category,
      결제수단: t.paymentMethod || '',
      메모: t.memo || ''
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    XLSX.writeFile(workbook, `yejun_ledger_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.json')) {
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (data.transactions) setTransactions(data.transactions);
          if (data.fixedExpenses) setFixedExpenses(data.fixedExpenses);
          if (data.friends) setFriends(data.friends);
          if (data.categories) setCategories(data.categories);
          if (data.botProfile) setBotProfile(data.botProfile);
          if (data.theme) setTheme(data.theme);
          alert('데이터를 성공적으로 불러왔습니다.');
        } catch (err) {
          alert('파일 형식이 올바르지 않습니다.');
        }
      };
      reader.readAsText(file);
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
          
          const importedTransactions: Transaction[] = jsonData.map((row: any, idx) => ({
            id: `imported-${Date.now()}-${idx}`,
            date: row['날짜'] || new Date().toISOString().split('T')[0],
            time: row['시간'] || '오전 12:00',
            type: row['유형'] === '수입' ? 'income' : 'expense',
            title: row['항목'] || '가져온 항목',
            amount: Number(row['금액']) || 0,
            category: row['카테고리'] || '기타',
            paymentMethod: row['결제수단'] || undefined,
            memo: row['메모'] || undefined
          }));
          
          setTransactions(prev => [...prev, ...importedTransactions]);
          alert(`${importedTransactions.length}개의 내역을 추가했습니다.`);
        } catch (err) {
          alert('엑셀 파일 읽기에 실패했습니다.');
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleTransactionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        const compressed = await compressImage(result);
        setPendingImage(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const isBotImageAvatar = botProfile.avatar.startsWith('http') || botProfile.avatar.startsWith('data:');
  const isSendEnabled = (inputValue.trim() || pendingImage) && !isAnalyzing;

  return (
    <div className={`flex items-center justify-center min-h-screen font-sans transition-colors duration-500 ${isDark ? 'bg-[#121212]' : 'bg-gray-100'} lg:p-4 overflow-x-hidden w-full`}>
      <div className={`w-full h-screen flex flex-col relative text-sm transition-all duration-300 max-w-full lg:max-w-md lg:h-[840px] lg:max-h-[90vh] lg:rounded-[48px] lg:border-[12px] lg:shadow-2xl lg:ring-4 lg:ring-black/5 overflow-hidden ${isDark ? 'bg-[#1E1E1E] border-[#2A2A2A]' : 'bg-[#BACEE0] border-gray-900 shadow-black/20'}`}>
        <main className="flex-1 overflow-hidden flex flex-col relative min-h-0 w-full">
          {activeTab === 'friends' && (
            <FriendsView friends={friends} onUpdateFriends={setFriends} profile={botProfile} theme={theme} monthlyCheckCardUsage={monthlyCheckCardUsage} monthlyCreditCardUsage={monthlyCreditCardUsage} onEditProfile={() => setIsProfileModalOpen(true)} />
          )}
          {activeTab === 'chat' && (
            <>
              <header className="px-4 py-3 flex justify-between items-center bg-transparent shrink-0">
                <div className="flex items-center gap-2.5 cursor-pointer group" onClick={() => setIsProfileModalOpen(true)}>
                  <div className={`w-9 h-9 ${isDark ? 'bg-white/10' : 'bg-white'} rounded-[12px] flex items-center justify-center shadow-sm text-lg overflow-hidden group-hover:scale-105 transition-transform`}>
                    {isBotImageAvatar ? <img src={botProfile.avatar} className="w-full h-full object-cover" /> : <span className="text-xl">{botProfile.avatar}</span>}
                  </div>
                  <div className="min-w-0">
                    <h1 className={`text-[16px] font-medium leading-tight flex items-center gap-1 truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{botProfile.name}</h1>
                    <span className={`text-[9px] font-medium flex items-center gap-1 truncate ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse flex-shrink-0"></span>
                      <span className="truncate">{botProfile.status}</span>
                    </span>
                  </div>
                </div>
                <div className={`flex gap-1 sm:gap-2 flex-shrink-0 ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                  <button onClick={() => importFileInputRef.current?.click()} title="백업 파일 불러오기" className="p-1.5 rounded-full hover:bg-black/5 active:scale-90"><FolderInput size={18} className="text-purple-500" /></button>
                  <button onClick={generateMonthlySummary} title="월간 요약 리포트 생성" className="p-1.5 rounded-full hover:bg-black/5 active:scale-90"><FileText size={18} className="text-blue-500" /></button>
                  <button onClick={() => setIsSearchModalOpen(true)} className="p-1.5 rounded-full hover:bg-black/5 active:scale-90"><Search size={18} /></button>
                  <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className={`p-1.5 rounded-full hover:bg-black/5 active:scale-90 ${isDark ? 'text-yellow-400' : 'text-blue-600'}`}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
                </div>
              </header>
              <ChatView 
                transactions={transactions} 
                onDelete={id => setTransactions(t => t.filter(x => x.id !== id))} 
                onUpdate={(id, up) => setTransactions(t => t.map(x => x.id === id ? {...x, ...up} : x))} 
                botProfile={botProfile} 
                fixedExpenses={fixedExpenses} 
                onUpdateFixed={setFixedExpenses} 
                theme={theme} 
                categories={categories}
                isAnalyzing={isAnalyzing}
              />
            </>
          )}
          {activeTab === 'stats' && <StatsView transactions={transactions} theme={theme} />}
          {activeTab === 'more' && (
            <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-[#1E1E1E]' : 'bg-white'}`}>
              <div className="p-8 flex flex-col items-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDark ? 'bg-white/5 text-gray-600' : 'bg-gray-100 text-gray-400'}`}><MoreHorizontal size={32} /></div>
                <div className="w-full space-y-6 max-w-sm">
                  <div className="space-y-2.5">
                    <h4 className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">일반 설정</h4>
                    <button onClick={() => setIsProfileModalOpen(true)} className={`w-full p-4 rounded-2xl flex items-center justify-between ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}><span className={`font-medium text-[12px] ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>봇 프로필 관리</span><Settings size={16} className="text-gray-400" /></button>
                    <button onClick={() => setIsCategoryModalOpen(true)} className={`w-full p-4 rounded-2xl flex items-center justify-between ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}><span className={`font-medium text-[12px] ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>지출 카테고리 설정</span><List size={16} className="text-gray-400" /></button>
                  </div>
                  <div className="space-y-2.5">
                    <h4 className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">데이터 관리</h4>
                    <div className="flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={exportData} className={`p-4 rounded-2xl flex flex-col gap-2 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                          <Download size={18} className="text-green-500" />
                          <span className={`font-medium text-[11px] ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>JSON 백업</span>
                        </button>
                        <button onClick={exportToExcel} className={`p-4 rounded-2xl flex flex-col gap-2 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                          <FileSpreadsheet size={18} className="text-blue-500" />
                          <span className={`font-medium text-[11px] ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>엑셀 내보내기</span>
                        </button>
                      </div>
                      <button onClick={() => importFileInputRef.current?.click()} className={`w-full p-4 rounded-2xl flex items-center justify-center gap-3 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                        <FolderInput size={18} className="text-purple-500" />
                        <span className={`font-medium text-[11px] ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>백업 파일 불러오기 (.json / .xlsx)</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
        {activeTab === 'chat' && (
          <div className={`p-3 border-t shrink-0 ${isDark ? 'bg-[#1E1E1E] border-white/5' : 'bg-white border-gray-100'}`}>
            <input type="file" ref={importFileInputRef} onChange={handleImportFileChange} accept=".json,.xlsx,.xls,.csv" className="hidden" />
            <input type="file" ref={transactionFileInputRef} onChange={handleTransactionFileChange} accept="image/*" className="hidden" />
            {(pendingImage || isMemoOpen) && (
              <div className="mb-2 px-2 flex flex-col gap-2">
                {pendingImage && (
                  <div className="relative inline-block self-start">
                    <img src={pendingImage} className="w-14 h-14 object-cover rounded-xl border-2 border-white/20 shadow-md" />
                    <button onClick={() => setPendingImage(null)} className="absolute -top-1.5 -right-1.5 bg-gray-900 text-white rounded-full p-0.5"><X size={8} /></button>
                  </div>
                )}
                {isMemoOpen && (
                  <div className={`relative flex items-start rounded-xl p-2 border transition-all ${isDark ? 'bg-white/5 border-yellow-400/30' : 'bg-gray-50 border-yellow-200'}`}>
                    <FileText size={14} className="text-yellow-500 mr-2 flex-shrink-0 mt-2" />
                    <textarea ref={memoTextareaRef} value={pendingMemo} onChange={e => setPendingMemo(e.target.value)} placeholder="추가 메모를 입력하세요..." className={`bg-transparent flex-1 text-[11px] font-medium outline-none resize-none py-1.5 min-h-[40px] max-h-[120px] overflow-y-auto leading-relaxed ${isDark ? 'text-white' : 'text-gray-800'}`} autoFocus />
                    <button onClick={() => { setPendingMemo(''); setIsMemoOpen(false); }} className="ml-2 mt-1 p-1 hover:bg-red-50 hover:text-red-500 rounded-full text-gray-400 transition-colors"><X size={14} /></button>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-end gap-2 px-1 pb-1">
              <div className="flex gap-1.5 mb-1.5 flex-shrink-0">
                <button 
                  onClick={() => setIsBotMode(!isBotMode)} 
                  className={`p-1 transition-all rounded-full ${isBotMode ? 'text-yellow-500 bg-yellow-400/10 scale-110' : 'text-gray-400 hover:text-gray-600'}`}
                  title="왼쪽(봇)으로 전송하기"
                >
                  <Bot size={20} />
                </button>
                <button onClick={() => transactionFileInputRef.current?.click()} className="text-gray-400 hover:text-gray-600 p-1" title="사진 내역 추가"><Camera size={20} /></button>
              </div>
              <div className={`flex-1 rounded-2xl flex items-center px-3 py-1 focus-within:ring-2 ring-yellow-400/50 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                <textarea 
                  ref={textareaRef} 
                  value={inputValue} 
                  onChange={e => setInputValue(e.target.value)} 
                  onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} 
                  placeholder={isAnalyzing ? "봇이 분석하는 중..." : (isBotMode ? "정리할 내용을 입력하세요 (왼쪽으로 전송)" : "마트 10,000 하나체크")} 
                  disabled={isAnalyzing}
                  className={`bg-transparent flex-1 text-[12px] outline-none font-medium py-2 resize-none max-h-[120px] leading-relaxed scrollbar-hide [scrollbar-width:none] [ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${isDark ? 'text-white placeholder:text-gray-600' : 'text-gray-800 placeholder:text-gray-400'}`} 
                  rows={1} 
                />
              </div>
              <button 
                onClick={handleSend} 
                disabled={!isSendEnabled} 
                className={`w-9 h-9 mb-0.5 rounded-[12px] flex-shrink-0 flex items-center justify-center transition-all 
                  ${isSendEnabled 
                    ? 'bg-[#FAE100] text-gray-900 scale-105 shadow-md active:scale-95' 
                    : isDark ? 'bg-white/5 text-white/10' : 'bg-gray-100 text-gray-300'
                  }`}
              >
                {isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} fill={isSendEnabled ? "currentColor" : "none"} />}
              </button>
            </div>
          </div>
        )}
        <nav className={`flex items-center justify-around pb-6 sm:pb-8 pt-2.5 shrink-0 border-t w-full ${isDark ? 'bg-[#1E1E1E] border-white/5' : 'bg-white border-gray-100'}`}>
          <button onClick={() => setActiveTab('friends')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'friends' ? (isDark ? 'text-yellow-400' : 'text-gray-900') : 'text-gray-500'}`}><User size={20} fill={activeTab === 'friends' ? "currentColor" : "none"} /><span className="text-[8.5px] font-medium">친구</span></button>
          <button onClick={() => setActiveTab('chat')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'chat' ? (isDark ? 'text-yellow-400' : 'text-gray-900') : 'text-gray-500'}`}><MessageSquare size={20} fill={activeTab === 'chat' ? "currentColor" : "none"} /><span className="text-[8.5px] font-medium">채팅</span></button>
          <button onClick={() => setActiveTab('stats')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'stats' ? (isDark ? 'text-yellow-400' : 'text-gray-900') : 'text-gray-500'}`}><BarChart2 size={20} fill={activeTab === 'stats' ? "currentColor" : "none"} /><span className="text-[8.5px] font-medium">분석</span></button>
          <button onClick={() => setActiveTab('more')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'more' ? (isDark ? 'text-yellow-400' : 'text-gray-900') : 'text-gray-500'}`}><MoreHorizontal size={20} /><span className="text-[8.5px] font-medium">더보기</span></button>
        </nav>
        {isProfileModalOpen && <ProfileSettingsModal profile={botProfile} onClose={() => setIsProfileModalOpen(false)} onSave={setBotProfile} />}
        {isCategoryModalOpen && <CategorySettingsModal categories={categories} onSave={setCategories} onClose={() => setIsCategoryModalOpen(false)} theme={theme} />}
        {isSearchModalOpen && <SearchModal transactions={transactions} categories={categories} theme={theme} onClose={() => setIsSearchModalOpen(false)} />}
      </div>
    </div>
  );
};

export default App;
