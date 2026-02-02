'use client';

import { useState } from 'react';
import { Button, Card, Input } from '@/components/ui';
import { useRaffleStore } from '@/store/raffle-store';

export function Configure() {
  const {
    participants,
    prizes,
    configuration,
    setConfiguration,
    nextStep,
    previousStep,
  } = useRaffleStore();

  const [seedInput, setSeedInput] = useState(configuration.seed.toString());
  const [seedError, setSeedError] = useState<string | null>(null);

  const totalPrizes = prizes.reduce((sum, prize) => sum + prize.quantity, 0);
  const canAllowRepeat = participants.length < totalPrizes;

  const handleSeedChange = (value: string) => {
    setSeedInput(value);
    setSeedError(null);

    // Validate and update seed
    const trimmed = value.trim();
    if (!trimmed) {
      setSeedError('Seed is required');
      return;
    }

    try {
      const seedValue = BigInt(trimmed);
      setConfiguration({ seed: seedValue });
    } catch {
      setSeedError('Please enter a valid number');
    }
  };

  const generateRandomSeed = () => {
    const randomSeed = BigInt(Date.now()) * BigInt(Math.floor(Math.random() * 1000000));
    setSeedInput(randomSeed.toString());
    setConfiguration({ seed: randomSeed });
    setSeedError(null);
  };

  const handleAllowRepeatChange = (allow: boolean) => {
    setConfiguration({ allowRepeatWinners: allow });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Configure Raffle
        </h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Set the seed value and winner rules for the drawing.
        </p>
      </div>

      {/* Summary */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <div className="flex flex-wrap gap-6">
          <div>
            <span className="text-sm text-blue-600 dark:text-blue-400">Participants</span>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {participants.length}
            </p>
          </div>
          <div>
            <span className="text-sm text-blue-600 dark:text-blue-400">Prizes</span>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {totalPrizes}
            </p>
          </div>
          <div>
            <span className="text-sm text-blue-600 dark:text-blue-400">Unique Prizes</span>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {prizes.length}
            </p>
          </div>
        </div>
      </Card>

      {/* Reproducibility Code */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Reproducibility Code
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          This code ensures the raffle can be verified. Anyone with the same seed,
          participants, and prizes will get identical results.
        </p>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="seed"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Seed Value
            </label>
            <div className="flex gap-2">
              <Input
                id="seed"
                type="text"
                value={seedInput}
                onChange={(e) => handleSeedChange(e.target.value)}
                placeholder="Enter a number"
                className="flex-1 font-mono"
                error={seedError || undefined}
              />
              <Button variant="outline" onClick={generateRandomSeed}>
                Generate
              </Button>
            </div>
            {seedError && (
              <p className="mt-1 text-sm text-red-600">{seedError}</p>
            )}
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-500">
            Share this code with participants so they can verify the drawing was fair.
          </p>
        </div>
      </Card>

      {/* Winner Rules */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Winner Rules
        </h3>

        <div className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="radio"
              name="allowRepeat"
              checked={!configuration.allowRepeatWinners}
              onChange={() => handleAllowRepeatChange(false)}
              className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <div>
              <span className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600">
                Each participant can win only once
              </span>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Once a participant wins a prize, they are removed from the pool.
                {participants.length > totalPrizes && (
                  <span className="text-gray-600 dark:text-gray-500">
                    {' '}({participants.length - totalPrizes} participants will not win)
                  </span>
                )}
              </p>
            </div>
          </label>

          <label
            className={`flex items-start gap-3 cursor-pointer group ${
              !canAllowRepeat && !configuration.allowRepeatWinners
                ? 'opacity-50 cursor-not-allowed'
                : ''
            }`}
          >
            <input
              type="radio"
              name="allowRepeat"
              checked={configuration.allowRepeatWinners}
              onChange={() => handleAllowRepeatChange(true)}
              disabled={!canAllowRepeat && !configuration.allowRepeatWinners}
              className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <div>
              <span className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600">
                Participants can win multiple prizes
              </span>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Winners stay in the pool and can win additional prizes.
              </p>
              {!canAllowRepeat && !configuration.allowRepeatWinners && (
                <p className="text-sm text-yellow-600 dark:text-yellow-500 mt-1">
                  Only available when there are more prizes than participants.
                </p>
              )}
            </div>
          </label>
        </div>
      </Card>

      {/* Advanced Options */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Shuffle Options
        </h3>

        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={configuration.shuffleParticipants}
              onChange={(e) =>
                setConfiguration({ shuffleParticipants: e.target.checked })
              }
              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-gray-900 dark:text-white">
              Shuffle participants before drawing
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={configuration.shufflePrizes}
              onChange={(e) =>
                setConfiguration({ shufflePrizes: e.target.checked })
              }
              className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-gray-900 dark:text-white">
              Shuffle prize order before drawing
            </span>
          </label>
        </div>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={previousStep}>
          Back
        </Button>
        <Button onClick={nextStep} disabled={!!seedError}>
          Continue to Draw
        </Button>
      </div>
    </div>
  );
}
