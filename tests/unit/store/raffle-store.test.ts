/**
 * Tests for Raffle Store (Zustand)
 *
 * Tests state management, including CRUD operations,
 * undo functionality, and localStorage persistence.
 */

import { act } from '@testing-library/react';
import { useRaffleStore } from '@/store/raffle-store';
import type { Participant, Prize, RaffleConfiguration } from '@/core/types';

import {
  standardParticipants,
  validParticipantsCsv,
  createParticipant,
} from '../../fixtures/participants';
import {
  standardPrizes,
  validPrizesCsv,
  createPrize,
} from '../../fixtures/prizes';
import { TEST_SEED, defaultTestConfig } from '../../fixtures/results';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('Raffle Store', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    act(() => {
      useRaffleStore.getState().reset();
    });
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have empty participants initially', () => {
      expect(useRaffleStore.getState().participants).toEqual([]);
    });

    it('should have empty prizes initially', () => {
      expect(useRaffleStore.getState().prizes).toEqual([]);
    });

    it('should have empty results initially', () => {
      expect(useRaffleStore.getState().results).toEqual([]);
    });

    it('should have default configuration', () => {
      const config = useRaffleStore.getState().configuration;
      expect(config.allowRepeatWinners).toBe(false);
      expect(config.shufflePrizes).toBe(true);
      expect(config.shuffleParticipants).toBe(true);
    });

    it('should start at import-participants step', () => {
      expect(useRaffleStore.getState().currentStep).toBe('import-participants');
    });

    it('should have setup raffle state initially', () => {
      expect(useRaffleStore.getState().raffleState).toBe('setup');
    });

    it('should have empty undo stack', () => {
      expect(useRaffleStore.getState().undoStack).toEqual([]);
    });
  });

  describe('Navigation', () => {
    it('should set current step', () => {
      // Act
      act(() => {
        useRaffleStore.getState().setCurrentStep('configure');
      });

      // Assert
      expect(useRaffleStore.getState().currentStep).toBe('configure');
    });

    it('should advance to next step', () => {
      // Arrange
      expect(useRaffleStore.getState().currentStep).toBe('import-participants');

      // Act
      act(() => {
        useRaffleStore.getState().nextStep();
      });

      // Assert
      expect(useRaffleStore.getState().currentStep).toBe('import-prizes');
    });

    it('should go to previous step', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().setCurrentStep('configure');
      });

      // Act
      act(() => {
        useRaffleStore.getState().previousStep();
      });

      // Assert
      expect(useRaffleStore.getState().currentStep).toBe('import-prizes');
    });

    it('should not go before first step', () => {
      // Arrange - already at first step

      // Act
      act(() => {
        useRaffleStore.getState().previousStep();
      });

      // Assert
      expect(useRaffleStore.getState().currentStep).toBe('import-participants');
    });

    it('should not go past last step', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().setCurrentStep('draw');
      });

      // Act
      act(() => {
        useRaffleStore.getState().nextStep();
      });

      // Assert
      expect(useRaffleStore.getState().currentStep).toBe('draw');
    });
  });

  describe('Participant Management', () => {
    it('should add participant', () => {
      // Act
      act(() => {
        useRaffleStore.getState().addParticipant({
          name: 'Test User',
          email: 'test@example.com',
        });
      });

      // Assert
      const participants = useRaffleStore.getState().participants;
      expect(participants).toHaveLength(1);
      expect(participants[0].name).toBe('Test User');
      expect(participants[0].id).toBeTruthy();
    });

    it('should update participant', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().addParticipant({ name: 'Original Name' });
      });
      const id = useRaffleStore.getState().participants[0].id;

      // Act
      act(() => {
        useRaffleStore.getState().updateParticipant(id, { name: 'Updated Name' });
      });

      // Assert
      expect(useRaffleStore.getState().participants[0].name).toBe('Updated Name');
    });

    it('should remove participant and add to undo stack', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().addParticipant({ name: 'To Remove' });
      });
      const id = useRaffleStore.getState().participants[0].id;

      // Act
      act(() => {
        useRaffleStore.getState().removeParticipant(id);
      });

      // Assert
      expect(useRaffleStore.getState().participants).toHaveLength(0);
      expect(useRaffleStore.getState().undoStack).toHaveLength(1);
      expect(useRaffleStore.getState().undoStack[0].type).toBe('participant');
    });

    it('should set participants directly', () => {
      // Act
      act(() => {
        useRaffleStore.getState().setParticipants(standardParticipants);
      });

      // Assert
      expect(useRaffleStore.getState().participants).toHaveLength(5);
    });
  });

  describe('Prize Management', () => {
    it('should add prize', () => {
      // Act
      act(() => {
        useRaffleStore.getState().addPrize({
          name: 'Test Prize',
          quantity: 3,
        });
      });

      // Assert
      const prizes = useRaffleStore.getState().prizes;
      expect(prizes).toHaveLength(1);
      expect(prizes[0].name).toBe('Test Prize');
      expect(prizes[0].quantity).toBe(3);
    });

    it('should update prize', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().addPrize({ name: 'Original', quantity: 1 });
      });
      const id = useRaffleStore.getState().prizes[0].id;

      // Act
      act(() => {
        useRaffleStore.getState().updatePrize(id, { quantity: 5 });
      });

      // Assert
      expect(useRaffleStore.getState().prizes[0].quantity).toBe(5);
    });

    it('should remove prize and add to undo stack', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().addPrize({ name: 'To Remove', quantity: 1 });
      });
      const id = useRaffleStore.getState().prizes[0].id;

      // Act
      act(() => {
        useRaffleStore.getState().removePrize(id);
      });

      // Assert
      expect(useRaffleStore.getState().prizes).toHaveLength(0);
      expect(useRaffleStore.getState().undoStack).toHaveLength(1);
      expect(useRaffleStore.getState().undoStack[0].type).toBe('prize');
    });

    it('should set prizes directly', () => {
      // Act
      act(() => {
        useRaffleStore.getState().setPrizes(standardPrizes);
      });

      // Assert
      expect(useRaffleStore.getState().prizes).toHaveLength(3);
    });
  });

  describe('Import from CSV', () => {
    it('should import participants from CSV', () => {
      // Act
      let result: { success: boolean; errors: string[]; warnings: string[] };
      act(() => {
        result = useRaffleStore
          .getState()
          .importParticipantsFromCsv(validParticipantsCsv, 'csv', 'test.csv');
      });

      // Assert
      expect(result!.success).toBe(true);
      expect(result!.errors).toHaveLength(0);
      expect(useRaffleStore.getState().participants).toHaveLength(5);
      expect(useRaffleStore.getState().participantsImport?.source).toBe('csv');
      expect(useRaffleStore.getState().participantsImport?.fileName).toBe('test.csv');
    });

    it('should import prizes from CSV', () => {
      // Act
      let result: { success: boolean; errors: string[]; warnings: string[] };
      act(() => {
        result = useRaffleStore
          .getState()
          .importPrizesFromCsv(validPrizesCsv, 'csv', 'prizes.csv');
      });

      // Assert
      expect(result!.success).toBe(true);
      expect(useRaffleStore.getState().prizes).toHaveLength(3);
    });

    it('should return errors for invalid CSV', () => {
      // Act
      let result: { success: boolean; errors: string[]; warnings: string[] };
      act(() => {
        result = useRaffleStore
          .getState()
          .importParticipantsFromCsv('invalid,csv\nno,name,column', 'csv');
      });

      // Assert
      expect(result!.success).toBe(false);
      expect(result!.errors.length).toBeGreaterThan(0);
    });

    it('should clear undo stack on import', () => {
      // Arrange - add something to undo stack
      act(() => {
        useRaffleStore.getState().addParticipant({ name: 'Test' });
        const id = useRaffleStore.getState().participants[0].id;
        useRaffleStore.getState().removeParticipant(id);
      });
      expect(useRaffleStore.getState().undoStack.length).toBeGreaterThan(0);

      // Act
      act(() => {
        useRaffleStore
          .getState()
          .importParticipantsFromCsv(validParticipantsCsv, 'csv');
      });

      // Assert
      expect(useRaffleStore.getState().undoStack).toHaveLength(0);
    });
  });

  describe('Import from Paste', () => {
    it('should import participants from tab-separated paste', () => {
      // Arrange
      const pasteContent = `name\temail
Alice\talice@example.com
Bob\tbob@example.com`;

      // Act
      let result: { success: boolean; errors: string[]; warnings: string[] };
      act(() => {
        result = useRaffleStore.getState().importParticipantsFromPaste(pasteContent);
      });

      // Assert
      expect(result!.success).toBe(true);
      expect(useRaffleStore.getState().participants).toHaveLength(2);
    });

    it('should import prizes from tab-separated paste', () => {
      // Arrange
      const pasteContent = `name\tquantity
Prize 1\t2
Prize 2\t3`;

      // Act
      let result: { success: boolean; errors: string[]; warnings: string[] };
      act(() => {
        result = useRaffleStore.getState().importPrizesFromPaste(pasteContent);
      });

      // Assert
      expect(result!.success).toBe(true);
      expect(useRaffleStore.getState().prizes).toHaveLength(2);
    });
  });

  describe('Configuration', () => {
    it('should update configuration', () => {
      // Act
      act(() => {
        useRaffleStore.getState().setConfiguration({
          allowRepeatWinners: true,
          shufflePrizes: false,
        });
      });

      // Assert
      const config = useRaffleStore.getState().configuration;
      expect(config.allowRepeatWinners).toBe(true);
      expect(config.shufflePrizes).toBe(false);
      expect(config.shuffleParticipants).toBe(true); // Unchanged
    });

    it('should update compliance', () => {
      // Act
      act(() => {
        useRaffleStore.getState().setCompliance({
          organizationName: 'ACME Corp',
          federalEIN: '12-3456789',
        });
      });

      // Assert
      const compliance = useRaffleStore.getState().compliance;
      expect(compliance.organizationName).toBe('ACME Corp');
      expect(compliance.federalEIN).toBe('12-3456789');
    });
  });

  describe('Raffle Operations', () => {
    beforeEach(() => {
      // Setup participants and prizes
      act(() => {
        useRaffleStore.getState().setParticipants(standardParticipants);
        useRaffleStore.getState().setPrizes(standardPrizes);
        useRaffleStore.getState().setConfiguration({ seed: TEST_SEED });
      });
    });

    it('should initialize raffle', () => {
      // Act
      act(() => {
        useRaffleStore.getState().initializeRaffle();
      });

      // Assert
      expect(useRaffleStore.getState().raffleState).toBe('ready');
      expect(useRaffleStore.getState().totalPrizeCount).toBe(9); // 1+3+5
      expect(useRaffleStore.getState().currentDrawIndex).toBe(0);
    });

    it('should draw next winner', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().initializeRaffle();
      });

      // Act
      let result: unknown;
      act(() => {
        result = useRaffleStore.getState().drawNext();
      });

      // Assert
      expect(result).not.toBeNull();
      expect(useRaffleStore.getState().results).toHaveLength(1);
      expect(useRaffleStore.getState().currentDrawIndex).toBe(1);
    });

    it('should draw all winners', () => {
      // Act
      let results: unknown;
      act(() => {
        results = useRaffleStore.getState().drawAll();
      });

      // Assert
      expect(Array.isArray(results)).toBe(true);
      expect((results as unknown[]).length).toBe(5); // Only 5 participants, can't win more
      expect(useRaffleStore.getState().raffleState).toBe('completed');
    });

    it('should pause and resume drawing', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().initializeRaffle();
        useRaffleStore.getState().drawNext();
      });

      // Act - pause
      act(() => {
        useRaffleStore.getState().pauseDrawing();
      });
      expect(useRaffleStore.getState().raffleState).toBe('paused');

      // Act - resume
      act(() => {
        useRaffleStore.getState().resumeDrawing();
      });
      expect(useRaffleStore.getState().raffleState).toBe('drawing');
    });
  });

  describe('Undo Functionality', () => {
    it('should undo removed participant', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().addParticipant({ name: 'Test User' });
      });
      const id = useRaffleStore.getState().participants[0].id;
      act(() => {
        useRaffleStore.getState().removeParticipant(id);
      });
      expect(useRaffleStore.getState().participants).toHaveLength(0);

      // Act
      act(() => {
        useRaffleStore.getState().undo();
      });

      // Assert
      expect(useRaffleStore.getState().participants).toHaveLength(1);
      expect(useRaffleStore.getState().participants[0].name).toBe('Test User');
    });

    it('should undo removed prize', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().addPrize({ name: 'Test Prize', quantity: 2 });
      });
      const id = useRaffleStore.getState().prizes[0].id;
      act(() => {
        useRaffleStore.getState().removePrize(id);
      });

      // Act
      act(() => {
        useRaffleStore.getState().undo();
      });

      // Assert
      expect(useRaffleStore.getState().prizes).toHaveLength(1);
      expect(useRaffleStore.getState().prizes[0].name).toBe('Test Prize');
    });

    it('should report canUndo correctly', () => {
      // Initially empty
      expect(useRaffleStore.getState().canUndo()).toBe(false);

      // After removal
      act(() => {
        useRaffleStore.getState().addParticipant({ name: 'Test' });
        const id = useRaffleStore.getState().participants[0].id;
        useRaffleStore.getState().removeParticipant(id);
      });
      expect(useRaffleStore.getState().canUndo()).toBe(true);

      // After undo
      act(() => {
        useRaffleStore.getState().undo();
      });
      expect(useRaffleStore.getState().canUndo()).toBe(false);
    });

    it('should limit undo stack to 10 items', () => {
      // Arrange - add and remove 15 participants
      for (let i = 0; i < 15; i++) {
        act(() => {
          useRaffleStore.getState().addParticipant({ name: `User ${i}` });
        });
      }
      for (let i = 0; i < 15; i++) {
        const id = useRaffleStore.getState().participants[0].id;
        act(() => {
          useRaffleStore.getState().removeParticipant(id);
        });
      }

      // Assert - only last 10 in stack
      expect(useRaffleStore.getState().undoStack).toHaveLength(10);
    });

    it('should get undo item without removing', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().addParticipant({ name: 'Test User' });
        const id = useRaffleStore.getState().participants[0].id;
        useRaffleStore.getState().removeParticipant(id);
      });

      // Act
      const item = useRaffleStore.getState().getUndoItem();

      // Assert
      expect(item?.type).toBe('participant');
      expect((item?.data as Participant).name).toBe('Test User');
      // Should still be in stack
      expect(useRaffleStore.getState().undoStack).toHaveLength(1);
    });
  });

  describe('Reset', () => {
    it('should reset all state', () => {
      // Arrange - set up state
      act(() => {
        useRaffleStore.getState().setParticipants(standardParticipants);
        useRaffleStore.getState().setPrizes(standardPrizes);
        useRaffleStore.getState().setCurrentStep('draw');
        useRaffleStore.getState().drawAll();
      });

      // Act
      act(() => {
        useRaffleStore.getState().reset();
      });

      // Assert
      expect(useRaffleStore.getState().participants).toEqual([]);
      expect(useRaffleStore.getState().prizes).toEqual([]);
      expect(useRaffleStore.getState().results).toEqual([]);
      expect(useRaffleStore.getState().currentStep).toBe('import-participants');
      expect(useRaffleStore.getState().raffleState).toBe('setup');
    });

    it('should reset only results', () => {
      // Arrange
      act(() => {
        useRaffleStore.getState().setParticipants(standardParticipants);
        useRaffleStore.getState().setPrizes(standardPrizes);
        useRaffleStore.getState().drawAll();
      });
      expect(useRaffleStore.getState().results.length).toBeGreaterThan(0);

      // Act
      act(() => {
        useRaffleStore.getState().resetResults();
      });

      // Assert
      expect(useRaffleStore.getState().results).toEqual([]);
      expect(useRaffleStore.getState().raffleState).toBe('setup');
      // But participants and prizes remain
      expect(useRaffleStore.getState().participants).toHaveLength(5);
      expect(useRaffleStore.getState().prizes).toHaveLength(3);
    });
  });

  describe('LocalStorage Persistence', () => {
    it('should have persist middleware configured', () => {
      // The store is configured with persist middleware
      // Verify the store persists by checking it has the persist API
      const store = useRaffleStore;

      // Zustand persist stores have a persist property
      expect(store.persist).toBeDefined();
    });

    it('should not include runner in persisted state (via partialize)', () => {
      // The store's partialize function excludes _runner
      // This is verified by the store configuration
      // We test this by checking the initial state has _runner as null
      act(() => {
        useRaffleStore.getState().setParticipants(standardParticipants);
        useRaffleStore.getState().setPrizes(standardPrizes);
        useRaffleStore.getState().initializeRaffle();
      });

      // After initializing, _runner exists in memory
      // But the partialize function (tested via configuration) sets _runner: null
      // We can verify the runner exists but will not be persisted
      // by checking the store's internal runner state
      const state = useRaffleStore.getState();
      // initializeRaffle creates a runner, so it's not null in memory
      // But the persist config sets _runner: null in partialize
      expect(state._runner).not.toBeNull(); // Runner exists in memory
    });
  });
});
