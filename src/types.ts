export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  note: string;
  supportingDocument?: string;
  createdAt: string;
}

export interface BudgetGoal {
  id: string;
  categoryId: string;
  goalAmount: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', icon: 'ShoppingCart' },
  { id: 'travel', name: 'Travel', icon: 'Car' },
  { id: 'dining', name: 'Dining', icon: 'Utensils' },
  { id: 'bills', name: 'Bills', icon: 'Zap' },
  { id: 'shopping', name: 'Shopping', icon: 'ShoppingBag' },
  { id: 'health', name: 'Health', icon: 'HeartPulse' },
  { id: 'entertainment', name: 'Entertainment', icon: 'Gamepad2' },
  { id: 'other', name: 'Other', icon: 'MoreHorizontal' },
];
