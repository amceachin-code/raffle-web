'use client';

import { useCallback, useState, type DragEvent, type ChangeEvent } from 'react';

interface FileDropZoneProps {
  onFile: (file: File) => void;
  accept?: string;
  label?: string;
  description?: string;
  disabled?: boolean;
  error?: string;
  maxSizeBytes?: number;
}

export function FileDropZone({
  onFile,
  accept = '.csv',
  label = 'Drop file here or click to browse',
  description,
  disabled = false,
  error,
  maxSizeBytes = 10 * 1024 * 1024, // 10MB default
}: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file size
      if (file.size > maxSizeBytes) {
        const sizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(1);
        return `File size exceeds ${sizeMB}MB limit`;
      }

      // Check file type if accept is specified
      if (accept) {
        const acceptedTypes = accept.split(',').map((t) => t.trim().toLowerCase());
        const fileName = file.name.toLowerCase();
        const fileType = file.type.toLowerCase();

        const isAccepted = acceptedTypes.some((type) => {
          if (type.startsWith('.')) {
            return fileName.endsWith(type);
          }
          if (type.includes('*')) {
            const [prefix] = type.split('*');
            return fileType.startsWith(prefix);
          }
          return fileType === type;
        });

        if (!isAccepted) {
          return `File type not accepted. Please upload ${accept}`;
        }
      }

      return null;
    },
    [accept, maxSizeBytes]
  );

  const handleFile = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setLocalError(validationError);
        return;
      }
      setLocalError(null);
      onFile(file);
    },
    [onFile, validateFile]
  );

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) {
        setIsDragging(true);
      }
    },
    [disabled]
  );

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (disabled) return;

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [disabled, handleFile]
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
      // Reset input value to allow re-selecting the same file
      e.target.value = '';
    },
    [handleFile]
  );

  const displayError = error || localError;

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-lg p-8
          transition-colors duration-150 motion-reduce:transition-none cursor-pointer
          focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 dark:focus-within:ring-offset-gray-900
          ${
            disabled
              ? 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 cursor-not-allowed'
              : isDragging
              ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-400 dark:border-blue-500'
              : displayError
              ? 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-500 hover:border-red-400 dark:hover:border-red-400'
              : 'bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-100 dark:hover:bg-gray-750'
          }
        `}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleInputChange}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          aria-label={label}
        />
        <div className="text-center">
          <svg
            className={`mx-auto h-12 w-12 ${
              displayError ? 'text-red-400 dark:text-red-500' : 'text-gray-400 dark:text-gray-500'
            }`}
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p
            className={`mt-4 text-sm font-medium ${
              displayError ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
            }`}
          >
            {label}
          </p>
          {description && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{description}</p>
          )}
          {accept && (
            <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
              Accepts: {accept}
            </p>
          )}
        </div>
      </div>
      {displayError && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
          {displayError}
        </p>
      )}
    </div>
  );
}
