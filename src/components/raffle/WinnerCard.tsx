'use client';

import type { RaffleResult } from '@/core/types';

interface WinnerCardProps {
  result: RaffleResult;
  index: number;
  compact?: boolean;
}

export function WinnerCard({ result, index, compact = false }: WinnerCardProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-sm transition-shadow">
        <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 text-white font-bold text-sm">
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 dark:text-white truncate">
            {result.winner.name}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {result.prizeName}
            {result.prizeInstanceNumber > 1 && ` #${result.prizeInstanceNumber}`}
          </p>
        </div>
        <span className="text-lg">🏆</span>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        {/* Position Badge */}
        <div className="flex-shrink-0">
          <div
            className={`
              w-12 h-12 flex items-center justify-center rounded-full font-bold text-white
              ${
                index === 0
                  ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-lg'
                  : index === 1
                  ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-lg'
                  : index === 2
                  ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-lg'
                  : 'bg-gradient-to-br from-blue-400 to-blue-600'
              }
            `}
          >
            {index + 1}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Prize */}
          <div className="mb-2">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">
              🎁 {result.prizeName}
              {result.prizeInstanceNumber > 1 && (
                <span className="text-purple-500 dark:text-purple-400">
                  #{result.prizeInstanceNumber}
                </span>
              )}
            </span>
          </div>

          {/* Winner */}
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {result.winner.name}
          </h3>

          {result.winner.email && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {result.winner.email}
            </p>
          )}

          {result.winner.externalId && (
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              ID: {result.winner.externalId}
            </p>
          )}
        </div>

        {/* Trophy */}
        <div className="flex-shrink-0 text-2xl">
          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏆'}
        </div>
      </div>
    </div>
  );
}
