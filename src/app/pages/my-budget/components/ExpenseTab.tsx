// src/app/pages/my-budget/components/ExpenseTab.tsx

import {
  Button,
  TextInput,
  NumberInput,
  Select,
  Checkbox,
  Group,
  List,
  ActionIcon,
  Text,
  Card,
  Stack,
  Grid,
  Title,
  Center,
  Box,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { IconTrash, IconEdit, IconPlus } from '@tabler/icons-react';
import { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import { PieChart } from '@mantine/charts';
import { useBudget } from '../useBudget';
import type { Expense } from '../useBudget';
import { getRecurringDates } from '../utils/dateCalculations';

const CHART_COLORS = [
  'red.6',
  'blue.6',
  'green.6',
  'yellow.6',
  'purple.6',
  'pink.6',
  'orange.6',
  'teal.6',
  'cyan.6',
  'lime.6',
  'red.4',
  'blue.4',
  'green.4',
  'yellow.4',
  'purple.4',
];

const toOrdinal = (num: number | string): string => {
  const n = typeof num === 'string' ? parseInt(num, 10) : num;
  if (isNaN(n)) return String(num);

  const suffix = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return 'the ' + n + (suffix[(v - 20) % 10] || suffix[v] || suffix[0]);
};

export function ExpenseTab() {
  const { expenses, addExpense, updateExpense, deleteExpense, accounts, incomes } = useBudget();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpened, setFormOpened] = useState(false);

  const pieSize = useMemo(() => {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    return Math.min(vh * 0.3, vw * 0.3);
  }, []);

  const pieChartData = useMemo(() => {
    const startDate = dayjs();
    const endDate = startDate.add(12, 'month');

    let totalIncome = 0;
    incomes.forEach((income) => {
      const dates = getRecurringDates(income.frequency, income.startDate, startDate, endDate, {
        day: income.day,
        secondaryDay: income.secondaryDay,
        businessDay: income.businessDay,
      });
      totalIncome += dates.length * income.amount;
    });

    const expenseData = expenses.map((expense, index) => {
      let expenseTotal = 0;

      if (expense.recurring) {
        const expenseEndDate = expense.endDate ? dayjs(expense.endDate) : endDate;
        const calculationEndDate = expenseEndDate.isBefore(endDate) ? expenseEndDate : endDate;

        const dates = getRecurringDates(expense.frequency!, expense.startDate, startDate, calculationEndDate, {
          day: expense.day,
          secondaryDay: expense.secondaryDay,
          businessDay: expense.businessDay,
          x: expense.x,
        });
        expenseTotal = dates.length * expense.amount;
      } else {
        const expenseDate = dayjs(expense.startDate);
        if (expenseDate.isBetween(startDate, endDate, 'day', '[]')) {
          expenseTotal = expense.amount;
        }
      }

      return {
        name: expense.name,
        value: expenseTotal,
        percentage: totalIncome > 0 ? (expenseTotal / totalIncome) * 100 : 0,
        color: CHART_COLORS[index % CHART_COLORS.length],
      };
    });

    const filteredData = expenseData.filter((item) => item.value > 0);

    const totalExpenses = filteredData.reduce((sum, item) => sum + item.value, 0);
    const remainingIncome = totalIncome - totalExpenses;

    if (remainingIncome > 0) {
      filteredData.push({
        name: 'Remaining Income',
        value: remainingIncome,
        percentage: (remainingIncome / totalIncome) * 100,
        color: 'gray.5',
      });
    }

    return {
      data: filteredData,
      totalIncome,
      totalExpenses,
    };
  }, [expenses, incomes]);

  const form = useForm({
    initialValues: {
      name: '',
      amount: 0,
      recurring: true,
      frequency: 'monthly' as Expense['frequency'],
      day: '',
      secondaryDay: '',
      businessDay: false,
      x: 0,
      startDate: new Date(),
      endDate: null as Date | null,
      noEndDate: true,
      accountId: 'main',
    },
  });

  const handleSubmit = (values: typeof form.values) => {
    const formattedValues = {
      ...values,
      startDate: dayjs(values.startDate).format('YYYY-MM-DD'),
      endDate: values.endDate && !values.noEndDate ? dayjs(values.endDate).format('YYYY-MM-DD') : undefined,
    };

    if (editingId) {
      updateExpense(editingId, formattedValues);
      setEditingId(null);
    } else {
      addExpense(formattedValues);
    }
    form.reset();
    setFormOpened(false);
  };

  const handleEdit = (expense: Expense) => {
    setEditingId(expense.id);
    setFormOpened(true);
    form.setValues({
      name: expense.name,
      amount: expense.amount,
      recurring: expense.recurring,
      frequency: expense.frequency || 'monthly',
      day: expense.day || '',
      secondaryDay: expense.secondaryDay || '',
      businessDay: expense.businessDay || false,
      x: expense.x || 0,
      startDate: new Date(expense.startDate),
      endDate: expense.endDate ? new Date(expense.endDate) : null,
      noEndDate: !expense.endDate,
      accountId: expense.accountId,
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
          Add Expense
        </Button>
      ) : (
        <Card>
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack>
              <TextInput
                label="Expense Name"
                {...form.getInputProps('name')}
                placeholder="e.g., Rent, Utilities"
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
              <Checkbox label="Recurring Expense" {...form.getInputProps('recurring', { type: 'checkbox' })} />
              {form.values.recurring && (
                <>
                  <Select
                    label="Frequency"
                    data={['weekly', 'biweekly', 'monthly', 'semimonthly', 'every_x_days']}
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
                  {form.values.frequency === 'every_x_days' && (
                    <NumberInput label="Every X Days" {...form.getInputProps('x')} min={1} required />
                  )}
                  {['monthly', 'semimonthly'].includes(form.values.frequency) && (
                    <Checkbox
                      label="Adjust to prior business day if weekend"
                      {...form.getInputProps('businessDay', { type: 'checkbox' })}
                    />
                  )}
                </>
              )}
              <DateInput label="Start Date" {...form.getInputProps('startDate')} required />
              {form.values.recurring && (
                <>
                  <Checkbox label="No End Date" {...form.getInputProps('noEndDate', { type: 'checkbox' })} />
                  {!form.values.noEndDate && (
                    <DateInput label="End Date" {...form.getInputProps('endDate')} minDate={form.values.startDate} />
                  )}
                </>
              )}
              <Group>
                <Button type="submit">{editingId ? 'Update Expense' : 'Add Expense'}</Button>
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
      <Grid gutter="md">
        {/* Left side: Expense form and list */}
        <Grid.Col span={6}>
          <Stack>
            {expenses.length > 0 && (
              <Card>
                <Text size="lg" fw={600} mb="md">
                  Current Expenses
                </Text>
                <List spacing="md">
                  {expenses.map((exp) => {
                    const account = accounts.find((a) => a.id === exp.accountId);

                    let description = `$${exp.amount}`;
                    if (exp.recurring) {
                      if (exp.frequency !== 'every_x_days') {
                        description += ` ${exp.frequency}`;
                      }
                      if (exp.day) {
                        const isDayNumber = !isNaN(Number(exp.day));
                        const formattedDay = isDayNumber ? toOrdinal(exp.day) : `${exp.day}s`;
                        const formattedSecondaryDay =
                          exp.secondaryDay && !isNaN(Number(exp.secondaryDay))
                            ? toOrdinal(exp.secondaryDay)
                            : exp.secondaryDay !== undefined && exp.secondaryDay !== ''
                              ? `${exp.secondaryDay}s`
                              : '';
                        description += ` on ${formattedDay}${formattedSecondaryDay ? ` & ${formattedSecondaryDay}` : ''}`;
                      }
                      if (exp.x) {
                        description += ` every ${exp.x} days`;
                      }
                      if (exp.businessDay) {
                        description += ' (business day adj.)';
                      }
                    } else {
                      description += ' (one-time)';
                    }

                    const dateInfo = `starts ${dayjs(exp.startDate).format('MMM D, YYYY')}${
                      exp.recurring && exp.endDate ? `, ends ${dayjs(exp.endDate).format('MMM D, YYYY')}` : ''
                    }`;

                    return (
                      <List.Item key={exp.id}>
                        <Group justify="space-between" wrap="nowrap">
                          <Stack gap="xs" style={{ flex: 1 }}>
                            <Text fw={600}>{exp.name}</Text>
                            <Text size="sm" c="dimmed">
                              {description}
                            </Text>
                            <Text size="sm" c="dimmed">
                              → {account?.name || 'Unknown Account'} ({dateInfo})
                            </Text>
                          </Stack>
                          <Group gap="xs" wrap="nowrap">
                            <ActionIcon color="blue" variant="subtle" onClick={() => handleEdit(exp)}>
                              <IconEdit size={16} />
                            </ActionIcon>
                            <ActionIcon color="red" variant="subtle" onClick={() => deleteExpense(exp.id)}>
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
        </Grid.Col>

        {/* Right side: Pie chart */}
        <Grid.Col span={6}>
          <Card p="lg">
            <Title order={4} mb="md">
              Expense Breakdown (Next 12 Months)
            </Title>

            {pieChartData.data.length > 0 ? (
              <Stack>
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">
                    Total Income:
                  </Text>
                  <Text size="sm" fw={600}>
                    $
                    {pieChartData.totalIncome.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Text>
                </Group>
                <Group justify="space-between">
                  <Text size="sm" c="dimmed">
                    Total Expenses:
                  </Text>
                  <Text size="sm" fw={600}>
                    $
                    {pieChartData.totalExpenses.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Text>
                </Group>

                <Box
                  my="xl"
                  style={{
                    width: '100%',
                    height: '400px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <PieChart
                    h={400}
                    w={400}
                    data={pieChartData.data}
                    size={pieSize}
                    withLabelsLine
                    labelsPosition="outside"
                    labelsType="percent"
                    withLabels
                    withTooltip
                    tooltipDataSource="segment"
                  />
                </Box>

                <Stack gap="xs" mt="md">
                  {pieChartData.data.map((item) => (
                    <Group key={item.name} justify="space-between">
                      <Text size="sm">{item.name}</Text>
                      <Group gap="xs">
                        <Text size="sm" c="dimmed">
                          ${item.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Text>
                        <Text size="sm" c="dimmed">
                          ({item.percentage.toFixed(1)}%)
                        </Text>
                      </Group>
                    </Group>
                  ))}
                </Stack>
              </Stack>
            ) : (
              <Center h={400}>
                <Text c="dimmed">No expenses to display</Text>
              </Center>
            )}
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
