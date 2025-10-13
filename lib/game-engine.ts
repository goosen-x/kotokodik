import type { Position, Direction, GameState } from '@/lib/types/game';

/**
 * Проверяет, достиг ли кот рыбки
 */
export function checkWinCondition(catPos: Position, fishPos: Position): boolean {
  return catPos.x === fishPos.x && catPos.y === fishPos.y;
}

/**
 * Проверяет, находится ли позиция в границах игрового поля
 */
export function isValidPosition(
  position: Position,
  gridWidth: number,
  gridHeight: number
): boolean {
  return (
    position.x >= 0 &&
    position.x < gridWidth &&
    position.y >= 0 &&
    position.y < gridHeight
  );
}

/**
 * Вычисляет новую позицию после движения в заданном направлении
 */
export function getNewPosition(
  currentPos: Position,
  direction: Direction
): Position {
  const newPos = { ...currentPos };

  switch (direction) {
    case 'up':
      newPos.y -= 1;
      break;
    case 'down':
      newPos.y += 1;
      break;
    case 'left':
      newPos.x -= 1;
      break;
    case 'right':
      newPos.x += 1;
      break;
  }

  return newPos;
}

/**
 * Класс для управления игровой логикой
 */
export class GameEngine {
  private state: GameState;

  constructor(initialState: GameState) {
    this.state = initialState;
  }

  /**
   * Двигает кота в указанном направлении
   */
  public moveCat(direction: Direction): boolean {
    const newPosition = getNewPosition(this.state.catPosition, direction);
    const { width, height } = this.state.currentLevel.gridSize;

    if (!isValidPosition(newPosition, width, height)) {
      return false;
    }

    this.state.catPosition = newPosition;

    this.state.isWon = checkWinCondition(
      this.state.catPosition,
      this.state.fishPosition
    );

    return true;
  }

  /**
   * Функции движения для использования в коде игрока
   */
  public up = (): void => {
    this.moveCat('up');
  };

  public down = (): void => {
    this.moveCat('down');
  };

  public left = (): void => {
    this.moveCat('left');
  };

  public right = (): void => {
    this.moveCat('right');
  };

  /**
   * Сбрасывает позицию кота на начальную
   */
  public reset(): void {
    this.state.catPosition = { ...this.state.currentLevel.catStartPosition };
    this.state.isWon = false;
  }

  /**
   * Возвращает текущее состояние игры
   */
  public getState(): GameState {
    return { ...this.state };
  }

  /**
   * Выполняет код игрока в безопасном контексте
   * ВАЖНО: В реальной версии нужна более серьезная изоляция!
   */
  public executePlayerCode(code: string): { success: boolean; error?: string } {
    try {
      this.reset();

      const context = {
        up: this.up,
        down: this.down,
        left: this.left,
        right: this.right,
        onKeyDown: null as (() => void) | null,
      };

      // eslint-disable-next-line no-new-func
      const executeCode = new Function(
        'up',
        'down',
        'left',
        'right',
        code
      );

      executeCode(context.up, context.down, context.left, context.right);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Ошибка выполнения кода',
      };
    }
  }
}
