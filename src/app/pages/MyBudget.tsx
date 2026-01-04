// src/app/pages/MyBudget.tsx

import { Title, Tabs } from '@mantine/core';
import { useState } from 'react';
import { IncomeTab } from './my-budget/components/IncomeTab';
import { ExpenseTab } from './my-budget/components/ExpenseTab';
import { SavingsFundsTab } from './my-budget/components/SavingsFundsTab';
import { AccountsTab } from './my-budget/components/AccountsTab';
import { ProjectionChart } from './my-budget/components/ProjectionChart';
import { useBudget } from './my-budget/useBudget';

export default function MyBudget() {
  const [activeTab, setActiveTab] = useState<string | null>('accounts');
  const { accounts, addAccount, updateAccount, deleteAccount } = useBudget();

  return (
    <div>
      <Title order={1} mb="xl">
        My Budget
      </Title>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Tab value="accounts">Accounts</Tabs.Tab>
          <Tabs.Tab value="incomes">Incomes</Tabs.Tab>
          <Tabs.Tab value="expenses">Expenses</Tabs.Tab>
          <Tabs.Tab value="savings">Savings & Funds</Tabs.Tab>
          <Tabs.Tab value="projections">Projections</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="accounts" pt="xl">
          <AccountsTab
            accounts={accounts}
            onAddAccount={addAccount}
            onUpdateAccount={updateAccount}
            onDeleteAccount={deleteAccount}
          />
        </Tabs.Panel>

        <Tabs.Panel value="incomes" pt="xl">
          <IncomeTab />
        </Tabs.Panel>

        <Tabs.Panel value="expenses" pt="xl">
          <ExpenseTab />
        </Tabs.Panel>

        <Tabs.Panel value="savings" pt="xl">
          <SavingsFundsTab />
        </Tabs.Panel>

        <Tabs.Panel value="projections" pt="xl">
          <ProjectionChart />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
