// src/app/pages/my-budget/useBudget.ts

import { useLocalStorage } from '@mantine/hooks';
import dayjs from 'dayjs';
import type { Income, Expense, Savings, ChartDataPoint } from './types';
import { useAccounts } from './useAccounts';
import { getAllTransactions, buildDailyBalances } from './utils/transactionBuilder';
import { getAnnualOccurrences } from './utils/dateCalculations';

export function useBudget() {
  const { accounts, addAccount, updateAccount, deleteAccount, getAccount } = useAccounts();

  const [incomes, setIncomes] = useLocalStorage<Income[]>({
    key: 'budget-incomes',
    defaultValue: [],
  });

  const [expenses, setExpenses] = useLocalStorage<Expense[]>({
    key: 'budget-expenses',
    defaultValue: [],
  });

  const [savings, setSavings] = useLocalStorage<Savings[]>({
    key: 'budget-savings',
    defaultValue: [],
  });

  const addIncome = (income: Omit<Income, 'id'>) => {
    setIncomes([...incomes, { ...income, id: crypto.randomUUID() }]);
  };

  const updateIncome = (id: string, updates: Partial<Income>) => {
    setIncomes(incomes.map((i) => (i.id === id ? { ...i, ...updates } : i)));
  };

  const deleteIncome = (id: string) => {
    setIncomes(incomes.filter((i) => i.id !== id));
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setExpenses([...expenses, { ...expense, id: crypto.randomUUID() }]);
  };

  const updateExpense = (id: string, updates: Partial<Expense>) => {
    setExpenses(expenses.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  const addSavings = (savingsItem: Omit<Savings, 'id'>) => {
    setSavings([...savings, { ...savingsItem, id: crypto.randomUUID() }]);
  };

  const updateSavings = (id: string, updates: Partial<Savings>) => {
    setSavings(savings.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  const deleteSavings = (id: string) => {
    setSavings(savings.filter((s) => s.id !== id));
  };

  const annualIncome = incomes.reduce((sum, i) => sum + i.amount * getAnnualOccurrences(i.frequency), 0);
  const annualExpenses = expenses
    .filter((e) => e.recurring)
    .reduce((sum, e) => sum + e.amount * getAnnualOccurrences(e.frequency, e.x), 0);
  const annualSurplus = annualIncome - annualExpenses;

  const calculateProjections = (monthsAhead: number = 12) => {
    if (accounts.length === 0) return { dailyBalances: [], chartData: [] };

    const startDate = dayjs();
    const endDate = startDate.add(monthsAhead, 'month');

    const allTransactions = getAllTransactions(incomes, expenses, savings, startDate, endDate);

    const funds = savings.filter((s) => s.isFund);

    const dailyBalances = buildDailyBalances(accounts, allTransactions, startDate, endDate, savings);

    const chartData: ChartDataPoint[] = dailyBalances.map((day) => {
      const dataPoint: ChartDataPoint = { date: day.date };
      accounts.forEach((account) => {
        dataPoint[account.name] = Math.round((day.balances[account.id] || 0) * 100) / 100;
      });
      funds.forEach((fund) => {
        dataPoint[fund.name] = Math.round((day.fundBalances[fund.id] || 0) * 100) / 100;
      });
      return dataPoint;
    });

    return { dailyBalances, chartData, transactions: allTransactions };
  };

  const funds = savings.filter((s) => s.isFund);
  const chartSeries = [
    ...accounts.map((account, i) => ({
      name: account.name,
      label: account.name,
      color: account.color || `blue.${(i % 9) + 1}`,
    })),
    ...funds.map((fund, i) => ({
      name: fund.name,
      label: fund.name,
      color: fund.color || `violet.${(i % 9) + 1}`,
    })),
  ];

  const projections = calculateProjections();

  return {
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    getAccount,

    incomes,
    addIncome,
    updateIncome,
    deleteIncome,

    expenses,
    addExpense,
    updateExpense,
    deleteExpense,

    savings,
    addSavings,
    updateSavings,
    deleteSavings,

    annualIncome,
    annualExpenses,
    annualSurplus,

    projectionData: projections.chartData,
    dailyBalances: projections.dailyBalances,
    transactions: projections.transactions,
    chartSeries,
  };
}

export type { Income, Expense, Savings, Account } from './types';
