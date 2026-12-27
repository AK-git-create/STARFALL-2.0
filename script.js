"use strict";

/* =========================================
   STARFALL 2.2 - SPACE SURVIVAL
   STATISTICS + DIFFICULTY UPGRADE
========================================= */

// =========================================
// DOM ELEMENTS
// =========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const screens = document.querySelectorAll(".screen");
const bottomNav = document.getElementById("bottomNav");

const playButton = document.getElementById("playButton");
const pauseButton = document.getElementById("pauseButton");
const pauseMenu = document.getElementById("pauseMenu");

const resumeButton = document.getElementById("resumeButton");
const restartButton = document.getElementById("restartButton");
const menuButton = document.getElementById("menuButton");

const gameOverMenu = document.getElementById("gameOverMenu");
const finalScoreDisplay = document.getElementById("finalScore");
const playAgainButton = document.getElementById("playAgainButton");
const gameOverHomeButton = document.getElementById("gameOverHomeButton");

const instructionsButton = document.getElementById("instructionsButton");
const instructions = document.getElementById("instructions");
const backButton = document.getElementById("backButton");

const fireButton = document.getElementById("fireButton");
const shieldButton = document.getElementById("shieldButton");

const difficultyDescription =
  document.getElementById("difficultyDescription");

const gameDifficulty =
  document.getElementById("gameDifficulty");

// =========================================
// STORAGE SYSTEM
// =========================================

const STORAGE_KEY = "starfallAppData";

const defaultData = {
  playerName: "ROOKIE",
  bestScore: 0,
  totalGames: 0,
  totalKills: 0,
  history: [],
  achievements: [],
  difficulty: "normal",
  sound: true,
  vibration: true,
  showFPS: false
};

let appData = { ...defaultData };

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (parsed && typeof parsed === "object" &&
          !Array.isArray(parsed)) {
        appData = { ...defaultData, ...parsed };
      }
    }
  } catch (error) {
    console.log("Could not load saved game data.");
  }

  if (!Array.isArray(appData.history)) {
    appData.history = [];
  }

  if (!Array.isArray(appData.achievements)) {
    appData.achievements = [];
  }

  appData.totalGames = Math.max(0, Number(appData.totalGames) || 0);
  appData.totalKills = Math.max(0, Number(appData.totalKills) || 0);
  appData.bestScore = Math.max(0, Number(appData.bestScore) || 0);

  if (!["easy", "normal", "hard"].includes(appData.difficulty)) {
    appData.difficulty = "normal";
  }

  if (typeof appData.playerName !== "string") {
    appData.playerName = "ROOKIE";
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  } catch (error) {
    console.log("Could not save game data.");
  }
}

loadData();

// =========================================
// DIFFICULTY CONFIGURATION
// =========================================

const difficultySettings = {
  easy: {
    spawnRate: 1900,
    enemySpeed: 75,
    playerSpeed: 340,
    maxEnemies: 5,
    fastChance: 0.05,
    tankChance: 0,
    zigzagChance: 0.05,
    speedGrowth: 0.025,
    spawnGrowth: 0.035,
    label: "EASY",
    description: "Slow enemies, fewer waves and easier survival."
  },

  normal: {
    spawnRate: 1250,
    enemySpeed: 115,
    playerSpeed: 290,
    maxEnemies: 8,
    fastChance: 0.18,
    tankChance: 0.10,
    zigzagChance: 0.18,
    speedGrowth: 0.055,
    spawnGrowth: 0.055,
    label: "NORMAL",
    description: "Balanced enemies and progressively challenging waves."
  },

  hard: {
    spawnRate: 780,
    enemySpeed: 165,
    playerSpeed: 255,
    maxEnemies: 12,
    fastChance: 0.30,
    tankChance: 0.20,
    zigzagChance: 0.35,
    speedGrowth: 0.085,
    spawnGrowth: 0.075,
    label: "HARD",
    description: "Fast enemies, intense waves and advanced enemy patterns."
  }
};

function updateDifficultyDisplay() {
  const settings = difficultySettings[appData.difficulty];

  difficultyDescription.textContent = settings.description;

  document.querySelectorAll(".difficulty-btn").forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.difficulty === appData.difficulty
    );
  });

  gameDifficulty.textContent = settings.label;
  gameDifficulty.className = "game-difficulty " + appData.difficulty;
}

// =========================================
// DASHBOARD
// =========================================

