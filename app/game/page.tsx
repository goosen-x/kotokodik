'use client';

import { useState, useEffect, useRef } from 'react';
import GameCanvas from '@/components/game/GameCanvas';
import { CodeEditor } from '@/components/game/CodeEditor';
import { CodePresets } from '@/components/game/CodePresets';
import { getLevelById, getTotalLevels, hasNextLevel } from '@/lib/levels';
import type { Position } from '@/lib/types/game';

type GameMode = 'development' | 'play';

export default function GamePage() {
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [isVictory, setIsVictory] = useState(false);
  const [catPosition, setCatPosition] = useState<Position>({ x: 0, y: 0 });
  const [playerCode, setPlayerCode] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<GameMode>('development');
  const [currentHintIndex, setCurrentHintIndex] = useState(0);
  const [userOnKeyDown, setUserOnKeyDown] = useState<
    ((key: string) => void) | null
  >(null);
  const editorRef = useRef<any>(null);

  // Получаем текущий уровень
  const currentLevel = getLevelById(currentLevelId);

  // Инициализируем состояние при загрузке или смене уровня
  useEffect(() => {
    if (currentLevel) {
      setCatPosition(currentLevel.catStartPosition);
      setPlayerCode(currentLevel.initialCode);
      setValidationError(null);
      setGameMode('development');
      setCurrentHintIndex(0);
      setIsVictory(false);
    }
  }, [currentLevelId, currentLevel]);

  // Обработка клавиш - работает ТОЛЬКО в режиме игры
  useEffect(() => {
    if (gameMode !== 'play' || !userOnKeyDown) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Любая клавиша кроме функциональных
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        // Вызываем функцию пользователя
        userOnKeyDown(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameMode, userOnKeyDown]);

  // Early return ПОСЛЕ всех хуков
  if (!currentLevel) {
    return <div>Уровень не найден</div>;
  }

  const switchToPlayMode = () => {
    // Валидация кода
    const validation = currentLevel.validateCode(playerCode);
    if (!validation.isValid) {
      setValidationError(validation.error || 'Ошибка в коде');
      return;
    }

    setValidationError(null);

    // Сброс позиции кота на старт
    setCatPosition(currentLevel.catStartPosition);

    try {
      // Функции управления котом с параметром количества шагов
      const moveRight = (steps: number = 1) => {
        setCatPosition((prev) => ({
          ...prev,
          x: Math.min(prev.x + steps, currentLevel.gridSize.width - 1),
        }));
      };

      const moveLeft = (steps: number = 1) => {
        setCatPosition((prev) => ({
          ...prev,
          x: Math.max(prev.x - steps, 0),
        }));
      };

      const moveUp = (steps: number = 1) => {
        setCatPosition((prev) => ({
          ...prev,
          y: Math.max(prev.y - steps, 0),
        }));
      };

      const moveDown = (steps: number = 1) => {
        setCatPosition((prev) => ({
          ...prev,
          y: Math.min(prev.y + steps, currentLevel.gridSize.height - 1),
        }));
      };

      // Выполняем код пользователя
      // eslint-disable-next-line no-new-func
      const userFunction = new Function(
        'right',
        'left',
        'up',
        'down',
        playerCode + '\nreturn onKeyDown;'
      );
      const onKeyDownFunc = userFunction(moveRight, moveLeft, moveUp, moveDown);

      if (typeof onKeyDownFunc !== 'function') {
        setValidationError('onKeyDown должен быть функцией!');
        return;
      }

      // Переключаемся в режим игры
      setUserOnKeyDown(() => onKeyDownFunc);
      setGameMode('play');
    } catch (error) {
      setValidationError(
        error instanceof Error ? error.message : 'Ошибка выполнения кода'
      );
    }
  };

  const switchToDevelopmentMode = () => {
    setGameMode('development');
    setCatPosition(currentLevel.catStartPosition);
    setValidationError(null);
    setIsVictory(false);
  };

  const handleResetCode = () => {
    setPlayerCode(currentLevel.initialCode);
    setValidationError(null);
  };

  const handlePlayAgain = () => {
    setCatPosition(currentLevel.catStartPosition);
    setIsVictory(false);
  };

  const handleVictory = () => {
    setIsVictory(true);
  };

  const handleNextLevel = () => {
    if (hasNextLevel(currentLevelId)) {
      setCurrentLevelId(currentLevelId + 1);
    }
  };

  const showNextHint = () => {
    if (currentHintIndex < currentLevel.hints.length - 1) {
      setCurrentHintIndex(currentHintIndex + 1);
    }
  };

  const handleInsertPreset = (code: string) => {
    // Находим позицию курсора или конец кода
    const cursorPos = playerCode.indexOf('// Твой код здесь');

    if (cursorPos !== -1) {
      // Вставляем код после комментария
      const beforeComment = playerCode.substring(
        0,
        cursorPos + '// Твой код здесь'.length
      );
      const afterComment = playerCode.substring(
        cursorPos + '// Твой код здесь'.length
      );
      setPlayerCode(beforeComment + '\n  ' + code + afterComment);
    } else {
      // Добавляем в конец функции перед закрывающей скобкой
      const lastBrace = playerCode.lastIndexOf('}');
      if (lastBrace !== -1) {
        const before = playerCode.substring(0, lastBrace);
        const after = playerCode.substring(lastBrace);
        setPlayerCode(before + '  ' + code + '\n' + after);
      } else {
        // Просто добавляем код
        setPlayerCode(playerCode + '\n' + code);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 dark:from-gray-900 dark:to-gray-800">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 text-center">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white">
            🐱 Котокод
          </h1>
          <p className="mt-2 text-lg font-semibold text-gray-600 dark:text-gray-400">
            Уровень {currentLevelId} из {getTotalLevels()}
          </p>
        </div>

        {/* Переключатель режимов */}
        <div className="mb-6 flex justify-center">
          <div className="inline-flex gap-2 rounded-xl bg-gray-200 p-1 shadow-lg dark:bg-gray-700">
            <button
              onClick={() => switchToDevelopmentMode()}
              className={`rounded-lg px-8 py-3 font-bold transition-all duration-200 ${
                gameMode === 'development'
                  ? 'scale-105 bg-white text-gray-900 shadow-md dark:bg-gray-600 dark:text-white'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
              }`}
            >
              💻 Код
            </button>
            <button
              onClick={() => switchToPlayMode()}
              className={`rounded-lg px-8 py-3 font-bold transition-all duration-200 ${
                gameMode === 'play'
                  ? 'scale-105 bg-green-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
              }`}
            >
              🎮 Кот
            </button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Левая панель - Редактор кода */}
          <div
            className={`rounded-xl bg-white p-6 shadow-lg transition-all duration-300 dark:bg-gray-800 ${
              gameMode === 'play'
                ? 'pointer-events-none opacity-50'
                : 'opacity-100'
            }`}
          >
            <div className="mb-4">
              <h2 className="mb-2 text-2xl font-bold text-gray-800 dark:text-white">
                {currentLevel.title}
              </h2>
              <p className="whitespace-pre-line text-gray-600 dark:text-gray-300">
                {currentLevel.description}
              </p>
            </div>

            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Твой код:
                </label>
                <button
                  onClick={handleResetCode}
                  disabled={gameMode === 'play'}
                  className="rounded-md bg-gray-200 px-3 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                  title="Вернуть код к начальному состоянию"
                >
                  🔄 Сбросить код
                </button>
              </div>
              <CodeEditor
                value={playerCode}
                onChange={setPlayerCode}
                readOnly={gameMode === 'play'}
              />
            </div>

            {/* Пресеты кода */}
            {gameMode === 'development' && (
              <div className="mb-4">
                <CodePresets
                  onInsert={handleInsertPreset}
                  disabled={false}
                />
              </div>
            )}

            {/* Кнопка запуска игры */}
            {gameMode === 'development' && (
              <div className="mb-4">
                <button
                  onClick={switchToPlayMode}
                  className="flex w-full transform items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4 text-xl font-black text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:from-green-600 hover:to-emerald-700 hover:shadow-xl"
                >
                  <span className="text-3xl">🎮</span>
                  <span>Готово! Играть →</span>
                </button>
              </div>
            )}

            {validationError && (
              <div className="mb-4 rounded-lg border border-red-400 bg-red-100 p-3 dark:border-red-700 dark:bg-red-900/30">
                <p className="text-sm text-red-700 dark:text-red-300">
                  ❌ {validationError}
                </p>
              </div>
            )}

            <div className="border-t pt-4 dark:border-gray-700">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  💡 Подсказки
                </h3>
                {currentHintIndex < currentLevel.hints.length - 1 && (
                  <button
                    onClick={showNextHint}
                    className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Показать ещё
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {currentLevel.hints
                  .slice(0, currentHintIndex + 1)
                  .map((hint, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-800 dark:bg-yellow-900/20"
                    >
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {hint.text}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Правая панель - Игровое поле */}
          <div
            className={`flex flex-col items-center rounded-xl bg-white p-6 shadow-lg transition-all duration-300 dark:bg-gray-800 ${
              gameMode === 'development'
                ? 'pointer-events-none opacity-50'
                : 'opacity-100'
            }`}
          >
            <div className="mb-4 flex w-full items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                Игровое поле
              </h3>
              {gameMode === 'play' && (
                <button
                  onClick={handlePlayAgain}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-600"
                  title="Сбросить позицию кота и начать заново"
                >
                  🔄 Играть заново
                </button>
              )}
            </div>

            {/* Подсказка для режима игры */}
            {gameMode === 'play' && (
              <div className="mb-4 w-full animate-pulse rounded-xl border-4 border-green-400 bg-green-50 p-6 text-center dark:border-green-600 dark:bg-green-900/30">
                <p className="text-2xl font-black text-green-700 dark:text-green-300">
                  ⌨️ Нажимай клавиши на клавиатуре!
                </p>
                <p className="mt-2 text-sm font-semibold text-green-600 dark:text-green-400">
                  Твой код будет выполняться при каждом нажатии
                </p>
              </div>
            )}

            <GameCanvas
              catPosition={catPosition}
              fishPosition={currentLevel.fishPosition}
              gridWidth={currentLevel.gridSize.width}
              gridHeight={currentLevel.gridSize.height}
              onVictory={handleVictory}
            />

            {/* Кнопки управления */}
            {gameMode === 'play' && (
              <div className="mt-4 w-full space-y-3">
                {/* Кнопка следующего уровня при победе */}
                {isVictory && hasNextLevel(currentLevelId) && (
                  <button
                    onClick={handleNextLevel}
                    className="flex w-full transform items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4 text-xl font-black text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:from-green-600 hover:to-emerald-700 hover:shadow-xl animate-pulse"
                  >
                    <span className="text-3xl">🎉</span>
                    <span>Следующий уровень →</span>
                  </button>
                )}

                {/* Сообщение о завершении всех уровней */}
                {isVictory && !hasNextLevel(currentLevelId) && (
                  <div className="rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 p-6 text-center">
                    <p className="text-2xl font-black text-white">
                      🎉 Все уровни пройдены! 🎉
                    </p>
                    <p className="mt-2 text-lg font-bold text-white">
                      Ты молодец!
                    </p>
                  </div>
                )}

                {/* Кнопка возврата в режим разработки */}
                <button
                  onClick={switchToDevelopmentMode}
                  className="flex w-full transform items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4 text-xl font-black text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:from-blue-600 hover:to-indigo-700 hover:shadow-xl"
                >
                  <span className="text-3xl">💻</span>
                  <span>← Изменить код</span>
                </button>
              </div>
            )}

            <div className="mt-4 w-full rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
              <h4 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                📊 Статус
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                🐱 Позиция кота: ({catPosition.x}, {catPosition.y})
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                🐟 Позиция рыбки: ({currentLevel.fishPosition.x},{' '}
                {currentLevel.fishPosition.y})
              </p>
              <div
                className={`mt-3 rounded-lg p-2 ${
                  gameMode === 'play'
                    ? 'bg-green-50 dark:bg-green-900/20'
                    : 'bg-gray-50 dark:bg-gray-700'
                }`}
              >
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {gameMode === 'play'
                    ? '🎮 Режим игры активен'
                    : '💻 Режим разработки'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
