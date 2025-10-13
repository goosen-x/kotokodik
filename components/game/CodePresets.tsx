'use client';

interface CodePresetsProps {
  onInsert: (code: string) => void;
  disabled?: boolean;
}

interface Preset {
  label: string;
  code: string;
  description: string;
  icon: string;
}

export function CodePresets({ onInsert, disabled = false }: CodePresetsProps) {
  const presets: Preset[] = [
    {
      label: 'right(1)',
      code: 'right(1);',
      description: 'Двигаться вправо на 1 шаг',
      icon: '➡️'
    },
    {
      label: 'left(1)',
      code: 'left(1);',
      description: 'Двигаться влево на 1 шаг',
      icon: '⬅️'
    },
    {
      label: 'up(1)',
      code: 'up(1);',
      description: 'Двигаться вверх на 1 шаг',
      icon: '⬆️'
    },
    {
      label: 'down(1)',
      code: 'down(1);',
      description: 'Двигаться вниз на 1 шаг',
      icon: '⬇️'
    }
  ];

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
        📦 Готовые команды:
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {presets.map((preset, index) => (
          <button
            key={index}
            onClick={() => onInsert(preset.code)}
            disabled={disabled}
            className="group relative flex items-center gap-2 p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-400 dark:hover:border-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={preset.description}
          >
            <span className="text-lg">{preset.icon}</span>
            <span className="text-sm font-mono font-semibold text-gray-700 dark:text-gray-300">
              {preset.label}
            </span>

            {/* Подсказка при наведении */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
              <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                {preset.description}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
