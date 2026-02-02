'use client';

import { useRaffleStore } from '@/store/raffle-store';
import { Header } from '@/components/Header';
import {
  StepIndicator,
  ImportParticipants,
  ImportPrizes,
  Configure,
  DrawWinners,
} from '@/components/steps';
import { ComplianceBanner } from '@/components/compliance';
import type { RaffleStep } from '@/core/types';

export default function RafflePage() {
  const { currentStep, setCurrentStep, participants, prizes, results, raffleState } =
    useRaffleStore();

  // Determine which steps can be navigated to
  const canNavigate = (step: RaffleStep): boolean => {
    // If drawing has started, don't allow navigation
    if (results.length > 0 && raffleState !== 'setup') {
      return step === 'draw';
    }

    switch (step) {
      case 'import-participants':
        return true;
      case 'import-prizes':
        return participants.length > 0;
      case 'configure':
        return participants.length > 0 && prizes.length > 0;
      case 'draw':
        return participants.length > 0 && prizes.length > 0;
      default:
        return false;
    }
  };

  const handleStepClick = (step: RaffleStep) => {
    if (canNavigate(step)) {
      setCurrentStep(step);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <Header />

      {/* Step Indicator */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <StepIndicator
          currentStep={currentStep}
          onStepClick={handleStepClick}
          canNavigate={canNavigate}
        />
      </div>

      {/* Main Content */}
      <main className="pb-12">
        {currentStep === 'import-participants' && <ImportParticipants />}
        {currentStep === 'import-prizes' && <ImportPrizes />}
        {currentStep === 'configure' && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <Configure />
            <div className="max-w-4xl mx-auto px-6">
              <ComplianceBanner />
            </div>
          </div>
        )}
        {currentStep === 'draw' && <DrawWinners />}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Raffle App - Fair & Transparent Drawings
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span>Results are reproducible with the same seed</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
