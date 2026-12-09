(() => {
  "use strict";

  const LOGICAL_W = 960;
  const LOGICAL_H = 540;

  const STATES = {
    TITLE: "TITLE",
    INSTRUCTIONS: "INSTRUCTIONS",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    BRIDGE_OPENING: "BRIDGE_OPENING",
    GAME_OVER: "GAME_OVER",
    WIN: "WIN"
  };

  // DOM Elements
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hud-level");
  const hudTargets = document.getElementById("hud-targets");
  const hudScore = document.getElementById("hud-score");
  const hudBest = document.getElementById("hud-best");
  const hudTime = document.getElementById("hud-time");
  const timerPill = document.getElementById("timer-pill");
  const hudLives = document.getElementById("hud-lives");

  const overlays = {
    title: document.getElementById("overlay-title"),
    instructions: document.getElementById("overlay-instructions"),
    pause: document.getElementById("overlay-pause"),
    gameover: document.getElementById("overlay-gameover"),
    win: document.getElementById("overlay-win")
  };

  const gameoverEmoji = document.getElementById("gameover-emoji");
  const gameoverHeading = document.getElementById("gameover-heading");
  const gameoverMessage = document.getElementById("gameover-message");
  const gameoverSummary = document.getElementById("gameover-summary");

  const winEmoji = document.getElementById("win-emoji");
  const winHeading = document.getElementById("win-heading");
  const winMessage = document.getElementById("win-message");
  const winBreakdown = document.getElementById("win-breakdown");
  const btnNextLevel = document.getElementById("btn-next-level");

  const btnPause = document.getElementById("btn-pause");
  const btnMute = document.getElementById("btn-mute");

  // Input state
  const keys = new Set();
  const touchDirs = { up: false, down: false, left: false, right: false };

  // Game State
  let gameState = STATES.TITLE;
  let stateBeforeInstructions = STATES.TITLE;
  let currentLevelIdx = 0;
  let levelData = null;
  let score = 0;
  let levelStartScore = 0;
  let timeLeft = 60;
  let lastWholeSecond = 60;
  let lives = 3;
  let sums = {};
  let tilesState = [];
  let movingState = [];
  let hazardsState = [];
  let particles = [];
  let floatingTexts = [];
  let worldTime = 0;
  let shakeTimer = 0;
  let gateOpenProgress = 0; // 0 = closed, 1 = open
  let tileStreak = 0;
  const STORAGE_KEY = "number_bridge_progress_v1";
  let savedProgress = { bestScore: 0, completedLevels: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) savedProgress = { ...savedProgress, ...JSON.parse(raw) };
  } catch (_) {}
  function persistProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProgress)); } catch (_) {}
  }
  let bridgeAnimTimer = 0;

  const player = {
    x: 116,
    y: 270,
    vx: 0,
    vy: 0,
    radius: 17,
    speed: 235,
    facing: 1,
    walkCycle: 0,
    invulnTimer: 0
  };

  // High-DPI Setup
  function resizeCanvasBacking() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvasBacking();
  window.addEventListener("resize", resizeCanvasBacking);

  // Overlay Helpers
  function showOverlay(name) {
    Object.entries(overlays).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });
  }

  function hideAllOverlays() {
    Object.values(overlays).forEach((el) => el.classList.remove("active"));
  }

  // Load & Reset Level
  function loadLevel(idx, keepScore = false) {
    currentLevelIdx = idx;
    levelData = window.GAME_LEVELS[currentLevelIdx];

    if (!keepScore) {
      score = 0;
    }
    levelStartScore = score;

    timeLeft = levelData.timeLimit;
    lastWholeSecond = Math.ceil(timeLeft);
    lives = levelData.lives;
    tileStreak = 0;
    gateOpenProgress = 0;
    bridgeAnimTimer = 0;
    shakeTimer = 0;
    particles = [];
    floatingTexts = [];

    sums = {};
    levelData.targets.forEach((t) => {
      sums[t.id] = 0;
    });

    tilesState = levelData.tiles.map((t) => ({
      ...t,
      collected: false,
      collectAnim: 0
    }));

    movingState = levelData.movingObstacles.map((m) => ({
      ...m,
      x: m.startX,
      y: m.startY,
      rot: 0
    }));

    hazardsState = levelData.dynamicHazards.map((h) => ({
      ...h,
      state: "safe", // "safe" | "warn" | "active"
      progress: 0
    }));

    player.x = levelData.startPos.x;
    player.y = levelData.startPos.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.walkCycle = 0;
    player.invulnTimer = 0;

    renderHud();
  }

  function startLevel(idx) {
    window.soundEngine.playClick();
    window.soundEngine.startMusic();
    window.soundEngine.setPaused(false);
    loadLevel(idx, false);
    gameState = STATES.PLAYING;
    hideAllOverlays();
    updatePauseButton();
  }

  function startGameFromBeginning() {
    startLevel(0);
  }

  function restartCurrentLevel() {
    window.soundEngine.playClick();
    window.soundEngine.startMusic();
    window.soundEngine.setPaused(false);
    score = levelStartScore;
    loadLevel(currentLevelIdx, true);
    gameState = STATES.PLAYING;
    hideAllOverlays();
    updatePauseButton();
  }

  function updatePauseButton() {
    const paused = gameState === STATES.PAUSED;
    btnPause.textContent = paused ? "▶ Resume" : "⏸ Pause";
    btnPause.setAttribute("aria-pressed", String(paused));
  }

  function togglePause() {
    if (gameState === STATES.PLAYING) {
      window.soundEngine.playClick();
      gameState = STATES.PAUSED;
      window.soundEngine.setPaused(true);
      showOverlay("pause");
      updatePauseButton();
    } else if (gameState === STATES.PAUSED) {
      window.soundEngine.playClick();
      gameState = STATES.PLAYING;
      window.soundEngine.setPaused(false);
      hideAllOverlays();
      updatePauseButton();
    }
  }

  function openInstructions() {
    window.soundEngine.playClick();
    if (gameState === STATES.INSTRUCTIONS) return;
    stateBeforeInstructions = gameState;
    if (gameState === STATES.PLAYING) {
      window.soundEngine.setPaused(true);
    }
    gameState = STATES.INSTRUCTIONS;
    showOverlay("instructions");
  }

  function closeInstructions() {
    window.soundEngine.playClick();
    if (stateBeforeInstructions === STATES.PLAYING) {
      gameState = STATES.PLAYING;
      window.soundEngine.setPaused(false);
      hideAllOverlays();
    } else if (stateBeforeInstructions === STATES.PAUSED) {
      gameState = STATES.PAUSED;
      showOverlay("pause");
    } else {
      gameState = STATES.TITLE;
      showOverlay("title");
    }
    updatePauseButton();
  }

  // HUD Rendering
  function renderHud() {
    if (!levelData) return;

    hudLevel.textContent = `${levelData.id} / ${window.GAME_LEVELS.length}`;
    hudScore.textContent = score.toLocaleString();
    if (score > savedProgress.bestScore) {
      savedProgress.bestScore = score;
      persistProgress();
    }
    if (hudBest) hudBest.textContent = savedProgress.bestScore.toLocaleString();

    const secs = Math.max(0, Math.ceil(timeLeft));
    hudTime.textContent = `${secs}s`;
    timerPill.classList.toggle("urgent", secs <= 10 && gameState === STATES.PLAYING);

    const maxLives = levelData.lives;
    const heartsStr = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, maxLives - lives));
    hudLives.textContent = heartsStr;

    // Targets & Current Sums
    hudTargets.innerHTML = "";
    levelData.targets.forEach((t) => {
      const current = sums[t.id] || 0;
      const isMatched = current === t.value;
      const isExceeded = current > t.value;

      const card = document.createElement("div");
      card.className = "target-pair-card";
      if (!isMatched && !isExceeded) {
        card.style.borderColor = t.color;
        card.style.boxShadow = `0 0 14px ${t.glow}`;
      }
      if (isMatched) card.classList.add("matched");
      if (isExceeded) card.classList.add("exceeded");

      const pct = Math.min(100, Math.round((current / Math.max(1, t.value)) * 100));
      card.innerHTML = `
        <div class="target-metric">
          <span class="stat-label">${t.symbol} TARGET</span>
          <span class="stat-value" style="color:${t.color}">${t.value}</span>
        </div>
        <span class="target-divider">/</span>
        <div class="target-metric">
          <span class="stat-label">CURRENT</span>
          <span class="stat-value" style="color:${isExceeded ? "#f87171" : isMatched ? "#4ade80" : "#ffffff"}">${current}</span>
        </div>
        <div class="target-progress"><div class="target-progress-fill" style="width:${pct}%;background:${isExceeded ? "#ef4444" : isMatched ? "#22c55e" : t.color}"></div></div>
      `;
      hudTargets.appendChild(card);
    });
  }

  // Particles & Floating Texts
  function spawnParticles(x, y, color, count = 14, speed = 130) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.45 + Math.random() * 0.75);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 20,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 3 + Math.random() * 4,
        color
      });
    }
  }

  function spawnFloatingText(x, y, text, color = "#ffffff") {
    floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      maxLife: 1.0
    });
  }

  // Collision Helpers
  function resolveCircleRect(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= r * r) return { hit: false, x: cx, y: cy };

    const dist = Math.sqrt(distSq);
    if (dist > 0.0001) {
      const overlap = r - dist;
      return {
        hit: true,
        x: cx + (dx / dist) * overlap,
        y: cy + (dy / dist) * overlap
      };
    }

    // Center inside rect fallback
    const leftPen = cx - rx;
    const rightPen = rx + rw - cx;
    const topPen = cy - ry;
    const bottomPen = ry + rh - cy;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
    if (minPen === leftPen) return { hit: true, x: rx - r, y: cy };
    if (minPen === rightPen) return { hit: true, x: rx + rw + r, y: cy };
    if (minPen === topPen) return { hit: true, x: cx, y: ry - r };
    return { hit: true, x: cx, y: ry + rh + r };
  }

  function circleIntersectsRect(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  // Hazard Damage
  function damagePlayer(sourceX, sourceY, reasonText) {
    if (player.invulnTimer > 0 || gameState !== STATES.PLAYING) return;

    lives -= 1;
    tileStreak = 0;
    player.invulnTimer = 1.25;
    shakeTimer = 0.25;
    window.soundEngine.playHit();
    spawnParticles(player.x, player.y, "#ef4444", 16, 150);
    spawnFloatingText(player.x, player.y - 24, "-1 ❤️", "#fca5a5");

    // Knockback away from hazard
    const dx = player.x - sourceX;
    const dy = player.y - sourceY;
    const len = Math.hypot(dx, dy) || 1;
    player.x += (dx / len) * 28;
    player.y += (dy / len) * 28;
    clampPlayerToBridge();

    renderHud();

    if (lives <= 0) {
      triggerGameOver(
        "Out of Hearts!",
        reasonText || "You hit too many hazards on the bridge. Watch the patterns and try again!",
        "💔"
      );
    }
  }

  function clampPlayerToBridge() {
    const b = levelData.bridge;
    const maxRight = gateOpenProgress > 0.6 ? b.x + b.w - player.radius - 8 : b.gateX - player.radius - 4;
    player.x = Math.max(b.x + player.radius + 8, Math.min(maxRight, player.x));
    player.y = Math.max(b.y + player.radius + 10, Math.min(b.y + b.h - player.radius - 10, player.y));
  }

  function triggerGameOver(heading, message, emoji = "⚠️") {
    gameState = STATES.GAME_OVER;
    window.soundEngine.setPaused(true);
    if (emoji === "⚠️") {
      window.soundEngine.playError();
    } else {
      window.soundEngine.playGameOver();
    }

    gameoverEmoji.textContent = emoji;
    gameoverHeading.textContent = heading;
    gameoverMessage.textContent = message;

    const rows = levelData.targets
      .map((t) => {
        const cur = sums[t.id] || 0;
        return `<div class="breakdown-row"><span>${t.symbol} ${t.label}</span><span>${cur} / ${t.value}</span></div>`;
      })
      .join("");
    gameoverSummary.innerHTML = `
      ${rows}
      <div class="breakdown-row total"><span>Current Score</span><span>${score.toLocaleString()}</span></div>
    `;

    renderHud();
    showOverlay("gameover");
  }

  function triggerBridgeOpening() {
    gameState = STATES.BRIDGE_OPENING;
    bridgeAnimTimer = 0;
    window.soundEngine.playBridgeOpen();
    spawnFloatingText(levelData.bridge.gateX - 40, levelData.bridge.y + 45, "BRIDGE OPEN!", "#4ade80");
    ["#4ade80", "#fde047", "#38bdf8", "#f472b6"].forEach((clr, idx) => {
      spawnParticles(levelData.bridge.gateX, 210 + idx * 40, clr, 12, 185);
    });
    renderHud();
  }

  function completeLevel() {
    gameState = STATES.WIN;
    window.soundEngine.setPaused(true);
    window.soundEngine.playWin();

    const timeBonus = Math.ceil(timeLeft) * 10;
    const lifeBonus = lives * 75;
    const levelClearBonus = levelData.baseScore;
    score += levelClearBonus + timeBonus + lifeBonus;
    if (!savedProgress.completedLevels.includes(levelData.id)) {
      savedProgress.completedLevels.push(levelData.id);
      persistProgress();
      buildLevelSelector();
    }
    renderHud();

    const isFinalLevel = currentLevelIdx >= window.GAME_LEVELS.length - 1;
    if (isFinalLevel) {
      winEmoji.textContent = "🏆";
      winHeading.textContent = "Adventure Complete!";
      winMessage.textContent = `Incredible! You conquered all ${window.GAME_LEVELS.length} Number Bridges and mastered every calculation!`;
      btnNextLevel.style.display = "none";
    } else {
      const nextLvl = window.GAME_LEVELS[currentLevelIdx + 1];
      winEmoji.textContent = "🎉";
      winHeading.textContent = `Level ${levelData.id} Complete!`;
      winMessage.textContent = `Bridge unlocked! Up next: Level ${nextLvl.id} – ${nextLvl.name} (${nextLvl.difficulty}).`;
      btnNextLevel.style.display = "inline-flex";
    }

    winBreakdown.innerHTML = `
      <div class="breakdown-row"><span>Level Clear Bonus</span><span>+${levelClearBonus}</span></div>
      <div class="breakdown-row"><span>Time Bonus (${Math.ceil(timeLeft)}s × 10)</span><span>+${timeBonus}</span></div>
      <div class="breakdown-row"><span>Hearts Bonus (${lives} × 75)</span><span>+${lifeBonus}</span></div>
      <div class="breakdown-row total"><span>Total Score</span><span>${score.toLocaleString()}</span></div>
    `;

    showOverlay("win");
  }

  // Update Loop
  function update(dt) {
    worldTime += dt;

    if (shakeTimer > 0) {
      shakeTimer = Math.max(0, shakeTimer - dt);
    }

    // Update particles & floating texts even during bridge opening
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const f = floatingTexts[i];
      f.y -= 34 * dt;
      f.life -= dt;
      if (f.life <= 0) floatingTexts.splice(i, 1);
    }

    if (gameState === STATES.BRIDGE_OPENING) {
      bridgeAnimTimer += dt;
      gateOpenProgress = Math.min(1, bridgeAnimTimer / 0.55);

      if (gateOpenProgress >= 0.45) {
        const goalX = 846;
        const goalY = 270;
        const dx = goalX - player.x;
        const dy = goalY - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const runSpeed = 290;
          player.x += (dx / dist) * runSpeed * dt;
          player.y += (dy / dist) * runSpeed * dt;
          player.facing = 1;
          player.walkCycle += dt * 15;
        }
      }

      if (bridgeAnimTimer >= 1.35) {
        completeLevel();
      }
      return;
    }

    if (gameState !== STATES.PLAYING) return;

    // Timer
    timeLeft -= dt;
    const whole = Math.max(0, Math.ceil(timeLeft));
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) {
        window.soundEngine.playTick();
      }
      renderHud();
    }
    if (timeLeft <= 0) {
      timeLeft = 0;
      triggerGameOver(
        "Time's Up!",
        "The bridge lock timed out before you reached the target sum. Give it another run!",
        "⏳"
      );
      return;
    }

    if (player.invulnTimer > 0) {
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    }

    // Player Movement Input
    let moveX = 0;
    let moveY = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA") || touchDirs.left) moveX -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD") || touchDirs.right) moveX += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW") || touchDirs.up) moveY -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS") || touchDirs.down) moveY += 1;

    if (moveX !== 0 || moveY !== 0) {
      const mag = Math.hypot(moveX, moveY);
      moveX /= mag;
      moveY /= mag;
      player.vx = moveX * player.speed;
      player.vy = moveY * player.speed;
      if (Math.abs(moveX) > 0.1) {
        player.facing = moveX > 0 ? 1 : -1;
      }
      player.walkCycle += dt * 12;
    } else {
      player.vx *= Math.pow(0.001, dt);
      player.vy *= Math.pow(0.001, dt);
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    clampPlayerToBridge();

    // Resolve Static Obstacles
    for (const obs of levelData.obstacles) {
      const res = resolveCircleRect(player.x, player.y, player.radius, obs.x, obs.y, obs.w, obs.h);
      if (res.hit) {
        player.x = res.x;
        player.y = res.y;
      }
    }

    // Update Moving Obstacles & Check Collisions
    for (const m of movingState) {
      const dist = Math.hypot(m.endX - m.startX, m.endY - m.startY);
      const travelTime = dist / m.speed;
      const cycle = travelTime * 2;
      const tNorm = ((worldTime + m.phase) % cycle) / travelTime;
      const pingPong = tNorm <= 1 ? tNorm : 2 - tNorm;

      m.x = m.startX + (m.endX - m.startX) * pingPong;
      m.y = m.startY + (m.endY - m.startY) * pingPong;
      m.rot += dt * 5.2;

      if (m.kind === "drone") {
        const d = Math.hypot(player.x - m.x, player.y - m.y);
        if (d < player.radius + m.radius - 3) {
          damagePlayer(m.x, m.y, "A patrolling gear drone knocked you off balance!");
          if (gameState !== STATES.PLAYING) return;
        }
      } else if (m.kind === "slider") {
        const rx = m.x - m.w / 2;
        const ry = m.y - m.h / 2;
        if (circleIntersectsRect(player.x, player.y, player.radius - 2, rx, ry, m.w, m.h)) {
          damagePlayer(m.x, m.y, "You collided with a sliding energy barrier!");
          if (gameState !== STATES.PLAYING) return;
        }
      }
    }

    // Update Dynamic Hazards & Check Collisions
    for (const h of hazardsState) {
      const total = h.safeDur + h.warnDur + h.activeDur;
      const t = (worldTime + h.phaseOffset) % total;
      if (t < h.safeDur) {
        h.state = "safe";
        h.progress = t / h.safeDur;
      } else if (t < h.safeDur + h.warnDur) {
        h.state = "warn";
        h.progress = (t - h.safeDur) / h.warnDur;
      } else {
        h.state = "active";
        h.progress = (t - h.safeDur - h.warnDur) / h.activeDur;
      }

      if (h.state === "active") {
        if (circleIntersectsRect(player.x, player.y, player.radius - 4, h.x + 4, h.y + 4, h.w - 8, h.h - 8)) {
          damagePlayer(h.x + h.w / 2, h.y + h.h / 2, "You stepped onto an active plasma spike pad!");
          if (gameState !== STATES.PLAYING) return;
        }
      }
    }

    // Check Number Tile Stepping
    for (const tile of tilesState) {
      if (tile.collected) {
        tile.collectAnim = Math.min(1, tile.collectAnim + dt * 5);
        continue;
      }

      // Check if player center overlaps tile cleanly (with forgiving radius)
      if (
        player.x >= tile.x - 6 &&
        player.x <= tile.x + tile.w + 6 &&
        player.y >= tile.y - 6 &&
        player.y <= tile.y + tile.h + 6
      ) {
        tile.collected = true;
        sums[tile.targetId] += tile.value;

        const targetObj = levelData.targets.find((t) => t.id === tile.targetId);
        const variant = tile.targetId === "b" ? 1 : 0;

        spawnParticles(tile.x + tile.w / 2, tile.y + tile.h / 2, targetObj.color, 15, 130);
        spawnFloatingText(tile.x + tile.w / 2, tile.y + 10, `+${tile.value}`, targetObj.color);

        const newSum = sums[tile.targetId];
        if (newSum > targetObj.value) {
          renderHud();
          shakeTimer = 0.35;
          triggerGameOver(
            "Sum Exceeded!",
            `${targetObj.symbol} ${targetObj.label} reached ${newSum}, which exceeds the target of ${targetObj.value}! Restart and try a different combination.`,
            "⚠️"
          );
          return;
        }

        tileStreak += 1;
        const streakBonus = tileStreak > 1 ? (tileStreak - 1) * 15 : 0;
        score += 50 + streakBonus;
        if (streakBonus > 0) {
          spawnFloatingText(tile.x + tile.w / 2, tile.y + tile.h + 14, `+${streakBonus} STREAK`, "#fde047");
          window.soundEngine.playCombo(tileStreak);
        }
        if (newSum === targetObj.value) {
          window.soundEngine.playTargetMatched();
          spawnFloatingText(
            tile.x + tile.w / 2,
            tile.y - 12,
            `${targetObj.symbol} MATCHED!`,
            "#4ade80"
          );
        } else {
          window.soundEngine.playPickup(variant);
        }

        renderHud();

        // Check if ALL targets are matched
        const allMatched = levelData.targets.every((t) => sums[t.id] === t.value);
        if (allMatched) {
          triggerBridgeOpening();
          return;
        }
      }
    }
  }

  // Rendering Helpers
  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  const THEME_PALETTES = {
    sunlit: {
      sky: ["#0ea5e9", "#38bdf8", "#0369a1"],
      celestialGlow: "rgba(254, 240, 138, 0.35)",
      celestial: "#fde047",
      celestialX: 170,
      water: ["#0284c7", "#0369a1"],
      ripple: "rgba(224, 242, 254, 0.32)",
      cliff: "#78350f",
      cliffTop: "#15803d",
      deckBase: "#92400e",
      plankA: "#b45309",
      plankB: "#a16207",
      railDark: "#78350f",
      railLight: "#fde68a"
    },
    stormy: {
      sky: ["#1e1b4b", "#312e81", "#0f172a"],
      celestialGlow: "rgba(199, 210, 254, 0.25)",
      celestial: "#e0e7ff",
      celestialX: 790,
      water: ["#0f172a", "#0c4a6e"],
      ripple: "rgba(56, 189, 248, 0.22)",
      cliff: "#334155",
      cliffTop: "#475569",
      deckBase: "#334155",
      plankA: "#475569",
      plankB: "#3f4e63",
      railDark: "#1e293b",
      railLight: "#94a3b8"
    },
    crystal: {
      sky: ["#042f2e", "#0f766e", "#134e4a"],
      celestialGlow: "rgba(94, 234, 212, 0.28)",
      celestial: "#99f6e4",
      celestialX: 760,
      water: ["#0d9488", "#115e59"],
      ripple: "rgba(153, 246, 228, 0.28)",
      cliff: "#1e293b",
      cliffTop: "#06b6d4",
      deckBase: "#164e63",
      plankA: "#0e7490",
      plankB: "#155e75",
      railDark: "#083344",
      railLight: "#67e8f9"
    },
    volcano: {
      sky: ["#450a0a", "#7f1d1d", "#1c1917"],
      celestialGlow: "rgba(251, 146, 60, 0.34)",
      celestial: "#fb923c",
      celestialX: 210,
      water: ["#dc2626", "#9a3412"],
      ripple: "rgba(253, 224, 71, 0.35)",
      cliff: "#292524",
      cliffTop: "#57534e",
      deckBase: "#44403c",
      plankA: "#57534e",
      plankB: "#44403c",
      railDark: "#1c1917",
      railLight: "#fb923c"
    },
    citadel: {
      sky: ["#090d24", "#1e1b4b", "#3b0764"],
      celestialGlow: "rgba(250, 204, 21, 0.32)",
      celestial: "#fef08a",
      celestialX: 480,
      water: ["#1e1b4b", "#312e81"],
      ripple: "rgba(196, 181, 253, 0.26)",
      cliff: "#1e293b",
      cliffTop: "#eab308",
      deckBase: "#312e81",
      plankA: "#4338ca",
      plankB: "#3730a3",
      railDark: "#1e1b4b",
      railLight: "#fde047"
    }
  };

  function getTheme() {
    const key = (levelData && levelData.theme) || "sunlit";
    return THEME_PALETTES[key] || THEME_PALETTES.sunlit;
  }

  const SKY_STARS = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 137) % 920) + 20,
    y: ((i * 53) % 105) + 14,
    r: (i % 3) * 0.6 + 1.0,
    phase: i * 0.7
  }));

  function renderEnvironment() {
    const theme = getTheme();

    // Sky & Canyon Backdrop
    const skyGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    skyGrad.addColorStop(0, theme.sky[0]);
    skyGrad.addColorStop(0.55, theme.sky[1]);
    skyGrad.addColorStop(1, theme.sky[2]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    if (levelData && (levelData.theme === "stormy" || levelData.theme === "citadel")) {
      for (const s of SKY_STARS) {
        const tw = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(worldTime * 2.6 + s.phase));
        ctx.fillStyle = `rgba(248, 250, 252, ${tw})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sun or Moon
    ctx.save();
    ctx.fillStyle = theme.celestialGlow;
    ctx.beginPath();
    ctx.arc(theme.celestialX, 68, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.celestial;
    ctx.beginPath();
    ctx.arc(theme.celestialX, 68, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Flowing River / Lava under the Bridge
    const waterGrad = ctx.createLinearGradient(0, 120, 0, LOGICAL_H);
    waterGrad.addColorStop(0, theme.water[0]);
    waterGrad.addColorStop(1, theme.water[1]);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 150, LOGICAL_W, LOGICAL_H - 150);

    // Animated Water Ripples
    ctx.strokeStyle = theme.ripple;
    ctx.lineWidth = 2.5;
    for (let row = 0; row < 7; row++) {
      const y = 175 + row * 54;
      const offset = ((worldTime * (28 + row * 6)) + row * 90) % 140;
      for (let x = -140 + offset; x < LOGICAL_W + 60; x += 140) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 25, y - 6, x + 50, y);
        ctx.stroke();
      }
    }

    // Left & Right Canyon Cliffs
    ctx.fillStyle = theme.cliff;
    ctx.fillRect(0, 86, 86, 368);
    ctx.fillRect(874, 86, 86, 368);

    ctx.fillStyle = theme.cliffTop;
    ctx.fillRect(0, 74, 90, 22);
    ctx.fillRect(870, 74, 90, 22);
  }

  function renderBridge() {
    const b = levelData.bridge;
    const theme = getTheme();

    // Bridge Drop Shadow on Water
    ctx.fillStyle = "rgba(2, 6, 23, 0.36)";
    drawRoundedRect(b.x + 8, b.y + 18, b.w, b.h, 14);
    ctx.fill();

    // Main Bridge Deck Base
    ctx.fillStyle = theme.deckBase;
    drawRoundedRect(b.x, b.y, b.w, b.h, 14);
    ctx.fill();

    // Wooden / Stone Planks
    const plankCount = 20;
    const plankW = b.w / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const px = b.x + i * plankW;
      ctx.fillStyle = i % 2 === 0 ? theme.plankA : theme.plankB;
      ctx.fillRect(px + 2, b.y + 10, plankW - 4, b.h - 20);

      // Subtle Plank Bolts
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.beginPath();
      ctx.arc(px + plankW / 2, b.y + 20, 2.5, 0, Math.PI * 2);
      ctx.arc(px + plankW / 2, b.y + b.h - 20, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Start Platform Zone
    ctx.fillStyle = "rgba(16, 185, 129, 0.22)";
    drawRoundedRect(b.x + 10, b.y + 16, 78, b.h - 32, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(52, 211, 153, 0.65)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ecfdf5";
    ctx.font = "800 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("START", b.x + 49, b.y + 38);

    // Goal Platform Zone (beyond gate)
    ctx.fillStyle = gateOpenProgress > 0.5 ? "rgba(34, 197, 94, 0.34)" : "rgba(251, 191, 36, 0.14)";
    drawRoundedRect(b.gateX + 10, b.y + 16, b.x + b.w - b.gateX - 18, b.h - 32, 10);
    ctx.fill();

    // Goal Flag
    const flagX = b.gateX + 46;
    const flagY = 270;
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(flagX - 2, flagY - 34, 4, 58);
    ctx.fillStyle = gateOpenProgress > 0.5 ? "#22c55e" : "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(flagX + 2, flagY - 34);
    ctx.lineTo(flagX + 30, flagY - 22);
    ctx.lineTo(flagX + 2, flagY - 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 11px Segoe UI, sans-serif";
    ctx.fillText("GOAL", flagX, flagY + 40);

    // Top & Bottom Bridge Guard Rails
    ctx.fillStyle = theme.railDark;
    ctx.fillRect(b.x, b.y, b.w, 12);
    ctx.fillRect(b.x, b.y + b.h - 12, b.w, 12);
    ctx.fillStyle = theme.railLight;
    ctx.fillRect(b.x, b.y + 3, b.w, 4);
    ctx.fillRect(b.x, b.y + b.h - 7, b.w, 4);

    // Suspension tower posts
    [b.x + 12, b.gateX - 18].forEach((px) => {
      [b.y - 4, b.y + b.h - 10].forEach((py) => {
        ctx.fillStyle = theme.railDark;
        ctx.fillRect(px, py, 12, 14);
        ctx.fillStyle = theme.railLight;
        ctx.fillRect(px + 2, py + 2, 8, 4);
      });
    });

    // Mechanical Bridge Gate at gateX
    const halfH = (b.h - 24) / 2;
    const slideOffset = gateOpenProgress * (halfH - 8);

    ctx.save();
    // Upper Gate Door
    ctx.fillStyle = gateOpenProgress > 0.7 ? "#22c55e" : "#ef4444";
    drawRoundedRect(b.gateX - 6, b.y + 12 - slideOffset, 12, halfH, 4);
    ctx.fill();
    // Lower Gate Door
    drawRoundedRect(b.gateX - 6, b.y + 12 + halfH + slideOffset, 12, halfH, 4);
    ctx.fill();

    // Gate Lock Badge
    if (gateOpenProgress < 0.8) {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(b.gateX, 270, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 15px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(gateOpenProgress > 0.2 ? "🔓" : "🔒", b.gateX, 271);
    }
    ctx.restore();
  }

  function renderObstacles() {
    for (const obs of levelData.obstacles) {
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 23, 0.35)";
      drawRoundedRect(obs.x + 4, obs.y + 6, obs.w, obs.h, 8);
      ctx.fill();

      const grad = ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.h);
      if (obs.kind === "wall") {
        grad.addColorStop(0, "#64748b");
        grad.addColorStop(1, "#334155");
      } else {
        grad.addColorStop(0, "#94a3b8");
        grad.addColorStop(1, "#475569");
      }
      ctx.fillStyle = grad;
      drawRoundedRect(obs.x, obs.y, obs.w, obs.h, 8);
      ctx.fill();

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Stone texture rivets
      ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
      ctx.beginPath();
      ctx.arc(obs.x + 10, obs.y + obs.h / 2, 3, 0, Math.PI * 2);
      ctx.arc(obs.x + obs.w - 10, obs.y + obs.h / 2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderDynamicHazards() {
    for (const h of hazardsState) {
      ctx.save();
      drawRoundedRect(h.x, h.y, h.w, h.h, 10);

      if (h.state === "safe") {
        ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
        ctx.fill();
        ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
        ctx.font = "700 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("SAFE", h.x + h.w / 2, h.y + h.h / 2);
      } else if (h.state === "warn") {
        const pulse = 0.5 + 0.5 * Math.sin(worldTime * 18);
        ctx.fillStyle = `rgba(245, 158, 11, ${0.28 + pulse * 0.25})`;
        ctx.fill();
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = "#fef08a";
        ctx.font = "900 15px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⚠ WARN", h.x + h.w / 2, h.y + h.h / 2);
      } else {
        // Active plasma spikes
        const pulse = 0.5 + 0.5 * Math.sin(worldTime * 22);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.55 + pulse * 0.25})`;
        ctx.fill();
        ctx.strokeStyle = "#fda4af";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw spikes
        ctx.fillStyle = "#fef2f2";
        const cols = 3;
        const rows = 2;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const sx = h.x + (c + 0.5) * (h.w / cols);
            const sy = h.y + (r + 0.5) * (h.h / rows);
            ctx.beginPath();
            ctx.moveTo(sx, sy - 7);
            ctx.lineTo(sx + 6, sy + 5);
            ctx.lineTo(sx - 6, sy + 5);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }
  }

  function renderNumberTiles() {
    for (const tile of tilesState) {
      const targetObj = levelData.targets.find((t) => t.id === tile.targetId);
      const cx = tile.x + tile.w / 2;
      const cy = tile.y + tile.h / 2;

      ctx.save();
      if (tile.collected) {
        ctx.globalAlpha = 0.42;
      }

      // Glow & proximity pulse when player approaches
      if (!tile.collected) {
        const near = Math.hypot(player.x - cx, player.y - cy) < 82;
        ctx.shadowColor = targetObj.glow;
        ctx.shadowBlur = near ? 20 : 12;
        if (near) {
          ctx.strokeStyle = targetObj.color;
          ctx.lineWidth = 2;
          drawRoundedRect(tile.x - 4, tile.y - 4, tile.w + 8, tile.h + 8, 14);
          ctx.stroke();
        }
      }

      // Tile Body
      const grad = ctx.createLinearGradient(tile.x, tile.y, tile.x, tile.y + tile.h);
      if (tile.collected) {
        grad.addColorStop(0, "#10b981");
        grad.addColorStop(1, "#047857");
      } else {
        grad.addColorStop(0, targetObj.tileTop || "#f59e0b");
        grad.addColorStop(1, targetObj.tileBot || "#b45309");
      }

      ctx.fillStyle = grad;
      drawRoundedRect(tile.x, tile.y, tile.w, tile.h, 12);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = tile.collected ? "#6ee7b7" : targetObj.color;
      ctx.stroke();

      // Target symbol badge in top-left corner for Level 2 clarity
      if (levelData.targets.length > 1) {
        ctx.fillStyle = targetObj.color;
        ctx.font = "900 12px Segoe UI, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(targetObj.symbol, tile.x + 6, tile.y + 4);
      }

      // Tile Number Label
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 24px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(tile.value), cx, cy + 2);

      if (tile.collected) {
        ctx.fillStyle = "#dcfce7";
        ctx.font = "900 13px Segoe UI, sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText("✓", tile.x + tile.w - 5, tile.y + tile.h - 3);
      }
      ctx.restore();
    }
  }

  function renderMovingObstacles() {
    for (const m of movingState) {
      ctx.save();
      if (m.kind === "drone") {
        // Danger aura
        ctx.fillStyle = "rgba(239, 68, 68, 0.2)";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius + 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(m.x, m.y);
        ctx.rotate(m.rot);

        // Gear teeth
        ctx.fillStyle = "#ef4444";
        const teeth = 8;
        for (let i = 0; i < teeth; i++) {
          ctx.rotate((Math.PI * 2) / teeth);
          ctx.fillRect(-4, -m.radius - 3, 8, 9);
        }

        // Core disc
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(0, 0, m.radius - 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fca5a5";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Glowing eye
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (m.kind === "slider") {
        const rx = m.x - m.w / 2;
        const ry = m.y - m.h / 2;

        ctx.fillStyle = "rgba(244, 63, 94, 0.25)";
        drawRoundedRect(rx - 4, ry - 4, m.w + 8, m.h + 8, 10);
        ctx.fill();

        const grad = ctx.createLinearGradient(rx, ry, rx + m.w, ry + m.h);
        grad.addColorStop(0, "#fb7185");
        grad.addColorStop(1, "#be123c");
        ctx.fillStyle = grad;
        drawRoundedRect(rx, ry, m.w, m.h, 8);
        ctx.fill();

        ctx.strokeStyle = "#ffe4e6";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderPlayer() {
    ctx.save();
    if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const bob = Math.sin(player.walkCycle) * 2.5;
    const px = player.x;
    const py = player.y + bob;

    // Shadow
    ctx.fillStyle = "rgba(2, 6, 23, 0.42)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + player.radius + 1, player.radius * 0.85, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flowing Cape
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(px - player.facing * 4, py - 4);
    ctx.lineTo(px - player.facing * 20, py + 7 + Math.cos(player.walkCycle) * 3);
    ctx.lineTo(px - player.facing * 6, py + 12);
    ctx.closePath();
    ctx.fill();

    // Explorer Body
    const bodyGrad = ctx.createRadialGradient(px - 4, py - 6, 3, px, py, player.radius);
    bodyGrad.addColorStop(0, "#60a5fa");
    bodyGrad.addColorStop(1, "#1d4ed8");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(px, py, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Visor / Eyes
    const eyeOffsetX = player.facing * 5;
    ctx.fillStyle = "#0f172a";
    drawRoundedRect(px + eyeOffsetX - 9, py - 7, 18, 10, 5);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(px + eyeOffsetX - 3, py - 2, 2.3, 0, Math.PI * 2);
    ctx.arc(px + eyeOffsetX + 4, py - 2, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderParticlesAndText() {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const f of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = "900 18px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  function renderBanner() {
    if (!levelData) return;
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
    drawRoundedRect(195, 16, 570, 34, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`LEVEL ${levelData.id}: ${levelData.name.toUpperCase()} — ${levelData.subtitle}`, LOGICAL_W / 2, 33);
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (shakeTimer > 0) {
      const mag = shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    renderEnvironment();
    if (levelData) {
      renderBridge();
      renderDynamicHazards();
      renderObstacles();
      renderNumberTiles();
      renderMovingObstacles();
      renderPlayer();
      renderParticlesAndText();
      renderBanner();
    }
    ctx.restore();
  }

  // Main Animation Loop
  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  // Keyboard Listeners
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if (e.code === "KeyP" || e.code === "Escape") {
      if (gameState === STATES.PLAYING || gameState === STATES.PAUSED) {
        togglePause();
      } else if (gameState === STATES.INSTRUCTIONS) {
        closeInstructions();
      }
    } else if (e.code === "KeyM") {
      btnMute.click();
    } else if (gameState === STATES.TITLE && /^Digit[1-5]$/.test(e.code)) {
      const lvlIdx = Number(e.code.slice(5)) - 1;
      if (lvlIdx < window.GAME_LEVELS.length) startLevel(lvlIdx);
    } else if (e.code === "KeyR") {
      if (
        gameState === STATES.PLAYING ||
        gameState === STATES.PAUSED ||
        gameState === STATES.GAME_OVER
      ) {
        restartCurrentLevel();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    keys.clear();
    Object.keys(touchDirs).forEach((k) => {
      touchDirs[k] = false;
    });
  });

  // Touch D-Pad Listeners
  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const press = (e) => {
      e.preventDefault();
      touchDirs[dir] = true;
      btn.classList.add("pressed");
    };
    const release = (e) => {
      e.preventDefault();
      touchDirs[dir] = false;
      btn.classList.remove("pressed");
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("pointerleave", release);
  });

  // UI Button Bindings
  document.getElementById("btn-start-game").addEventListener("click", startGameFromBeginning);
  document.getElementById("btn-open-instructions").addEventListener("click", openInstructions);
  const btnResetProgress = document.getElementById("btn-reset-progress");
  if (btnResetProgress) {
    btnResetProgress.addEventListener("click", () => {
      window.soundEngine.playClick();
      savedProgress = { bestScore: 0, completedLevels: [] };
      persistProgress();
      buildLevelSelector();
      renderHud();
    });
  }
  document.getElementById("btn-instructions").addEventListener("click", openInstructions);
  document.getElementById("btn-pause-help").addEventListener("click", openInstructions);
  document.getElementById("btn-close-instructions").addEventListener("click", closeInstructions);

  btnPause.addEventListener("click", togglePause);
  document.getElementById("btn-resume").addEventListener("click", togglePause);

  document.getElementById("btn-restart").addEventListener("click", () => {
    if (gameState === STATES.TITLE) {
      startGameFromBeginning();
    } else {
      restartCurrentLevel();
    }
  });
  document.getElementById("btn-pause-restart").addEventListener("click", restartCurrentLevel);
  document.getElementById("btn-retry-level").addEventListener("click", restartCurrentLevel);
  document.getElementById("btn-replay-level").addEventListener("click", restartCurrentLevel);

  document.getElementById("btn-gameover-home").addEventListener("click", () => {
    window.soundEngine.playClick();
    window.soundEngine.setPaused(true);
    loadLevel(0, false);
    gameState = STATES.TITLE;
    showOverlay("title");
    updatePauseButton();
  });

  btnNextLevel.addEventListener("click", () => {
    window.soundEngine.playClick();
    window.soundEngine.startMusic();
    window.soundEngine.setPaused(false);
    const nextIdx = Math.min(currentLevelIdx + 1, window.GAME_LEVELS.length - 1);
    loadLevel(nextIdx, true);
    gameState = STATES.PLAYING;
    hideAllOverlays();
    updatePauseButton();
  });

  btnMute.setAttribute("aria-pressed", "false");
  btnMute.addEventListener("click", () => {
    const muted = window.soundEngine.toggleMute();
    btnMute.textContent = muted ? "🔇" : "🔊";
    btnMute.setAttribute("aria-pressed", String(muted));
    if (!muted) {
      window.soundEngine.playClick();
    }
  });

  function buildLevelSelector() {
    const grid = document.getElementById("level-select-grid");
    if (!grid) return;
    grid.innerHTML = "";
    window.GAME_LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn";
      const cleared = savedProgress.completedLevels.includes(lvl.id);
      if (cleared) btn.classList.add("cleared");
      btn.innerHTML = `
        <strong>Level ${lvl.id}${cleared ? " ✓" : ""}</strong>
        <span>${lvl.name}</span>
        <small>${lvl.difficulty} • ${lvl.targets.length} Target${lvl.targets.length > 1 ? "s" : ""}</small>
      `;
      btn.addEventListener("click", () => startLevel(idx));
      grid.appendChild(btn);
    });
  }

  // Initialize Level 1 backdrop behind title screen & start loop
  buildLevelSelector();
  loadLevel(0, false);
  showOverlay("title");
  requestAnimationFrame(gameLoop);
})();
