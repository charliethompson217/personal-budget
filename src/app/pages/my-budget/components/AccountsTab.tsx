// src/app/pages/my-budget/components/AccountsTab.tsx

import { useState } from 'react';
import {
  Stack,
  Card,
  Title,
  Text,
  Button,
  Group,
  TextInput,
  NumberInput,
  Modal,
  ColorInput,
  Alert,
} from '@mantine/core';
import { IconPlus, IconTrash, IconAlertCircle } from '@tabler/icons-react';
import type { Account } from '../types';

interface AccountsTabProps {
  accounts: Account[];
  onAddAccount: (account: Omit<Account, 'id'>) => void;
  onUpdateAccount: (id: string, updates: Partial<Account>) => void;
  onDeleteAccount: (id: string) => void;
}

export function AccountsTab({ accounts, onAddAccount, onUpdateAccount, onDeleteAccount }: AccountsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    startingBalance: 0,
    color: 'blue.6',
  });
  const [error, setError] = useState<string | null>(null);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ name: '', startingBalance: 0, color: 'blue.6' });
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (account: Account) => {
    setEditingId(account.id);
    setFormData({
      name: account.name,
      startingBalance: account.startingBalance,
      color: account.color || 'blue.6',
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      setError('Account name is required');
      return;
    }

    if (editingId) {
      onUpdateAccount(editingId, formData);
    } else {
      onAddAccount(formData);
    }

    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    try {
      onDeleteAccount(id);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={3}>Accounts</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={openAddModal}>
          Add Account
        </Button>
      </Group>

      {error && (
        <Alert
          icon={<IconAlertCircle size={16} />}
          title="Error"
          color="red"
          withCloseButton
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      <Stack gap="sm">
        {accounts.map((account) => (
          <Card key={account.id} shadow="sm" padding="lg" withBorder>
            <Group justify="space-between">
              <div>
                <Group gap="xs">
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      backgroundColor: account.color || 'blue',
                    }}
                  />
                  <Title order={4}>{account.name}</Title>
                </Group>
                <Text size="sm" c="dimmed" mt="xs">
                  Starting Balance: {formatCurrency(account.startingBalance)}
                </Text>
              </div>
              <Group>
                <Button variant="light" size="sm" onClick={() => openEditModal(account)}>
                  Edit
                </Button>
                {account.id !== 'main' && account.id !== 'savings' && (
                  <Button
                    variant="light"
                    color="red"
                    size="sm"
                    leftSection={<IconTrash size={16} />}
                    onClick={() => handleDelete(account.id)}
                  >
                    Delete
                  </Button>
                )}
              </Group>
            </Group>
          </Card>
        ))}
      </Stack>

      <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Account' : 'Add Account'}>
        <Stack gap="md">
          <TextInput
            label="Account Name"
            placeholder="e.g., Checking, Investment"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.currentTarget.value })}
            required
          />

          <NumberInput
            label="Starting Balance"
            placeholder="0.00"
            value={formData.startingBalance}
            onChange={(value) => setFormData({ ...formData, startingBalance: Number(value) || 0 })}
            prefix="$"
            decimalScale={2}
            fixedDecimalScale
            thousandSeparator=","
          />

          <ColorInput
            label="Color"
            value={formData.color}
            onChange={(value) => setFormData({ ...formData, color: value })}
            format="hex"
            swatches={['blue.6', 'green.6', 'red.6', 'yellow.6', 'purple.6', 'orange.6', 'teal.6', 'cyan.6', 'pink.6']}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="default" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>{editingId ? 'Update' : 'Add'} Account</Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
