// src/app/pages/my-budget/utils/dataValidation.ts

import dayjs from 'dayjs';
import type { Income, Expense, Savings, Account } from '../types';

export function validateIncome(income: unknown): Income | null {
  try {
    if (!income || typeof income !== 'object') {
      return null;
    }

    const inc = income as Record<string, unknown>;

    if (!inc.id || !inc.amount || !inc.frequency || !inc.accountId) {
      return null;
    }

    const startDate = (inc.startDate as string) || dayjs().format('YYYY-MM-DD');
    if (!dayjs(startDate).isValid()) {
      return null;
    }

    return {
      id: inc.id as string,
      name: (inc.name as string) || 'Income',
      amount: Number(inc.amount),
      frequency: inc.frequency as Income['frequency'],
      day: (inc.day as string) || '1',
      secondaryDay: inc.secondaryDay as string | undefined,
      businessDay: (inc.businessDay as boolean) || false,
      startDate,
      accountId: inc.accountId as string,
    };
  } catch (error) {
    console.error('Failed to validate income:', income, error);
    return null;
  }
}

export function validateExpense(expense: unknown): Expense | null {
  try {
    if (!expense || typeof expense !== 'object') {
      return null;
    }

    const exp = expense as Record<string, unknown>;

    if (!exp.id || !exp.name || !exp.amount || !exp.accountId) {
      return null;
    }

    const recurring = exp.recurring !== undefined ? (exp.recurring as boolean) : true;

    if (recurring && !exp.frequency) {
      return null;
    }

    const startDate = (exp.startDate as string) || dayjs().format('YYYY-MM-DD');
    if (!dayjs(startDate).isValid()) {
      return null;
    }

    let endDate = exp.endDate as string | undefined;
    if (endDate && !dayjs(endDate).isValid()) {
      endDate = undefined;
    }

    return {
      id: exp.id as string,
      name: exp.name as string,
      amount: Number(exp.amount),
      recurring,
      frequency: exp.frequency as Expense['frequency'],
      day: exp.day as string | undefined,
      secondaryDay: exp.secondaryDay as string | undefined,
      businessDay: (exp.businessDay as boolean) || false,
      x: exp.x as number | undefined,
      startDate,
      endDate,
      noEndDate: (exp.noEndDate as boolean) || false,
      accountId: exp.accountId as string,
    };
  } catch (error) {
    console.error('Failed to validate expense:', expense, error);
    return null;
  }
}

export function validateSavings(savings: unknown): Savings | null {
  try {
    if (!savings || typeof savings !== 'object') {
      return null;
    }

    const sav = savings as Record<string, unknown>;

    if (!sav.id || !sav.name || !sav.type || sav.value === undefined || !sav.accountId) {
      return null;
    }

    return {
      id: sav.id as string,
      name: sav.name as string,
      type: sav.type as Savings['type'],
      value: Number(sav.value),
      frequency: sav.frequency as Savings['frequency'],
      day: sav.day as string | undefined,
      secondaryDay: sav.secondaryDay as string | undefined,
      businessDay: (sav.businessDay as boolean) || false,
      accountId: sav.accountId as string,
      sourceAccountId: (sav.sourceAccountId as string) || 'main',
    };
  } catch (error) {
    console.error('Failed to validate savings:', savings, error);
    return null;
  }
}

export function validateAccount(account: unknown): Account | null {
  try {
    if (!account || typeof account !== 'object') {
      return null;
    }

    const acc = account as Record<string, unknown>;

    if (!acc.id || !acc.name || acc.startingBalance === undefined) {
      return null;
    }

    return {
      id: acc.id as string,
      name: acc.name as string,
      startingBalance: Number(acc.startingBalance),
      color: acc.color as string | undefined,
    };
  } catch (error) {
    console.error('Failed to validate account:', account, error);
    return null;
  }
}

export function validateIncomes(incomes: unknown[]): Income[] {
  if (!Array.isArray(incomes)) return [];
  return incomes.map(validateIncome).filter((i): i is Income => i !== null);
}

export function validateExpenses(expenses: unknown[]): Expense[] {
  if (!Array.isArray(expenses)) return [];
  return expenses.map(validateExpense).filter((e): e is Expense => e !== null);
}

export function validateSavingsArray(savingsArray: unknown[]): Savings[] {
  if (!Array.isArray(savingsArray)) return [];
  return savingsArray.map(validateSavings).filter((s): s is Savings => s !== null);
}

export function validateAccounts(accounts: unknown[]): Account[] {
  if (!Array.isArray(accounts)) return [];
  return accounts.map(validateAccount).filter((a): a is Account => a !== null);
}