function updateDashboard() {
  document.getElementById("headerPlayer").textContent =
    appData.playerName;

  document.getElementById("bestScore").textContent =
    appData.bestScore;

  document.getElementById("totalGames").textContent =
    appData.totalGames;

  document.getElementById("totalKills").textContent =
    appData.totalKills;

  updateDifficultyDisplay();
}

// =========================================
// NAVIGATION
// =========================================

function showScreen(screenId) {
  if (gameStarted && screenId !== "gameScreen") {
    stopGame();
  }

  screens.forEach(screen => {
    screen.classList.toggle("active", screen.id === screenId);
  });

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.screen === screenId
    );
  });

  const inGame = screenId === "gameScreen";

  bottomNav.style.display = inGame ? "none" : "flex";

  if (inGame) {
    resizeCanvas();
  }

  if (screenId === "homeScreen") updateDashboard();
  if (screenId === "profileScreen") updateProfile();
  if (screenId === "leaderboardScreen") updateLeaderboard();
  if (screenId === "achievementsScreen") updateAchievements();
}

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    showScreen(button.dataset.screen);
  });
});

// =========================================
// DIFFICULTY BUTTONS
// =========================================

document.querySelectorAll(".difficulty-btn").forEach(button => {
  button.addEventListener("click", () => {
    appData.difficulty = button.dataset.difficulty;
    saveData();
    updateDashboard();
  });
});

// =========================================
// PROFILE
// =========================================

function updateProfile() {
  document.getElementById("profileName").textContent =
    appData.playerName;

  document.getElementById("playerNameInput").value =
    appData.playerName;

  document.getElementById("profileBest").textContent =
    appData.bestScore;

  document.getElementById("profileGames").textContent =
    appData.totalGames;

  document.getElementById("profileKills").textContent =
    appData.totalKills;

  document.getElementById("profileAchievements").textContent =
    appData.achievements.length;
}

document.getElementById("saveProfileButton").addEventListener("click", () => {
  const input = document.getElementById("playerNameInput");

  const name = input.value.trim()
    .replace(/\s+/g, " ")
    .slice(0, 18);

  if (!name) {
    input.value = appData.playerName;
    return;
  }

  appData.playerName = name.toUpperCase();

  saveData();
  updateProfile();
  updateDashboard();
});

// =========================================
// LEADERBOARD
// =========================================

function updateLeaderboard() {
  const container = document.getElementById("leaderboardList");
  container.innerHTML = "";

  if (appData.history.length === 0) {
    container.innerHTML =
      '<div class="empty-state">🚀 No missions completed yet. Start your first mission!</div>';
    return;
  }

  const records = [...appData.history]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  records.forEach((record, index) => {
    const row = document.createElement("div");
    row.className = "leader-row";

    const rank = document.createElement("span");
    rank.className = "leader-rank";
    rank.textContent = "#" + (index + 1);

    const name = document.createElement("span");
    name.className = "leader-name";
    name.textContent = record.name + " · " +
      String(record.difficulty || "normal").toUpperCase();

    const score = document.createElement("span");
    score.className = "leader-score";
    score.textContent = record.score;

    row.append(rank, name, score);
    container.appendChild(row);
  });
}

// =========================================
// ACHIEVEMENTS
// =========================================

const achievementDefinitions = [
  {
    id: "first_mission",
    icon: "🚀",
    title: "FIRST FLIGHT",
    description: "Complete your first mission.",
    condition: () => appData.totalGames >= 1
  },
  {
    id: "first_kill",
    icon: "💥",
    title: "FIRST BLOOD",
    description: "Destroy your first enemy.",
    condition: () => appData.totalKills >= 1
  },
  {
    id: "score_100",
    icon: "⭐",
    title: "RISING STAR",
    description: "Reach a score of 100.",
    condition: () => appData.bestScore >= 100
  },
  {
    id: "score_500",
    icon: "🏆",
    title: "SPACE ACE",
    description: "Reach a score of 500.",
    condition: () => appData.bestScore >= 500
  },
  {
    id: "score_1000",
    icon: "👑",
    title: "GALAXY LEGEND",
    description: "Reach a score of 1000.",
    condition: () => appData.bestScore >= 1000
  },
  {
    id: "games_10",
    icon: "🎖",
    title: "VETERAN PILOT",
    description: "Complete 10 missions.",
    condition: () => appData.totalGames >= 10
  },
  {
    id: "kills_50",
    icon: "⚡",
    title: "ACE DESTROYER",
    description: "Destroy 50 enemies.",
    condition: () => appData.totalKills >= 50
  }
];

