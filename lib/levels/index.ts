import { level1 } from './level1';
import { level2 } from './level2';
import type { Level } from '@/lib/types/game';

/**
 * Все доступные уровни игры
 */
export const levels: Level[] = [level1, level2];

/**
 * Получить уровень по ID
 */
export function getLevelById(id: number): Level | undefined {
  return levels.find((level) => level.id === id);
}

/**
 * Получить следующий уровень
 */
export function getNextLevel(currentId: number): Level | undefined {
  const currentIndex = levels.findIndex((level) => level.id === currentId);
  return levels[currentIndex + 1];
}

/**
 * Получить общее количество уровней
 */
export function getTotalLevels(): number {
  return levels.length;
}

/**
 * Проверить, есть ли следующий уровень
 */
export function hasNextLevel(currentLevelId: number): boolean {
  return currentLevelId < levels.length;
}
