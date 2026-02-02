'use client';

import { useState } from 'react';
import { Button, FileDropZone } from '@/components/ui';
import {
  getSampleParticipantsCsv,
  getSamplePrizesCsv,
} from '@/core/csv-parser';

interface CsvUploaderProps {
  dataType: 'participants' | 'prizes';
  onImport: (
    csv: string,
    fileName: string
  ) => { success: boolean; errors: string[]; warnings: string[] };
}

export function CsvUploader({ dataType, onImport }: CsvUploaderProps) {
  const [result, setResult] = useState<{
    success: boolean;
    errors: string[];
    warnings: string[];
    fileName?: string;
  } | null>(null);

  const handleFile = async (file: File) => {
    try {
      const text = await file.text();
      const importResult = onImport(text, file.name);
      setResult({ ...importResult, fileName: file.name });
    } catch {
      setResult({
        success: false,
        errors: ['Failed to read file. Please try again.'],
        warnings: [],
        fileName: file.name,
      });
    }
  };

  const handleDownloadTemplate = () => {
    const csv =
      dataType === 'participants'
        ? getSampleParticipantsCsv()
        : getSamplePrizesCsv();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dataType}-template.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <FileDropZone
        onFile={handleFile}
        accept=".csv"
        label={`Drop ${dataType} CSV here or click to browse`}
        description="Upload a CSV file with your data"
        error={
          result && !result.success && result.errors.length > 0
            ? result.errors[0]
            : undefined
        }
      />

      {/* Errors (if not shown in drop zone) */}
      {result && !result.success && result.errors.length > 1 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm font-medium text-red-800 mb-1">
            Import failed for {result.fileName}:
          </p>
          <ul className="text-sm text-red-700 list-disc list-inside">
            {result.errors.map((error, i) => (
              <li key={i}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {result && result.warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-sm font-medium text-yellow-800 mb-1">Warnings:</p>
          <ul className="text-sm text-yellow-700 list-disc list-inside">
            {result.warnings.map((warning, i) => (
              <li key={i}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Success message */}
      {result && result.success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <p className="text-sm text-green-700">
            Successfully imported from {result.fileName}
          </p>
        </div>
      )}

      {/* Template download */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <Button variant="outline" onClick={handleDownloadTemplate}>
          Download Sample CSV
        </Button>
        <div className="text-sm text-gray-500">
          <p className="font-medium mb-1">Expected columns:</p>
          {dataType === 'participants' ? (
            <p>name (required), email (optional), id (optional)</p>
          ) : (
            <p>name (required), quantity (optional, defaults to 1)</p>
          )}
        </div>
      </div>
    </div>
  );
}
