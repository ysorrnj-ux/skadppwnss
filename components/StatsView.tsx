
import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Transaction, Theme } from '../types';
import { formatCurrency } from '../utils/parser';
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Activity, CreditCard, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  theme: Theme;
}

export const StatsView: React.FC<Props> = ({ transactions, theme }) => {
  const isDark = theme === 'dark';
  
  // 현재 날짜 기준 초기 월 설정 (YYYY-MM)
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // 거래 내역에서 존재하는 모든 유니크한 월 추출
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach(t => months.add(t.date.slice(0, 7)));
    
    // 현재 월이 목록에 없으면 추가
    const nowMonth = new Date().toISOString().slice(0, 7);
    months.add(nowMonth);
    
    return Array.from(months).sort().reverse(); // 최신순
  }, [transactions]);

  // 선택된 월의 데이터만 필터링
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => t.date.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const expenseTransactions = filteredTransactions.filter(t => t.type === 'expense');
  const incomeTransactions = filteredTransactions.filter(t => t.type === 'income');
  
  // Ensure types are strictly numbers for arithmetic operations
  const totalExpense = expenseTransactions.reduce((acc: number, curr) => acc + (curr.amount || 0), 0);
  const totalIncome = incomeTransactions.reduce((acc: number, curr) => acc + (curr.amount || 0), 0);
  const balance = totalIncome - totalExpense;

  // 1. 카테고리별 지출 데이터
  const categoryChartData = useMemo(() => {
    const raw = expenseTransactions.reduce((acc: Record<string, number>, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {});
    // Explicitly cast Object.entries to ensure 'value' is treated as a number
    return (Object.entries(raw) as [string, number][])
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenseTransactions]);

  // 2. 결제수단별 지출 데이터
  const paymentChartData = useMemo(() => {
    const raw = expenseTransactions.reduce((acc: Record<string, number>, curr) => {
      const method = curr.paymentMethod || '미지정';
      acc[method] = (acc[method] || 0) + curr.amount;
      return acc;
    }, {});
    // Explicitly cast Object.entries to ensure 'value' is treated as a number
    return (Object.entries(raw) as [string, number][])
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenseTransactions]);

  const COLORS = isDark 
    ? ['#FAE100', '#FFB703', '#FB8500', '#219EBC', '#8ECAE6', '#E5E5E5']
    : ['#FAE100', '#FCA311', '#3B82F6', '#14213D', '#A2D2FF', '#CDB4DB'];

  const cardClass = `p-4 rounded-3xl shadow-sm border transition-all ${isDark ? 'bg-[#2A2A2A] border-white/5 text-white' : 'bg-white border-gray-100 text-gray-800'}`;

  const changeMonth = (direction: 'prev' | 'next') => {
    const parts = selectedMonth.split('-');
    const year = parseInt(parts[0] || '0', 10);
    const month = parseInt(parts[1] || '0', 10);
    const date = new Date(year, month - 1);
    if (direction === 'prev') date.setMonth(date.getMonth() - 1);
    else date.setMonth(date.getMonth() + 1);
    
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  return (
    <div className={`flex-1 overflow-y-auto p-4 space-y-5 transition-colors duration-300 ${isDark ? 'bg-[#1E1E1E]' : 'bg-gray-50'}`}>
      
      {/* 월 선택 내비게이션 */}
      <div className={`flex items-center justify-between p-2 rounded-2xl ${isDark ? 'bg-white/5' : 'bg-white shadow-sm border border-gray-100'}`}>
        <button 
          onClick={() => changeMonth('prev')}
          className={`p-2 rounded-xl transition-colors ${isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-yellow-500" />
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className={`bg-transparent text-[14px] font-medium outline-none cursor-pointer ${isDark ? 'text-white' : 'text-gray-800'}`}
          >
            {availableMonths.map(m => (
              <option key={m} value={m} className={isDark ? 'bg-[#2A2A2A]' : 'bg-white'}>
                {m.split('-')[0]}년 {m.split('-')[1]}월
              </option>
            ))}
          </select>
        </div>

        <button 
          onClick={() => changeMonth('next')}
          className={`p-2 rounded-xl transition-colors ${isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* 요약 카드 섹션 */}
      <div className="space-y-3">
        <div className={`p-6 rounded-[32px] shadow-lg relative overflow-hidden ${isDark ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/10 border border-white/5' : 'bg-white border-gray-100'}`}>
          <div className="relative z-10">
            <span className={`text-[10px] font-medium uppercase tracking-wider ${isDark ? 'text-yellow-400/60' : 'text-gray-400'}`}>
              {selectedMonth.split('-')[1]}월 자산 흐름
            </span>
            <div className="flex items-baseline gap-1 mt-1">
               <h2 className={`text-2xl font-medium tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>
                 {balance >= 0 ? '+' : ''}{formatCurrency(balance)}
               </h2>
            </div>
            <div className="flex gap-6 mt-4">
              <div className="flex flex-col">
                <span className="text-[9px] font-medium text-blue-500 flex items-center gap-0.5"><ArrowUpRight size={10} /> 이번 달 수입</span>
                <span className="text-[13px] font-medium tracking-tight">{formatCurrency(totalIncome)}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-medium text-red-500 flex items-center gap-0.5"><ArrowDownLeft size={10} /> 이번 달 지출</span>
                <span className="text-[13px] font-medium tracking-tight">{formatCurrency(totalExpense)}</span>
              </div>
            </div>
          </div>
          <Activity size={90} className={`absolute -right-6 -bottom-6 opacity-5 rotate-12 ${isDark ? 'text-white' : 'text-gray-900'}`} />
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center opacity-30 text-center gap-3">
          <Calendar size={48} strokeWidth={1} />
          <p className="text-[12px] font-medium">이 달의 내역이 없습니다.</p>
        </div>
      ) : (
        <>
          {/* 결제수단별 지출 */}
          {paymentChartData.length > 0 && (
            <div className={cardClass}>
              <h3 className="text-[11px] font-medium mb-4 flex items-center gap-1.5 uppercase tracking-tight">
                  <CreditCard size={14} className="text-blue-500" />
                  결제수단별 지출
              </h3>
              <div className="h-[180px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paymentChartData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      fontSize={10} 
                      width={75}
                      tickLine={false} 
                      axisLine={false} 
                      tick={{fill: isDark ? '#AAA' : '#666', fontWeight: 500}} 
                    />
                    <Tooltip 
                      cursor={{fill: 'transparent'}}
                      contentStyle={{ 
                          backgroundColor: isDark ? '#2A2A2A' : '#FFFFFF', 
                          borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#EEE',
                          color: isDark ? '#FFF' : '#333',
                          fontSize: '10px',
                          borderRadius: '16px',
                          border: 'none',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }} 
                      formatter={(value: number) => [formatCurrency(value), '지출']}
                    />
                    <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={20}>
                      {paymentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2">
                  {paymentChartData.map((item, idx) => (
                      <div key={item.name} className="flex items-center justify-between text-[10px] font-medium">
                          <div className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                              <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>{item.name}</span>
                          </div>
                          <span className={isDark ? 'text-gray-200' : 'text-gray-800'}>{formatCurrency(item.value)}</span>
                      </div>
                  ))}
              </div>
            </div>
          )}

          {/* 항목별 지출 비중 */}
          {categoryChartData.length > 0 && (
            <div className={cardClass}>
              <h3 className="text-[11px] font-medium mb-4 flex items-center gap-1.5 uppercase tracking-tight">
                  <TrendingUp size={14} className="text-yellow-500" />
                  항목별 지출 비중
              </h3>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={8}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                          backgroundColor: isDark ? '#2A2A2A' : '#FFFFFF', 
                          borderColor: 'transparent',
                          color: isDark ? '#FFF' : '#333',
                          fontSize: '10px',
                          borderRadius: '16px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }} 
                      formatter={(value: number) => formatCurrency(value)} 
                    />
                    <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '9px', fontWeight: 500 }}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* 상세 지출 리스트 */}
          <div className="space-y-2 pb-10">
            <h3 className={`text-[10px] font-medium px-1 uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>지출 상세 통계</h3>
            {categoryChartData.map((item, idx) => (
                <div key={item.name} className={`${cardClass} flex items-center justify-between p-3.5 border hover:scale-[1.01] active:scale-100 cursor-default transition-transform`}>
                    <div className="flex items-center gap-3">
                        <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        <span className="text-[12px] font-medium">{item.name}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[12px] font-medium">{formatCurrency(item.value)}</span>
                        <span className={`text-[8.5px] font-medium px-1.5 py-0.5 rounded-md mt-1 ${isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>
                            {((item.value / (totalExpense || 1)) * 100).toFixed(1)}%
                        </span>
                    </div>
                </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
