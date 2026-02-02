'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  GoogleDriveService,
  getGoogleDriveService,
  type GoogleDriveFile,
} from '@/services/google-drive';

interface UseGoogleDriveReturn {
  /** Whether Google Drive API is configured with credentials */
  isConfigured: boolean;
  /** Whether currently authenticated with Google Drive */
  isConnected: boolean;
  /** Whether an operation is in progress */
  isLoading: boolean;
  /** Current error message, if any */
  error: string | null;
  /** Connect to Google Drive via OAuth */
  connect: () => Promise<boolean>;
  /** Disconnect from Google Drive */
  disconnect: () => void;
  /** Open the file picker and import a file */
  pickAndImport: () => Promise<{ csv: string; fileName: string } | null>;
  /** Clear the current error */
  clearError: () => void;
}

/**
 * React hook for Google Drive integration
 *
 * Provides connection management and file import functionality
 * for Google Drive and Google Sheets.
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const {
 *     isConnected,
 *     isLoading,
 *     error,
 *     connect,
 *     disconnect,
 *     pickAndImport
 *   } = useGoogleDrive();
 *
 *   const handleImport = async () => {
 *     const result = await pickAndImport();
 *     if (result) {
 *       console.log('Imported:', result.fileName);
 *       console.log('Content:', result.csv);
 *     }
 *   };
 *
 *   if (!isConnected) {
 *     return <button onClick={connect}>Connect to Google Drive</button>;
 *   }
 *
 *   return <button onClick={handleImport}>Import from Drive</button>;
 * }
 * ```
 */
export function useGoogleDrive(): UseGoogleDriveReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);
  const serviceRef = useRef<GoogleDriveService | null>(null);
  const initializingRef = useRef(false);

  // Initialize service on mount
  useEffect(() => {
    const initService = async () => {
      if (initializingRef.current) return;
      initializingRef.current = true;

      try {
        // Check if credentials are configured
        const configured = GoogleDriveService.isConfigured();
        setIsConfigured(configured);

        if (!configured) {
          return;
        }

        // Get or create service instance
        serviceRef.current = getGoogleDriveService();
        await serviceRef.current.init();

        // Check for existing connection
        setIsConnected(serviceRef.current.isConnected());
      } catch (err) {
        console.error('Failed to initialize Google Drive service:', err);
        setError('Failed to initialize Google Drive');
      } finally {
        initializingRef.current = false;
      }
    };

    initService();
  }, []);

  const connect = useCallback(async (): Promise<boolean> => {
    if (!serviceRef.current) {
      setError('Google Drive service not initialized');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const success = await serviceRef.current.connect();
      setIsConnected(success);
      if (!success) {
        setError('Failed to connect to Google Drive');
      }
      return success;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection failed';
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnect = useCallback((): void => {
    if (!serviceRef.current) return;

    serviceRef.current.disconnect();
    setIsConnected(false);
    setError(null);
  }, []);

  const pickAndImport = useCallback(async (): Promise<{ csv: string; fileName: string } | null> => {
    if (!serviceRef.current) {
      setError('Google Drive service not initialized');
      return null;
    }

    if (!serviceRef.current.isConnected()) {
      setError('Not connected to Google Drive');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Open the file picker
      const file = await serviceRef.current.openPicker();

      if (!file) {
        // User cancelled
        return null;
      }

      // Read the file content
      const csv = await serviceRef.current.readFile(file);

      return {
        csv,
        fileName: file.name,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to import file';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  return {
    isConfigured,
    isConnected,
    isLoading,
    error,
    connect,
    disconnect,
    pickAndImport,
    clearError,
  };
}
