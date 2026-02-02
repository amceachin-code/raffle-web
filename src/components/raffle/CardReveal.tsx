'use client';

import { useState, useEffect, useCallback } from 'react';
import type { RaffleResult } from '@/core/types';

interface CardRevealProps {
  result: RaffleResult | null;
  isRevealing: boolean;
  onRevealComplete?: () => void;
}

function usePrefersReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersReducedMotion;
}

export function CardReveal({ result, isRevealing, onRevealComplete }: CardRevealProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (isRevealing && result) {
      // Start flip animation
      setIsFlipped(false);
      setShowContent(false);

      if (prefersReducedMotion) {
        // Skip animation for reduced motion
        setIsFlipped(true);
        setShowContent(true);
        onRevealComplete?.();
        return;
      }

      // Flip card after a brief delay
      const flipTimeout = setTimeout(() => {
        setIsFlipped(true);
      }, 100);

      // Show content after flip completes
      const contentTimeout = setTimeout(() => {
        setShowContent(true);
        onRevealComplete?.();
      }, 700);

      return () => {
        clearTimeout(flipTimeout);
        clearTimeout(contentTimeout);
      };
    }
  }, [isRevealing, result, onRevealComplete, prefersReducedMotion]);

  if (!result && !isRevealing) {
    return (
      <div className="perspective-1000">
        <div className="w-72 h-96 mx-auto">
          <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
            <p className="text-gray-500 dark:text-gray-400 text-center px-4">
              Click &quot;Draw Next&quot; to reveal a winner
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="perspective-1000">
      {/* Screen reader announcement */}
      {showContent && result && (
        <div className="sr-only" role="status" aria-live="polite">
          Winner announced: {result.winner.name} has won {result.prizeName}!
        </div>
      )}
      <div
        className={`
          w-72 h-96 mx-auto transform-style-3d
          ${prefersReducedMotion ? '' : 'transition-transform duration-600'}
          ${isFlipped ? 'rotate-y-180' : ''}
        `}
        style={{
          transformStyle: 'preserve-3d',
          transition: prefersReducedMotion ? 'none' : 'transform 0.6s',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
        role="img"
        aria-label={showContent && result ? `Winner card showing ${result.winner.name} won ${result.prizeName}` : 'Raffle card'}
      >
        {/* Card Back */}
        <div
          className="absolute inset-0 w-full h-full rounded-2xl backface-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="w-full h-full rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 p-1">
            <div className="w-full h-full rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">🎲</div>
                <p className="text-white font-semibold text-lg">Drawing...</p>
              </div>
            </div>
          </div>
        </div>

        {/* Card Front */}
        <div
          className="absolute inset-0 w-full h-full rounded-2xl backface-hidden"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="w-full h-full rounded-2xl bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 p-1 shadow-2xl">
            <div className="w-full h-full rounded-xl bg-white dark:bg-gray-800 flex flex-col items-center justify-center p-6">
              {showContent && result && (
                <>
                  {/* Trophy */}
                  <div className={`text-5xl mb-4 ${prefersReducedMotion ? '' : 'animate-bounce'}`} role="img" aria-label="Trophy">🏆</div>

                  {/* Prize */}
                  <div className="text-center mb-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Prize #{result.drawOrder}
                    </p>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                      {result.prizeName}
                    </h3>
                    {result.prizeInstanceNumber > 1 && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        (#{result.prizeInstanceNumber})
                      </p>
                    )}
                  </div>

                  {/* Divider */}
                  <div className="w-16 h-1 bg-gradient-to-r from-yellow-400 to-orange-500 rounded mb-4" />

                  {/* Winner */}
                  <div className="text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Winner
                    </p>
                    <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-500 mt-1">
                      {result.winner.name}
                    </h2>
                    {result.winner.email && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {result.winner.email}
                      </p>
                    )}
                    {result.winner.externalId && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        ID: {result.winner.externalId}
                      </p>
                    )}
                  </div>

                  {/* Confetti effect - hidden when reduced motion is preferred */}
                  {!prefersReducedMotion && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl" aria-hidden="true">
                      <div className="confetti-container">
                        {[...Array(20)].map((_, i) => (
                          <div
                            key={i}
                            className="confetti"
                            style={{
                              left: `${Math.random() * 100}%`,
                              animationDelay: `${Math.random() * 0.5}s`,
                              backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'][
                                Math.floor(Math.random() * 5)
                              ],
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .confetti {
          position: absolute;
          width: 10px;
          height: 10px;
          top: -10px;
          animation: confetti-fall 3s ease-in-out forwards;
        }
        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(400px) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
