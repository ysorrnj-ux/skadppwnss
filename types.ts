
export type TransactionType = 'income' | 'expense';
export type Theme = 'light' | 'dark';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  paymentMethod?: string; // 결제수단 추가
  title: string;
  amount: number;
  date: string;
  time: string;
  image?: string; // Base64 image string
  memo?: string;  // Optional notes/memo
}

export interface FixedExpense {
  id: string;
  title: string;
  amount: number;
  day: number;
  paymentMethod?: string; // 결제수단 필드 추가
}

export interface BotProfile {
  name: string;
  avatar: string; // URL or emoji
  status: string; // 상태 메시지 필드 추가
}

export interface FriendAccount {
  id: string;
  name: string;
  amount: number;
  avatarColor: string;
}

export type ActiveTab = 'friends' | 'chat' | 'stats' | 'more';