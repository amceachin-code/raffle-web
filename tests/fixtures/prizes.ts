/**
 * Prize Test Fixtures
 *
 * Sample prize data for use across tests.
 * Similar to pytest fixtures pattern - provides reusable test data.
 */

import type { Prize, ExpandedPrize } from '@/core/types';

/**
 * Factory function to create a prize
 * @param overrides - Optional overrides for default values
 */
export function createPrize(overrides: Partial<Prize> = {}): Prize {
  return {
    id: `prize-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: 'Test Prize',
    quantity: 1,
    ...overrides,
  };
}

/**
 * Factory function to create multiple prizes
 * @param count - Number of prizes to create
 * @param template - Optional template for prize creation
 */
export function createPrizes(count: number, template: Partial<Prize> = {}): Prize[] {
  return Array.from({ length: count }, (_, i) =>
    createPrize({
      ...template,
      id: `prize-${i + 1}`,
      name: `Prize ${i + 1}`,
    })
  );
}

/**
 * Standard test prizes - mix of quantities
 */
export const standardPrizes: Prize[] = [
  { id: 'pr1', name: 'iPad Pro', quantity: 1 },
  { id: 'pr2', name: 'AirPods', quantity: 3 },
  { id: 'pr3', name: 'Gift Card $50', quantity: 5 },
];

/**
 * Single prize for simple tests
 */
export const singlePrize: Prize = {
  id: 'single',
  name: 'Grand Prize',
  quantity: 1,
};

/**
 * Large quantity prize
 */
export const largQuantityPrize: Prize = {
  id: 'large',
  name: 'Participation Trophy',
  quantity: 100,
};

/**
 * Prizes with Unicode names
 */
export const unicodePrizes: Prize[] = [
  { id: 'up1', name: 'プレミアム商品', quantity: 1 },
  { id: 'up2', name: 'Súper Premio', quantity: 2 },
  { id: 'up3', name: 'Überraschung', quantity: 3 },
];

/**
 * Valid CSV content for prizes
 */
export const validPrizesCsv = `name,quantity
iPad Pro,1
AirPods,3
Gift Card $50,5`;

/**
 * CSV with missing required column
 */
export const missingNameColumnCsv = `quantity
1
3
5`;

/**
 * CSV with invalid quantity
 */
export const invalidQuantityCsv = `name,quantity
iPad Pro,-1
AirPods,abc
Gift Card $50,0`;

/**
 * CSV with Unicode prize names
 */
export const unicodePrizesCsv = `name,quantity
プレミアム商品,1
Súper Premio,2
Überraschung,3`;

/**
 * CSV with default quantity (using empty values to trigger default)
 */
export const defaultQuantityCsv = `name,quantity
iPad Pro,
AirPods,`;

/**
 * Tab-separated content (for paste tests)
 */
export const tabSeparatedPrizes = `name\tquantity
iPad Pro\t1
AirPods\t3
Gift Card $50\t5`;

/**
 * Expected expanded prizes for standardPrizes
 * Total: 1 + 3 + 5 = 9 prizes
 */
export function getExpectedExpandedPrizeCount(prizes: Prize[]): number {
  return prizes.reduce((sum, p) => sum + p.quantity, 0);
}

/**
 * Empty prizes array
 */
export const emptyPrizes: Prize[] = [];
