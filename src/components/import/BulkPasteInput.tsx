'use client';

import { useState } from 'react';
import { Button, TextArea } from '@/components/ui';

interface BulkPasteInputProps {
  dataType: 'participants' | 'prizes';
  onImport: (
    text: string
  ) => { success: boolean; errors: string[]; warnings: string[] };
}

export function BulkPasteInput({ dataType, onImport }: BulkPasteInputProps) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<{
    success: boolean;
    errors: string[];
    warnings: string[];
  } | null>(null);

  const placeholder =
    dataType === 'participants'
      ? `name\temail\tid
Alice\talice@example.com\t001
Bob\tbob@example.com\t002`
      : `name\tquantity
iPad Pro\t1
AirPods\t3`;

  const handleImport = () => {
    if (!text.trim()) {
      setResult({
        success: false,
        errors: ['Please paste some data first'],
        warnings: [],
      });
      return;
    }

    const importResult = onImport(text);
    setResult(importResult);

    if (importResult.success) {
      setText('');
    }
  };

  const handlePaste = () => {
    // Clear any previous result when pasting new content
    setResult(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-medium text-gray-900 mb-1">
          Paste from Spreadsheet
        </h3>
        <p className="text-sm text-gray-600">
          Copy data from Excel or Google Sheets and paste below. First row
          should be headers.
        </p>
      </div>

      <TextArea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={handlePaste}
        placeholder={placeholder}
        rows={8}
        className="font-mono text-sm"
        error={
          result && !result.success && result.errors.length > 0
            ? result.errors[0]
            : undefined
        }
      />

      {/* Expected format hint */}
      <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
        <p className="font-medium mb-1">Expected columns:</p>
        {dataType === 'participants' ? (
          <ul className="list-disc list-inside space-y-0.5">
            <li>
              <strong>name</strong> (required)
            </li>
            <li>email (optional)</li>
            <li>id (optional)</li>
          </ul>
        ) : (
          <ul className="list-disc list-inside space-y-0.5">
            <li>
              <strong>name</strong> (required)
            </li>
            <li>quantity (optional, defaults to 1)</li>
          </ul>
        )}
      </div>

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
          <p className="text-sm text-green-700">Data imported successfully!</p>
        </div>
      )}

      <Button onClick={handleImport} disabled={!text.trim()}>
        Import Pasted Data
      </Button>
    </div>
  );
}
