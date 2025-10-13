import type { Level, ValidationResult } from '@/lib/types/game';

/**
 * Первый уровень: Изучаем события клавиатуры
 *
 * Цель: Научить ребенка создавать обработчик события onKeyDown
 * и вызывать функцию right() при нажатии стрелки вправо
 */
export const level1: Level = {
  id: 1,
  title: 'Научи кота двигаться вправо',
  tier: 'free',
  description: `Привет! Я котик и очень хочу добраться до рыбки 🐟

Помоги мне! Напиши код, чтобы я мог двигаться ВПРАВО на 1 шаг
когда ты нажимаешь любую клавишу на клавиатуре ⌨️

Потом нажми клавишу несколько раз, чтобы я дошёл до рыбки!`,

  initialCode: `// Напиши здесь код для движения кота вправо
// Функция right(1) двигает кота на 1 шаг вправо
// Нажми клавишу несколько раз!

function onKeyDown(key) {
  // Твой код здесь

}`,

  targetCode: `function onKeyDown(key) {
  right(1);
}`,

  catStartPosition: { x: 0, y: 2 },
  fishPosition: { x: 5, y: 2 },
  gridSize: { width: 6, height: 4 },

  hints: [
    {
      text: 'Функция onKeyDown вызывается каждый раз при нажатии клавиши',
      type: 'info',
    },
    {
      text: 'Функция right(1) двигает кота на 1 шаг вправо',
      type: 'info',
    },
    {
      text: 'После запуска кода нажми клавишу несколько раз, чтобы кот дошёл до рыбки!',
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

    if (!cleanCode.includes('right(')) {
      return {
        isValid: false,
        error: 'Не найден вызов функции right(). Как кот будет двигаться вправо?',
        hints: [
          {
            text: 'Внутри функции напиши: right(5);',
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
            text: 'Для этого уровня используй right(1) - один шаг за раз!',
            type: 'warning',
          },
        ],
      };
    }

    const steps = parseInt(rightMatch[1]);
    if (steps !== 1) {
      return {
        isValid: false,
        error: `Для первого уровня нужно использовать right(1) - по одному шагу. Ты указал ${steps}.`,
        hints: [
          {
            text: 'Напиши right(1) и нажимай клавишу несколько раз!',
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
              text: 'Для этого уровня нужна только функция right()',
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
