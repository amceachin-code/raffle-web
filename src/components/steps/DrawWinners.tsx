'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button, Card, Progress, ConfirmDialog } from '@/components/ui';
import { CardReveal, ResultsList } from '@/components/raffle';
import { useRaffleStore } from '@/store/raffle-store';
import type { RaffleResult } from '@/core/types';

export function DrawWinners() {
  const {
    participants,
    prizes,
    configuration,
    results,
    raffleState,
    currentDrawIndex,
    totalPrizeCount,
    drawNext,
    drawAll,
    previousStep,
    resetResults,
    exportResults,
  } = useRaffleStore();

  const [latestResult, setLatestResult] = useState<RaffleResult | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [isDrawingAll, setIsDrawingAll] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);

  const totalPrizes = prizes.reduce((sum, prize) => sum + prize.quantity, 0);
  const isComplete = raffleState === 'completed' || results.length >= totalPrizes;
  const hasStarted = results.length > 0;
  const progress = totalPrizes > 0 ? (results.length / totalPrizes) * 100 : 0;

  const handleDrawNext = useCallback(() => {
    if (isRevealing) return;

    setIsRevealing(true);
    setLatestResult(null);

    // Delay the actual draw to sync with animation
    setTimeout(() => {
      const result = drawNext();
      if (result) {
        setLatestResult(result);
      }
    }, 100);
  }, [isRevealing, drawNext]);

  const handleRevealComplete = useCallback(() => {
    setIsRevealing(false);
  }, []);

  const handleDrawAll = async () => {
    setIsDrawingAll(true);
    const allResults = drawAll();
    if (allResults.length > 0) {
      setLatestResult(allResults[allResults.length - 1]);
    }
    setIsDrawingAll(false);
  };

  const handleReset = () => {
    resetResults();
    setLatestResult(null);
    setShowResetDialog(false);
  };

  // Keyboard shortcut for drawing
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (!isComplete && !isRevealing && !isDrawingAll) {
          e.preventDefault();
          handleDrawNext();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isComplete, isRevealing, isDrawingAll, handleDrawNext]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Draw Winners
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {isComplete
              ? 'All prizes have been drawn!'
              : hasStarted
              ? `${results.length} of ${totalPrizes} prizes drawn`
              : 'Ready to start the raffle drawing'}
          </p>
        </div>

        {/* Seed Display */}
        <div className="px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <p className="text-xs text-gray-500 dark:text-gray-400">Reproducibility Code</p>
          <p className="font-mono text-sm text-gray-900 dark:text-white">
            {configuration.seed.toString().slice(0, 20)}
            {configuration.seed.toString().length > 20 && '...'}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <Card padding="sm">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Drawing Progress
            </span>
            <span className="font-medium text-gray-900 dark:text-white">
              {results.length} / {totalPrizes}
            </span>
          </div>
          <Progress
            value={results.length}
            max={totalPrizes}
            size="md"
            variant={isComplete ? 'success' : 'default'}
          />
        </div>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card Reveal */}
        <Card className="lg:row-span-2 flex flex-col">
          <div className="flex-1 flex items-center justify-center py-8">
            <CardReveal
              result={latestResult}
              isRevealing={isRevealing}
              onRevealComplete={handleRevealComplete}
            />
          </div>

          {/* Draw Controls */}
          <div className="border-t border-gray-200 dark:border-gray-700 p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleDrawNext}
                disabled={isComplete || isRevealing || isDrawingAll}
                isLoading={isRevealing}
                className="flex-1"
                size="lg"
              >
                {isRevealing ? 'Drawing...' : isComplete ? 'All Done!' : 'Draw Next'}
              </Button>

              {!isComplete && results.length === 0 && (
                <Button
                  variant="outline"
                  onClick={handleDrawAll}
                  disabled={isRevealing || isDrawingAll}
                  isLoading={isDrawingAll}
                >
                  Draw All
                </Button>
              )}
            </div>

            {!isComplete && (
              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2">
                Press <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Space</kbd> or{' '}
                <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Enter</kbd> to draw
              </p>
            )}
          </div>
        </Card>

        {/* Results List */}
        <Card>
          <ResultsList results={results} maxHeight="500px" />
        </Card>

        {/* Actions */}
        <Card className="lg:col-start-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Actions
          </h3>

          <div className="space-y-3">
            <Button
              variant="primary"
              onClick={exportResults}
              disabled={results.length === 0}
              className="w-full"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export to Excel
            </Button>

            {hasStarted && (
              <Button
                variant="destructive"
                onClick={() => setShowResetDialog(true)}
                className="w-full"
              >
                Reset Drawing
              </Button>
            )}

            <Button
              variant="outline"
              onClick={previousStep}
              disabled={hasStarted}
              className="w-full"
            >
              Back to Configure
            </Button>

            {hasStarted && !isComplete && (
              <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                Cannot go back once drawing has started.
                Reset to start over.
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        open={showResetDialog}
        onClose={() => setShowResetDialog(false)}
        onConfirm={handleReset}
        title="Reset Drawing?"
        description="This will clear all drawn winners. You'll need to start the drawing from the beginning. This action cannot be undone."
        confirmLabel="Reset"
        variant="destructive"
      />
    </div>
  );
}
