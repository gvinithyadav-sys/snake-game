import React, { useEffect, useRef, useState, useCallback } from 'react';

const CELL_SIZE = 20;
const CANVAS_SIZE = 400; // 20x20 grid
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 }; // UP

type Point = { x: number; y: number };

export function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Game state mutables (avoiding state for game loop to avoid re-renders)
  const snakeRef = useRef<Point[]>(INITIAL_SNAKE);
  const directionRef = useRef<Point>(INITIAL_DIRECTION);
  const nextDirectionRef = useRef<Point>(INITIAL_DIRECTION);
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const gameLoopRef = useRef<number>();
  const lastRenderTimeRef = useRef<number>(0);
  const speedRef = useRef<number>(100); // ms per move

  const generateFood = useCallback((): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * (CANVAS_SIZE / CELL_SIZE)),
        y: Math.floor(Math.random() * (CANVAS_SIZE / CELL_SIZE)),
      };
      // Check collision with snake
      const collision = snakeRef.current.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!collision) break;
    }
    return newFood;
  }, []);

  const resetGame = useCallback(() => {
    snakeRef.current = [...INITIAL_SNAKE];
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;
    foodRef.current = generateFood();
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    lastRenderTimeRef.current = performance.now();
  }, [generateFood]);

  useEffect(() => {
    // Initial food setup
    foodRef.current = generateFood();
  }, [generateFood]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0a0a0a'; // Very dark gray/black
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Grid (optional, but looks cool for neon theme)
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_SIZE; i += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_SIZE, i);
      ctx.stroke();
    }

    // Draw Food
    ctx.fillStyle = '#ff00ff'; // Neon pink
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff00ff';
    ctx.fillRect(
      foodRef.current.x * CELL_SIZE + 1,
      foodRef.current.y * CELL_SIZE + 1,
      CELL_SIZE - 2,
      CELL_SIZE - 2
    );

    // Draw Snake
    snakeRef.current.forEach((segment, index) => {
      // Head is neon cyan, body is neon green
      ctx.fillStyle = index === 0 ? '#00ffff' : '#39ff14';
      ctx.shadowBlur = index === 0 ? 15 : 5;
      ctx.shadowColor = index === 0 ? '#00ffff' : '#39ff14';
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );
    });

    // Reset shadow for other drawings
    ctx.shadowBlur = 0;
  }, []);

  const update = useCallback(() => {
    if (gameOver || isPaused) return;

    const currentHead = snakeRef.current[0];
    directionRef.current = nextDirectionRef.current; // apply next direction

    const newHead = {
      x: currentHead.x + directionRef.current.x,
      y: currentHead.y + directionRef.current.y,
    };

    // Check Wall Collision
    if (
      newHead.x < 0 ||
      newHead.x >= CANVAS_SIZE / CELL_SIZE ||
      newHead.y < 0 ||
      newHead.y >= CANVAS_SIZE / CELL_SIZE
    ) {
      setGameOver(true);
      if (score > bestScore) setBestScore(score);
      return;
    }

    // Check Self Collision
    if (
      snakeRef.current.some(
        (segment) => segment.x === newHead.x && segment.y === newHead.y
      )
    ) {
      setGameOver(true);
       if (score > bestScore) setBestScore(score);
      return;
    }

    const newSnake = [newHead, ...snakeRef.current];

    // Check Food Collision
    if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
      setScore((s) => s + 10);
      foodRef.current = generateFood();
      // Increase speed slightly
      speedRef.current = Math.max(40, speedRef.current - 2); 
    } else {
      newSnake.pop(); // remove tail if no food eaten
    }

    snakeRef.current = newSnake;
  }, [gameOver, isPaused, generateFood, score, bestScore]);

  const loop = useCallback(
    (currentTime: number) => {
      if (!lastRenderTimeRef.current) {
        lastRenderTimeRef.current = currentTime;
      }
      const deltaTime = currentTime - lastRenderTimeRef.current;

      if (!gameOver && !isPaused && deltaTime >= speedRef.current) {
        update();
        lastRenderTimeRef.current = currentTime;
      }
      
      draw();
      gameLoopRef.current = requestAnimationFrame(loop);
    },
    [update, draw, gameOver, isPaused]
  );

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(loop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [loop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrows
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && gameOver) {
        resetGame();
        return;
      }
      
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
          setIsPaused(prev => !prev);
          return;
      }

      if (gameOver || isPaused) return;

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused, resetGame]);

  // Apply visual effect for score update
  const scoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
      if (score > 0 && scoreRef.current) {
          scoreRef.current.classList.remove('animate-ping-once');
          void scoreRef.current.offsetWidth; // trigger reflow
          scoreRef.current.classList.add('animate-ping-once');
      }
  }, [score]);


  return (
    <div className="flex flex-col items-center">
      <div className="flex justify-between w-full max-w-[400px] mb-4">
          <div className="font-mono bg-[#111] px-4 py-2 rounded border border-[#333] shadow-[0_0_10px_rgba(57,255,20,0.2)]">
              <span className="text-[#8e9299] text-xs uppercase tracking-widest block mb-1">Score</span>
              <div 
                  ref={scoreRef}
                  className="text-[#39ff14] text-2xl font-bold font-mono transition-transform"
              >
                  {score.toString().padStart(4, '0')}
              </div>
          </div>
          <div className="font-mono bg-[#111] px-4 py-2 rounded border border-[#333]">
              <span className="text-[#8e9299] text-xs uppercase tracking-widest block mb-1">Best</span>
              <div className="text-white text-2xl font-bold font-mono">
                  {bestScore.toString().padStart(4, '0')}
              </div>
          </div>
      </div>
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="border-2 border-[#333] rounded-sm shadow-[0_0_30px_rgba(0,0,0,1)] bg-[#0a0a0a]"
        />
        
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center flex-col backdrop-blur-sm z-10">
            <h2 className="text-4xl font-black text-[#ff00ff] font-mono tracking-widest mb-2 uppercase drop-shadow-[0_0_15px_rgba(255,0,255,0.8)]">
              Game Over
            </h2>
            <p className="text-white font-mono mb-8">Score: {score}</p>
            <button
              onClick={resetGame}
              className="bg-transparent border border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black font-mono font-bold py-3 px-8 uppercase tracking-[0.2em] transition-all duration-300 shadow-[0_0_15px_rgba(0,255,255,0.3)] hover:shadow-[0_0_25px_rgba(0,255,255,0.8)]"
            >
              Play Again
            </button>
            <p className="text-[#8e9299] mt-6 font-mono text-xs tracking-widest">Press SPACE to restart</p>
          </div>
        )}

        {isPaused && !gameOver && (
           <div className="absolute inset-0 bg-black/60 flex items-center justify-center flex-col backdrop-blur-[2px] z-10">
           <h2 className="text-3xl font-black text-[#00ffff] font-mono tracking-widest uppercase drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">
             Paused
           </h2>
           <p className="text-[#8e9299] mt-4 font-mono text-xs tracking-widest">Press P to resume</p>
         </div>   
        )}
      </div>

      <div className="flex gap-4 mt-6 text-xs font-mono text-[#8e9299] uppercase tracking-widest">
          <span className="flex items-center gap-2"><span className="w-4 h-4 bg-[#333] rounded flex items-center justify-center text-[10px] text-white">W</span>Move</span>
          <span className="flex items-center gap-2"><span className="w-4 h-4 bg-[#333] rounded flex items-center justify-center text-[10px] text-white flex-col leading-[6px]"><span className="text-white">P</span></span>Pause</span>
      </div>
    </div>
  );
}
