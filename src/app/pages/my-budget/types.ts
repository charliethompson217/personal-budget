// src/app/pages/my-budget/types.ts

export interface Account {
  id: string;
  name: string;
  startingBalance: number;
  color?: string;
}

export interface Income {
  id: string;
  name: string;
  amount: number;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'semimonthly';
  day: string;
  secondaryDay?: string;
  businessDay?: boolean;
  startDate: string;
  accountId: string;
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  recurring: boolean;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'semimonthly' | 'every_x_days';
  day?: string;
  secondaryDay?: string;
  businessDay?: boolean;
  x?: number;
  startDate: string;
  endDate?: string;
  noEndDate?: boolean;
  accountId: string;
}

export interface Savings {
  id: string;
  name: string;
  type: 'percentage' | 'fixed' | 'goal';
  value: number;
  frequency?: 'weekly' | 'biweekly' | 'monthly' | 'semimonthly';
  day?: string;
  secondaryDay?: string;
  businessDay?: boolean;
  accountId: string;
  sourceAccountId?: string;
  isFund?: boolean;
  color?: string;
  goalBased?: boolean;
  goalAmount?: number;
  goalDate?: string;
  endsWhenGoalReached?: boolean;
}

export interface Transaction {
  date: string;
  amount: number;
  type: 'income' | 'expense' | 'savings';
  name: string;
  accountId: string;
  sourceId: string;
}

export interface DailyBalance {
  date: string;
  balances: Record<string, number>;
  fundBalances: Record<string, number>;
  transactions: Transaction[];
}

export interface ChartDataPoint {
  date: string;
  [accountName: string]: number | string;
}
