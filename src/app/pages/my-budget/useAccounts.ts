// src/app/pages/my-budget/useAccounts.ts

import { useLocalStorage } from '@mantine/hooks';
import type { Account } from './types';

const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: 'checking',
    name: 'Checking Account',
    startingBalance: 0,
    color: 'blue.6',
  },
  {
    id: 'savings',
    name: 'Savings Account',
    startingBalance: 0,
    color: 'green.6',
  },
];

export function useAccounts() {
  const [accounts, setAccounts] = useLocalStorage<Account[]>({
    key: 'budget-accounts',
    defaultValue: DEFAULT_ACCOUNTS,
  });

  const addAccount = (account: Omit<Account, 'id'>) => {
    setAccounts([...accounts, { ...account, id: crypto.randomUUID() }]);
  };

  const updateAccount = (id: string, updates: Partial<Account>) => {
    setAccounts(accounts.map((acc) => (acc.id === id ? { ...acc, ...updates } : acc)));
  };

  const deleteAccount = (id: string) => {
    if (id === 'main' || id === 'savings') {
      throw new Error('Cannot delete default accounts');
    }
    setAccounts(accounts.filter((acc) => acc.id !== id));
  };

  const getAccount = (id: string) => {
    return accounts.find((acc) => acc.id === id);
  };

  return {
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    getAccount,
  };
}