function checkAchievements() {
  achievementDefinitions.forEach(achievement => {
    if (
      achievement.condition() &&
      !appData.achievements.includes(achievement.id)
    ) {
      appData.achievements.push(achievement.id);
      console.log("Achievement unlocked:", achievement.title);
    }
  });

  saveData();
}

function updateAchievements() {
  checkAchievements();

  const container = document.getElementById("achievementList");
  container.innerHTML = "";

  achievementDefinitions.forEach(achievement => {
    const unlocked = appData.achievements.includes(achievement.id);

    const card = document.createElement("div");
    card.className = "achievement-card" +
      (unlocked ? " unlocked" : "");

    const icon = document.createElement("div");
    icon.className = "achievement-icon";
    icon.textContent = achievement.icon;

    const info = document.createElement("div");
    info.className = "achievement-info";

    const title = document.createElement("strong");
    title.textContent = achievement.title;

    const description = document.createElement("p");
    description.textContent = achievement.description;

    info.append(title, description);

    const status = document.createElement("span");
    status.className = "achievement-status";
    status.textContent = unlocked ? "UNLOCKED" : "LOCKED";

    card.append(icon, info, status);
    container.appendChild(card);
  });
}

// =========================================
// SETTINGS
// =========================================

const soundToggle = document.getElementById("soundToggle");
const vibrationToggle = document.getElementById("vibrationToggle");
const fpsToggle = document.getElementById("fpsToggle");

soundToggle.checked = appData.sound;
vibrationToggle.checked = appData.vibration;
fpsToggle.checked = appData.showFPS;

soundToggle.addEventListener("change", () => {
  appData.sound = soundToggle.checked;
  saveData();
});

vibrationToggle.addEventListener("change", () => {
  appData.vibration = vibrationToggle.checked;
  saveData();
});

fpsToggle.addEventListener("change", () => {
  appData.showFPS = fpsToggle.checked;
  saveData();
});

// =========================================
// GAME STATE
// =========================================

let gameStarted = false;
let isPaused = false;
let gameOver = false;
let gameRecorded = true;

let lives = 3;
let health = 100;
let score = 0;
let killsThisGame = 0;

let wave = 1;
let missionTime = 0;

let invincibleUntil = 0;

const player = {
  x: 0,
  y: 0,
  width: 44,
  height: 55
};

let playerSpeed = 290;

// =========================================
// AUDIO
// =========================================

let audioContext = null;

function startAudio() {
  if (!appData.sound) return;

  try {
    if (!audioContext) {
      const AudioClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioClass) return;

      audioContext = new AudioClass();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
  } catch (error) {
    console.log("Audio unavailable.");
  }
}

function playSound(type) {
  if (!appData.sound || !audioContext ||
      audioContext.state !== "running") return;

  try {
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const sounds = {
      laser: {
        type: "sawtooth",
        start: 700,
        end: 180,
        duration: 0.12,
        volume: 0.07
      },
      explosion: {
        type: "square",
        start: 150,
        end: 35,
        duration: 0.3,
        volume: 0.12
      },
      collect: {
        type: "sine",
        start: 500,
        end: 1100,
        duration: 0.18,
        volume: 0.1
      },
      shield: {
        type: "sine",
        start: 250,
        end: 800,
        duration: 0.35,
        volume: 0.12
      },
      gameover: {
        type: "triangle",
        start: 500,
        end: 90,
        duration: 0.7,
        volume: 0.12
      }
    };

    const sound = sounds[type];
    if (!sound) return;

    oscillator.type = sound.type;

    oscillator.frequency.setValueAtTime(sound.start, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      sound.end,
      now + sound.duration
    );

    gain.gain.setValueAtTime(sound.volume, now);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      now + sound.duration
    );

    oscillator.start(now);
    oscillator.stop(now + sound.duration + 0.02);
  } catch (error) {
    console.log("Sound playback error.");
  }
}

function vibrate(duration = 35) {
  if (appData.vibration && navigator.vibrate) {
    navigator.vibrate(duration);
  }
}

// =========================================
// GAME CONFIGURATION
// =========================================

const shieldDuration = 3000;
const shieldCooldown = 7000;

let shieldActive = false;
let shieldUntil = 0;
let lastShield = -shieldCooldown;

let bullets = [];
let lastShot = 0;
const fireRate = 250;
let firing = false;

