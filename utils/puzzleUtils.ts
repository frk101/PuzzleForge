// Puzzle parçalarına ayırma ve yönetim fonksiyonları

import { PuzzlePiece, DifficultyLevel, DifficultyKey } from '@/types';

export const DIFFICULTY_LEVELS: Record<DifficultyKey, DifficultyLevel> = {
  EASY: { rows: 3, cols: 3, name: 'Kolay' },
  MEDIUM: { rows: 4, cols: 4, name: 'Orta' },
  HARD: { rows: 5, cols: 5, name: 'Zor' },
};

/**
 * Görseli puzzle parçalarına ayırır
 * @param rows - Satır sayısı
 * @param cols - Sütun sayısı
 * @returns Puzzle parçaları array'i
 */
export const createPuzzlePieces = (rows: number, cols: number): PuzzlePiece[] => {
  const pieces: PuzzlePiece[] = [];
  const totalPieces = rows * cols;
  
  for (let i = 0; i < totalPieces; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    
    pieces.push({
      id: i,
      correctPosition: i,
      currentPosition: i,
      row,
      col,
      isEmpty: false, // Tüm parçalar görünür - boş parça yok
    });
  }
  
  // Parçaları karıştır
  const shuffledPieces = shufflePieces(pieces);
  
  return shuffledPieces;
};

/**
 * Parçaları karıştırır
 */
const shufflePieces = (pieces: PuzzlePiece[]): PuzzlePiece[] => {
  const shuffled = [...pieces];
  
  // Tüm parçaları karıştır (Fisher-Yates shuffle)
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  // Pozisyonları güncelle
  shuffled.forEach((piece, index) => {
    piece.currentPosition = index;
  });
  
  return shuffled;
};

/**
 * Puzzle'ın çözülüp çözülmediğini kontrol eder
 */
export const isPuzzleSolved = (pieces: PuzzlePiece[]): boolean => {
  return pieces.every(piece => piece.currentPosition === piece.correctPosition);
};

/**
 * İki parçanın yerini değiştirir
 */
export const swapPieces = (pieces: PuzzlePiece[], index1: number, index2: number): PuzzlePiece[] => {
  const newPieces = [...pieces];
  [newPieces[index1].currentPosition, newPieces[index2].currentPosition] = 
    [newPieces[index2].currentPosition, newPieces[index1].currentPosition];
  [newPieces[index1], newPieces[index2]] = [newPieces[index2], newPieces[index1]];
  return newPieces;
};

/**
 * Boş parçanın yanındaki parçaları bulur
 */
export const getAdjacentPieces = (pieces: PuzzlePiece[], emptyIndex: number, cols: number): number[] => {
  const emptyPiece = pieces[emptyIndex];
  const emptyPosition = emptyPiece.currentPosition;
  const emptyRow = Math.floor(emptyPosition / cols);
  const emptyCol = emptyPosition % cols;
  const adjacent: number[] = [];
  
  // Yukarı
  if (emptyRow > 0) {
    const upPosition = (emptyRow - 1) * cols + emptyCol;
    const upIndex = pieces.findIndex(p => p.currentPosition === upPosition);
    if (upIndex !== -1) adjacent.push(upIndex);
  }
  
  // Aşağı
  const totalRows = Math.ceil(pieces.length / cols);
  if (emptyRow < totalRows - 1) {
    const downPosition = (emptyRow + 1) * cols + emptyCol;
    const downIndex = pieces.findIndex(p => p.currentPosition === downPosition);
    if (downIndex !== -1) adjacent.push(downIndex);
  }
  
  // Sol
  if (emptyCol > 0) {
    const leftPosition = emptyRow * cols + (emptyCol - 1);
    const leftIndex = pieces.findIndex(p => p.currentPosition === leftPosition);
    if (leftIndex !== -1) adjacent.push(leftIndex);
  }
  
  // Sağ
  if (emptyCol < cols - 1) {
    const rightPosition = emptyRow * cols + (emptyCol + 1);
    const rightIndex = pieces.findIndex(p => p.currentPosition === rightPosition);
    if (rightIndex !== -1) adjacent.push(rightIndex);
  }
  
  return adjacent;
};
