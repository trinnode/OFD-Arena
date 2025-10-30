import React, { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "../common/Button";
import toast from "react-hot-toast";

type GameType = "shooter" | "collector" | "runner" | "puzzle";

interface Enemy {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

interface Coin {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
}

interface Bullet {
  x: number;
  y: number;
  speed: number;
}

interface PuzzleTile {
  value: number;
  x: number;
  y: number;
}

/// @notice Enhanced game canvas with multiple games
export const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [gameType, setGameType] = useState<GameType>("shooter");
  const [gameRunning, setGameRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

  // Responsive canvas sizing
  useEffect(() => {
    const updateCanvasSize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const maxWidth = Math.min(containerWidth - 32, 1000); // Max 1000px with 32px padding
        const height = Math.min(Math.floor(maxWidth * 0.6), 600); // 3:5 aspect ratio, max 600px
        setCanvasSize({ width: maxWidth, height });
      }
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);
    return () => window.removeEventListener("resize", updateCanvasSize);
  }, []);

  // Game state refs
  const gameStateRef = useRef({
    playerX: 400,
    playerY: 550,
    playerSpeed: 8,
    velocityY: 0,
    keys: {} as Record<string, boolean>,
    enemies: [] as Enemy[],
    coins: [] as Coin[],
    bullets: [] as Bullet[],
    lastEnemySpawn: 0,
    lastCoinSpawn: 0,
    puzzleTiles: [] as PuzzleTile[],
    emptyTileIndex: 8,
    moves: 0,
  });

  /// Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key] = true;
      if (gameRunning && gameType === "shooter" && e.key === " ") {
        shootBullet();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.addEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameRunning, gameType]);

  /// Shoot bullet
  const shootBullet = () => {
    const { playerX, playerY, bullets } = gameStateRef.current;
    bullets.push({ x: playerX, y: playerY - 20, speed: 10 });
  };

  /// Space Shooter Game Loop
  const spaceShooterLoop = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      canvas: HTMLCanvasElement,
      timestamp: number
    ) => {
      const state = gameStateRef.current;

      // Clear canvas with space background
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, "#0a0a0f");
      gradient.addColorStop(1, "#1a0f2e");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw stars
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 50; i++) {
        const x = (i * 73) % canvas.width;
        const y = (i * 97 + timestamp * 0.05) % canvas.height;
        ctx.fillRect(x, y, 2, 2);
      }

      // Update player position
      if (state.keys["ArrowLeft"] && state.playerX > 25)
        state.playerX -= state.playerSpeed;
      if (state.keys["ArrowRight"] && state.playerX < canvas.width - 25)
        state.playerX += state.playerSpeed;

      // Draw player ship
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(state.playerX, state.playerY - 20);
      ctx.lineTo(state.playerX - 20, state.playerY + 20);
      ctx.lineTo(state.playerX + 20, state.playerY + 20);
      ctx.closePath();
      ctx.fill();

      // Ship glow
      ctx.shadowBlur = 20;
      ctx.shadowColor = "#f97316";
      ctx.fill();
      ctx.shadowBlur = 0;

      // Spawn enemies
      if (timestamp - state.lastEnemySpawn > 1000) {
        state.enemies.push({
          x: Math.random() * (canvas.width - 40) + 20,
          y: -30,
          width: 40,
          height: 30,
          speed: 2 + Math.random() * 2,
        });
        state.lastEnemySpawn = timestamp;
      }

      // Update and draw enemies
      state.enemies = state.enemies.filter((enemy) => {
        enemy.y += enemy.speed;

        // Check collision with player
        if (
          enemy.x < state.playerX + 20 &&
          enemy.x + enemy.width > state.playerX - 20 &&
          enemy.y < state.playerY + 20 &&
          enemy.y + enemy.height > state.playerY - 20
        ) {
          setLives((prev) => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setGameRunning(false);
              toast.error("💥 Game Over!");
            } else {
              toast("❤️ Hit! Lives: " + newLives);
            }
            return newLives;
          });
          return false;
        }

        if (enemy.y > canvas.height) return false;

        // Draw enemy
        ctx.fillStyle = "#a855f7";
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        ctx.strokeStyle = "#ec4899";
        ctx.lineWidth = 2;
        ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);

        return true;
      });

      // Update and draw bullets
      state.bullets = state.bullets.filter((bullet) => {
        bullet.y -= bullet.speed;

        // Check collision with enemies
        let hit = false;
        state.enemies = state.enemies.filter((enemy) => {
          if (
            bullet.x > enemy.x &&
            bullet.x < enemy.x + enemy.width &&
            bullet.y > enemy.y &&
            bullet.y < enemy.y + enemy.height
          ) {
            setScore((prev) => prev + 10);
            hit = true;
            return false;
          }
          return true;
        });

        if (hit || bullet.y < 0) return false;

        // Draw bullet
        ctx.fillStyle = "#4ade80";
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#4ade80";
        ctx.fill();
        ctx.shadowBlur = 0;

        return true;
      });
    },
    []
  );

  /// Coin Collector Game Loop
  const coinCollectorLoop = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      canvas: HTMLCanvasElement,
      timestamp: number
    ) => {
      const state = gameStateRef.current;

      // Clear canvas with gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, "#1a0f2e");
      gradient.addColorStop(1, "#0f0a1a");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update player position
      if (state.keys["ArrowLeft"] && state.playerX > 30)
        state.playerX -= state.playerSpeed;
      if (state.keys["ArrowRight"] && state.playerX < canvas.width - 30)
        state.playerX += state.playerSpeed;
      if (state.keys["ArrowUp"] && state.playerY > 30)
        state.playerY -= state.playerSpeed;
      if (state.keys["ArrowDown"] && state.playerY < canvas.height - 30)
        state.playerY += state.playerSpeed;

      // Draw player
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(state.playerX, state.playerY, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 15;
      ctx.shadowColor = "#f97316";
      ctx.fill();
      ctx.shadowBlur = 0;

      // Spawn coins
      if (timestamp - state.lastCoinSpawn > 800) {
        state.coins.push({
          x: Math.random() * (canvas.width - 40) + 20,
          y: Math.random() * (canvas.height - 40) + 20,
          radius: 15,
          collected: false,
        });
        state.lastCoinSpawn = timestamp;
        if (state.coins.length > 10) state.coins.shift();
      }

      // Draw and check coin collection
      state.coins.forEach((coin) => {
        if (coin.collected) return;

        const dist = Math.sqrt(
          Math.pow(coin.x - state.playerX, 2) +
            Math.pow(coin.y - state.playerY, 2)
        );

        if (dist < 30) {
          coin.collected = true;
          setScore((prev) => prev + 5);
          toast.success("💰 +5 points!", { duration: 1000 });
        }

        if (!coin.collected) {
          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      });
    },
    []
  );

  /// Platform Runner Game Loop
  const platformRunnerLoop = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      canvas: HTMLCanvasElement,
      timestamp: number
    ) => {
      const state = gameStateRef.current;
      const gravity = 0.5;
      const jumpPower = -12;
      let velocityY = state.velocityY;
      let isOnGround = state.playerY >= canvas.height - 80; // Clear canvas
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, "#0a0a0f");
      gradient.addColorStop(1, "#1a0f2e");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw ground
      ctx.fillStyle = "#2a2a3e";
      ctx.fillRect(0, canvas.height - 50, canvas.width, 50);

      // Handle jump
      if (state.keys[" "] && isOnGround) {
        velocityY = jumpPower;
        isOnGround = false;
      }

      // Apply gravity
      velocityY += gravity;
      state.playerY += velocityY;

      // Ground collision
      if (state.playerY >= canvas.height - 80) {
        state.playerY = canvas.height - 80;
        velocityY = 0;
        isOnGround = true;
      }

      // Store velocity in state
      state.velocityY = velocityY;

      // Draw player
      ctx.fillStyle = "#f97316";
      ctx.fillRect(state.playerX - 20, state.playerY - 30, 40, 60);
      ctx.shadowBlur = 15;
      ctx.shadowColor = "#f97316";
      ctx.fillRect(state.playerX - 20, state.playerY - 30, 40, 60);
      ctx.shadowBlur = 0;

      // Spawn and draw obstacles
      if (timestamp - state.lastEnemySpawn > 1500) {
        state.enemies.push({
          x: canvas.width,
          y: canvas.height - 100,
          width: 40,
          height: 50,
          speed: 5,
        });
        state.lastEnemySpawn = timestamp;
      }

      state.enemies = state.enemies.filter((enemy) => {
        enemy.x -= enemy.speed;

        // Check collision
        if (
          state.playerX + 20 > enemy.x &&
          state.playerX - 20 < enemy.x + enemy.width &&
          state.playerY + 30 > enemy.y &&
          state.playerY - 30 < enemy.y + enemy.height
        ) {
          setLives((prev) => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setGameRunning(false);
              toast.error("💥 Game Over!");
            }
            return newLives;
          });
          return false;
        }

        if (enemy.x < -enemy.width) {
          setScore((prev) => prev + 1);
          return false;
        }

        // Draw obstacle
        ctx.fillStyle = "#a855f7";
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        ctx.strokeStyle = "#ec4899";
        ctx.lineWidth = 3;
        ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);

        return true;
      });
    },
    []
  );

  /// Sliding Puzzle Game Loop
  const slidingPuzzleLoop = useCallback(
    (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
      const state = gameStateRef.current;

      // Clear canvas with gradient background
      const gradient = ctx.createLinearGradient(
        0,
        0,
        canvas.width,
        canvas.height
      );
      gradient.addColorStop(0, "#1a0f2e");
      gradient.addColorStop(1, "#0f172a");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Calculate tile size and puzzle position (centered)
      const puzzleSize = Math.min(canvas.width, canvas.height) * 0.7;
      const tileSize = puzzleSize / 3;
      const offsetX = (canvas.width - puzzleSize) / 2;
      const offsetY = (canvas.height - puzzleSize) / 2;

      // Draw title
      ctx.fillStyle = "#3b82f6";
      ctx.font = "bold 20px Arial";
      ctx.textAlign = "center";
      ctx.fillText("Slide to Order: 1-8", canvas.width / 2, offsetY - 20);

      // Draw tiles
      state.puzzleTiles.forEach((tile, index) => {
        if (tile.value === 0) return; // Skip empty tile

        const row = Math.floor(index / 3);
        const col = index % 3;
        const x = offsetX + col * tileSize;
        const y = offsetY + row * tileSize;

        // Tile background
        const tileGradient = ctx.createLinearGradient(
          x,
          y,
          x + tileSize,
          y + tileSize
        );
        tileGradient.addColorStop(0, "#3b82f6");
        tileGradient.addColorStop(1, "#8b5cf6");
        ctx.fillStyle = tileGradient;
        ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

        // Tile border
        ctx.strokeStyle = "#60a5fa";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

        // Tile number
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${tileSize / 3}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tile.value.toString(), x + tileSize / 2, y + tileSize / 2);
      });

      // Draw empty tile hint
      const emptyRow = Math.floor(state.emptyTileIndex / 3);
      const emptyCol = state.emptyTileIndex % 3;
      const emptyX = offsetX + emptyCol * tileSize;
      const emptyY = offsetY + emptyRow * tileSize;

      ctx.fillStyle = "rgba(100, 100, 100, 0.3)";
      ctx.fillRect(emptyX + 2, emptyY + 2, tileSize - 4, tileSize - 4);

      // Check if solved
      const isSolved = state.puzzleTiles.every(
        (tile, index) => tile.value === 0 || tile.value === index + 1
      );

      if (isSolved && state.puzzleTiles[8].value === 0) {
        ctx.fillStyle = "#10b981";
        ctx.font = "bold 28px Arial";
        ctx.fillText("🎉 SOLVED! 🎉", canvas.width / 2, offsetY - 60);
      }

      // Draw moves
      ctx.fillStyle = "#9ca3af";
      ctx.font = "16px Arial";
      ctx.fillText(
        `Moves: ${state.moves}`,
        canvas.width / 2,
        offsetY + puzzleSize + 30
      );
    },
    []
  );

  /// Initialize puzzle
  const initializePuzzle = () => {
    const tiles: PuzzleTile[] = [];
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 0];

    // Shuffle
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    numbers.forEach((value, index) => {
      tiles.push({ value, x: index % 3, y: Math.floor(index / 3) });
    });

    gameStateRef.current.puzzleTiles = tiles;
    gameStateRef.current.emptyTileIndex = tiles.findIndex((t) => t.value === 0);
    gameStateRef.current.moves = 0;
  };

  /// Handle puzzle click
  const handlePuzzleClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!gameRunning || gameType !== "puzzle") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (event.clientX - rect.left) * scaleX;
    const clickY = (event.clientY - rect.top) * scaleY;

    const puzzleSize = Math.min(canvas.width, canvas.height) * 0.7;
    const tileSize = puzzleSize / 3;
    const offsetX = (canvas.width - puzzleSize) / 2;
    const offsetY = (canvas.height - puzzleSize) / 2;

    const col = Math.floor((clickX - offsetX) / tileSize);
    const row = Math.floor((clickY - offsetY) / tileSize);

    if (col < 0 || col > 2 || row < 0 || row > 2) return;

    const clickedIndex = row * 3 + col;
    const state = gameStateRef.current;
    const emptyIndex = state.emptyTileIndex;
    const emptyRow = Math.floor(emptyIndex / 3);
    const emptyCol = emptyIndex % 3;

    const isAdjacent =
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow);

    if (isAdjacent) {
      [state.puzzleTiles[clickedIndex], state.puzzleTiles[emptyIndex]] = [
        state.puzzleTiles[emptyIndex],
        state.puzzleTiles[clickedIndex],
      ];
      state.emptyTileIndex = clickedIndex;
      state.moves++;
      setScore(state.moves);

      // Check if solved
      const isSolved = state.puzzleTiles.every(
        (tile, index) => tile.value === 0 || tile.value === index + 1
      );
      if (isSolved && state.puzzleTiles[8].value === 0) {
        setTimeout(() => {
          const bonus = Math.max(100 - state.moves, 20);
          setScore((prev) => prev + bonus);
          setHighScore((prev) => Math.max(prev, score + bonus));
          toast.success(`Puzzle Solved! +${bonus} bonus`);
          setGameRunning(false);
        }, 500);
      }
    }
  };

  /// Main game loop
  useEffect(() => {
    if (!gameRunning || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;

    const gameLoop = (timestamp: number) => {
      if (gameType === "shooter") {
        spaceShooterLoop(ctx, canvas, timestamp);
      } else if (gameType === "collector") {
        coinCollectorLoop(ctx, canvas, timestamp);
      } else if (gameType === "runner") {
        platformRunnerLoop(ctx, canvas, timestamp);
      } else if (gameType === "puzzle") {
        slidingPuzzleLoop(ctx, canvas);
      }

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => cancelAnimationFrame(animationId);
  }, [
    gameRunning,
    gameType,
    spaceShooterLoop,
    coinCollectorLoop,
    platformRunnerLoop,
    slidingPuzzleLoop,
  ]);

  /// Start game
  const startGame = () => {
    setScore(0);
    setLives(3);
    gameStateRef.current = {
      playerX: 400,
      playerY: gameType === "runner" ? 520 : 550,
      playerSpeed: 8,
      velocityY: 0,
      keys: {},
      enemies: [],
      coins: [],
      bullets: [],
      lastEnemySpawn: 0,
      lastCoinSpawn: 0,
      puzzleTiles: [],
      emptyTileIndex: 8,
      moves: 0,
    };

    // Initialize puzzle game
    if (gameType === "puzzle") {
      initializePuzzle();
    }

    setGameRunning(true);
    toast.success(`🎮 ${gameType.toUpperCase()} started!`);
  };

  /// Stop game
  const stopGame = () => {
    setGameRunning(false);
    if (score > highScore) {
      setHighScore(score);
      toast.success(`🏆 New High Score: ${score}!`);
    }
  };

  /// Change game
  const changeGame = (type: GameType) => {
    if (gameRunning) {
      stopGame();
    }
    setGameType(type);
    setScore(0);
    setLives(3);
  };

  const games = [
    {
      id: "shooter" as GameType,
      name: "SPACE SHOOTER",
      icon: "🚀",
      desc: "Destroy enemies",
      controls: "← → SPACE",
    },
    {
      id: "collector" as GameType,
      name: "COIN COLLECTOR",
      icon: "💰",
      desc: "Collect coins",
      controls: "← → ↑ ↓",
    },
    {
      id: "runner" as GameType,
      name: "PLATFORM RUNNER",
      icon: "🏃",
      desc: "Dodge obstacles",
      controls: "SPACE",
    },
    {
      id: "puzzle" as GameType,
      name: "SLIDING PUZZLE",
      icon: "🧩",
      desc: "Order the tiles",
      controls: "CLICK",
    },
  ];

  return (
    <div className="container-responsive py-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <h1
          className="text-4xl md:text-5xl font-game gradient-text mb-3 glitch"
          data-text="⚔️ BATTLE ARENA"
        >
          ⚔️ BATTLE ARENA
        </h1>
        <p className="text-gray-400">Choose your game and compete for glory!</p>
      </div>

      {/* Game Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {games.map((game) => (
          <button
            key={game.id}
            onClick={() => changeGame(game.id)}
            disabled={gameRunning}
            className={`card-neon p-6 transition-all duration-300 ${
              gameType === game.id
                ? "border-primary-500 scale-105"
                : "border-dark-border hover:border-primary-500/50"
            } ${
              gameRunning
                ? "opacity-50 cursor-not-allowed"
                : "cursor-pointer hover:scale-105"
            }`}
          >
            <div className="text-4xl mb-3">{game.icon}</div>
            <h3 className="font-game text-xs text-primary-400 mb-2">
              {game.name}
            </h3>
            <p className="text-xs text-gray-400 mb-2">{game.desc}</p>
            <p className="text-[10px] font-game text-gray-500">
              {game.controls}
            </p>
          </button>
        ))}
      </div>

      {/* Game Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Canvas */}
        <div className="lg:col-span-3" ref={containerRef}>
          <div className="card-neon !p-0 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={canvasSize.width}
              height={canvasSize.height}
              onClick={handlePuzzleClick}
              className="w-full bg-dark-300"
            />
            {/* Controls */}
            <div className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-primary-500/20 bg-dark-200/50 backdrop-blur-lg">
              <div className="flex gap-3">
                {!gameRunning ? (
                  <Button onClick={startGame} size="lg">
                    <span className="flex items-center gap-2">
                      <span>▶️</span>
                      <span className="font-game text-xs">START</span>
                    </span>
                  </Button>
                ) : (
                  <Button onClick={stopGame} size="lg" variant="secondary">
                    <span className="flex items-center gap-2">
                      <span>⏸️</span>
                      <span className="font-game text-xs">STOP</span>
                    </span>
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-xs text-gray-500 font-game">SCORE</p>
                  <p className="text-2xl font-bold neon-text">{score}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-500 font-game">LIVES</p>
                  <p className="text-2xl font-bold neon-text-green">
                    {"❤️".repeat(lives)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-4">
          {/* High Score */}
          <div className="card-neon p-6 text-center">
            <p className="text-xs text-gray-500 font-game mb-2">HIGH SCORE</p>
            <div className="text-4xl font-bold gradient-text-purple">
              {highScore}
            </div>
          </div>

          {/* Instructions */}
          <div className="card-neon p-6">
            <h3 className="font-game text-xs text-primary-400 mb-4">
              📖 CONTROLS
            </h3>
            <div className="space-y-2 text-xs text-gray-400">
              {gameType === "shooter" && (
                <>
                  <p>← → Move ship</p>
                  <p>SPACE Shoot</p>
                  <p>💎 +10 pts per enemy</p>
                </>
              )}
              {gameType === "collector" && (
                <>
                  <p>← → ↑ ↓ Move</p>
                  <p>Collect yellow coins</p>
                  <p>💰 +5 pts per coin</p>
                </>
              )}
              {gameType === "runner" && (
                <>
                  <p>SPACE Jump</p>
                  <p>Dodge purple obstacles</p>
                  <p>🏃 +1 pt per dodge</p>
                </>
              )}
              {gameType === "puzzle" && (
                <>
                  <p>CLICK tiles to move</p>
                  <p>Order numbers 1-8</p>
                  <p>🧩 Bonus for fewer moves</p>
                </>
              )}
            </div>
          </div>

          {/* Tournament Info */}
          <div className="card-neon p-6 bg-gradient-to-br from-primary-500/10 to-purple-500/10">
            <h3 className="font-game text-xs text-primary-400 mb-3">
              🏆 COMPETE
            </h3>
            <p className="text-xs text-gray-400 mb-3">
              Join tournaments to win OFD rewards and climb the leaderboards!
            </p>
            <Button variant="secondary" fullWidth size="sm">
              <span className="font-game text-[10px]">VIEW TOURNAMENTS</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
