
import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";

// PROJECT IMAGES
import educodeImage from "./assets/educode.jpg";
import perfume from "./assets/perfume.jpeg";
import recruitment from "./assets/recruitment.jpg";
import creative from "./assets/creative.jpg";
import interactive from "./assets/interactive.jpg";

// PORTFOLIO SECTIONS
import Welcome from "./components/Welcome.jsx";
import About from "./components/About.jsx";
import Collection from "./components/Collection-temp.jsx";
import Contact from "./components/Contact.jsx";


// GAME SETTINGS
const CELL = 20;
const STORAGE_KEY = "snake-portfolio-progress";

// PROJECT DATA
const projects = [
  {
    id: 1,
    title: "EduCode",
    category: "WEB DEVELOPMENT",
    image: educodeImage,
    description:
      "A lecturer appointment and consultation booking platform designed to simplify communication between students and lecturers.",
    technologies: "React · Firebase · CSS",
    left: "3%",
    top: "40%",
  },
  {
    id: 2,
    title: "Perfume Store",
    category: "FULL-STACK DEVELOPMENT",
    image: perfume,
    description:
      "A full-stack e-commerce platform for a perfume retail business, featuring separate customer and owner interfaces.",
    technologies: "Laravel · PHP · MySQL",
    left: "68%",
    top: "40%",
  },
  {
    id: 3,
    title: "Recruitment System",
    category: "SOFTWARE DEVELOPMENT",
    image: recruitment,
    description:
      "A recruitment management platform featuring CV extraction, candidate matching and recruitment workflows.",
    technologies: "Laravel · React · SQL",
    left: "35%",
    top: "12%",
  },
  {
    id: 4,
    title: "Creative Experiments",
    category: "VISUAL DESIGN",
    image: creative,
    description:
      "A collection of visual experiments, illustrations and creative explorations.",
    technologies: "Illustrator · Photoshop · Figma",
    left: "68%",
    top: "12%",
  },
  {
    id: 5,
    title: "Interactive Experiences",
    category: "INTERACTIVE DESIGN",
    image: interactive,
    description:
      "Interactive digital experiences combining creative design and technology.",
    technologies: "React · JavaScript · CSS",
    left: "35%",
    top: "65%",
  },
];

// ======================================
// PROGRESS STORAGE
// ======================================

function readProgress() {
  try {
    const value = Number(
      localStorage.getItem(STORAGE_KEY) || 0
    );

    return Math.max(
      0,
      Math.min(projects.length, Math.floor(value))
    );
  } catch {
    return 0;
  }
}

function saveProgress(value) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    console.warn("Unable to save progress.");
  }
}

// ======================================
// CREATE DRAGON BODY
// ======================================

function makeSnake(cols, rows) {
  const x = Math.max(3, Math.floor(cols / 2));
  const y = Math.max(2, Math.floor(rows / 2));

  return [
    { x, y },
    { x: x - 1, y },
    { x: x - 2, y },
    { x: x - 3, y },
  ];
}

// ======================================
// GENERATE FOOD
// ======================================

function makeFood(snake, cols, rows, projectIndex) {
  if (projectIndex >= projects.length || cols < 5 || rows < 3) return null;

  const laneY = Math.max(1, Math.min(rows - 2, Math.floor(rows * 0.55)));
  const zoneWidth = Math.max(1, Math.floor(cols / projects.length));
  const firstX = projectIndex * zoneWidth;
  const lastX = projectIndex === projects.length - 1
    ? cols - 1
    : Math.min(cols - 1, firstX + zoneWidth - 1);

  const available = [];
  for (let x = firstX; x <= lastX; x += 1) {
    if (!snake.some((part) => part.x === x && part.y === laneY)) {
      available.push({ x, y: laneY });
    }
  }

  if (!available.length) return null;
  return available[Math.floor(Math.random() * available.length)];
}

// ======================================
// MAIN APPLICATION
// ======================================

