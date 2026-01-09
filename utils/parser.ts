
import { Transaction, TransactionType } from '../types';
import { INCOME_KEYWORDS, CATEGORIES, PAYMENT_METHODS } from '../constants';

export const parseChatInput = (text: string, currentCategories: string[] = CATEGORIES): Partial<Transaction> => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l !== '');
  if (lines.length === 0) return {};

  const mainLine = lines[0];
  const memo = lines.slice(1).join('\n').trim();
  
  const parts = mainLine.split(' ').filter(p => p.trim() !== '');
  
  let type: TransactionType = 'expense';
  let amount = 0;
  let title = '';
  let category = '기타';
  let paymentMethod = '';
  let date: string | undefined = undefined;
  let time: string | undefined = undefined;

  const now = new Date();
  const currentYear = now.getFullYear();

  // --- 날짜 파싱 ---
  if (mainLine.includes('어제')) {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    date = d.toISOString().split('T')[0];
  } else if (mainLine.includes('그저께')) {
    const d = new Date();
    d.setDate(d.getDate() - 2);
    date = d.toISOString().split('T')[0];
  } else if (mainLine.includes('오늘')) {
    date = now.toISOString().split('T')[0];
  }

  if (!date) {
    const dateMatch = mainLine.match(/(\d{1,2})[/\-월]\s*(\d{1,2})[일\s]?/);
    if (dateMatch) {
      const month = parseInt(dateMatch[1]);
      const day = parseInt(dateMatch[2]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        date = `${currentYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      }
    }
  }

  // --- 시간 파싱 ---
  const timeMatch = mainLine.match(/(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    let hour = parseInt(timeMatch[1]);
    const min = parseInt(timeMatch[2]);
    time = `${hour >= 12 ? '오후' : '오전'} ${hour > 12 ? hour - 12 : hour}:${String(min).padStart(2, '0')}`;
  } else {
    const korTimeMatch = mainLine.match(/(오전|오후)?\s*(\d{1,2})시\s*(\d{1,2})?분?/);
    if (korTimeMatch) {
      const ampm = korTimeMatch[1];
      let hour = parseInt(korTimeMatch[2]);
      const min = korTimeMatch[3] ? parseInt(korTimeMatch[3]) : 0;
      const ampmLabel = ampm || (hour >= 9 && hour < 12 ? '오전' : '오후');
      time = `${ampmLabel} ${hour}:${String(min).padStart(2, '0')}`;
    }
  }

  // --- 수입/지출 구분 ---
  const isIncome = INCOME_KEYWORDS.some(kw => mainLine.includes(kw));
  if (isIncome) {
    type = 'income';
    category = '수입';
  }

  // --- 금액 파싱 강화 ---
  const filteredNumbers = parts.filter(p => {
    // 날짜나 시간 패턴이 들어있는 파트는 금액 파싱에서 제외
    return /[\d,]+원?$/.test(p) && !p.includes('/') && !p.includes(':') && !p.includes('시') && !p.includes('월');
  });

  if (filteredNumbers.length > 0) {
    const lastNumStr = filteredNumbers[filteredNumbers.length - 1].replace(/[^0-9]/g, '');
    const parsedAmount = parseInt(lastNumStr);
    if (!isNaN(parsedAmount) && parsedAmount < Number.MAX_SAFE_INTEGER) {
      amount = parsedAmount;
    }
  }

  if (mainLine.includes('만')) {
      const manMatch = mainLine.match(/(\d+)만/);
      if (manMatch) amount = parseInt(manMatch[1]) * 10000;
      else if (amount < 1000) amount = amount * 10000;
  }

  // --- 텍스트 분석 (제목 및 카테고리 추출) ---
  const cleanParts = parts.filter(p => 
    !p.includes('/') && 
    !p.includes(':') && 
    !p.includes('시') && 
    !p.includes('원') && 
    !p.match(/^\d+$/) && 
    !INCOME_KEYWORDS.includes(p) &&
    !['어제', '오늘', '그저께'].includes(p)
  );

  // 1. 기존 결제수단 확인
  const foundPayment = PAYMENT_METHODS.find(pm => mainLine.includes(pm));
  if (foundPayment) {
    paymentMethod = foundPayment;
    const idx = cleanParts.indexOf(foundPayment);
    if (idx > -1) cleanParts.splice(idx, 1);
  }

  // 2. 카테고리 추출 로직
  if (!isIncome) {
    const matchedCategory = currentCategories.find(cat => cleanParts.includes(cat));
    if (matchedCategory) {
      category = matchedCategory;
      const idx = cleanParts.indexOf(matchedCategory);
      title = cleanParts.filter((_, i) => i !== idx).join(' ');
    } else if (cleanParts.length >= 2) {
      category = cleanParts[cleanParts.length - 1];
      title = cleanParts.slice(0, -1).join(' ');
    } else {
      title = cleanParts[0] || '미지정 항목';
      category = '기타';
    }
  } else {
    title = cleanParts.join(' ') || '수입 항목';
  }

  return {
    type,
    amount,
    title,
    category,
    paymentMethod: paymentMethod || undefined,
    memo: memo || undefined,
    date,
    time
  };
};

export const formatCurrency = (amount: number): string => {
  // 비정상적인 큰 숫자가 오면 0으로 표시
  const safeAmount = (amount > Number.MAX_SAFE_INTEGER || amount < 0) ? 0 : amount;
  return safeAmount.toLocaleString('ko-KR') + '원';
};

export const compressImage = (base64Str: string, maxWidth = 800, quality = 0.6): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => resolve(base64Str);
  });
};
