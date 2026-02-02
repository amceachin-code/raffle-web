'use client';

import { useState } from 'react';
import { Button } from '@/components/ui';
import { useGoogleDrive } from '@/hooks';

interface GoogleDrivePickerProps {
  dataType: 'participants' | 'prizes';
  onImport: (
    csv: string,
    fileName: string
  ) => { success: boolean; errors: string[]; warnings: string[] };
}

function GoogleDriveIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 2 8 14H4L12 2Z" />
      <path d="M8 22h12l-4-8H4l4 8Z" />
      <path d="m20 16-8-14" />
    </svg>
  );
}

function GoogleIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function FolderIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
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
      <polyline points="20,6 9,17 4,12" />
    </svg>
  );
}

export function GoogleDrivePicker({
  dataType,
  onImport,
}: GoogleDrivePickerProps) {
  const {
    isConfigured,
    isConnected,
    isLoading,
    error,
    connect,
    disconnect,
    pickAndImport,
    clearError,
  } = useGoogleDrive();

  const [importResult, setImportResult] = useState<{
    success: boolean;
    errors: string[];
    warnings: string[];
    fileName?: string;
  } | null>(null);

  const handleConnect = async () => {
    clearError();
    setImportResult(null);
    await connect();
  };

  const handleBrowse = async () => {
    clearError();
    setImportResult(null);

    const result = await pickAndImport();
    if (result) {
      const importStatus = onImport(result.csv, result.fileName);
      setImportResult({
        ...importStatus,
        fileName: result.fileName,
      });
    }
  };

  // Not configured - show setup instructions
  if (!isConfigured) {
    return (
      <div className="text-center py-8">
        <GoogleDriveIcon className="mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Connect to Google Drive
        </h3>
        <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
          Import {dataType} directly from your Google Drive or Google Sheets.
          This feature requires Google OAuth configuration.
        </p>

        <Button disabled className="mb-4">
          <GoogleIcon className="mr-2" />
          Connect Google Drive
        </Button>

        <div className="mt-6 text-left bg-gray-50 rounded-lg p-4 max-w-md mx-auto">
          <p className="text-sm font-medium text-gray-700 mb-2">
            To enable Google Drive:
          </p>
          <ol className="text-sm text-gray-600 list-decimal list-inside space-y-1">
            <li>Create a Google Cloud project</li>
            <li>Enable Drive, Sheets, and Picker APIs</li>
            <li>Configure OAuth consent screen</li>
            <li>
              Add your Client ID and API Key to{' '}
              <code className="text-xs bg-gray-200 px-1 rounded">
                .env.local
              </code>
            </li>
          </ol>
          <p className="text-xs text-gray-500 mt-3">
            See WEB_APP_PLAN.md for detailed setup instructions.
          </p>
        </div>

        <p className="text-xs text-gray-400 mt-4">
          Supports .csv files and Google Sheets
        </p>
      </div>
    );
  }

  // Not connected - show connect button
  if (!isConnected) {
    return (
      <div className="text-center py-8">
        <GoogleDriveIcon className="mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Connect to Google Drive
        </h3>
        <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
          Import {dataType} directly from your Google Drive or Google Sheets.
        </p>

        <Button onClick={handleConnect} disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="animate-spin mr-2">⏳</span>
              Connecting...
            </>
          ) : (
            <>
              <GoogleIcon className="mr-2" />
              Connect Google Drive
            </>
          )}
        </Button>

        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <p className="text-xs text-gray-400 mt-4">
          Supports .csv files and Google Sheets
        </p>
      </div>
    );
  }

  // Connected - show browse interface
  return (
    <div>
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
        <span className="flex items-center text-sm text-green-600">
          <CheckIcon className="mr-1.5" />
          Connected to Google Drive
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={disconnect}
          disabled={isLoading}
        >
          Disconnect
        </Button>
      </div>

      <div className="text-center py-6">
        <Button
          onClick={handleBrowse}
          disabled={isLoading}
          className="w-full max-w-xs"
        >
          {isLoading ? (
            <>
              <span className="animate-spin mr-2">⏳</span>
              Loading...
            </>
          ) : (
            <>
              <FolderIcon className="mr-2" />
              Browse Google Drive
            </>
          )}
        </Button>

        <p className="text-xs text-gray-500 mt-3">
          Select a .csv file or Google Sheet with {dataType} data
        </p>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {importResult && (
        <div
          className={`mt-4 p-3 rounded-lg border ${
            importResult.success
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          {importResult.success ? (
            <p className="text-sm text-green-700">
              Successfully imported from{' '}
              <span className="font-medium">{importResult.fileName}</span>
            </p>
          ) : (
            <div className="text-sm text-red-700">
              <p className="font-medium mb-1">
                Failed to import {importResult.fileName}
              </p>
              <ul className="list-disc list-inside">
                {importResult.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
          {importResult.warnings.length > 0 && (
            <div className="mt-2 text-sm text-amber-700">
              <p className="font-medium">Warnings:</p>
              <ul className="list-disc list-inside">
                {importResult.warnings.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
