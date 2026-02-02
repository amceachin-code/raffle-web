'use client';

import { useState } from 'react';
import { Button, Card } from '@/components/ui';
import {
  ImportSourceTabs,
  ManualEntryForm,
  BulkPasteInput,
  CsvUploader,
  GoogleDrivePicker,
  DataPreviewTable,
} from '@/components/import';
import { useRaffleStore } from '@/store/raffle-store';
import type { ImportSource } from '@/core/types';

export function ImportParticipants() {
  const [activeTab, setActiveTab] = useState<ImportSource>('csv');
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const {
    participants,
    participantsImport,
    addParticipant,
    updateParticipant,
    removeParticipant,
    importParticipantsFromCsv,
    importParticipantsFromPaste,
    nextStep,
    undo,
    canUndo,
  } = useRaffleStore();

  const handleCsvImport = (csv: string, fileName: string) => {
    setError(null);
    setWarning(null);

    const result = importParticipantsFromCsv(csv, 'csv', fileName);
    if (!result.success) {
      setError(result.errors.join('\n'));
    } else if (result.warnings.length > 0) {
      setWarning(result.warnings.join('\n'));
    }
    return result;
  };

  const handlePasteImport = (text: string) => {
    setError(null);
    setWarning(null);

    const result = importParticipantsFromPaste(text);
    if (!result.success) {
      setError(result.errors.join('\n'));
    } else if (result.warnings.length > 0) {
      setWarning(result.warnings.join('\n'));
    }
    return result;
  };

  const handleGoogleDriveImport = (csv: string, fileName: string) => {
    setError(null);
    setWarning(null);

    const result = importParticipantsFromCsv(csv, 'google-drive', fileName);
    if (!result.success) {
      setError(result.errors.join('\n'));
    } else if (result.warnings.length > 0) {
      setWarning(result.warnings.join('\n'));
    }
    return result;
  };

  const handleAddParticipant = (data: { name: string; email?: string; externalId?: string }) => {
    setError(null);
    setWarning(null);
    addParticipant(data);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Import Participants
        </h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Add participants who will be entered in the raffle drawing.
        </p>
      </div>

      {/* Error/Warning Messages */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-700 dark:text-red-400 whitespace-pre-line">
            {error}
          </p>
        </div>
      )}

      {warning && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-700 dark:text-yellow-400 whitespace-pre-line">
            {warning}
          </p>
        </div>
      )}

      {/* Import Tabs */}
      <Card>
        <ImportSourceTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          dataType="participants"
          manualContent={
            <div className="space-y-6">
              <ManualEntryForm
                dataType="participants"
                onAdd={handleAddParticipant}
              />
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-700" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-gray-800 text-gray-500">
                    Or paste from spreadsheet
                  </span>
                </div>
              </div>
              <BulkPasteInput
                dataType="participants"
                onImport={handlePasteImport}
              />
            </div>
          }
          csvContent={
            <CsvUploader
              dataType="participants"
              onImport={handleCsvImport}
            />
          }
          googleDriveContent={
            <GoogleDrivePicker
              dataType="participants"
              onImport={handleGoogleDriveImport}
            />
          }
        />
      </Card>

      {/* Data Preview */}
      {participants.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Participants ({participants.length})
          </h3>
          <DataPreviewTable
            dataType="participants"
            data={participants}
            importMetadata={participantsImport}
            onUpdate={updateParticipant}
            onRemove={removeParticipant}
            onUndo={undo}
            canUndo={canUndo()}
          />
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" disabled>
          Back
        </Button>
        <Button onClick={nextStep} disabled={participants.length === 0}>
          Continue to Prizes
        </Button>
      </div>
    </div>
  );
}
