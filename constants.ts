
import { Transaction, FixedExpense, FriendAccount, BotProfile } from './types';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'expense', category: '식비', paymentMethod: '하나체크', title: '스타벅스 강남점', amount: 5500, date: '2026-01-01', time: '오후 2:20' },
  { id: '2', type: 'income', category: '수입', paymentMethod: '계좌이체', title: '1월 급여', amount: 3500000, date: '2026-01-01', time: '오전 9:00' },
];

export const INITIAL_FIXED_EXPENSES: FixedExpense[] = [
  { id: 'f1', title: '우리은행 소원적금', amount: 500000, day: 5, paymentMethod: '우리은행' },
  { id: 'f2', title: '삼연일정 개인적금', amount: 30000, day: 6, paymentMethod: '카카오뱅크' },
  { id: 'f3', title: 'MG+S 신용카드 결제일', amount: 0, day: 13, paymentMethod: '새마을금고' },
  { id: 'f4', title: 'K패스 교통비 결제일', amount: 0, day: 13, paymentMethod: '케이뱅크' },
  { id: 'f5', title: '삼성생명보험', amount: 30492, day: 15, paymentMethod: '하나은행' },
  { id: 'f6', title: 'KB 운전자보험', amount: 17500, day: 15, paymentMethod: '하나은행' },
  { id: 'f7', title: '유튜브 프리미엄 아마존', amount: 7000, day: 20, paymentMethod: '카드결제' },
  { id: 'f8', title: '통신비', amount: 8910, day: 24, paymentMethod: '하나은행' },
];

export const INITIAL_FRIENDS: FriendAccount[] = [
  { id: 'a1', name: 'ok 저축은행', amount: 29779052, avatarColor: 'bg-[#A0CDE1]' },
  { id: 'a2', name: '하나은행 잔액', amount: 9222, avatarColor: 'bg-[#A0CDE1]' },
];

export const DEFAULT_BOT_PROFILE: BotProfile = {
  name: '남예준',
  status: '무엇이든 물어보세요! 💬',
  avatar: 'https://t1.daumcdn.net/cafeattach/1ZbAz/859b056e94e0f77484400d0a3707e34f2f55d96f'
};

export const CATEGORIES = ['식비', '교통', '쇼핑', '의료', '주거', '교육', '여가', '기타', '수입'];

export const PAYMENT_METHODS = ['하나체크', '하나신용', '계좌이체', '현금', '카카오페이', '네이버페이', '우리은행', '카카오뱅크', '새마을금고', '케이뱅크', '하나은행', '카드결제'];

export const INCOME_KEYWORDS = ['입금', '수입', '급여', '월급', '수익', '알바비'];
