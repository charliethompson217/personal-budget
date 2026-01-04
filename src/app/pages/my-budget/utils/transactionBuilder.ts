// src/app/pages/my-budget/utils/transactionBuilder.ts

import dayjs from 'dayjs';
import type { Income, Expense, Transaction, DailyBalance, Account, Savings } from '../types';
import { getRecurringDates, getAnnualOccurrences } from './dateCalculations';

export function generateIncomeTransactions(
  incomes: Income[],
  startDate: dayjs.Dayjs,
  endDate: dayjs.Dayjs,
): Transaction[] {
  const transactions: Transaction[] = [];

  const validIncomes = incomes.filter((income) => {
    if (!income.startDate) {
      console.warn('Income missing startDate:', income);
      return false;
    }
    if (!income.accountId) {
      console.warn('Income missing accountId:', income);
      return false;
    }
    return true;
  });

  validIncomes.forEach((income) => {
    const dates = getRecurringDates(income.frequency, income.startDate, startDate, endDate, {
      day: income.day,
      secondaryDay: income.secondaryDay,
      businessDay: income.businessDay,
    });

    dates.forEach((date) => {
      transactions.push({
        date: date.format('YYYY-MM-DD'),
        amount: income.amount,
        type: 'income',
        name: income.name,
        accountId: income.accountId,
        sourceId: income.id,
      });
    });
  });

  return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

export function generateExpenseTransactions(
  expenses: Expense[],
  startDate: dayjs.Dayjs,
  endDate: dayjs.Dayjs,
): Transaction[] {
  const transactions: Transaction[] = [];

  const validExpenses = expenses.filter((expense) => {
    if (!expense.startDate) {
      console.warn('Expense missing startDate:', expense);
      return false;
    }
    if (!expense.accountId) {
      console.warn('Expense missing accountId:', expense);
      return false;
    }
    return true;
  });

  validExpenses.forEach((expense) => {
    if (!expense.recurring) {
      const expenseDate = dayjs(expense.startDate);
      if (expenseDate.isSameOrAfter(startDate) && expenseDate.isSameOrBefore(endDate)) {
        transactions.push({
          date: expenseDate.format('YYYY-MM-DD'),
          amount: -expense.amount,
          type: 'expense',
          name: expense.name,
          accountId: expense.accountId,
          sourceId: expense.id,
        });
      }
      return;
    }

    let effectiveEndDate = endDate;
    if (expense.endDate && !expense.noEndDate) {
      const expenseEndDate = dayjs(expense.endDate);
      effectiveEndDate = expenseEndDate.isBefore(endDate) ? expenseEndDate : endDate;
    }

    const dates = getRecurringDates(expense.frequency, expense.startDate, startDate, effectiveEndDate, {
      day: expense.day,
      secondaryDay: expense.secondaryDay,
      businessDay: expense.businessDay,
      x: expense.x,
    });

    dates.forEach((date) => {
      transactions.push({
        date: date.format('YYYY-MM-DD'),
        amount: -expense.amount,
        type: 'expense',
        name: expense.name,
        accountId: expense.accountId,
        sourceId: expense.id,
      });
    });
  });

  return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

export function generateSavingsTransactions(
  savingsRecords: Savings[],
  incomes: Income[],
  expenses: Expense[],
  startDate: dayjs.Dayjs,
  endDate: dayjs.Dayjs,
): Transaction[] {
  const transactions: Transaction[] = [];

  const annualIncome = incomes.reduce((sum, i) => sum + i.amount * getAnnualOccurrences(i.frequency), 0);
  const annualExpenses = expenses
    .filter((e) => e.recurring)
    .reduce((sum, e) => sum + e.amount * getAnnualOccurrences(e.frequency, e.x), 0);
  const annualSurplus = Math.max(annualIncome - annualExpenses, 0);

  let primaryIncome: Income | null = null;
  if (incomes.length > 0) {
    primaryIncome = incomes.reduce((max, curr) => (curr.amount > max.amount ? curr : max));
  }

  savingsRecords.forEach((savingsRecord) => {
    if (savingsRecord.value === 0 && !savingsRecord.goalBased) return;

    const sourceAccountId = savingsRecord.sourceAccountId || 'main';
    const targetAccountId = savingsRecord.isFund ? savingsRecord.id : savingsRecord.accountId;

    if (savingsRecord.goalBased && savingsRecord.goalAmount && savingsRecord.goalDate) {
      if (!primaryIncome) return;

      const goalDate = dayjs(savingsRecord.goalDate);

      const payDatesUntilGoal = getRecurringDates(
        primaryIncome.frequency,
        primaryIncome.startDate,
        startDate,
        goalDate.isBefore(endDate) ? goalDate : endDate,
        {
          day: primaryIncome.day,
          secondaryDay: primaryIncome.secondaryDay,
          businessDay: primaryIncome.businessDay,
        },
      );

      if (payDatesUntilGoal.length === 0) return;

      const savingsPerPay = savingsRecord.goalAmount / payDatesUntilGoal.length;

      const effectiveEndDate = savingsRecord.endsWhenGoalReached
        ? goalDate.isBefore(endDate)
          ? goalDate
          : endDate
        : endDate;

      const payDates = getRecurringDates(
        primaryIncome.frequency,
        primaryIncome.startDate,
        startDate,
        effectiveEndDate,
        {
          day: primaryIncome.day,
          secondaryDay: primaryIncome.secondaryDay,
          businessDay: primaryIncome.businessDay,
        },
      );

      let totalSaved = 0;
      payDates.forEach((date) => {
        if (savingsRecord.endsWhenGoalReached && totalSaved >= savingsRecord.goalAmount!) {
          return;
        }

        let amount = savingsPerPay;
        if (savingsRecord.endsWhenGoalReached && totalSaved + amount > savingsRecord.goalAmount!) {
          amount = savingsRecord.goalAmount! - totalSaved;
        }

        totalSaved += amount;

        transactions.push({
          date: date.format('YYYY-MM-DD'),
          amount: -amount,
          type: 'savings',
          name: `${savingsRecord.name} (out)`,
          accountId: sourceAccountId,
          sourceId: savingsRecord.id,
        });
        transactions.push({
          date: date.format('YYYY-MM-DD'),
          amount: amount,
          type: 'savings',
          name: `${savingsRecord.name} (in)`,
          accountId: targetAccountId,
          sourceId: savingsRecord.id,
        });
      });
    } else if (savingsRecord.type === 'percentage') {
      if (!primaryIncome) return;

      const numPayperiods = getAnnualOccurrences(primaryIncome.frequency);
      const savingsPerPay = (annualSurplus / numPayperiods) * (savingsRecord.value / 100);

      const dates = getRecurringDates(primaryIncome.frequency, primaryIncome.startDate, startDate, endDate, {
        day: primaryIncome.day,
        secondaryDay: primaryIncome.secondaryDay,
        businessDay: primaryIncome.businessDay,
      });

      dates.forEach((date) => {
        transactions.push({
          date: date.format('YYYY-MM-DD'),
          amount: -savingsPerPay,
          type: 'savings',
          name: `${savingsRecord.name} (out)`,
          accountId: sourceAccountId,
          sourceId: savingsRecord.id,
        });
        transactions.push({
          date: date.format('YYYY-MM-DD'),
          amount: savingsPerPay,
          type: 'savings',
          name: `${savingsRecord.name} (in)`,
          accountId: targetAccountId,
          sourceId: savingsRecord.id,
        });
      });
    } else {
      const dates = getRecurringDates(savingsRecord.frequency!, startDate.format('YYYY-MM-DD'), startDate, endDate, {
        day: savingsRecord.day,
        secondaryDay: savingsRecord.secondaryDay,
        businessDay: savingsRecord.businessDay,
      });

      dates.forEach((date) => {
        transactions.push({
          date: date.format('YYYY-MM-DD'),
          amount: -savingsRecord.value,
          type: 'savings',
          name: `${savingsRecord.name} (out)`,
          accountId: sourceAccountId,
          sourceId: savingsRecord.id,
        });
        transactions.push({
          date: date.format('YYYY-MM-DD'),
          amount: savingsRecord.value,
          type: 'savings',
          name: `${savingsRecord.name} (in)`,
          accountId: targetAccountId,
          sourceId: savingsRecord.id,
        });
      });
    }
  });

  return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

export function buildDailyBalances(
  accounts: Account[],
  allTransactions: Transaction[],
  startDate: dayjs.Dayjs,
  endDate: dayjs.Dayjs,
  funds: Savings[] = [],
): DailyBalance[] {
  const dailyBalances: DailyBalance[] = [];

  const currentBalances: Record<string, number> = {};
  accounts.forEach((account) => {
    currentBalances[account.id] = account.startingBalance;
  });

  const currentFundBalances: Record<string, number> = {};
  funds.forEach((fund) => {
    if (fund.isFund) {
      currentFundBalances[fund.id] = 0;
    }
  });

  const transactionsByDate: Record<string, Transaction[]> = {};
  allTransactions.forEach((txn) => {
    if (!transactionsByDate[txn.date]) {
      transactionsByDate[txn.date] = [];
    }
    transactionsByDate[txn.date].push(txn);
  });

  let current = startDate;
  while (current.isSameOrBefore(endDate)) {
    const dateStr = current.format('YYYY-MM-DD');
    const dayTransactions = transactionsByDate[dateStr] || [];

    dayTransactions.forEach((txn) => {
      const isFundTransaction = funds.some((f) => f.isFund && f.id === txn.accountId);

      if (isFundTransaction) {
        currentFundBalances[txn.accountId] = (currentFundBalances[txn.accountId] || 0) + txn.amount;
      } else {
        currentBalances[txn.accountId] = (currentBalances[txn.accountId] || 0) + txn.amount;
      }
    });

    dailyBalances.push({
      date: dateStr,
      balances: { ...currentBalances },
      fundBalances: { ...currentFundBalances },
      transactions: dayTransactions,
    });

    current = current.add(1, 'day');
  }

  return dailyBalances;
}

export function getAllTransactions(
  incomes: Income[],
  expenses: Expense[],
  savingsRecords: Savings[],
  startDate: dayjs.Dayjs,
  endDate: dayjs.Dayjs,
): Transaction[] {
  const incomeTransactions = generateIncomeTransactions(incomes, startDate, endDate);
  const expenseTransactions = generateExpenseTransactions(expenses, startDate, endDate);
  const savingsTransactions = generateSavingsTransactions(savingsRecords, incomes, expenses, startDate, endDate);

  return [...incomeTransactions, ...expenseTransactions, ...savingsTransactions].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
}
