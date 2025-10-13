'use client';

import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';

interface Position {
  x: number;
  y: number;
}

interface GameCanvasProps {
  catPosition: Position;
  fishPosition: Position;
  gridWidth: number;
  gridHeight: number;
  onVictory?: () => void;
}

export default function GameCanvas({
  catPosition,
  fishPosition,
  gridWidth,
  gridHeight,
  onVictory
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isVictory, setIsVictory] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Вычисляем размеры на основе сетки
  const CELL_SIZE = 70;
  const CANVAS_WIDTH = gridWidth * CELL_SIZE;
  const CANVAS_HEIGHT = gridHeight * CELL_SIZE;
  const ENTITY_SIZE = 50;
  const ENTITY_PADDING = (CELL_SIZE - ENTITY_SIZE) / 2;

  // Проверка победы
  useEffect(() => {
    const victory = catPosition.x === fishPosition.x && catPosition.y === fishPosition.y;
    if (victory && !isVictory) {
      setIsVictory(true);
      setShowConfetti(true);

      // Запускаем крутое конфетти!
      fireConfetti();

      // Вызываем callback родителя
      if (onVictory) {
        onVictory();
      }

      setTimeout(() => setShowConfetti(false), 5000);
    } else if (!victory && isVictory) {
      setIsVictory(false);
    }
  }, [catPosition, fishPosition, isVictory, onVictory]);

  // Функция запуска конфетти
  const fireConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      // Запускаем конфетти с двух сторон
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);

    // Добавляем взрыв в центре
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Эффект звёздного дождя
    setTimeout(() => {
      confetti({
        particleCount: 100,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 100,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });
    }, 500);
  };

  // Отрисовка canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Очистка canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Отрисовка фона
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Отрисовка сетки
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 2;

    for (let col = 0; col <= gridWidth; col++) {
      ctx.beginPath();
      ctx.moveTo(col * CELL_SIZE, 0);
      ctx.lineTo(col * CELL_SIZE, CANVAS_HEIGHT);
      ctx.stroke();
    }

    for (let row = 0; row <= gridHeight; row++) {
      ctx.beginPath();
      ctx.moveTo(0, row * CELL_SIZE);
      ctx.lineTo(CANVAS_WIDTH, row * CELL_SIZE);
      ctx.stroke();
    }

    // Отрисовка рыбки
    const fishX = fishPosition.x * CELL_SIZE + ENTITY_PADDING;
    const fishY = fishPosition.y * CELL_SIZE + ENTITY_PADDING;

    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.roundRect(fishX, fishY, ENTITY_SIZE, ENTITY_SIZE, 12);
    ctx.fill();

    // Emoji рыбки
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐟', fishX + ENTITY_SIZE / 2, fishY + ENTITY_SIZE / 2);

    // Отрисовка кота
    const catX = catPosition.x * CELL_SIZE + ENTITY_PADDING;
    const catY = catPosition.y * CELL_SIZE + ENTITY_PADDING;

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.roundRect(catX, catY, ENTITY_SIZE, ENTITY_SIZE, 12);
    ctx.fill();

    // Emoji кота
    ctx.font = '40px Arial';
    ctx.fillText('🐱', catX + ENTITY_SIZE / 2, catY + ENTITY_SIZE / 2);

  }, [catPosition, fishPosition, CANVAS_WIDTH, CANVAS_HEIGHT, CELL_SIZE, ENTITY_SIZE, ENTITY_PADDING, gridWidth, gridHeight]);

  return (
    <div className="relative inline-block">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border-4 border-gray-800 rounded-lg shadow-2xl transition-all duration-300"
        style={{
          imageRendering: 'pixelated',
        }}
      />

      {/* Экран победы */}
      {isVictory && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg animate-in fade-in duration-500">
          <div className="bg-gradient-to-br from-yellow-300 to-orange-400 px-12 py-8 rounded-3xl shadow-2xl text-center animate-in zoom-in duration-500 border-4 border-yellow-500">
            <div className="text-8xl mb-4 animate-bounce">🎉</div>
            <h2 className="text-5xl font-black text-white mb-3 drop-shadow-lg">ПОБЕДА!</h2>
            <p className="text-xl text-white font-bold drop-shadow">Кот поймал рыбку!</p>
            <div className="mt-4 flex gap-2 justify-center text-4xl">
              <span className="animate-bounce" style={{ animationDelay: '0s' }}>🐱</span>
              <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>❤️</span>
              <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>🐟</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
