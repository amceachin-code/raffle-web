'use client';

import type { RaffleStep } from '@/core/types';

const STEPS: { key: RaffleStep; label: string; shortLabel: string }[] = [
  { key: 'import-participants', label: 'Import Participants', shortLabel: 'Participants' },
  { key: 'import-prizes', label: 'Import Prizes', shortLabel: 'Prizes' },
  { key: 'configure', label: 'Configure', shortLabel: 'Configure' },
  { key: 'draw', label: 'Draw Winners', shortLabel: 'Draw' },
];

interface StepIndicatorProps {
  currentStep: RaffleStep;
  onStepClick?: (step: RaffleStep) => void;
  canNavigate?: (step: RaffleStep) => boolean;
}

export function StepIndicator({
  currentStep,
  onStepClick,
  canNavigate,
}: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isClickable = canNavigate?.(step.key) ?? isCompleted;

          return (
            <li key={step.key} className="flex-1 relative">
              {/* Connector line */}
              {index > 0 && (
                <div
                  className={`
                    absolute left-0 top-4 -translate-y-1/2 w-full h-0.5
                    ${index <= currentIndex ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}
                    -translate-x-1/2
                  `}
                  aria-hidden="true"
                />
              )}

              <button
                onClick={() => isClickable && onStepClick?.(step.key)}
                disabled={!isClickable}
                className={`
                  relative flex flex-col items-center group
                  ${isClickable ? 'cursor-pointer' : 'cursor-default'}
                `}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {/* Step circle */}
                <span
                  className={`
                    relative z-10 flex items-center justify-center
                    w-8 h-8 rounded-full border-2 transition-all duration-200
                    ${
                      isCompleted
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : isCurrent
                        ? 'bg-white dark:bg-gray-800 border-blue-600 text-blue-600'
                        : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-500'
                    }
                    ${isClickable && !isCurrent ? 'group-hover:border-blue-400' : ''}
                  `}
                >
                  {isCompleted ? (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </span>

                {/* Step label */}
                <span
                  className={`
                    mt-2 text-xs font-medium text-center
                    hidden sm:block
                    ${
                      isCurrent
                        ? 'text-blue-600 dark:text-blue-400'
                        : isCompleted
                        ? 'text-gray-700 dark:text-gray-300'
                        : 'text-gray-500 dark:text-gray-500'
                    }
                  `}
                >
                  {step.label}
                </span>
                <span
                  className={`
                    mt-2 text-xs font-medium text-center
                    sm:hidden
                    ${
                      isCurrent
                        ? 'text-blue-600 dark:text-blue-400'
                        : isCompleted
                        ? 'text-gray-700 dark:text-gray-300'
                        : 'text-gray-500 dark:text-gray-500'
                    }
                  `}
                >
                  {step.shortLabel}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