let enemies = [];
let enemyTimer = 0;

let powerUps = [];
let powerUpTimer = 0;
const powerUpSpawnRate = 8000;

let stars = [];

let totalFrames = 0;
let fps = 0;
let fpsTime = performance.now();

let previousFrameTime = 0;

// =========================================
// CANVAS RESIZE
// =========================================

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();

  if (!rect.width || !rect.height) return;

  const oldWidth = canvas.width || rect.width;
  const oldHeight = canvas.height || rect.height;

  canvas.width = rect.width;
  canvas.height = rect.height;

  if (!gameStarted) {
    player.x = canvas.width / 2;
    player.y = canvas.height - 100;
  } else {
    player.x = player.x / oldWidth * canvas.width;
    player.y = player.y / oldHeight * canvas.height;

    player.x = Math.max(40, Math.min(canvas.width - 40, player.x));
    player.y = Math.max(40, Math.min(canvas.height - 40, player.y));
  }

  stars = [];

  for (let i = 0; i < 120; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 75 + 25
    });
  }
}

// =========================================
// BEST SCORE
// =========================================

function saveBestScore() {
  if (score > appData.bestScore) {
    appData.bestScore = score;
    saveData();
    updateDashboard();
  }
}

// =========================================
// START GAME
// =========================================

function startGame() {
  startAudio();

  // If a previous mission is still active,
  // save it before starting another mission.
  if (gameStarted && !gameRecorded) {
    recordGame();
  }

  // Count every newly launched mission.
  appData.totalGames++;

  saveData();
  updateDashboard();
  updateProfile();

  showScreen("gameScreen");

  gameStarted = true;
  isPaused = false;
  gameOver = false;
  gameRecorded = false;

  pauseMenu.style.display = "none";
  gameOverMenu.style.display = "none";

  pauseButton.style.display = "block";
  pauseButton.textContent = "Ⅱ PAUSE";

  resetGame();
}

playButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);

// =========================================
// INSTRUCTIONS
// =========================================

instructionsButton.addEventListener("click", () => {
  instructions.style.display = "flex";
});

backButton.addEventListener("click", () => {
  instructions.style.display = "none";
});

// =========================================
// PAUSE AND RESUME
// =========================================

function clearControls() {
  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

  firing = false;
}

function pauseGame() {
  if (!gameStarted || gameOver || isPaused) return;

  isPaused = true;
  clearControls();

  pauseMenu.style.display = "flex";
  pauseButton.textContent = "▶ RESUME";
}

function resumeGame() {
  if (!gameStarted || !isPaused) return;

  isPaused = false;

  pauseMenu.style.display = "none";
  pauseButton.textContent = "Ⅱ PAUSE";

  invincibleUntil = performance.now() + 300;
  previousFrameTime = performance.now();
}

pauseButton.addEventListener("click", () => {
  if (isPaused) {
    resumeGame();
  } else {
    pauseGame();
  }
});

resumeButton.addEventListener("click", resumeGame);

// =========================================
// RESTART
// =========================================

restartButton.addEventListener("click", () => {
  startGame();
});

// =========================================
// RETURN HOME
// =========================================

function stopGame() {
  // Save the current mission only once.
  if (gameStarted && !gameRecorded) {
    recordGame();
  }

  gameStarted = false;
  isPaused = false;

  clearControls();

  pauseMenu.style.display = "none";
  gameOverMenu.style.display = "none";
  pauseButton.style.display = "none";

  updateDashboard();
  updateProfile();
}

menuButton.addEventListener("click", () => {
  stopGame();
  showScreen("homeScreen");
});

gameOverHomeButton.addEventListener("click", () => {
  stopGame();
  showScreen("homeScreen");
});

// =========================================
// KEYBOARD CONTROLS
// =========================================

