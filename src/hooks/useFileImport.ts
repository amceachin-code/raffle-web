'use client';

import { useState, useCallback, type DragEvent } from 'react';

interface UseFileImportOptions {
  accept?: string[];
  maxSizeBytes?: number;
  onFile?: (file: File) => void;
  onError?: (error: string) => void;
}

interface UseFileImportReturn {
  isDragging: boolean;
  error: string | null;
  handleDragEnter: (e: DragEvent) => void;
  handleDragLeave: (e: DragEvent) => void;
  handleDragOver: (e: DragEvent) => void;
  handleDrop: (e: DragEvent) => void;
  handleFileSelect: (files: FileList | null) => void;
  clearError: () => void;
}

export function useFileImport({
  accept = ['.csv'],
  maxSizeBytes = 10 * 1024 * 1024, // 10MB default
  onFile,
  onError,
}: UseFileImportOptions = {}): UseFileImportReturn {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragCounter, setDragCounter] = useState(0);

  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file size
      if (file.size > maxSizeBytes) {
        const sizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(1);
        return `File size exceeds ${sizeMB}MB limit`;
      }

      // Check file type
      if (accept.length > 0) {
        const fileName = file.name.toLowerCase();
        const fileType = file.type.toLowerCase();

        const isAccepted = accept.some((type) => {
          const lowerType = type.toLowerCase().trim();
          if (lowerType.startsWith('.')) {
            return fileName.endsWith(lowerType);
          }
          if (lowerType.includes('*')) {
            const [prefix] = lowerType.split('*');
            return fileType.startsWith(prefix);
          }
          return fileType === lowerType;
        });

        if (!isAccepted) {
          return `File type not accepted. Please upload ${accept.join(', ')}`;
        }
      }

      return null;
    },
    [accept, maxSizeBytes]
  );

  const processFile = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        onError?.(validationError);
        return;
      }

      setError(null);
      onFile?.(file);
    },
    [validateFile, onFile, onError]
  );

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((c) => c + 1);
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter((c) => {
      const newCount = c - 1;
      if (newCount === 0) {
        setIsDragging(false);
      }
      return newCount;
    });
  }, []);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      setDragCounter(0);

      const { files } = e.dataTransfer;
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isDragging,
    error,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFileSelect,
    clearError,
  };
}

/**
 * Read file content as text
 */
export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

/**
 * Read file content as ArrayBuffer
 */
export async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}
