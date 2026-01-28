// Type definitions for PuzzleForge

export interface PuzzlePiece {
  id: number;
  correctPosition: number;
  currentPosition: number;
  row: number;
  col: number;
  isEmpty: boolean;
}

export interface DifficultyLevel {
  rows: number;
  cols: number;
  name: string;
}

export type DifficultyKey = 'EASY' | 'MEDIUM' | 'HARD';