const keys = {};

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if (key === "escape") {
    event.preventDefault();

    if (isPaused) {
      resumeGame();
    } else {
      pauseGame();
    }

    return;
  }

  if (!gameStarted || gameOver || isPaused) return;

  if (key.startsWith("arrow") || key === " ") {
    event.preventDefault();
  }

  keys[key] = true;

  startAudio();

  if (key === "shift") {
    activateShield();
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", clearControls);

// =========================================
// MOBILE MOVEMENT
// =========================================

document.querySelectorAll("#controls button[data-key]")
  .forEach(button => {
    const key = button.dataset.key;

    button.addEventListener("pointerdown", event => {
      event.preventDefault();

      if (!gameStarted || gameOver || isPaused) return;

      startAudio();
      keys[key] = true;

      try {
        button.setPointerCapture(event.pointerId);
      } catch (error) {}
    });

    function release() {
      keys[key] = false;
    }

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

// =========================================
// FIRE BUTTON
// =========================================

fireButton.addEventListener("pointerdown", event => {
  event.preventDefault();

  if (!gameStarted || gameOver || isPaused) return;

  startAudio();
  firing = true;

  try {
    fireButton.setPointerCapture(event.pointerId);
  } catch (error) {}
});

function stopFiring() {
  firing = false;
}

fireButton.addEventListener("pointerup", stopFiring);
fireButton.addEventListener("pointercancel", stopFiring);
fireButton.addEventListener("lostpointercapture", stopFiring);

// =========================================
// SHIELD
// =========================================

shieldButton.addEventListener("pointerdown", event => {
  event.preventDefault();

  if (!gameStarted || gameOver || isPaused) return;

  startAudio();
  activateShield();
});

function activateShield() {
  const now = performance.now();

  if (!gameStarted || gameOver || isPaused) return;
  if (now - lastShield < shieldCooldown) return;

  shieldActive = true;
  shieldUntil = now + shieldDuration;
  lastShield = now;

  playSound("shield");
  vibrate(50);
}

// =========================================
// SHOOTING
// =========================================

function shootLaser() {
  const now = performance.now();

  if (now - lastShot < fireRate) return;

  bullets.push({
    x: player.x,
    y: player.y - 30,
    speed: 650
  });

  lastShot = now;

  playSound("laser");
}

function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].y -= bullets[i].speed * dt;

    if (bullets[i].y < -20) {
      bullets.splice(i, 1);
    }
  }
}

function drawBullets() {
  ctx.save();

  ctx.shadowColor = "#00eaff";
  ctx.shadowBlur = 15;
  ctx.fillStyle = "#00eaff";

  for (const bullet of bullets) {
    ctx.fillRect(bullet.x - 3, bullet.y, 6, 22);
  }

  ctx.restore();
}

// =========================================
// WAVE SYSTEM
// =========================================

function updateWave() {
  const newWave = 1 + Math.floor(score / 150);

  if (newWave > wave) {
    wave = newWave;
    console.log("Wave reached:", wave);
  }
}

function getCurrentSettings() {
  const base = difficultySettings[appData.difficulty];
  const growth = Math.min(wave - 1, 12);

  return {
    spawnRate: Math.max(
      380,
      base.spawnRate * Math.pow(1 - base.spawnGrowth, growth)
    ),

    enemySpeed: base.enemySpeed *
      (1 + base.speedGrowth * growth),

    maxEnemies: base.maxEnemies + Math.floor(growth / 2),

    fastChance: Math.min(0.65, base.fastChance + growth * 0.015),
    tankChance: Math.min(0.40, base.tankChance + growth * 0.012),
    zigzagChance: Math.min(0.65, base.zigzagChance + growth * 0.02)
  };
}

// =========================================
// ENEMY SPAWNING
// =========================================

function spawnEnemy() {
  const settings = getCurrentSettings();

  if (enemies.length >= settings.maxEnemies) return;

  const roll = Math.random();
  let type = "normal";

  if (roll < settings.tankChance) {
    type = "tank";
  } else if (roll < settings.tankChance + settings.fastChance) {
    type = "fast";
  } else if (
    roll < settings.tankChance +
    settings.fastChance +
    settings.zigzagChance
  ) {
    type = "zigzag";
  }

  const enemy = {
    x: 30 + Math.random() * Math.max(1, canvas.width - 60),
    y: -45,
    width: 38,
    height: 38,
    type,
    direction: Math.random() < 0.5 ? -1 : 1,
    phase: Math.random() * Math.PI * 2,
    hp: type === "tank" ? 3 : 1,
    maxHp: type === "tank" ? 3 : 1,
    speed: settings.enemySpeed
  };

  if (type === "fast") {
    enemy.speed *= 1.65;
    enemy.width = 30;
    enemy.height = 30;
  }

  if (type === "tank") {
    enemy.speed *= 0.72;
    enemy.width = 48;
    enemy.height = 48;
  }

  if (type === "zigzag") {
    enemy.speed *= 1.15;
  }

  enemies.push(enemy);
}

// =========================================
// ENEMY UPDATE
// =========================================

