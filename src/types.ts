/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TileType = 'safe' | 'trap';

export interface TileData {
  id: string;
  x: number;
  y: number;
  type: TileType;
  clue: string;
  isRevealed: boolean;
  isFlagged: boolean;
  isCorrect?: boolean; // Used for end-game display
}

export interface GameState {
  level: number;
  gridSize: number;
  tiles: TileData[];
  status: 'playing' | 'won' | 'lost' | 'idle';
  trapCount: number;
  moves: number;
}

export type ClueType = 
  | 'ADJACENT_DISTANCE' // "X traps nearby"
  | 'ROW_COUNT'         // "This row has X traps"
  | 'COL_COUNT'         // "This col has X traps"
  | 'DIAGONAL_COUNT';   // "This diagonal has X traps"

export const GRID_CONFIGS = [
  { level: 1, size: 3, traps: 1 },
  { level: 2, size: 4, traps: 2 },
  { level: 3, size: 4, traps: 3 },
  { level: 4, size: 5, traps: 4 },
  { level: 5, size: 6, traps: 6 },
  { level: 6, size: 8, traps: 10 },
];
