import type { Level, ValidationResult } from '@/lib/types/game';

/**
 * Второй уровень: Изучаем условие if
 *
 * Цель: Научить ребенка использовать if для проверки конкретной клавиши
 * и двигать кота только при нажатии стрелки вправо
 */
export const level2: Level = {
  id: 2,
  title: 'Научи кота слушать стрелку вправо',
  tier: 'free',
  description: `Отлично! Теперь задача посложнее 🎯

Нужно чтобы кот двигался ТОЛЬКО когда ты нажимаешь стрелку ВПРАВО (→)
Для этого используй условие if и проверяй key === 'ArrowRight'

Другие клавиши не должны двигать кота!`,

  initialCode: `// Используй if для проверки клавиши
// key === 'ArrowRight' - это стрелка вправо

function onKeyDown(key) {
  // Твой код здесь

}`,

  targetCode: `function onKeyDown(key) {
  if (key === 'ArrowRight') {
    right(1);
  }
}`,

  catStartPosition: { x: 0, y: 2 },
  fishPosition: { x: 5, y: 2 },
  gridSize: { width: 6, height: 4 },

  hints: [
    {
      text: 'Условие if проверяет, истинно ли выражение внутри скобок',
      type: 'info',
    },
    {
      text: "Стрелка вправо называется 'ArrowRight'",
      type: 'info',
    },
    {
      text: 'Проверь: if (key === "ArrowRight") { ... }',
      type: 'warning',
    },
    {
      text: 'Внутри if напиши right(1) для движения',
      type: 'warning',
    },
  ],

  validateCode: (code: string): ValidationResult => {
    const cleanCode = code.replace(/\s+/g, ' ').trim();

    if (!cleanCode.includes('onKeyDown')) {
      return {
        isValid: false,
        error: 'Не найдено onKeyDown. Нужно создать функцию для обработки нажатий клавиш.',
        hints: [
          {
            text: 'Начни с написания: function onKeyDown(key) { }',
            type: 'info',
          },
        ],
      };
    }

    // Проверяем синтаксис function declaration
    if (!cleanCode.includes('function onKeyDown')) {
      return {
        isValid: false,
        error: 'onKeyDown должен быть функцией с параметром key.',
        hints: [
          {
            text: 'Используй: function onKeyDown(key) { ... }',
            type: 'warning',
          },
        ],
      };
    }

    // Проверяем наличие if
    if (!cleanCode.includes('if')) {
      return {
        isValid: false,
        error: 'Не найдено условие if. Нужно проверять какая клавиша нажата!',
        hints: [
          {
            text: 'Используй: if (key === "ArrowRight") { ... }',
            type: 'warning',
          },
        ],
      };
    }

    // Проверяем проверку на ArrowRight
    if (!cleanCode.includes('ArrowRight')) {
      return {
        isValid: false,
        error: 'Не найдена проверка на ArrowRight. Нужно проверять стрелку вправо!',
        hints: [
          {
            text: 'Проверь: if (key === "ArrowRight") или if (key === \'ArrowRight\')',
            type: 'warning',
          },
        ],
      };
    }

    if (!cleanCode.includes('right(')) {
      return {
        isValid: false,
        error: 'Не найден вызов функции right(). Как кот будет двигаться вправо?',
        hints: [
          {
            text: 'Внутри if напиши: right(1);',
            type: 'warning',
          },
        ],
      };
    }

    // Проверяем что есть число в скобках
    const rightMatch = cleanCode.match(/right\((\d+)\)/);
    if (!rightMatch) {
      return {
        isValid: false,
        error: 'Функция right() должна принимать число шагов. Например: right(1)',
        hints: [
          {
            text: 'Используй right(1) - один шаг за раз!',
            type: 'warning',
          },
        ],
      };
    }

    const steps = parseInt(rightMatch[1]);
    if (steps !== 1) {
      return {
        isValid: false,
        error: `Для этого уровня нужно использовать right(1) - по одному шагу. Ты указал ${steps}.`,
        hints: [
          {
            text: 'Напиши right(1) и нажимай стрелку вправо несколько раз!',
            type: 'warning',
          },
        ],
      };
    }

    const dangerousPatterns = [
      'eval(',
      'Function(',
      'setTimeout(',
      'setInterval(',
      'while(',
      'for(',
    ];

    for (const pattern of dangerousPatterns) {
      if (cleanCode.includes(pattern)) {
        return {
          isValid: false,
          error: `Использование ${pattern} не разрешено в этом уровне.`,
          hints: [
            {
              text: 'Для этого уровня нужны только if и right()',
              type: 'error',
            },
          ],
        };
      }
    }

    return {
      isValid: true,
    };
  },
};
