import { TileData, TileType, ClueType, GRID_CONFIGS } from './types';

export function generateLevel(level: number): { tiles: TileData[], size: number, trapCount: number } {
  const config = GRID_CONFIGS.find(c => c.level === level) || GRID_CONFIGS[GRID_CONFIGS.length - 1];
  const size = config.size;
  const trapCount = config.traps;
  
  // 1. Initialize grid
  const grid: TileType[][] = Array(size).fill(null).map(() => Array(size).fill('safe'));
  
  // 2. Place traps randomly
  let placed = 0;
  while (placed < trapCount) {
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);
    if (grid[y][x] === 'safe') {
      grid[y][x] = 'trap';
      placed++;
    }
  }

  // 3. Generate Tiles
  const tiles: TileData[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const type = grid[y][x];
      const clue = generateClue(x, y, grid, size);
      
      tiles.push({
        id: `${x}-${y}`,
        x,
        y,
        type,
        clue,
        isRevealed: false,
        isFlagged: false,
      });
    }
  }

  return { tiles, size, trapCount };
}

function generateClue(x: number, y: number, grid: TileType[][], size: number): string {
  const type = grid[y][x];
  // Logic: Safe tiles tell TRUTH. Traps tell LIES.
  const isTruth = type === 'safe';
  
  const clueTypes: ClueType[] = ['ADJACENT_DISTANCE', 'ROW_COUNT', 'COL_COUNT'];
  // Level scaling: add diagonals only if size > 4 and tile is on a diagonal
  const onDiagonal = x === y || x + y === size - 1;
  if (size > 4 && onDiagonal) clueTypes.push('DIAGONAL_COUNT');

  const chosenType = clueTypes[Math.floor(Math.random() * clueTypes.length)];
  const actualCount = getActualCount(chosenType, x, y, grid, size);
  
  let displayedCount = actualCount;
  if (!isTruth) {
    // Lie: shift count by random amount (not 0)
    const shift = Math.random() > 0.5 ? 1 : -1;
    displayedCount = actualCount + shift;
    // Keep it non-negative
    if (displayedCount < 0) displayedCount = actualCount + 1;
    // Don't accidentally tell the truth
    if (displayedCount === actualCount) displayedCount = actualCount + 2; 
  }

  switch (chosenType) {
    case 'ADJACENT_DISTANCE':
      return `${displayedCount} nearby`;
    case 'ROW_COUNT':
      return `Row has ${displayedCount}`;
    case 'COL_COUNT':
      return `Col has ${displayedCount}`;
    case 'DIAGONAL_COUNT':
      return `Diag has ${displayedCount}`;
    default:
      return `${displayedCount} traps`;
  }
}

function getActualCount(type: ClueType, x: number, y: number, grid: TileType[][], size: number): number {
  let count = 0;
  
  if (type === 'ADJACENT_DISTANCE') {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
          if (grid[ny][nx] === 'trap') count++;
        }
      }
    }
  } else if (type === 'ROW_COUNT') {
    for (let i = 0; i < size; i++) {
      if (grid[y][i] === 'trap') count++;
    }
  } else if (type === 'COL_COUNT') {
    for (let i = 0; i < size; i++) {
      if (grid[i][x] === 'trap') count++;
    }
  } else if (type === 'DIAGONAL_COUNT') {
    // Check main diagonal (top-left to bottom-right)
    if (x === y) {
      for (let i = 0; i < size; i++) {
        if (grid[i][i] === 'trap') count++;
      }
    }
    // Check anti-diagonal (top-right to bottom-left)
    else if (x + y === size - 1) {
      for (let i = 0; i < size; i++) {
        if (grid[i][size - 1 - i] === 'trap') count++;
      }
    }
  }
  
  return count;
}
