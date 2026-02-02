'use client';

import { useState } from 'react';
import type { RaffleResult } from '@/core/types';
import { WinnerCard } from './WinnerCard';
import { Button } from '@/components/ui';

interface ResultsListProps {
  results: RaffleResult[];
  maxHeight?: string;
}

export function ResultsList({ results, maxHeight = '400px' }: ResultsListProps) {
  const [viewMode, setViewMode] = useState<'compact' | 'detailed'>('compact');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredResults = results.filter((result) => {
    const query = searchQuery.toLowerCase();
    return (
      result.winner.name.toLowerCase().includes(query) ||
      result.winner.email?.toLowerCase().includes(query) ||
      result.winner.externalId?.toLowerCase().includes(query) ||
      result.prizeName.toLowerCase().includes(query)
    );
  });

  if (results.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No winners yet. Start drawing to see results here.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Winners ({results.length})
        </h3>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative flex-1 sm:w-48">
            <label htmlFor="winners-search" className="sr-only">Search winners</label>
            <input
              id="winners-search"
              type="search"
              placeholder="Search winners..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none"
              aria-describedby={searchQuery ? 'search-results-count' : undefined}
            />
            <svg
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* View Toggle */}
          <div className="flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden" role="group" aria-label="View mode">
            <button
              onClick={() => setViewMode('compact')}
              className={`px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset ${
                viewMode === 'compact'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
              aria-label="Compact view"
              aria-pressed={viewMode === 'compact'}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('detailed')}
              className={`px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset ${
                viewMode === 'detailed'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
              aria-label="Detailed view"
              aria-pressed={viewMode === 'detailed'}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div
        className="overflow-y-auto space-y-2"
        style={{ maxHeight }}
        role="list"
        aria-label="Winners list"
      >
        {filteredResults.length === 0 ? (
          <p className="text-center py-4 text-gray-500 dark:text-gray-400">
            No results match your search.
          </p>
        ) : (
          filteredResults.map((result, index) => (
            <WinnerCard
              key={result.id}
              result={result}
              index={index}
              compact={viewMode === 'compact'}
            />
          ))
        )}
      </div>

      {/* Search results count */}
      {searchQuery && filteredResults.length !== results.length && (
        <p id="search-results-count" className="text-sm text-gray-500 dark:text-gray-400 text-center" role="status" aria-live="polite">
          Showing {filteredResults.length} of {results.length} results
        </p>
      )}
    </div>
  );
}
