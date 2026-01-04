// src/app/pages/my-budget/components/SavingsFundsTab.tsx

import {
  Button,
  NumberInput,
  TextInput,
  List,
  Card,
  ActionIcon,
  Group,
  Text,
  Select,
  Checkbox,
  Stack,
  ColorInput,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { IconTrash, IconEdit, IconPlus } from '@tabler/icons-react';
import { useState } from 'react';
import dayjs from 'dayjs';
import { useBudget, type Savings } from '../useBudget';

export function SavingsFundsTab() {
  const { savings, addSavings, updateSavings, deleteSavings, accounts } = useBudget();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpened, setFormOpened] = useState(false);

  const form = useForm<Omit<Savings, 'id'>>({
    initialValues: {
      name: '',
      type: 'percentage',
      value: 0,
      frequency: 'monthly',
      day: '1',
      secondaryDay: '15',
      businessDay: false,
      accountId: 'savings',
      sourceAccountId: 'main',
      isFund: false,
      color: '#8b5cf6',
      goalBased: false,
      goalAmount: 0,
      goalDate: dayjs().add(1, 'year').format('YYYY-MM-DD'),
      endsWhenGoalReached: false,
    },
    validate: {
      name: (value) => (!value ? 'Name is required' : null),
      value: (value, values) => {
        if (values.goalBased) return null;
        if (values.type === 'percentage' && (value < 0 || value > 100)) {
          return 'Must be between 0 and 100';
        }
        if (values.type === 'fixed' && value <= 0) {
          return 'Must be positive';
        }
        return null;
      },
      goalAmount: (value, values) => {
        if (values.goalBased && (!value || value <= 0)) {
          return 'Goal amount must be positive';
        }
        return null;
      },
      day: (value, values) => {
        if (values.type === 'fixed' && !values.goalBased && ['weekly', 'biweekly'].includes(values.frequency || '')) {
          if (
            !['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].includes(
              value?.toLowerCase() || '',
            )
          ) {
            return 'Invalid day of week';
          }
        } else if (
          values.type === 'fixed' &&
          !values.goalBased &&
          ['monthly', 'semimonthly'].includes(values.frequency || '')
        ) {
          const num = parseInt(value || '0');
          if (isNaN(num) || num < 1 || num > 31) return 'Must be 1-31';
        }
        return null;
      },
      secondaryDay: (value, values) => {
        if (values.type === 'fixed' && !values.goalBased && values.frequency === 'semimonthly') {
          const num = parseInt(value || '0');
          if (isNaN(num) || num < 1 || num > 31) return 'Must be 1-31';
        }
        return null;
      },
    },
  });

  const freq = form.values.frequency;

  const handleSubmit = (values: typeof form.values) => {
    const submissionValues = {
      ...values,
      accountId: values.isFund ? 'fund' : values.accountId,
      type: values.goalBased ? ('goal' as const) : values.type,
    };

    if (editingId) {
      updateSavings(editingId, submissionValues);
      setEditingId(null);
    } else {
      addSavings(submissionValues);
    }
    form.reset();
    setFormOpened(false);
  };

  const handleEdit = (savingsItem: Savings) => {
    setEditingId(savingsItem.id);
    setFormOpened(true);
    form.setValues({
      name: savingsItem.name,
      type: savingsItem.type,
      value: savingsItem.value,
      frequency: savingsItem.frequency || 'monthly',
      day: savingsItem.day || '1',
      secondaryDay: savingsItem.secondaryDay || '15',
      businessDay: savingsItem.businessDay || false,
      accountId: savingsItem.accountId,
      sourceAccountId: savingsItem.sourceAccountId || 'main',
      isFund: savingsItem.isFund || false,
      color: savingsItem.color || '#8b5cf6',
      goalBased: savingsItem.goalBased || false,
      goalAmount: savingsItem.goalAmount || 0,
      goalDate: savingsItem.goalDate || dayjs().add(1, 'year').format('YYYY-MM-DD'),
      endsWhenGoalReached: savingsItem.endsWhenGoalReached || false,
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
          Add Savings
        </Button>
      ) : (
        <Card>
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack>
              <TextInput
                label="Savings Name"
                placeholder="e.g., Emergency Fund, Vacation"
                {...form.getInputProps('name')}
                required
              />

              <Checkbox
                label="Create as Fund (virtual account shown on chart)"
                {...form.getInputProps('isFund', { type: 'checkbox' })}
                mb="sm"
              />

              {form.values.isFund && (
                <ColorInput
                  label="Fund Color"
                  description="Color for this fund on the chart"
                  {...form.getInputProps('color')}
                  format="hex"
                  swatches={['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#06b6d4', '#8b5cf6']}
                />
              )}

              <Checkbox
                label="Goal-Based Savings"
                description="Calculate savings based on a target amount and date"
                {...form.getInputProps('goalBased', { type: 'checkbox' })}
                mb="sm"
              />

              {!form.values.goalBased && (
                <Select
                  label="Savings Type"
                  data={[
                    { value: 'percentage', label: 'Percentage of Annual Surplus' },
                    { value: 'fixed', label: 'Fixed Amount per Interval' },
                  ]}
                  {...form.getInputProps('type')}
                  required
                />
              )}

              <Group grow>
                <Select
                  label="Source Account"
                  description="Account to transfer FROM"
                  data={accounts.map((acc) => ({ value: acc.id, label: acc.name }))}
                  {...form.getInputProps('sourceAccountId')}
                  required
                />
                {!form.values.isFund && (
                  <Select
                    label="Target Account"
                    description="Account to transfer TO"
                    data={accounts.map((acc) => ({ value: acc.id, label: acc.name }))}
                    {...form.getInputProps('accountId')}
                    required
                  />
                )}
              </Group>

              {form.values.goalBased ? (
                <>
                  <NumberInput
                    label="Goal Amount"
                    description="Target amount to save"
                    {...form.getInputProps('goalAmount')}
                    min={0}
                    // @ts-expect-error
                    precision={2}
                    prefix="$"
                    required
                  />
                  <DateInput
                    label="Goal Date"
                    description="Target date to reach goal"
                    value={form.values.goalDate ? new Date(form.values.goalDate) : null}
                    onChange={(date) => form.setFieldValue('goalDate', date ? dayjs(date).format('YYYY-MM-DD') : '')}
                    required
                  />
                  <Checkbox
                    label="Stop when goal is reached"
                    description="Automatically stop saving once goal amount is reached"
                    {...form.getInputProps('endsWhenGoalReached', { type: 'checkbox' })}
                  />
                </>
              ) : form.values.type === 'percentage' ? (
                <NumberInput
                  label="Savings % of Annual Surplus"
                  description="Allocated per highest earning paycheck"
                  {...form.getInputProps('value')}
                  min={0}
                  max={100}
                  required
                />
              ) : (
                <>
                  <NumberInput
                    label="Fixed Amount per Interval"
                    {...form.getInputProps('value')}
                    min={0}
                    // @ts-expect-error
                    precision={2}
                    required
                  />
                  <Select
                    label="Frequency"
                    data={[
                      { value: 'weekly', label: 'Weekly' },
                      { value: 'biweekly', label: 'Biweekly' },
                      { value: 'monthly', label: 'Monthly' },
                      { value: 'semimonthly', label: 'Semimonthly' },
                    ]}
                    {...form.getInputProps('frequency')}
                    required
                  />
                  {['weekly', 'biweekly'].includes(freq || '') ? (
                    <Select
                      label="Day of Week"
                      data={['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']}
                      {...form.getInputProps('day')}
                      required
                    />
                  ) : (
                    <NumberInput label="Day of Month" {...form.getInputProps('day')} min={1} max={31} required />
                  )}
                  {freq === 'semimonthly' && (
                    <NumberInput
                      label="Secondary Day of Month"
                      {...form.getInputProps('secondaryDay')}
                      min={1}
                      max={31}
                      required
                    />
                  )}
                  <Checkbox
                    label="Adjust to Business Day"
                    {...form.getInputProps('businessDay', { type: 'checkbox' })}
                  />
                </>
              )}

              <Group>
                <Button type="submit">{editingId ? 'Update Savings' : 'Add Savings'}</Button>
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

      {savings.length > 0 && (
        <Card>
          <Text size="lg" fw={600} mb="md">
            Current Savings
          </Text>
          <List spacing="md">
            {savings.map((s) => {
              const sourceAccount = accounts.find((a) => a.id === (s.sourceAccountId || 'main'));
              const targetAccount = accounts.find((a) => a.id === s.accountId);

              let description = '';
              if (s.goalBased && s.goalAmount && s.goalDate) {
                description = `Goal: $${s.goalAmount} by ${dayjs(s.goalDate).format('MMM D, YYYY')}${s.endsWhenGoalReached ? ' (stops when reached)' : ''}`;
              } else if (s.type === 'percentage') {
                description = `${s.value}% of annual surplus, allocated per highest earning paycheck`;
              } else {
                description = `$${s.value} ${s.frequency} on ${s.day}${s.secondaryDay ? ` and ${s.secondaryDay}` : ''}${s.businessDay ? ' (business days)' : ''}`;
              }

              const targetDisplay = s.isFund
                ? `Fund (${s.color || 'violet'})`
                : targetAccount?.name || 'Unknown Account';

              return (
                <List.Item key={s.id}>
                  <Group justify="space-between" wrap="nowrap">
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Group gap="xs">
                        <Text fw={600}>{s.name}</Text>
                        {s.isFund && (
                          <Text
                            size="xs"
                            c="dimmed"
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              backgroundColor: 'var(--mantine-color-violet-1)',
                              color: 'var(--mantine-color-violet-7)',
                            }}
                          >
                            FUND
                          </Text>
                        )}
                        {s.goalBased && (
                          <Text
                            size="xs"
                            c="dimmed"
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              backgroundColor: 'var(--mantine-color-blue-1)',
                              color: 'var(--mantine-color-blue-7)',
                            }}
                          >
                            GOAL
                          </Text>
                        )}
                      </Group>
                      <Text size="sm" c="dimmed">
                        {description}
                      </Text>
                      <Text size="sm" c="dimmed">
                        {sourceAccount?.name || 'Main Account'} → {targetDisplay}
                      </Text>
                    </Stack>
                    <Group gap="xs" wrap="nowrap">
                      <ActionIcon color="blue" variant="subtle" onClick={() => handleEdit(s)}>
                        <IconEdit size={16} />
                      </ActionIcon>
                      <ActionIcon color="red" variant="subtle" onClick={() => deleteSavings(s.id)}>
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
