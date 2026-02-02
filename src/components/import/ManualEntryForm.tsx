'use client';

import { useState, type FormEvent } from 'react';
import { Button, Input } from '@/components/ui';
import type { Participant, Prize } from '@/core/types';
import { validateEmail } from '@/core/validation';

interface ParticipantFormProps {
  dataType: 'participants';
  onAdd: (participant: Omit<Participant, 'id'>) => void;
}

interface PrizeFormProps {
  dataType: 'prizes';
  onAdd: (prize: Omit<Prize, 'id'>) => void;
}

type ManualEntryFormProps = ParticipantFormProps | PrizeFormProps;

export function ManualEntryForm(props: ManualEntryFormProps) {
  if (props.dataType === 'participants') {
    return <ParticipantForm onAdd={props.onAdd} />;
  }
  return <PrizeForm onAdd={props.onAdd} />;
}

function ParticipantForm({
  onAdd,
}: {
  onAdd: (participant: Omit<Participant, 'id'>) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [externalId, setExternalId] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string; email?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (email.trim() && !validateEmail(email.trim())) {
      newErrors.email = 'Invalid email format';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onAdd({
      name: name.trim(),
      email: email.trim() || undefined,
      externalId: externalId.trim() || undefined,
    });

    // Reset form
    setName('');
    setEmail('');
    setExternalId('');
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-base font-medium text-gray-900 dark:text-white">Add Participant</h3>

      <Input
        label="Name"
        required
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
        }}
        error={errors.name}
        placeholder="Enter participant name"
      />

      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
        }}
        error={errors.email}
        placeholder="participant@example.com"
      />

      <Input
        label="ID"
        value={externalId}
        onChange={(e) => setExternalId(e.target.value)}
        placeholder="Optional identifier"
        hint="External ID for tracking (e.g., employee number)"
      />

      <Button type="submit" className="w-full sm:w-auto">
        Add Participant
      </Button>
    </form>
  );
}

function PrizeForm({ onAdd }: { onAdd: (prize: Omit<Prize, 'id'>) => void }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [errors, setErrors] = useState<{ name?: string; quantity?: string }>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string; quantity?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Prize name is required';
    }

    const parsedQuantity = parseInt(quantity, 10);
    if (isNaN(parsedQuantity) || parsedQuantity < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onAdd({
      name: name.trim(),
      quantity: parsedQuantity,
    });

    // Reset form
    setName('');
    setQuantity('1');
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-base font-medium text-gray-900 dark:text-white">Add Prize</h3>

      <Input
        label="Prize Name"
        required
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
        }}
        error={errors.name}
        placeholder="Enter prize name"
      />

      <Input
        label="Quantity"
        type="number"
        min={1}
        value={quantity}
        onChange={(e) => {
          setQuantity(e.target.value);
          if (errors.quantity)
            setErrors((prev) => ({ ...prev, quantity: undefined }));
        }}
        error={errors.quantity}
        hint="Number of this prize to give away"
      />

      <Button type="submit" className="w-full sm:w-auto">
        Add Prize
      </Button>
    </form>
  );
}