function App() {
  const canvasRef = useRef(null);

  const [unlocked, setUnlocked] = useState(readProgress);
  const [score, setScore] = useState(0);
  const [gameSpeed, setGameSpeed] = useState(115);

  const [status, setStatus] = useState(() =>
    readProgress() >= projects.length
      ? "complete"
      : "ready"
  );

  const game = useRef({
    snake: [],
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    food: null,
    cols: 1,
    rows: 1,
    running: false,
    score: 0,
    unlocked: readProgress(),
  });

  // ======================================
  // SAVE PROGRESS
  // ======================================

  useEffect(() => {
    game.current.unlocked = unlocked;
    saveProgress(unlocked);
  }, [unlocked]);

  // ======================================
  // DRAW PIXEL DRAGON
  // ======================================

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const current = game.current;

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    ctx.imageSmoothingEnabled = false;

    // CRYSTAL FOOD
    if (current.food) {
      const x = current.food.x * CELL;
      const y = current.food.y * CELL;

      ctx.fillStyle = "#211B25";
      ctx.fillRect(x + 5, y + 5, 13, 13);

      ctx.fillStyle = "#8364D9";
      ctx.fillRect(x + 3, y + 2, 14, 14);

      ctx.fillStyle = "#55B7D5";
      ctx.fillRect(x + 6, y + 4, 8, 8);

      ctx.fillStyle = "#E8D9D0";
      ctx.fillRect(x + 8, y + 5, 3, 3);
    }

    const snake = current.snake;

    if (!snake.length) return;

    // DRAGON BODY
    snake.forEach((part, index) => {
      const x = part.x * CELL;
      const y = part.y * CELL;

      if (index === 0) return;

      // TAIL
      if (index === snake.length - 1) {
        ctx.fillStyle = "#173B66";

        ctx.beginPath();
        ctx.moveTo(x + 12, y + 10);
        ctx.lineTo(x + 4, y + 3);
        ctx.lineTo(x + 7, y + 10);
        ctx.lineTo(x + 3, y + 17);
        ctx.lineTo(x + 13, y + 14);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#55B7D5";
        ctx.fillRect(x + 4, y + 9, 5, 3);

        return;
      }

      ctx.fillStyle = "#173B66";
      ctx.fillRect(x + 2, y + 3, 16, 15);

      ctx.fillStyle = "#55B7D5";
      ctx.fillRect(x + 3, y + 3, 14, 3);

      ctx.fillStyle = "#E8D9D0";
      ctx.fillRect(x + 5, y + 8, 3, 3);
      ctx.fillRect(x + 12, y + 12, 3, 3);

      ctx.fillStyle = "#8364D9";
      ctx.fillRect(x + 4, y, 4, 5);
      ctx.fillRect(x + 11, y, 4, 5);

      ctx.fillStyle = "#55B7D5";
      ctx.fillRect(x + 5, y, 2, 2);
    });

    // DRAGON WINGS
    if (snake.length > 2) {
      const wing = snake[1];

      const x = wing.x * CELL;
      const y = wing.y * CELL;

      ctx.fillStyle = "#173B66";

      ctx.beginPath();
      ctx.moveTo(x + 9, y + 9);
      ctx.lineTo(x - 9, y - 13);
      ctx.lineTo(x - 3, y - 10);
      ctx.lineTo(x - 5, y - 18);
      ctx.lineTo(x + 5, y - 12);
      ctx.lineTo(x + 13, y + 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#55B7D5";

      ctx.beginPath();
      ctx.moveTo(x + 7, y + 6);
      ctx.lineTo(x - 6, y - 10);
      ctx.lineTo(x + 2, y - 6);
      ctx.lineTo(x + 10, y + 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#8364D9";
      ctx.fillRect(x - 3, y - 8, 3, 7);
      ctx.fillRect(x + 2, y - 4, 3, 6);
    }

    // DRAGON HEAD
    const head = snake[0];

    const hx = head.x * CELL + CELL / 2;
    const hy = head.y * CELL + CELL / 2;

    const angle = Math.atan2(
      current.direction.y,
      current.direction.x
    );

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle);

    ctx.fillStyle = "#173B66";
    ctx.fillRect(-11, -9, 19, 18);
    ctx.fillRect(3, -7, 13, 14);
    ctx.fillRect(12, -4, 10, 9);

    ctx.fillStyle = "#55B7D5";
    ctx.fillRect(13, 4, 7, 2);
    ctx.fillRect(-10, -14, 4, 7);
    ctx.fillRect(-4, -13, 4, 6);

    ctx.fillStyle = "#8364D9";
    ctx.fillRect(-8, 8, 4, 5);
    ctx.fillRect(-2, 8, 4, 4);

    ctx.fillStyle = "#F5D547";
    ctx.fillRect(7, -8, 6, 6);

    ctx.fillStyle = "#211B25";
    ctx.fillRect(10, -7, 2, 4);

    ctx.fillStyle = "#E8D9D0";
    ctx.fillRect(15, 3, 2, 3);
    ctx.fillRect(19, 3, 2, 3);

    ctx.restore();
  }, []);

  // ======================================
  // CANVAS RESIZING
  // ======================================

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const resizeCanvas = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (!width || !height) return;

      canvas.width = Math.floor(width);
      canvas.height = Math.floor(height);

      const current = game.current;

      current.cols = Math.max(
        5,
        Math.floor(width / CELL)
      );

      current.rows = Math.max(
        5,
        Math.floor(height / CELL)
      );

      const snakeOutside =
        !current.snake.length ||
        current.snake.some(
          (part) =>
            part.x < 0 ||
            part.x >= current.cols ||
            part.y < 0 ||
            part.y >= current.rows
        );

      if (snakeOutside) {
        current.snake = makeSnake(
          current.cols,
          current.rows
        );

        current.direction = { x: 1, y: 0 };
        current.nextDirection = { x: 1, y: 0 };
      }

      if (
        !current.food &&
        current.unlocked < projects.length
      ) {
        current.food = makeFood(
          current.snake,
          current.cols,
          current.rows,
          current.unlocked
        );
      }

      drawGame();
    };

    resizeCanvas();

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [drawGame]);

  // ======================================
  // KEYBOARD CONTROLS
  // ======================================

  useEffect(() => {
    const handleKeyDown = (event) => {
      const current = game.current;

      const keys = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
        w: { x: 0, y: -1 },
        s: { x: 0, y: 1 },
        a: { x: -1, y: 0 },
        d: { x: 1, y: 0 },
      };

      const next =
        keys[event.key] ||
        keys[event.key.toLowerCase()];

      if (!next || !current.running) return;

      event.preventDefault();

      if (
        next.x + current.nextDirection.x === 0 &&
        next.y + current.nextDirection.y === 0
      ) {
        return;
      }

      current.nextDirection = next;
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // ======================================
  // GAME LOOP
  // ======================================

  useEffect(() => {
    const timer = setInterval(() => {
      const current = game.current;

      if (!current.running || !current.snake.length) {
        return;
      }

      if (!current.food) {
        current.running = false;
        setStatus("complete");
        return;
      }

      current.direction = current.nextDirection;

      const head = {
        x: current.snake[0].x + current.direction.x,
        y: current.snake[0].y + current.direction.y,
      };

      const eating =
        head.x === current.food.x &&
        head.y === current.food.y;

      const collisionBody = eating
        ? current.snake
        : current.snake.slice(0, -1);

      const hitWall =
        head.x < 0 ||
        head.x >= current.cols ||
        head.y < 0 ||
        head.y >= current.rows;

      const hitDragon = collisionBody.some(
        (part) =>
          part.x === head.x &&
          part.y === head.y
      );

      if (hitWall || hitDragon) {
        current.running = false;
        setStatus("over");
        return;
      }

      if (eating) {
        current.snake = [head, ...current.snake];

        current.score += 1;
        setScore(current.score);

        const nextUnlocked = Math.min(
          current.unlocked + 1,
          projects.length
        );

        current.unlocked = nextUnlocked;
        setUnlocked(nextUnlocked);

        if (nextUnlocked < projects.length) {
          current.food = makeFood(
            current.snake,
            current.cols,
            current.rows,
            nextUnlocked
          );

          if (!current.food) {
            current.running = false;
            setStatus("complete");
          }
        } else {
          current.food = null;
          current.running = false;
          setStatus("complete");
        }
      } else {
        current.snake = [
          head,
          ...current.snake.slice(0, -1),
        ];
      }

      drawGame();
    }, gameSpeed);

    return () => clearInterval(timer);
  }, [drawGame, gameSpeed]);

  // ======================================
  // START GAME
  // ======================================

  const startGame = () => {
    const current = game.current;

    if (current.unlocked >= projects.length) {
      current.unlocked = 0;
      setUnlocked(0);
      saveProgress(0);
    }

    current.snake = makeSnake(
      current.cols,
      current.rows
    );

    current.direction = { x: 1, y: 0 };
    current.nextDirection = { x: 1, y: 0 };

    current.score = 0;

    current.food = makeFood(
      current.snake,
      current.cols,
      current.rows,
      current.unlocked
    );

    current.running = Boolean(current.food);

    setScore(0);
    setStatus(current.food ? "playing" : "complete");

    drawGame();
  };

  // ======================================
  // PAUSE GAME
  // ======================================

  const pauseGame = () => {
    game.current.running = false;
    setStatus("paused");
  };

  // ======================================
  // RESET CURRENT RUN
  // ======================================

  const resetGame = () => {
    const current = game.current;

    if (current.unlocked >= projects.length) {
      startGame();
      return;
    }

    current.snake = makeSnake(
      current.cols,
      current.rows
    );

    current.direction = { x: 1, y: 0 };
    current.nextDirection = { x: 1, y: 0 };

    current.score = 0;

    current.food = makeFood(
      current.snake,
      current.cols,
      current.rows,
      current.unlocked
    );

    current.running = false;

    setScore(0);
    setStatus("ready");

    drawGame();
  };

  // ======================================
  // RESET ALL DISCOVERIES
  // ======================================

  const resetProgress = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all discovered projects?"
    );

    if (!confirmed) return;

    const current = game.current;

    current.unlocked = 0;
    current.score = 0;

    current.snake = makeSnake(
      current.cols,
      current.rows
    );

    current.direction = { x: 1, y: 0 };
    current.nextDirection = { x: 1, y: 0 };

    current.food = makeFood(
      current.snake,
      current.cols,
      current.rows,
      0
    );

    current.running = true;

    setUnlocked(0);
    setScore(0);
    setStatus("playing");

    saveProgress(0);
    drawGame();
  };

  // REDRAW WHEN PROGRESS CHANGES
  useEffect(() => {
    drawGame();
  }, [unlocked, drawGame]);

  // ======================================
  // RENDER PORTFOLIO
  // ======================================

  return (
    <div className="portfolio-page">

      {/* 01 — WELCOME */}
      <Welcome />

      {/* 02 — DRAGON GAME */}
      <main className="portfolio-screen" id="game">

        {/* PROJECT ARTWORK */}
        <div className="project-layer" id="projects">

          {projects.map((project, index) => {
            const isUnlocked = index < unlocked;

            return (
              <article
                key={project.id}
                className={`project-artwork ${
                  isUnlocked ? "revealed" : ""
                }`}
              >
                {isUnlocked && (
                  <div className="artwork-button">
                    <div className="artwork-image-wrap">
                      <img
                        src={project.image}
                        alt={project.title}
                      />
                    </div>

                    <div className="artwork-caption">
                      <span>
                        0{project.id} / {project.category}
                      </span>

                      <strong>{project.title}</strong>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

        </div>

        {/* DRAGON CANVAS */}
        <canvas
          ref={canvasRef}
          className="snake-canvas"
        />

        {/* GAME NAVIGATION */}
        <header className="top-navigation">
          <a href="#home" className="brand">
            DRAGON / WORK
          </a>

<nav>
  <a href="#home">HOME</a>
  <a href="#game">GAME</a>
  <a href="#about">ABOUT</a>

  {unlocked >= projects.length && (
    <>
      <a href="#collection">PROJECTS</a>
      <a href="#contact">CONTACT</a>
    </>
  )}
</nav>

          <span className="navigation-indicator">●</span>
        </header>

        {/* GAME GUIDE AND CONTROLS */}
        <section className="game-control-panel" aria-label="Game instructions and controls">
          <div className="game-purpose">
            <div className="game-purpose-heading">
              <i className="purpose-indicator" />
              HOW TO PLAY / 001
            </div>
            <h2>DISCOVER THE WORK.</h2>
            <p>
              Collect the crystals, explore the world and unlock the projects
              I've created. Each crystal reveals another piece of my work.
            </p>
            <div className="game-purpose-bottom">
              <span>{status === "over" ? "RUN ENDED — TRY AGAIN" : status === "complete" ? "ALL PROJECTS DISCOVERED" : status === "paused" ? "GAME PAUSED" : status === "playing" ? "DRAGON IN MOTION" : "READY WHEN YOU ARE"}</span>
              <span>{String(unlocked).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} DISCOVERED</span>
            </div>
            {unlocked >= projects.length && (
              <p className="game-feedback">You've discovered every project. Explore the collection below.</p>
            )}
          </div>

          <div className="game-controls-panel">
            <div className="game-speed-control">
              <div className="control-heading">
                <label htmlFor="game-speed">SPEED</label>
                <strong>{gameSpeed}ms</strong>
              </div>
              <input
                id="game-speed"
                type="range"
                min="55"
                max="180"
                step="5"
                value={gameSpeed}
                onChange={(event) => setGameSpeed(Number(event.target.value))}
                aria-label="Game speed"
              />
              <div className="speed-labels"><span>FAST</span><span>SLOW</span></div>
            </div>

            <button
              className="game-control-button primary-control"
              onClick={() => {
                if (status === "playing") pauseGame();
                else if (status === "paused" && game.current.snake.length) {
                  game.current.running = true;
                  setStatus("playing");
                } else startGame();
              }}
            >
              {status === "playing" ? "Ⅱ PAUSE" : status === "paused" ? "▶ RESUME" : "▶ PLAY"}
            </button>

            <button className="game-control-button restart-control" onClick={resetGame}>
              ↻ RESTART
            </button>

            <button className="game-reset-button" onClick={resetProgress}>
              RESET DISCOVERIES
            </button>
          </div>
        </section>

        <footer className="game-hud">
          <div className="hud-controls">
            <span>DRAGON / WORK</span>
          </div>
          <div className="hud-discovery">
            <strong>{String(unlocked).padStart(2, "0")}/{String(projects.length).padStart(2, "0")}</strong>
            <span>PROJECTS UNLOCKED</span>
          </div>
          <div className="hud-level">
            <span>LVL 01</span>
            <div className="level-indicators">
              {projects.map((project, index) => (
                <i key={project.id} className={index < unlocked ? "active" : ""} />
              ))}
            </div>
          </div>
        </footer>

      </main>

      {/* 03 — ABOUT ME */}
      <About />

      {/* 04 — COLLECTION */}
      {unlocked >= projects.length && (
        <Collection
          projects={projects}
          unlocked={unlocked}
        />
      )}

      {/* 05 — CONTACT */}
      {unlocked >= projects.length && <Contact />}

    
    </div>
  );
}

export default App;
