'use client';

import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import type { Participant, Prize, ImportMetadata } from '@/core/types';

// Icons
function TrashIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}

function PencilIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  );
}

function CheckIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function XIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function SourceIcon({ source }: { source: 'manual' | 'csv' | 'google-drive' }) {
  switch (source) {
    case 'manual':
      return <PencilIcon className="w-4 h-4" />;
    case 'csv':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case 'google-drive':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m12 2 8 14H4L12 2Z" />
          <path d="M8 22h12l-4-8H4l4 8Z" />
        </svg>
      );
  }
}

interface ParticipantTableProps {
  dataType: 'participants';
  data: Participant[];
  importMetadata: ImportMetadata | null;
  onUpdate: (id: string, updates: Partial<Participant>) => void;
  onRemove: (id: string) => void;
  onUndo?: () => void;
  canUndo?: boolean;
}

interface PrizeTableProps {
  dataType: 'prizes';
  data: Prize[];
  importMetadata: ImportMetadata | null;
  onUpdate: (id: string, updates: Partial<Prize>) => void;
  onRemove: (id: string) => void;
  onUndo?: () => void;
  canUndo?: boolean;
}

type DataPreviewTableProps = ParticipantTableProps | PrizeTableProps;

export function DataPreviewTable(props: DataPreviewTableProps) {
  const { dataType, data, importMetadata, onRemove, onUndo, canUndo } = props;

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Import source badge */}
      {importMetadata && (
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <SourceIcon source={importMetadata.source} />
          <span>
            {importMetadata.recordCount} {dataType} imported
            {importMetadata.fileName && ` from ${importMetadata.fileName}`}
          </span>
          <span className="text-gray-400 dark:text-gray-500">
            {formatRelativeTime(new Date(importMetadata.importedAt))}
          </span>
        </div>
      )}

      {/* Table */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          {dataType === 'participants' ? (
            <ParticipantsTable
              data={props.data as Participant[]}
              onUpdate={props.onUpdate as (id: string, updates: Partial<Participant>) => void}
              onRemove={onRemove}
            />
          ) : (
            <PrizesTable
              data={props.data as Prize[]}
              onUpdate={props.onUpdate as (id: string, updates: Partial<Prize>) => void}
              onRemove={onRemove}
            />
          )}
        </div>
      </div>

      {/* Undo button */}
      {canUndo && onUndo && (
        <Button variant="ghost" size="sm" onClick={onUndo}>
          Undo last removal
        </Button>
      )}
    </div>
  );
}

// Participants Table
function ParticipantsTable({
  data,
  onUpdate,
  onRemove,
}: {
  data: Participant[];
  onUpdate: (id: string, updates: Partial<Participant>) => void;
  onRemove: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Participant>>({});

  const startEditing = (participant: Participant) => {
    setEditingId(participant.id);
    setEditValues({
      name: participant.name,
      email: participant.email || '',
      externalId: participant.externalId || '',
    });
  };

  const saveEdit = () => {
    if (editingId && editValues.name?.trim()) {
      onUpdate(editingId, {
        name: editValues.name.trim(),
        email: editValues.email?.trim() || undefined,
        externalId: editValues.externalId?.trim() || undefined,
      });
    }
    setEditingId(null);
    setEditValues({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValues({});
  };

  return (
    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
      <thead className="bg-gray-50 dark:bg-gray-800">
        <tr>
          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Name
          </th>
          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Email
          </th>
          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            ID
          </th>
          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-24">
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
        {data.map((participant) => (
          <tr key={participant.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
            {editingId === participant.id ? (
              <>
                <td className="px-4 py-2">
                  <Input
                    value={editValues.name || ''}
                    onChange={(e) =>
                      setEditValues((v) => ({ ...v, name: e.target.value }))
                    }
                    className="py-1"
                    aria-label="Edit name"
                  />
                </td>
                <td className="px-4 py-2">
                  <Input
                    value={editValues.email || ''}
                    onChange={(e) =>
                      setEditValues((v) => ({ ...v, email: e.target.value }))
                    }
                    className="py-1"
                    aria-label="Edit email"
                  />
                </td>
                <td className="px-4 py-2">
                  <Input
                    value={editValues.externalId || ''}
                    onChange={(e) =>
                      setEditValues((v) => ({ ...v, externalId: e.target.value }))
                    }
                    className="py-1"
                    aria-label="Edit ID"
                  />
                </td>
                <td className="px-4 py-2 text-right">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={saveEdit}
                      className="p-1 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                      title="Save"
                      aria-label="Save changes"
                    >
                      <CheckIcon />
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="p-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-gray-500"
                      title="Cancel"
                      aria-label="Cancel editing"
                    >
                      <XIcon />
                    </button>
                  </div>
                </td>
              </>
            ) : (
              <>
                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                  {participant.name}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                  {participant.email || '-'}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                  {participant.externalId || '-'}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => startEditing(participant)}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      title="Edit"
                      aria-label={`Edit ${participant.name}`}
                    >
                      <PencilIcon />
                    </button>
                    <button
                      onClick={() => onRemove(participant.id)}
                      className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                      title="Remove"
                      aria-label={`Remove ${participant.name}`}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Prizes Table
function PrizesTable({
  data,
  onUpdate,
  onRemove,
}: {
  data: Prize[];
  onUpdate: (id: string, updates: Partial<Prize>) => void;
  onRemove: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Prize>>({});

  const startEditing = (prize: Prize) => {
    setEditingId(prize.id);
    setEditValues({
      name: prize.name,
      quantity: prize.quantity,
    });
  };

  const saveEdit = () => {
    if (editingId && editValues.name?.trim()) {
      onUpdate(editingId, {
        name: editValues.name.trim(),
        quantity: editValues.quantity || 1,
      });
    }
    setEditingId(null);
    setEditValues({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValues({});
  };

  const totalPrizes = data.reduce((sum, prize) => sum + prize.quantity, 0);

  return (
    <>
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Prize Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-24">
              Quantity
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-24">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          {data.map((prize) => (
            <tr key={prize.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
              {editingId === prize.id ? (
                <>
                  <td className="px-4 py-2">
                    <Input
                      value={editValues.name || ''}
                      onChange={(e) =>
                        setEditValues((v) => ({ ...v, name: e.target.value }))
                      }
                      className="py-1"
                      aria-label="Edit prize name"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <Input
                      type="number"
                      min={1}
                      value={editValues.quantity || 1}
                      onChange={(e) =>
                        setEditValues((v) => ({
                          ...v,
                          quantity: parseInt(e.target.value, 10) || 1,
                        }))
                      }
                      className="py-1 w-20"
                      aria-label="Edit quantity"
                    />
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={saveEdit}
                        className="p-1 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                        title="Save"
                        aria-label="Save changes"
                      >
                        <CheckIcon />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="p-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-gray-500"
                        title="Cancel"
                        aria-label="Cancel editing"
                      >
                        <XIcon />
                      </button>
                    </div>
                  </td>
                </>
              ) : (
                <>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                    {prize.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                    {prize.quantity}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => startEditing(prize)}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        title="Edit"
                        aria-label={`Edit ${prize.name}`}
                      >
                        <PencilIcon />
                      </button>
                      <button
                        onClick={() => onRemove(prize.id)}
                        className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
                        title="Remove"
                        aria-label={`Remove ${prize.name}`}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
        Total: {totalPrizes} prize{totalPrizes !== 1 ? 's' : ''} to give away
      </div>
    </>
  );
}
