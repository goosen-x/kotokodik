/**
 * Направления движения кота
 */
export type Direction = 'up' | 'down' | 'left' | 'right';

/**
 * Позиция объекта на игровом поле
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * Подсказка для редактора кода
 */
export interface CodeHint {
  /** Текст подсказки */
  text: string;
  /** Строка, на которой показывать подсказку */
  line?: number;
  /** Тип подсказки (информация, предупреждение, ошибка) */
  type: 'info' | 'warning' | 'error';
}

/**
 * Результат валидации кода
 */
export interface ValidationResult {
  /** Код валиден и безопасен */
  isValid: boolean;
  /** Сообщение об ошибке */
  error?: string;
  /** Подсказки для исправления */
  hints?: CodeHint[];
}

/**
 * Тип доступа к уровню
 */
export type LevelTier = 'free' | 'premium';

/**
 * Описание уровня игры
 */
export interface Level {
  /** Уникальный идентификатор уровня */
  id: number;
  /** Название уровня */
  title: string;
  /** Описание задания для ребенка */
  description: string;
  /** Тип доступа (free: уровни 1-3, premium: 4+) */
  tier: LevelTier;
  /** Начальный код в редакторе */
  initialCode: string;
  /** Пример правильного решения (для проверки) */
  targetCode: string;
  /** Начальная позиция кота */
  catStartPosition: Position;
  /** Позиция рыбки */
  fishPosition: Position;
  /** Размер игрового поля */
  gridSize: { width: number; height: number };
  /** Подсказки для этого уровня */
  hints: CodeHint[];
  /** Функция валидации кода игрока */
  validateCode: (code: string) => ValidationResult;
}

/**
 * Состояние игры
 */
export interface GameState {
  /** Текущий уровень */
  currentLevel: Level;
  /** Текущая позиция кота */
  catPosition: Position;
  /** Позиция рыбки */
  fishPosition: Position;
  /** Уровень пройден */
  isWon: boolean;
  /** Код игрока в редакторе */
  playerCode: string;
  /** Результат последней валидации */
  validationResult: ValidationResult | null;
}

/**
 * Действия игрока
 */
export interface PlayerAction {
  /** Тип действия */
  type: 'MOVE' | 'CODE_CHANGE' | 'RUN_CODE' | 'RESET';
  /** Данные действия */
  payload?: {
    direction?: Direction;
    code?: string;
  };
}
