'use client';

import { useEffect, useState, type ReactNode } from 'react';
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

// Animated wrapper for step transitions
function AnimatedStep({ children, isVisible }: { children: ReactNode; isVisible: boolean }) {
  const [shouldRender, setShouldRender] = useState(isVisible);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      // Small delay to trigger animation
      requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    } else {
      setIsAnimating(false);
      // Wait for animation to complete before unmounting
      const timeout = setTimeout(() => {
        setShouldRender(false);
      }, 150);
      return () => clearTimeout(timeout);
    }
  }, [isVisible]);

  if (!shouldRender) return null;

  return (
    <div
      className={`transition-all duration-150 motion-reduce:transition-none ${
        isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      {children}
    </div>
  );
}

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
      <main id="main-content" className="pb-12" role="main" aria-label="Raffle workflow" tabIndex={-1}>
        <AnimatedStep isVisible={currentStep === 'import-participants'}>
          <ImportParticipants />
        </AnimatedStep>
        <AnimatedStep isVisible={currentStep === 'import-prizes'}>
          <ImportPrizes />
        </AnimatedStep>
        <AnimatedStep isVisible={currentStep === 'configure'}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <Configure />
            <div className="max-w-4xl mx-auto px-6">
              <ComplianceBanner />
            </div>
          </div>
        </AnimatedStep>
        <AnimatedStep isVisible={currentStep === 'draw'}>
          <DrawWinners />
        </AnimatedStep>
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
