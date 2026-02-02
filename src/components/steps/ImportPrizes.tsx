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

export function ImportPrizes() {
  const [activeTab, setActiveTab] = useState<ImportSource>('csv');
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const {
    prizes,
    prizesImport,
    addPrize,
    updatePrize,
    removePrize,
    importPrizesFromCsv,
    importPrizesFromPaste,
    nextStep,
    previousStep,
    undo,
    canUndo,
  } = useRaffleStore();

  const handleCsvImport = (csv: string, fileName: string) => {
    setError(null);
    setWarning(null);

    const result = importPrizesFromCsv(csv, 'csv', fileName);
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

    const result = importPrizesFromPaste(text);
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

    const result = importPrizesFromCsv(csv, 'google-drive', fileName);
    if (!result.success) {
      setError(result.errors.join('\n'));
    } else if (result.warnings.length > 0) {
      setWarning(result.warnings.join('\n'));
    }
    return result;
  };

  const handleAddPrize = (data: { name: string; quantity: number }) => {
    setError(null);
    setWarning(null);
    addPrize(data);
  };

  const totalPrizes = prizes.reduce((sum, prize) => sum + prize.quantity, 0);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Import Prizes
        </h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Add prizes that will be awarded to raffle winners.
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
          dataType="prizes"
          manualContent={
            <div className="space-y-6">
              <ManualEntryForm
                dataType="prizes"
                onAdd={handleAddPrize}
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
                dataType="prizes"
                onImport={handlePasteImport}
              />
            </div>
          }
          csvContent={
            <CsvUploader
              dataType="prizes"
              onImport={handleCsvImport}
            />
          }
          googleDriveContent={
            <GoogleDrivePicker
              dataType="prizes"
              onImport={handleGoogleDriveImport}
            />
          }
        />
      </Card>

      {/* Data Preview */}
      {prizes.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Prizes ({prizes.length} unique, {totalPrizes} total)
          </h3>
          <DataPreviewTable
            dataType="prizes"
            data={prizes}
            importMetadata={prizesImport}
            onUpdate={updatePrize}
            onRemove={removePrize}
            onUndo={undo}
            canUndo={canUndo()}
          />
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={previousStep}>
          Back
        </Button>
        <Button onClick={nextStep} disabled={prizes.length === 0}>
          Continue to Configure
        </Button>
      </div>
    </div>
  );
}
