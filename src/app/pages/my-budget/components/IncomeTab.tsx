// src/app/pages/my-budget/components/IncomeTab.tsx

import {
  Button,
  Select,
  NumberInput,
  Checkbox,
  Group,
  List,
  ActionIcon,
  Text,
  TextInput,
  Card,
  Stack,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { IconTrash, IconEdit, IconPlus } from '@tabler/icons-react';
import { useState } from 'react';
import dayjs from 'dayjs';
import { useBudget } from '../useBudget';
import type { Income } from '../useBudget';

const toOrdinal = (num: number | string): string => {
  const n = typeof num === 'string' ? parseInt(num, 10) : num;
  if (isNaN(n)) return String(num);

  const suffix = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return 'the ' + n + (suffix[(v - 20) % 10] || suffix[v] || suffix[0]);
};

export function IncomeTab() {
  const { incomes, addIncome, updateIncome, deleteIncome, accounts } = useBudget();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpened, setFormOpened] = useState(false);

  const form = useForm({
    initialValues: {
      name: '',
      amount: 0,
      frequency: 'weekly' as Income['frequency'],
      day: '',
      secondaryDay: '',
      businessDay: false,
      startDate: new Date(),
      accountId: 'main',
    },
  });

  const handleSubmit = (values: typeof form.values) => {
    const formattedValues = {
      ...values,
      startDate: dayjs(values.startDate).format('YYYY-MM-DD'),
    };

    if (editingId) {
      updateIncome(editingId, formattedValues);
      setEditingId(null);
    } else {
      addIncome(formattedValues);
    }
    form.reset();
    setFormOpened(false);
  };

  const handleEdit = (income: Income) => {
    setEditingId(income.id);
    setFormOpened(true);
    form.setValues({
      name: income.name,
      amount: income.amount,
      frequency: income.frequency,
      day: income.day || '',
      secondaryDay: income.secondaryDay || '',
      businessDay: income.businessDay || false,
      startDate: new Date(income.startDate),
      accountId: income.accountId,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    form.reset();
    setFormOpened(false);
  };

  return (
    <Stack>
      {!formOpened ? (
        <Button leftSection={<IconPlus size={16} />} variant="subtle" onClick={() => setFormOpened(true)}>
          Add Income
        </Button>
      ) : (
        <Card>
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack>
              <TextInput
                label="Income Name"
                {...form.getInputProps('name')}
                placeholder="e.g., Salary, Freelance"
                required
              />
              <NumberInput
                label="Amount"
                {...form.getInputProps('amount')}
                min={0}
                decimalScale={2}
                prefix="$"
                required
              />
              <Select
                label="Account"
                data={accounts.map((acc) => ({ value: acc.id, label: acc.name }))}
                {...form.getInputProps('accountId')}
                required
              />
              <Select
                label="Frequency"
                data={['weekly', 'biweekly', 'monthly', 'semimonthly']}
                {...form.getInputProps('frequency')}
                required
              />
              {['weekly', 'biweekly'].includes(form.values.frequency) && (
                <Select
                  label="Day of Week"
                  data={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']}
                  {...form.getInputProps('day')}
                  required
                />
              )}
              {form.values.frequency === 'monthly' && (
                <NumberInput label="Date (1-31)" {...form.getInputProps('day')} min={1} max={31} required />
              )}
              {form.values.frequency === 'semimonthly' && (
                <Group grow>
                  <NumberInput label="First Date" {...form.getInputProps('day')} min={1} max={31} required />
                  <NumberInput label="Second Date" {...form.getInputProps('secondaryDay')} min={1} max={31} />
                </Group>
              )}
              {['monthly', 'semimonthly'].includes(form.values.frequency) && (
                <Checkbox
                  label="Adjust to prior business day if weekend"
                  {...form.getInputProps('businessDay', { type: 'checkbox' })}
                />
              )}
              <DateInput label="Start Date" {...form.getInputProps('startDate')} required />
              <Group>
                <Button type="submit">{editingId ? 'Update Income' : 'Add Income'}</Button>
                {editingId && (
                  <Button variant="subtle" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                )}
              </Group>
            </Stack>
          </form>
        </Card>
      )}

      {incomes.length > 0 && (
        <Card>
          <Text size="lg" fw={600} mb="md">
            Current Income
          </Text>
          <List spacing="md">
            {incomes.map((inc) => {
              const account = accounts.find((a) => a.id === inc.accountId);

              let dayDescription = '';
              if (inc.day) {
                const isDayNumber = !isNaN(Number(inc.day));
                const formattedDay = isDayNumber ? toOrdinal(inc.day) : `${inc.day}s`;
                const formattedSecondaryDay =
                  inc.secondaryDay && !isNaN(Number(inc.secondaryDay))
                    ? toOrdinal(inc.secondaryDay)
                    : inc.secondaryDay !== undefined && inc.secondaryDay !== ''
                      ? `${inc.secondaryDay}s`
                      : '';
                dayDescription = `on ${formattedDay}${formattedSecondaryDay ? ` & ${formattedSecondaryDay}` : ''}`;
              }

              const description = `$${inc.amount} ${inc.frequency} ${dayDescription}${inc.businessDay ? ' (business day adj.)' : ''}`;

              return (
                <List.Item key={inc.id}>
                  <Group justify="space-between" wrap="nowrap">
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text fw={600}>{inc.name}</Text>
                      <Text size="sm" c="dimmed">
                        {description}
                      </Text>
                      <Text size="sm" c="dimmed">
                        → {account?.name || 'Unknown Account'} (starts {dayjs(inc.startDate).format('MMM D, YYYY')})
                      </Text>
                    </Stack>
                    <Group gap="xs" wrap="nowrap">
                      <ActionIcon color="blue" variant="subtle" onClick={() => handleEdit(inc)}>
                        <IconEdit size={16} />
                      </ActionIcon>
                      <ActionIcon color="red" variant="subtle" onClick={() => deleteIncome(inc.id)}>
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Group>
                </List.Item>
              );
            })}
          </List>
        </Card>
      )}
    </Stack>
  );
}