function updateEnemies(dt) {
  const now = performance.now();
  const settings = getCurrentSettings();

  if (
    now - enemyTimer > settings.spawnRate &&
    enemies.length < settings.maxEnemies
  ) {
    spawnEnemy();
    enemyTimer = now;
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];

    enemy.y += enemy.speed * dt;

    if (enemy.type === "zigzag") {
      enemy.phase += dt * 4.5;
      enemy.x += Math.sin(enemy.phase) * 120 * dt * enemy.direction;
    }

    if (enemy.type === "fast") {
      enemy.x += Math.sin(now / 180 + enemy.phase) * 35 * dt;
    }

    enemy.x = Math.max(20, Math.min(canvas.width - 20, enemy.x));

    if (enemy.y > canvas.height + 60) {
      enemies.splice(i, 1);
    }
  }
}

// =========================================
// DRAW ENEMIES
// =========================================

function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  let bodyColor = "#9b1237";
  let glowColor = "#ff1744";

  if (enemy.type === "fast") {
    bodyColor = "#b84dff";
    glowColor = "#d946ff";
  }

  if (enemy.type === "tank") {
    bodyColor = "#a65b17";
    glowColor = "#ff9d35";
  }

  if (enemy.type === "zigzag") {
    bodyColor = "#087dff";
    glowColor = "#00dfff";
  }

  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 15;
  ctx.fillStyle = bodyColor;

  ctx.beginPath();
  ctx.moveTo(0, -enemy.height / 2);
  ctx.lineTo(-enemy.width / 2, enemy.height / 2);
  ctx.lineTo(-9, enemy.height / 2 - 7);
  ctx.lineTo(0, enemy.height / 2);
  ctx.lineTo(9, enemy.height / 2 - 7);
  ctx.lineTo(enemy.width / 2, enemy.height / 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffe0e9";

  ctx.beginPath();
  ctx.arc(0, -5, enemy.type === "tank" ? 7 : 4, 0, Math.PI * 2);
  ctx.fill();

  if (enemy.type === "tank") {
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#111827";
    ctx.fillRect(-20, -enemy.height / 2 - 11, 40, 5);

    ctx.fillStyle = "#ff9d35";
    ctx.fillRect(
      -20,
      -enemy.height / 2 - 11,
      40 * (enemy.hp / enemy.maxHp),
      5
    );
  }

  ctx.restore();
}

// =========================================
// POWER-UPS
// =========================================

function spawnPowerUp() {
  const types = ["health", "score", "shield"];
  const type = types[Math.floor(Math.random() * types.length)];

  powerUps.push({
    x: 30 + Math.random() * Math.max(1, canvas.width - 60),
    y: -30,
    type,
    speed: 105
  });
}

function updatePowerUps(dt) {
  const now = performance.now();

  if (now - powerUpTimer > powerUpSpawnRate) {
    spawnPowerUp();
    powerUpTimer = now;
  }

  for (let i = powerUps.length - 1; i >= 0; i--) {
    const item = powerUps[i];

    item.y += item.speed * dt;

    const distance = Math.hypot(
      item.x - player.x,
      item.y - player.y
    );

    if (distance < 38) {
      if (item.type === "health") {
        health = Math.min(100, health + 25);
      }

      if (item.type === "score") {
        score += 50;
        saveBestScore();
        updateWave();
      }

      if (item.type === "shield") {
        lastShield = now - shieldCooldown;
      }

      playSound("collect");
      vibrate();

      powerUps.splice(i, 1);
      continue;
    }

    if (item.y > canvas.height + 30) {
      powerUps.splice(i, 1);
    }
  }
}

function drawPowerUps() {
  for (const item of powerUps) {
    ctx.save();
    ctx.translate(item.x, item.y);

    let color = "#00eaff";
    let symbol = "H";

    if (item.type === "score") {
      color = "#ffd700";
      symbol = "+";
    }

    if (item.type === "shield") {
      color = "#d946ff";
      symbol = "S";
    }

    ctx.shadowColor = color;
    ctx.shadowBlur = 18;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#081126";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, 0, 1);

    ctx.restore();
  }
}

// =========================================
// COLLISIONS
// =========================================

