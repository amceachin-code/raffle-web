/**
 * Zustand store for raffle state management
 * Includes localStorage persistence for auto-save/recovery
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Participant,
  Prize,
  RaffleResult,
  RaffleConfiguration,
  RaffleCompliance,
  ImportSource,
  ImportMetadata,
  RaffleStep,
  RaffleState,
} from '@/core/types';
import {
  parseParticipants,
  parsePrizes,
  parseTabSeparatedParticipants,
  parseTabSeparatedPrizes,
} from '@/core/csv-parser';
import { RaffleRunner, runRaffle } from '@/core/raffle';
import { exportToExcel } from '@/core/excel-exporter';

interface UndoEntry {
  type: 'participant' | 'prize';
  data: Participant | Prize;
  timestamp: number;
}

interface RaffleStoreState {
  // Data
  participants: Participant[];
  prizes: Prize[];
  results: RaffleResult[];
  configuration: RaffleConfiguration;
  compliance: RaffleCompliance;

  // Import metadata
  participantsImport: ImportMetadata | null;
  prizesImport: ImportMetadata | null;

  // UI State
  currentStep: RaffleStep;
  raffleState: RaffleState;
  currentDrawIndex: number;
  totalPrizeCount: number;

  // Undo stack (last 10 deletions)
  undoStack: UndoEntry[];

  // Runner instance (not persisted)
  _runner: RaffleRunner | null;
}

interface RaffleStoreActions {
  // Navigation
  setCurrentStep: (step: RaffleStep) => void;
  nextStep: () => void;
  previousStep: () => void;

  // Manual Entry
  addParticipant: (participant: Omit<Participant, 'id'>) => void;
  addPrize: (prize: Omit<Prize, 'id'>) => void;
  updateParticipant: (id: string, updates: Partial<Participant>) => void;
  updatePrize: (id: string, updates: Partial<Prize>) => void;
  removeParticipant: (id: string) => void;
  removePrize: (id: string) => void;

  // Bulk Import
  importParticipantsFromCsv: (
    csv: string,
    source: ImportSource,
    fileName?: string
  ) => { success: boolean; errors: string[]; warnings: string[] };
  importPrizesFromCsv: (
    csv: string,
    source: ImportSource,
    fileName?: string
  ) => { success: boolean; errors: string[]; warnings: string[] };
  importParticipantsFromPaste: (
    text: string
  ) => { success: boolean; errors: string[]; warnings: string[] };
  importPrizesFromPaste: (
    text: string
  ) => { success: boolean; errors: string[]; warnings: string[] };

  // Set data directly (for preview table edits)
  setParticipants: (participants: Participant[]) => void;
  setPrizes: (prizes: Prize[]) => void;

  // Configuration
  setConfiguration: (config: Partial<RaffleConfiguration>) => void;
  setCompliance: (compliance: Partial<RaffleCompliance>) => void;

  // Raffle Operations
  initializeRaffle: () => void;
  drawNext: () => RaffleResult | null;
  drawAll: () => RaffleResult[];
  pauseDrawing: () => void;
  resumeDrawing: () => void;

  // Undo
  undo: () => void;
  canUndo: () => boolean;
  getUndoItem: () => UndoEntry | undefined;

  // Reset
  reset: () => void;
  resetResults: () => void;

  // Export
  exportResults: () => void;
}

type RaffleStore = RaffleStoreState & RaffleStoreActions;

const DEFAULT_CONFIGURATION: RaffleConfiguration = {
  seed: BigInt(Date.now()),
  allowRepeatWinners: false,
  shufflePrizes: true,
  shuffleParticipants: true,
};

const DEFAULT_COMPLIANCE: RaffleCompliance = {};

const STEP_ORDER: RaffleStep[] = [
  'import-participants',
  'import-prizes',
  'configure',
  'draw',
];

function generateId(): string {
  return crypto.randomUUID();
}

// Custom storage that handles BigInt serialization
const customStorage = createJSONStorage<RaffleStoreState>(() => localStorage, {
  reviver: (_key: string, value: unknown) => {
    // Handle BigInt deserialization
    if (typeof value === 'object' && value !== null && '__bigint__' in value) {
      return BigInt((value as { __bigint__: string }).__bigint__);
    }
    // Handle Date deserialization
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      return new Date(value);
    }
    return value;
  },
  replacer: (_key: string, value: unknown) => {
    // Handle BigInt serialization
    if (typeof value === 'bigint') {
      return { __bigint__: value.toString() };
    }
    return value;
  },
});

export const useRaffleStore = create<RaffleStore>()(
  persist(
    (set, get) => ({
      // Initial State
      participants: [],
      prizes: [],
      results: [],
      configuration: DEFAULT_CONFIGURATION,
      compliance: DEFAULT_COMPLIANCE,
      participantsImport: null,
      prizesImport: null,
      currentStep: 'import-participants',
      raffleState: 'setup',
      currentDrawIndex: 0,
      totalPrizeCount: 0,
      undoStack: [],
      _runner: null,

      // Navigation
      setCurrentStep: (step) => set({ currentStep: step }),

      nextStep: () => {
        const { currentStep } = get();
        const currentIndex = STEP_ORDER.indexOf(currentStep);
        if (currentIndex < STEP_ORDER.length - 1) {
          set({ currentStep: STEP_ORDER[currentIndex + 1] });
        }
      },

      previousStep: () => {
        const { currentStep } = get();
        const currentIndex = STEP_ORDER.indexOf(currentStep);
        if (currentIndex > 0) {
          set({ currentStep: STEP_ORDER[currentIndex - 1] });
        }
      },

      // Manual Entry
      addParticipant: (participant) => {
        const newParticipant: Participant = {
          ...participant,
          id: generateId(),
        };
        set((state) => ({
          participants: [...state.participants, newParticipant],
          participantsImport: {
            source: 'manual',
            importedAt: new Date(),
            recordCount: state.participants.length + 1,
          },
        }));
      },

      addPrize: (prize) => {
        const newPrize: Prize = {
          ...prize,
          id: generateId(),
        };
        set((state) => ({
          prizes: [...state.prizes, newPrize],
          prizesImport: {
            source: 'manual',
            importedAt: new Date(),
            recordCount: state.prizes.length + 1,
          },
        }));
      },

      updateParticipant: (id, updates) => {
        set((state) => ({
          participants: state.participants.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
      },

      updatePrize: (id, updates) => {
        set((state) => ({
          prizes: state.prizes.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
      },

      removeParticipant: (id) => {
        const { participants, undoStack } = get();
        const participant = participants.find((p) => p.id === id);
        if (participant) {
          const newUndoStack: UndoEntry[] = [
            { type: 'participant', data: participant, timestamp: Date.now() },
            ...undoStack.slice(0, 9),
          ];
          set({
            participants: participants.filter((p) => p.id !== id),
            undoStack: newUndoStack,
          });
        }
      },

      removePrize: (id) => {
        const { prizes, undoStack } = get();
        const prize = prizes.find((p) => p.id === id);
        if (prize) {
          const newUndoStack: UndoEntry[] = [
            { type: 'prize', data: prize, timestamp: Date.now() },
            ...undoStack.slice(0, 9),
          ];
          set({
            prizes: prizes.filter((p) => p.id !== id),
            undoStack: newUndoStack,
          });
        }
      },

      // Bulk Import
      importParticipantsFromCsv: (csv, source, fileName) => {
        const result = parseParticipants(csv);
        if (result.errors.length > 0 && result.data.length === 0) {
          return {
            success: false,
            errors: result.errors.map((e) => e.message),
            warnings: result.warnings,
          };
        }
        set({
          participants: result.data,
          participantsImport: {
            source,
            fileName,
            importedAt: new Date(),
            recordCount: result.data.length,
          },
          undoStack: [],
        });
        return {
          success: true,
          errors: result.errors.map((e) => e.message),
          warnings: result.warnings,
        };
      },

      importPrizesFromCsv: (csv, source, fileName) => {
        const result = parsePrizes(csv);
        if (result.errors.length > 0 && result.data.length === 0) {
          return {
            success: false,
            errors: result.errors.map((e) => e.message),
            warnings: result.warnings,
          };
        }
        set({
          prizes: result.data,
          prizesImport: {
            source,
            fileName,
            importedAt: new Date(),
            recordCount: result.data.length,
          },
          undoStack: [],
        });
        return {
          success: true,
          errors: result.errors.map((e) => e.message),
          warnings: result.warnings,
        };
      },

      importParticipantsFromPaste: (text) => {
        const result = parseTabSeparatedParticipants(text);
        if (result.errors.length > 0 && result.data.length === 0) {
          return {
            success: false,
            errors: result.errors.map((e) => e.message),
            warnings: result.warnings,
          };
        }
        set({
          participants: result.data,
          participantsImport: {
            source: 'manual',
            importedAt: new Date(),
            recordCount: result.data.length,
          },
          undoStack: [],
        });
        return {
          success: true,
          errors: result.errors.map((e) => e.message),
          warnings: result.warnings,
        };
      },

      importPrizesFromPaste: (text) => {
        const result = parseTabSeparatedPrizes(text);
        if (result.errors.length > 0 && result.data.length === 0) {
          return {
            success: false,
            errors: result.errors.map((e) => e.message),
            warnings: result.warnings,
          };
        }
        set({
          prizes: result.data,
          prizesImport: {
            source: 'manual',
            importedAt: new Date(),
            recordCount: result.data.length,
          },
          undoStack: [],
        });
        return {
          success: true,
          errors: result.errors.map((e) => e.message),
          warnings: result.warnings,
        };
      },

      // Set data directly
      setParticipants: (participants) => set({ participants }),
      setPrizes: (prizes) => set({ prizes }),

      // Configuration
      setConfiguration: (config) => {
        set((state) => ({
          configuration: { ...state.configuration, ...config },
        }));
      },

      setCompliance: (compliance) => {
        set((state) => ({
          compliance: { ...state.compliance, ...compliance },
        }));
      },

      // Raffle Operations
      initializeRaffle: () => {
        const { participants, prizes, configuration } = get();

        // Create a new runner
        const runner = new RaffleRunner(participants, prizes, configuration);
        const { total } = runner.getProgress();

        set({
          _runner: runner,
          results: [],
          currentDrawIndex: 0,
          totalPrizeCount: total,
          raffleState: 'ready',
        });
      },

      drawNext: () => {
        const state = get();
        let { _runner } = state;

        // Initialize if not already done
        if (!_runner) {
          const { participants, prizes, configuration } = state;
          _runner = new RaffleRunner(participants, prizes, configuration);
          set({ _runner, totalPrizeCount: _runner.getProgress().total });
        }

        if (!_runner.hasNext()) {
          set({ raffleState: 'completed' });
          return null;
        }

        const result = _runner.drawNext();
        if (!result) {
          set({ raffleState: 'completed' });
          return null;
        }

        const progress = _runner.getProgress();
        const isCompleted = _runner.isComplete();

        set({
          results: _runner.getResults(),
          currentDrawIndex: progress.current,
          raffleState: isCompleted ? 'completed' : 'drawing',
        });

        return result;
      },

      drawAll: () => {
        const state = get();
        const { participants, prizes, configuration } = state;

        // Use runRaffle for full execution
        const allResults = runRaffle(participants, prizes, configuration);
        const totalPrizes = prizes.reduce((sum, p) => sum + p.quantity, 0);

        set({
          results: allResults,
          currentDrawIndex: allResults.length,
          totalPrizeCount: totalPrizes,
          raffleState: 'completed',
          _runner: null, // Clear runner since we're done
        });

        return allResults;
      },

      pauseDrawing: () => {
        set({ raffleState: 'paused' });
      },

      resumeDrawing: () => {
        set({ raffleState: 'drawing' });
      },

      // Undo
      undo: () => {
        const { undoStack, participants, prizes } = get();
        if (undoStack.length === 0) return;

        const [entry, ...rest] = undoStack;
        if (entry.type === 'participant') {
          set({
            participants: [...participants, entry.data as Participant],
            undoStack: rest,
          });
        } else {
          set({
            prizes: [...prizes, entry.data as Prize],
            undoStack: rest,
          });
        }
      },

      canUndo: () => get().undoStack.length > 0,

      getUndoItem: () => get().undoStack[0],

      // Reset
      reset: () => {
        set({
          participants: [],
          prizes: [],
          results: [],
          configuration: DEFAULT_CONFIGURATION,
          compliance: DEFAULT_COMPLIANCE,
          participantsImport: null,
          prizesImport: null,
          currentStep: 'import-participants',
          raffleState: 'setup',
          currentDrawIndex: 0,
          totalPrizeCount: 0,
          undoStack: [],
          _runner: null,
        });
      },

      resetResults: () => {
        set({
          results: [],
          raffleState: 'setup',
          currentDrawIndex: 0,
          totalPrizeCount: 0,
          _runner: null,
        });
      },

      // Export
      exportResults: () => {
        const { results, configuration, participants, prizes, compliance } = get();
        if (results.length === 0) return;

        const blob = exportToExcel(results, configuration, participants, prizes, compliance);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `raffle-results-${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
    }),
    {
      name: 'raffle-storage',
      storage: customStorage,
      partialize: (state) => ({
        participants: state.participants,
        prizes: state.prizes,
        results: state.results,
        configuration: state.configuration,
        compliance: state.compliance,
        participantsImport: state.participantsImport,
        prizesImport: state.prizesImport,
        currentStep: state.currentStep,
        raffleState: state.raffleState,
        currentDrawIndex: state.currentDrawIndex,
        totalPrizeCount: state.totalPrizeCount,
        undoStack: state.undoStack,
        // Don't persist runner
        _runner: null,
      }),
    }
  )
);
