"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import BubbleLauncher from "./BubbleLauncher";
import GameControls from "./GameControls";
import { findCollision, findNearestOpenCell, trajectorySegments } from "../game/collision";
import { createBubble, findFloatingBubbles } from "../game/bubbleGrid";
import { generateLevel } from "../game/levelGenerator";
import { resolveMatch } from "../game/matching";
import { scoreForShot, levelBonus } from "../game/scoring";
import { COLOR_HEX, COLORS, distance, gridPosition, reflectAtWalls } from "../game/physics";

const INITIAL_CHARGES = { rainbow: 3, fire: 2, bomb: 2, precision: 3, extra: 2 };

function chooseColor(colors) {
  return colors[Math.floor(Math.random() * colors.length)] || COLORS[0];
}

function shiftGridDown(grid) {
  const shifted = new Map();
  for (const bubble of grid.values()) {
    const row = bubble.row + 1;
    const moved = { ...bubble, row, key: `${row},${bubble.col}` };
    shifted.set(moved.key, moved);
  }
  return shifted;
}

function paintBubble(context, x, y, radius, color, alpha = 1) {
  const fill = COLOR_HEX[color] || COLOR_HEX.blue;
  context.save();
  context.globalAlpha = alpha;
  context.shadowColor = fill;
  context.shadowBlur = radius * 0.32;
  const gradient = context.createRadialGradient(x - radius * 0.35, y - radius * 0.38, radius * 0.08, x, y, radius);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.19, fill);
  gradient.addColorStop(0.74, fill);
  gradient.addColorStop(1, "#312d58");
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.fillStyle = "rgba(255,255,255,.62)";
  context.beginPath();
  context.ellipse(x - radius * 0.32, y - radius * 0.38, radius * 0.22, radius * 0.11, -0.5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export default function GameCanvas({ level = 1, mode = "classic", paused, onPause, onStatus, onResult, restartToken = 0, sound = true }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const aimRef = useRef({ x: 0, y: 0, active: false });
  const pointerDownRef = useRef(false);
  const soundRef = useRef(sound);
  const audioRef = useRef(null);
  const musicTimerRef = useRef(null);
  const musicIndexRef = useRef(0);
  const statusRef = useRef(onStatus);
  const resultRef = useRef(onResult);
  const [hud, setHud] = useState({ score: 0, shots: 0, current: COLORS[0], next: COLORS[1], bubbles: 0, seconds: 90, combo: 0 });
  const [charges, setCharges] = useState(INITIAL_CHARGES);
  const [activePower, setActivePower] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => { soundRef.current = sound; }, [sound]);
  useEffect(() => { statusRef.current = onStatus; }, [onStatus]);
  useEffect(() => { resultRef.current = onResult; }, [onResult]);

  const playSound = useCallback((kind) => {
    if (!soundRef.current) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const context = audioRef.current || (audioRef.current = new AudioContext());
      if (context.state === "suspended") context.resume();
      if (!musicTimerRef.current) {
        const melody = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
        musicTimerRef.current = window.setInterval(() => {
          if (!soundRef.current || context.state !== "running") return;
          const note = context.createOscillator();
          const volume = context.createGain();
          note.type = "sine";
          note.frequency.value = melody[musicIndexRef.current++ % melody.length];
          volume.gain.setValueAtTime(0.001, context.currentTime);
          volume.gain.linearRampToValueAtTime(0.008, context.currentTime + 0.04);
          volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.34);
          note.connect(volume);
          volume.connect(context.destination);
          note.start();
          note.stop(context.currentTime + 0.36);
        }, 420);
      }
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const frequencies = { shoot: [390, 240], pop: [650, 980], hit: [280, 190], win: [520, 840], lose: [250, 130] };
      const [start, end] = frequencies[kind] || frequencies.hit;
      oscillator.type = kind === "pop" ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(start, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(end, context.currentTime + 0.12);
      gain.gain.setValueAtTime(0.055, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.14);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.15);
    } catch (error) {
      console.error("Could not play the game sound.", error);
    }
  }, []);

  useEffect(() => {
    if (!sound && musicTimerRef.current) {
      window.clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
    }
  }, [sound]);

  useEffect(() => () => {
    if (musicTimerRef.current) window.clearInterval(musicTimerRef.current);
    if (audioRef.current) audioRef.current.close();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const canvasRect = canvas.getBoundingClientRect();
    const width = Math.max(280, canvasRect.width);
    const radius = Math.max(13, Math.min(24, (width - 24) / 21));
    const columns = 10;
    const layout = generateLevel(level, columns, { mode });
    const grid = new Map();
    layout.bubbles.forEach(({ row, col, color }) => {
      const bubble = createBubble(row, col, color, radius, width, columns);
      grid.set(bubble.key, bubble);
    });
    const palette = layout.colors;
    const current = chooseColor(palette);
    const next = chooseColor(palette);
    gameRef.current = {
      grid, palette, radius, columns, width, height: canvasRect.height || 560,
      projectile: null, particles: [], falling: [], score: 0, shots: layout.shots,
      initialShots: layout.shots, current, next, combo: 0, elapsed: 0,
      seconds: 90, timeSinceRow: 0, over: false, completed: false,
      target: layout.target, mode,
    };
    setHud({ score: 0, shots: layout.shots, current, next, bubbles: grid.size, seconds: 90, combo: 0 });
    setCharges({ ...INITIAL_CHARGES });
    setActivePower("");
    setToast("");
    aimRef.current = { x: width / 2, y: 1, active: false };
    return () => {
      gameRef.current = null;
    };
  }, [level, mode, restartToken]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas && canvas.getContext("2d");
    if (!canvas || !context) return undefined;
    let frame = 0;
    let previous = 0;
    let lastStatus = 0;
    let dpr = 1;
    let frameSize = { width: 0, height: 0 };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      frameSize = { width: rect.width, height: rect.height };
      const game = gameRef.current;
      if (game) {
        game.width = rect.width;
        game.height = rect.height;
        game.radius = Math.max(13, Math.min(24, (rect.width - 24) / 21));
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const draw = (timestamp) => {
      frame = requestAnimationFrame(draw);
      const game = gameRef.current;
      const { width, height } = frameSize;
      if (!game || !width || !height) return;
      const dt = Math.min(0.032, previous ? (timestamp - previous) / 1000 : 0);
      previous = timestamp;
      if (!paused) game.elapsed += dt;
      const radius = game.radius;
      const diameter = radius * 2;
      const launcher = { x: width / 2, y: height - radius * 2.35 };
      const dangerY = height - radius * 3.75;
      const gradient = context.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, "#171633");
      gradient.addColorStop(0.68, "#1c1b42");
      gradient.addColorStop(1, "#292252");
      context.clearRect(0, 0, width, height);
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      context.save();
      context.strokeStyle = "rgba(255,120,145,.32)";
      context.setLineDash([6, 8]);
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(0, dangerY);
      context.lineTo(width, dangerY);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = "rgba(255,144,163,.65)";
      context.font = "700 9px Arial";
      context.fillText("DANGER ZONE", 12, dangerY - 7);
      context.restore();

      for (const bubble of game.grid.values()) {
        const pos = gridPosition(bubble.row, bubble.col, radius, width, game.columns);
        bubble.x = pos.x;
        bubble.y = pos.y;
        paintBubble(context, pos.x, pos.y, radius - 1, bubble.color);
      }
      game.falling = game.falling.filter((bubble) => {
        bubble.y += bubble.vy * dt;
        bubble.vy += 420 * dt;
        bubble.rotation += dt * 2;
        paintBubble(context, bubble.x + Math.sin(bubble.rotation) * 5, bubble.y, radius - 1, bubble.color, Math.max(0, 1 - bubble.y / height));
        return bubble.y < height + radius * 2;
      });

      if (game.projectile && !paused && !game.over && !game.completed) {
        const projectile = game.projectile;
        projectile.x += projectile.vx * dt;
        projectile.y += projectile.vy * dt;
        const reflected = reflectAtWalls(projectile.x, projectile.vx, radius, width);
        projectile.x = reflected.x;
        projectile.vx = reflected.vx;
        const positioned = [...game.grid.values()].map((bubble) => ({
          ...bubble,
          ...gridPosition(bubble.row, bubble.col, radius, width, game.columns),
        }));
        const collision = findCollision(projectile, positioned, diameter);
        if (collision || projectile.y <= radius) {
          const snapped = findNearestOpenCell(projectile, game.grid, radius, width, game.columns, 16);
          if (snapped) {
            const placed = createBubble(snapped.row, snapped.col, projectile.color, radius, width, game.columns);
            game.grid.set(placed.key, placed);
            let popped = [];
            let fallen = [];
            if (projectile.power === "fire" || projectile.power === "bomb") {
              const blastRadius = diameter * (projectile.power === "fire" ? 1.8 : 2.7);
              popped = [...game.grid.values()].filter((bubble) => {
                const position = gridPosition(bubble.row, bubble.col, radius, width, game.columns);
                return distance(position, projectile) < blastRadius;
              });
              popped.forEach((bubble) => game.grid.delete(bubble.key));
              fallen = findFloatingBubbles(game.grid);
              fallen.forEach((bubble) => game.grid.delete(bubble.key));
            } else {
              const neighborColors = [...game.grid.values()].filter((bubble) => {
                if (bubble.key === placed.key) return false;
                const position = gridPosition(bubble.row, bubble.col, radius, width, game.columns);
                return distance(position, snapped) < diameter * 1.08;
              }).map((bubble) => bubble.color).filter((color) => color !== "rainbow");
              const matchingColor = projectile.color === "rainbow"
                ? (neighborColors.sort((a, b) => neighborColors.filter((value) => value === b).length - neighborColors.filter((value) => value === a).length)[0] || game.palette[0])
                : projectile.color;
              const result = resolveMatch(game.grid, placed.key, projectile.color, matchingColor);
              popped = result.matched;
              fallen = result.floating;
            }
            if (popped.length) {
              game.combo += 1;
              game.score += scoreForShot(popped.length, fallen.length, game.combo);
              game.grid = new Map(game.grid);
              game.particles.push(...popped.flatMap((bubble) => Array.from({ length: 7 }, () => ({
                x: bubble.x || snapped.x, y: bubble.y || snapped.y, vx: (Math.random() - 0.5) * 210,
                vy: (Math.random() - 0.65) * 210, life: 0.5 + Math.random() * 0.35, color: COLOR_HEX[bubble.color],
              }))));
              game.falling.push(...fallen.map((bubble) => ({ ...bubble, ...gridPosition(bubble.row, bubble.col, radius, width, game.columns), vy: 30, rotation: Math.random() * 5 })));
              playSound("pop");
              setToast(fallen.length ? `+${popped.length + fallen.length} bubbles · ${fallen.length} floating bonus!` : `+${popped.length} bubbles · ${game.combo > 1 ? `${game.combo}× streak!` : "nice shot!"}`);
              window.setTimeout(() => setToast(""), 1350);
            } else {
              game.combo = 0;
              playSound("hit");
            }
            game.shots = Math.max(0, game.shots - 1);
            game.current = game.next;
            game.next = chooseColor(game.palette);
            if (game.grid.size === 0 && game.mode !== "endless") {
              game.completed = true;
              const bonus = levelBonus(game.shots);
              game.score += bonus;
              playSound("win");
              resultRef.current?.({ type: "complete", score: game.score, bonus });
            }
            if (game.mode === "challenge" && game.shots === 0 && game.grid.size > 0) {
              game.over = true;
              playSound("lose");
              resultRef.current?.({ type: "over", score: game.score });
            }
            if (game.shots === 0 && game.mode !== "challenge" && game.mode !== "endless" && game.grid.size > 0) {
              game.shots = 15;
              game.initialShots = game.shots;
              game.grid = shiftGridDown(game.grid);
            }
            game.projectile = null;
          }
        } else if (projectile.y > height + radius) {
          game.projectile = null;
        }
      }

      if (!paused && !game.over && !game.completed) {
        if (game.mode === "endless") {
          game.timeSinceRow += dt;
          if (game.timeSinceRow >= 18) {
            game.timeSinceRow = 0;
            game.grid = shiftGridDown(game.grid);
            const addedRows = Array.from({ length: game.columns }, (_, col) => createBubble(0, col, chooseColor(game.palette), radius, width, game.columns));
            addedRows.forEach((bubble) => game.grid.set(bubble.key, bubble));
          }
        }
        if (game.mode === "time-attack") {
          game.seconds = Math.max(0, 90 - Math.floor(game.elapsed));
          if (game.seconds === 0) {
            game.over = true;
            playSound("lose");
            resultRef.current?.({ type: "over", score: game.score });
          }
        }
      }

      for (const particle of game.particles) {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 280 * dt;
        particle.life -= dt;
        context.globalAlpha = Math.max(0, particle.life * 1.7);
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, Math.max(1.5, radius * 0.12), 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      game.particles = game.particles.filter((particle) => particle.life > 0);

      const direction = aimRef.current;
      if (!paused && direction.active && !game.over && !game.completed && !game.projectile) {
        const vx = (direction.x - launcher.x);
        const vy = (direction.y - launcher.y);
        const magnitude = Math.hypot(vx, vy) || 1;
        const normalized = { x: vx / magnitude, y: vy / magnitude };
        if (normalized.y < -0.08) {
          const segments = trajectorySegments(launcher, normalized, radius, width, height, activePower === "precision" ? 3 : 1);
          context.save();
          context.setLineDash([4, 6]);
          context.lineWidth = 2;
          context.strokeStyle = "rgba(255,255,255,.68)";
          for (const [from, to] of segments) {
            context.beginPath();
            context.moveTo(from.x, from.y);
            context.lineTo(to.x, to.y);
            context.stroke();
          }
          context.restore();
        }
      }
      context.save();
      context.translate(launcher.x, launcher.y);
      context.fillStyle = "rgba(255,255,255,.08)";
      context.beginPath();
      context.arc(0, radius * 0.25, radius * 1.65, Math.PI, 0);
      context.fill();
      context.restore();
      if (game.projectile) paintBubble(context, game.projectile.x, game.projectile.y, radius - 1, game.projectile.color);
      else paintBubble(context, launcher.x, launcher.y, radius - 1, activePower === "rainbow" ? "rainbow" : game.current);

      if (!game.over && game.grid.size && [...game.grid.values()].some((bubble) =>
        gridPosition(bubble.row, bubble.col, radius, width, game.columns).y >= dangerY)) {
        game.over = true;
        playSound("lose");
        resultRef.current?.({ type: "over", score: game.score });
      }
      if (timestamp - lastStatus > 180) {
        lastStatus = timestamp;
        const data = { score: game.score, shots: game.shots, current: game.current, next: game.next, bubbles: game.grid.size, seconds: game.seconds, combo: game.combo, target: game.target };
        setHud(data);
        statusRef.current?.(data);
      }
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [activePower, paused, playSound]);

  const updateAim = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    aimRef.current = { ...point, active: true };
  };

  const fire = () => {
    const game = gameRef.current;
    if (!game || game.projectile || game.over || game.completed || paused || game.shots <= 0) return;
    const width = game.width;
    const height = game.height;
    const launcher = { x: width / 2, y: height - game.radius * 2.35 };
    const target = aimRef.current.active ? aimRef.current : { x: launcher.x, y: 0 };
    const dx = target.x - launcher.x;
    const dy = target.y - launcher.y;
    const magnitude = Math.hypot(dx, dy) || 1;
    if (dy > -8) return;
    const power = activePower === "rainbow" || activePower === "fire" || activePower === "bomb" ? activePower : "";
    const color = power === "rainbow" ? "rainbow" : game.current;
    game.projectile = {
      x: launcher.x, y: launcher.y, vx: dx / magnitude * 760, vy: dy / magnitude * 760,
      color, power,
    };
    if (power) {
      setCharges((previous) => ({ ...previous, [power]: Math.max(0, previous[power] - 1) }));
      setActivePower("");
    }
    if (activePower === "precision") {
      setCharges((previous) => ({ ...previous, precision: Math.max(0, previous.precision - 1) }));
      setActivePower("");
    }
    playSound("shoot");
  };

  const usePowerup = (id) => {
    if (!charges[id]) return;
    if (id === "extra") {
      if (gameRef.current) {
        gameRef.current.shots += 5;
        setHud((current) => ({ ...current, shots: current.shots + 5 }));
      }
      setCharges((current) => ({ ...current, extra: current.extra - 1 }));
      setToast("+5 extra shots"); window.setTimeout(() => setToast(""), 1300);
      return;
    }
    setActivePower((current) => current === id ? "" : id);
  };

  const modeName = mode === "time-attack" ? "Time attack" : mode === "endless" ? "Endless" : mode === "challenge" ? "Challenge" : "Classic";
  return (
    <div className={`game-stage mode-${mode}`}>
      <div className="gameplay-hud">
        <div><span>LEVEL</span><strong>{String(level).padStart(2, "0")}</strong></div>
        <div><span>{mode === "time-attack" ? "TIME LEFT" : "BUBBLES LEFT"}</span><strong>{mode === "time-attack" ? `${hud.seconds}s` : hud.bubbles}</strong></div>
        <div><span>{mode === "challenge" ? "LIMITED SHOTS" : "LEVEL TARGET"}</span><strong>{mode === "challenge" ? hud.shots : (hud.target || 0).toLocaleString()}</strong></div>
        {mode === "endless" && <div><span>BEST STREAK</span><strong>{hud.combo}×</strong></div>}
      </div>
      <div className="canvas-wrap">
        <canvas ref={canvasRef} className="game-canvas" aria-label={`${modeName} bubble shooter game`}
          onPointerMove={updateAim}
          onPointerDown={(event) => { if (event.button !== undefined && event.button !== 0) return; pointerDownRef.current = true; event.currentTarget.setPointerCapture(event.pointerId); updateAim(event); }}
          onPointerUp={(event) => { if (!pointerDownRef.current) return; pointerDownRef.current = false; updateAim(event); fire(); }}
          onPointerCancel={() => { pointerDownRef.current = false; }}
          onPointerLeave={() => { if (!pointerDownRef.current) aimRef.current.active = false; }} />
        {paused && <div className="pause-overlay"><div className="pause-card"><span>⏸</span><h2>Take your time</h2><p>Your game is safely paused.</p><button className="button button-primary" onClick={onPause}><ArrowUp size={16} /> Back to game</button></div></div>}
        {toast && <div className="game-toast"><Sparkles size={14} />{toast}</div>}
        <div className="game-canvas-caption"><span>AIM <b>↑</b> · RELEASE TO SHOOT</span><span>{modeName.toUpperCase()}</span></div>
      </div>
      <div className="gameplay-bottom">
        <div className="launcher-controls">
          <BubbleLauncher current={activePower === "rainbow" ? "rainbow" : hud.current} next={hud.next} shots={hud.shots} />
          <div className="launcher-caption">YOUR BUBBLE <span>·</span> <b>{hud.shots} SHOTS</b></div>
        </div>
        <GameControls charges={charges} activePower={activePower} onUse={usePowerup} />
      </div>
      <p className="game-bottom-note"><span className="status-dot" /> {modeName} · Match 3+ bubbles · Tap a power-up to charge it</p>
    </div>
  );
}