function checkCollisions() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];

    for (let j = bullets.length - 1; j >= 0; j--) {
      const bullet = bullets[j];

      if (
        Math.abs(enemy.x - bullet.x) < enemy.width * 0.55 &&
        Math.abs(enemy.y - bullet.y) < enemy.height * 0.55
      ) {
        bullets.splice(j, 1);
        enemy.hp--;

        if (enemy.hp <= 0) {
          enemies.splice(i, 1);

          score += enemy.type === "tank" ? 30 : 10;
          killsThisGame++;

          // SAVE TOTAL KILLS IMMEDIATELY.
          appData.totalKills++;

          saveData();
          updateDashboard();
          updateProfile();

          saveBestScore();
          updateWave();

          playSound("explosion");
        }

        break;
      }
    }
  }

  const now = performance.now();

  if (now < invincibleUntil) return;

  for (let i = enemies.length - 1; i >= 0; i--) {
    const enemy = enemies[i];

    const distance = Math.hypot(
      enemy.x - player.x,
      enemy.y - player.y
    );

    if (distance < 38) {
      enemies.splice(i, 1);

      if (shieldActive && now < shieldUntil) {
        continue;
      }

      health -= 50;
      invincibleUntil = now + 1200;

      playSound("explosion");
      vibrate(100);

      if (health <= 0) {
        lives--;
        health = 100;
      }

      if (lives <= 0) {
        lives = 0;
        endGame();
      }

      break;
    }
  }
}

// =========================================
// SAVE MISSION HISTORY
// =========================================

function recordGame() {
  // This prevents the same mission being saved twice.
  if (gameRecorded) return;

  gameRecorded = true;

  appData.history.push({
    name: appData.playerName,
    score: score,
    kills: killsThisGame,
    difficulty: appData.difficulty,
    date: new Date().toLocaleDateString()
  });

  appData.history = appData.history.slice(-50);

  saveBestScore();
  checkAchievements();
  saveData();

  updateDashboard();
  updateProfile();
}

// =========================================
// GAME OVER
// =========================================

function endGame() {
  if (gameOver) return;

  gameOver = true;

  firing = false;
  clearControls();

  saveBestScore();
  recordGame();

  finalScoreDisplay.textContent = score;

  document.getElementById("gameOverMessage").textContent =
    "Enemies destroyed: " + killsThisGame +
    " | Wave reached: " + wave;

  playSound("gameover");
  vibrate(150);

  gameOverMenu.style.display = "flex";
}

// =========================================
// HUD
// =========================================

function drawHUD() {
  ctx.save();

  ctx.fillStyle = "white";
  ctx.font = "bold 14px Arial";
  ctx.textAlign = "left";

  ctx.fillText("SCORE: " + score, 15, 27);
  ctx.fillText("LIVES: " + lives, 15, 49);
  ctx.fillText("HEALTH", 15, 76);

  ctx.fillStyle = "#333";
  ctx.fillRect(85, 63, 110, 13);

  ctx.fillStyle = health > 40 ? "#00e676" : "#ff304f";
  ctx.fillRect(85, 63, 110 * health / 100, 13);

  const shieldReady =
    performance.now() - lastShield >= shieldCooldown;

  ctx.font = "11px Arial";
  ctx.fillStyle = "white";

  ctx.fillText(
    "SHIELD: " +
    (shieldActive ? "ACTIVE" :
      shieldReady ? "READY" : "RECHARGING"),
    15,
    98
  );

  ctx.fillStyle = "#62eaff";
  ctx.font = "bold 12px Arial";
  ctx.fillText("WAVE: " + wave, 15, 120);

  if (appData.showFPS) {
    ctx.textAlign = "right";
    ctx.fillText("FPS: " + fps, canvas.width - 15, 27);
  }

  ctx.restore();
}

// =========================================
// SHIELD EFFECT
// =========================================

function drawShield() {
  if (!shieldActive) return;

  ctx.save();

  ctx.strokeStyle = "#b84dff";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#a855f7";
  ctx.shadowBlur = 20;

  ctx.beginPath();
  ctx.arc(player.x, player.y, 42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// =========================================
// BACKGROUND
// =========================================

function drawBackground(dt) {
  ctx.fillStyle = "#050816";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const star of stars) {
    ctx.fillStyle = "white";
    ctx.globalAlpha = 0.5 + Math.random() * 0.5;

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();

    star.y += star.speed * dt;

    if (star.y > canvas.height) {
      star.y = 0;
      star.x = Math.random() * canvas.width;
    }
  }

  ctx.globalAlpha = 1;
}

// =========================================
// PLAYER SPACESHIP
// =========================================

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);

  ctx.shadowColor = "#00dfff";
  ctx.shadowBlur = 20;

  ctx.fillStyle = "#00dfff";

  ctx.beginPath();
  ctx.moveTo(-8, 14);
  ctx.lineTo(-5, 34 + Math.random() * 8);
  ctx.lineTo(0, 21);
  ctx.lineTo(5, 34 + Math.random() * 8);
  ctx.lineTo(8, 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#1766a8";

  ctx.beginPath();
  ctx.moveTo(-9, -8);
  ctx.lineTo(-37, 20);
  ctx.lineTo(-29, 25);
  ctx.lineTo(-7, 15);
  ctx.lineTo(0, 23);
  ctx.lineTo(7, 15);
  ctx.lineTo(29, 25);
  ctx.lineTo(37, 20);
  ctx.lineTo(9, -8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#e8f4ff";

  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.lineTo(11, -8);
  ctx.lineTo(9, 18);
  ctx.lineTo(0, 25);
  ctx.lineTo(-9, 18);
  ctx.lineTo(-11, -8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#39baff";

  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(3, 15);
  ctx.lineTo(0, 20);
  ctx.lineTo(-3, 15);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#123b70";

  ctx.beginPath();
  ctx.ellipse(0, -13, 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#8beaff";
  ctx.fillRect(-2, -20, 2, 7);

  ctx.restore();
}

// =========================================
// PLAYER MOVEMENT
// =========================================

function updatePlayer(dt) {
  const settings = difficultySettings[appData.difficulty];

  playerSpeed = settings.playerSpeed;

  if (keys["arrowleft"] || keys["a"]) {
    player.x -= playerSpeed * dt;
  }

  if (keys["arrowright"] || keys["d"]) {
    player.x += playerSpeed * dt;
  }

  if (keys["arrowup"] || keys["w"]) {
    player.y -= playerSpeed * dt;
  }

  if (keys["arrowdown"] || keys["s"]) {
    player.y += playerSpeed * dt;
  }

  player.x = Math.max(40, Math.min(canvas.width - 40, player.x));
  player.y = Math.max(40, Math.min(canvas.height - 40, player.y));
}

// =========================================
// RESET GAME
// =========================================

function resetGame() {
  lives = 3;
  health = 100;
  score = 0;
  killsThisGame = 0;

  wave = 1;
  missionTime = 0;

  bullets = [];
  enemies = [];
  powerUps = [];

  player.x = canvas.width / 2;
  player.y = canvas.height - 100;

  shieldActive = false;
  shieldUntil = 0;
  lastShield = -shieldCooldown;

  lastShot = 0;

  enemyTimer = performance.now();
  powerUpTimer = performance.now();

  invincibleUntil = 0;
  firing = false;

  gameOver = false;
  clearControls();

  resizeCanvas();

  previousFrameTime = performance.now();

  updateDifficultyDisplay();
}

// =========================================
// FPS COUNTER
// =========================================

function updateFPS() {
  totalFrames++;

  const now = performance.now();

  if (now - fpsTime >= 1000) {
    fps = totalFrames;
    totalFrames = 0;
    fpsTime = now;
  }
}

// =========================================
// MAIN GAME LOOP
// =========================================

function gameLoop(timestamp) {
  requestAnimationFrame(gameLoop);

  if (!canvas.width || !canvas.height) return;

  const now = timestamp || performance.now();

  let dt = previousFrameTime
    ? (now - previousFrameTime) / 1000
    : 0;

  previousFrameTime = now;

  dt = Math.min(dt, 0.04);

  drawBackground(dt);

  if (!gameStarted || isPaused) return;

  updateFPS();

  if (gameOver) return;

  missionTime += dt;

  if (shieldActive && now > shieldUntil) {
    shieldActive = false;
  }

  updatePlayer(dt);

  if (firing || keys[" "]) {
    shootLaser();
  }

  updateBullets(dt);
  updateEnemies(dt);
  updatePowerUps(dt);

  checkCollisions();

  if (gameOver) return;

  drawBullets();

  enemies.forEach(drawEnemy);
  drawPowerUps();

  if (now >= invincibleUntil ||
      Math.floor(now / 100) % 2 === 0) {
    drawPlayer();
  }

  drawShield();
  drawHUD();
}

// =========================================
// INITIALIZATION
// =========================================

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

updateDashboard();
updateProfile();
updateAchievements();

gameLoop();

document.getElementById("enterGame").addEventListener("click", () => {
    document.getElementById("logoScreen").style.display = "none";
});
