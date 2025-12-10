// AI Gradient Themes - Content Script
// Supports: ChatGPT & Gemini

// All available gradient classes (CSS-based)
const GRADIENT_CLASSES = [
  'custom-gradient-bg',
  'gradient-sunset',
  'gradient-ocean',
  'gradient-aurora',
  'gradient-neon',
  'gradient-lavender',
  'gradient-midnight',
  'gradient-rosegold',
  'gradient-forest',
  'gradient-fire',
  'gradient-cosmic'
];

// Orb themes (Canvas-based)
const ORB_THEMES = {
  'orb-neon': {
    bgColor: '#050505',
    colors: ['#3b82f6', '#8b5cf6', '#f43f5e'],
    particleCount: 80
  },
  'orb-ocean': {
    bgColor: '#050510',
    colors: ['#0ea5e9', '#06b6d4', '#22d3ee', '#0891b2'],
    particleCount: 70
  },
  'orb-sunset': {
    bgColor: '#0a0505',
    colors: ['#ea580c', '#f97316', '#fbbf24', '#dc2626'],
    particleCount: 75
  },
  'orb-aurora': {
    bgColor: '#050510',
    colors: ['#10b981', '#34d399', '#a78bfa', '#06b6d4'],
    particleCount: 85
  }
};

let canvas = null;
let ctx = null;
let particles = [];
let animationId = null;
let currentOrbTheme = null;

// Detect current platform
function detectPlatform() {
  const url = window.location.href;
  if (url.includes('gemini.google.com')) return 'gemini';
  if (url.includes('chatgpt.com') || url.includes('chat.openai.com')) return 'chatgpt';
  return 'unknown';
}

// Particle class for orb animation
class Particle {
  constructor(colors, width, height) {
    this.width = width;
    this.height = height;
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.size = Math.random() * 4 + 1;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.angle = Math.random() * Math.PI * 2;
    this.speed = Math.random() * 1.5 + 0.5;
  }

  update() {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this.angle += (Math.random() - 0.5) * 0.15;

    // Wrap around edges
    if (this.x < 0) this.x = this.width;
    if (this.x > this.width) this.x = 0;
    if (this.y < 0) this.y = this.height;
    if (this.y > this.height) this.y = 0;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

// Create canvas for orb animation
function createCanvas() {
  if (canvas) return canvas;

  canvas = document.createElement('canvas');
  canvas.id = 'ai-gradient-orb-canvas';
  canvas.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    pointer-events: none;
    filter: blur(25px) contrast(1.1);
  `;
  document.body.insertBefore(canvas, document.body.firstChild);
  ctx = canvas.getContext('2d');

  // Handle resize
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  return canvas;
}

// Remove canvas and stop animation
function removeCanvas() {
  // FIRST: Cancel any running animation
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  // Then remove the canvas
  if (canvas && canvas.parentNode) {
    canvas.parentNode.removeChild(canvas);
  }
  canvas = null;
  ctx = null;
  particles = [];
  currentOrbTheme = null;
}

// Stop any existing animation (call before starting new one)
function stopAnimation() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

// Start orb animation
function startOrbAnimation(theme) {
  // IMPORTANT: Stop any existing animation first!
  stopAnimation();

  const config = ORB_THEMES[theme];
  if (!config) return;

  currentOrbTheme = theme;
  createCanvas();

  // Set body background color
  document.body.style.backgroundColor = config.bgColor;
  document.documentElement.style.backgroundColor = config.bgColor;

  // Create particles
  particles = [];
  for (let i = 0; i < config.particleCount; i++) {
    particles.push(new Particle(config.colors, canvas.width, canvas.height));
  }

  // Animation loop
  function animate() {
    // Trail effect
    ctx.fillStyle = config.bgColor + '0d'; // Add alpha for trail
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.update();
      p.draw(ctx);

      // Draw connections
      particles.forEach(p2 => {
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = p.color + '40'; // Semi-transparent
          ctx.lineWidth = 0.5;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      });
    });

    animationId = requestAnimationFrame(animate);
  }

  animate();
}

// Apply gradient class to html and body (for CSS-based themes)
function applyGradientClass(gradientClass) {
  // Remove all gradient classes first
  GRADIENT_CLASSES.forEach(cls => {
    document.documentElement.classList.remove(cls);
    document.body.classList.remove(cls);
  });

  // Stop any orb animation
  removeCanvas();
  currentOrbTheme = null;
  document.body.style.backgroundColor = '';
  document.documentElement.style.backgroundColor = '';

  // Apply the new gradient class
  document.documentElement.classList.add(gradientClass);
  document.body.classList.add(gradientClass);

  console.log(`AI Gradient Themes: Applied ${gradientClass}`);
}

// Apply orb theme (canvas-based)
function applyOrbTheme(orbTheme) {
  // Remove all CSS gradient classes
  GRADIENT_CLASSES.forEach(cls => {
    document.documentElement.classList.remove(cls);
    document.body.classList.remove(cls);
  });

  // Add orb class for text color handling
  document.documentElement.classList.add('orb-theme');
  document.body.classList.add('orb-theme');

  // Start orb animation
  startOrbAnimation(orbTheme);

  console.log(`AI Gradient Themes: Applied orb theme ${orbTheme}`);
}

// Apply theme (either gradient or orb)
function applyTheme(theme) {
  if (theme && theme.startsWith('orb-')) {
    applyOrbTheme(theme);
  } else {
    applyGradientClass(theme || 'custom-gradient-bg');
  }
}

// Apply gradient from storage or use default
function applyGradient() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(['selectedGradient'], (result) => {
        if (chrome.runtime.lastError) {
          console.log('AI Gradient Themes: Storage access failed, using default');
          applyTheme('custom-gradient-bg');
          return;
        }
        const theme = result.selectedGradient || 'custom-gradient-bg';
        applyTheme(theme);
      });
    } else {
      applyTheme('custom-gradient-bg');
    }
  } catch (e) {
    console.log('AI Gradient Themes: Using default gradient');
    applyTheme('custom-gradient-bg');
  }
}

// Apply message box toggle
function applyMessageBoxToggle() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(['messageBoxesEnabled'], (result) => {
        if (chrome.runtime.lastError) return;
        const enabled = result.messageBoxesEnabled !== false;
        if (enabled) {
          document.body.classList.remove('no-message-boxes');
        } else {
          document.body.classList.add('no-message-boxes');
        }
      });
    }
  } catch (e) {
    // Silently fail
  }
}

// Toggle message boxes
function toggleMessageBoxes(enabled) {
  if (enabled) {
    document.body.classList.remove('no-message-boxes');
  } else {
    document.body.classList.add('no-message-boxes');
  }

  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set({ messageBoxesEnabled: enabled });
    }
  } catch (e) {
    // Silently fail
  }
}

// Initialize
function init() {
  const platform = detectPlatform();
  console.log(`AI Gradient Themes: Initializing for ${platform}...`);

  // Apply gradient immediately
  applyGradient();
  applyMessageBoxToggle();
  applyEffects(); // Apply saved effects

  // Listen for messages from popup
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        // Handle each action type
        if (request.action === 'changeGradient') {
          applyTheme(request.gradient);
          try {
            if (chrome.storage && chrome.storage.sync) {
              chrome.storage.sync.set({ selectedGradient: request.gradient });
            }
          } catch (e) { }
          sendResponse({ success: true });
          return false; // Sync response
        }

        else if (request.action === 'toggleMessageBoxes') {
          toggleMessageBoxes(request.enabled);
          sendResponse({ success: true });
          return false;
        }

        else if (request.action === 'getMessageBoxState') {
          const enabled = !document.body.classList.contains('no-message-boxes');
          sendResponse({ enabled });
          return false;
        }

        else if (request.action === 'toggleEffect') {
          toggleEffect(request.effect, request.enabled);
          sendResponse({ success: true });
          return false;
        }

        else if (request.action === 'getEffectStates') {
          sendResponse({ effects: getActiveEffects() });
          return false;
        }

        // Unknown action - don't return true
        return false;
      });
    }
  } catch (e) {
    console.log('AI Gradient Themes: Message listener setup failed');
  }

  console.log(`AI Gradient Themes: Ready on ${platform}`);
}

// Run init when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Re-apply on visibility change
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    applyGradient();
    applyMessageBoxToggle();
  }
});

// ============================================
// EFFECTS SYSTEM - Using Shadow DOM for isolation
// ============================================

// Active effects tracking
let activeEffects = {
  sakura: false,
  snowfall: false,
  ashes: false,
  particles: false
};

// Effect intervals
let effectIntervals = {
  sakura: null,
  snowfall: null,
  ashes: null,
  particles: null
};

// Shadow DOM host for effects (isolates from page CSS)
let effectShadowHost = null;
let effectShadowRoot = null;

// Get or create effect Shadow DOM
function getEffectShadowRoot() {
  if (effectShadowRoot) return effectShadowRoot;

  // Create the host element with inline styles
  effectShadowHost = document.createElement('div');
  effectShadowHost.id = 'ai-gradient-effects-host';
  effectShadowHost.setAttribute('style',
    'position: fixed !important; ' +
    'top: 0 !important; ' +
    'left: 0 !important; ' +
    'width: 100vw !important; ' +
    'height: 100vh !important; ' +
    'pointer-events: none !important; ' +
    'z-index: 2147483647 !important; ' +
    'overflow: hidden !important; ' +
    'background: transparent !important;'
  );
  document.body.appendChild(effectShadowHost);

  // Create Shadow DOM for full CSS isolation
  effectShadowRoot = effectShadowHost.attachShadow({ mode: 'open' });

  // Inject styles into Shadow DOM (these are ISOLATED from page CSS!)
  const styles = document.createElement('style');
  styles.textContent = `
    :host {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none !important;
      overflow: hidden !important;
    }

    .effect-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: hidden;
    }
    
    /* Sakura Petals */
    @keyframes sakuraFall {
      0% { opacity: 0; top: -50px; transform: translateX(0) rotate(0deg); }
      10% { opacity: 0.9; }
      100% { opacity: 0; top: 110vh; transform: translateX(100px) rotate(360deg); }
    }
    @keyframes sakuraSway {
      0%, 100% { margin-left: 0; }
      50% { margin-left: 50px; }
    }
    .sakura-petal {
      position: absolute;
      background: linear-gradient(135deg, #ffb7c5, #ffc0cb);
      border-radius: 100% 0 100% 0;
      opacity: 0.85;
      top: -50px;
      box-shadow: 0 0 8px rgba(255, 183, 197, 0.5);
      pointer-events: none;
    }
    
    /* Snowfall */
    @keyframes snowFall {
      0% { opacity: 0; top: -20px; transform: translateX(0); }
      10% { opacity: 1; }
      100% { opacity: 0; top: 110vh; transform: translateX(30px); }
    }
    @keyframes snowSway {
      0%, 100% { margin-left: 0; }
      50% { margin-left: 20px; }
    }
    .snowflake {
      position: absolute;
      background: white;
      border-radius: 50%;
      opacity: 0.9;
      top: -20px;
      box-shadow: 0 0 6px rgba(255, 255, 255, 0.8);
      pointer-events: none;
    }
    
    /* Ashes */
    @keyframes ashFall {
      0% { opacity: 0; top: -30px; transform: translateX(0) rotate(0deg); }
      10% { opacity: 0.7; }
      100% { opacity: 0; top: 110vh; transform: translateX(80px) rotate(180deg); }
    }
    @keyframes ashSway {
      0%, 100% { margin-left: 0; }
      25% { margin-left: -30px; }
      75% { margin-left: 30px; }
    }
    .ash-particle {
      position: absolute;
      background: linear-gradient(135deg, #444, #666);
      border-radius: 40% 60% 50% 50%;
      opacity: 0.6;
      top: -30px;
      pointer-events: none;
    }
    
    /* Floating Particles */
    @keyframes particleFall {
      0% { opacity: 0; top: -20px; transform: translateX(0); }
      10% { opacity: 0.9; }
      90% { opacity: 0.9; }
      100% { opacity: 0; top: 110vh; transform: translateX(50px); }
    }
    .floating-particle {
      position: absolute;
      border-radius: 50%;
      opacity: 0.9;
      top: -20px;
      pointer-events: none;
    }
  `;
  effectShadowRoot.appendChild(styles);

  return effectShadowRoot;
}

// Get or create effect container inside Shadow DOM
function getEffectContainer(effectName) {
  const shadowRoot = getEffectShadowRoot();
  const containerId = 'effect-' + effectName;
  let container = shadowRoot.getElementById(containerId);

  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    container.className = 'effect-container';
    shadowRoot.appendChild(container);
  }

  return container;
}

// Remove effect container from Shadow DOM
function removeEffectContainer(effectName) {
  if (!effectShadowRoot) return;

  const containerId = 'effect-' + effectName;
  const container = effectShadowRoot.getElementById(containerId);
  if (container) {
    container.remove();
  }
}

// Create Sakura petal
function createSakuraPetal() {
  const container = getEffectContainer('sakura');
  const petal = document.createElement('div');
  petal.className = 'sakura-petal';

  const size = Math.random() * 12 + 8;
  const leftPos = Math.random() * 100;
  const duration = Math.random() * 4 + 5;
  const delay = Math.random() * 2;

  petal.style.width = size + 'px';
  petal.style.height = size + 'px';
  petal.style.left = leftPos + 'vw';
  petal.style.animation = 'sakuraFall ' + duration + 's linear forwards, sakuraSway ' + (duration / 2) + 's ease-in-out infinite alternate';
  petal.style.animationDelay = delay + 's';

  container.appendChild(petal);
  setTimeout(function () { petal.remove(); }, (duration + delay) * 1000);
}

// Create Snowflake
function createSnowflake() {
  const container = getEffectContainer('snowfall');
  const snow = document.createElement('div');
  snow.className = 'snowflake';

  const size = Math.random() * 6 + 3;
  const leftPos = Math.random() * 100;
  const duration = Math.random() * 5 + 6;
  const delay = Math.random() * 2;

  snow.style.width = size + 'px';
  snow.style.height = size + 'px';
  snow.style.left = leftPos + 'vw';
  snow.style.animation = 'snowFall ' + duration + 's linear forwards, snowSway ' + (duration / 3) + 's ease-in-out infinite alternate';
  snow.style.animationDelay = delay + 's';

  container.appendChild(snow);
  setTimeout(function () { snow.remove(); }, (duration + delay) * 1000);
}

// Create Ash particle
function createAshParticle() {
  const container = getEffectContainer('ashes');
  const ash = document.createElement('div');
  ash.className = 'ash-particle';

  const size = Math.random() * 8 + 4;
  const leftPos = Math.random() * 100;
  const duration = Math.random() * 6 + 7;
  const delay = Math.random() * 3;

  ash.style.width = size + 'px';
  ash.style.height = (size * 0.6) + 'px';
  ash.style.left = leftPos + 'vw';
  ash.style.animation = 'ashFall ' + duration + 's linear forwards, ashSway ' + (duration / 2) + 's ease-in-out infinite';
  ash.style.animationDelay = delay + 's';

  container.appendChild(ash);
  setTimeout(function () { ash.remove(); }, (duration + delay) * 1000);
}

// Create Floating Particle
function createFloatingParticle() {
  const container = getEffectContainer('particles');
  const particle = document.createElement('div');
  particle.className = 'floating-particle';

  const size = Math.random() * 6 + 2;
  const leftPos = Math.random() * 100;
  const duration = Math.random() * 8 + 6;
  const delay = Math.random() * 2;

  const colors = [
    'rgba(168, 85, 247, 0.9)',  // Purple
    'rgba(236, 72, 153, 0.9)',  // Pink
    'rgba(99, 102, 241, 0.9)',  // Indigo
    'rgba(59, 130, 246, 0.9)'   // Blue
  ];
  const color = colors[Math.floor(Math.random() * colors.length)];

  particle.style.width = size + 'px';
  particle.style.height = size + 'px';
  particle.style.left = leftPos + 'vw';
  particle.style.background = color;
  particle.style.boxShadow = '0 0 ' + (size * 2) + 'px ' + color;
  particle.style.animation = 'particleFall ' + duration + 's linear forwards';
  particle.style.animationDelay = delay + 's';

  container.appendChild(particle);
  setTimeout(function () { particle.remove(); }, (duration + delay) * 1000);
}

// Start effect
function startEffect(effectName) {
  // Clear any existing interval
  if (effectIntervals[effectName]) {
    clearInterval(effectIntervals[effectName]);
  }

  switch (effectName) {
    case 'sakura':
      // Create initial batch
      for (let i = 0; i < 10; i++) createSakuraPetal();
      effectIntervals[effectName] = setInterval(createSakuraPetal, 300);
      break;
    case 'snowfall':
      for (let i = 0; i < 15; i++) createSnowflake();
      effectIntervals[effectName] = setInterval(createSnowflake, 150);
      break;
    case 'ashes':
      for (let i = 0; i < 8; i++) createAshParticle();
      effectIntervals[effectName] = setInterval(createAshParticle, 400);
      break;
    case 'particles':
      for (let i = 0; i < 20; i++) createFloatingParticle();
      effectIntervals[effectName] = setInterval(createFloatingParticle, 200);
      break;
  }

  activeEffects[effectName] = true;
}

// Stop effect
function stopEffect(effectName) {
  if (effectIntervals[effectName]) {
    clearInterval(effectIntervals[effectName]);
    effectIntervals[effectName] = null;
  }
  removeEffectContainer(effectName);
  activeEffects[effectName] = false;
}

// Toggle effect
function toggleEffect(effectName, enabled) {
  if (enabled) {
    startEffect(effectName);
  } else {
    stopEffect(effectName);
  }

  // Save to storage
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      const key = 'effect_' + effectName;
      chrome.storage.sync.set({ [key]: enabled });
    }
  } catch (e) { }

  console.log('AI Gradient Themes: Effect ' + effectName + ' ' + (enabled ? 'enabled' : 'disabled'));
}

// Get active effects
function getActiveEffects() {
  return { ...activeEffects };
}

// Apply saved effects from storage
function applyEffects() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(['effect_sakura', 'effect_snowfall', 'effect_ashes', 'effect_particles'], function (result) {
        if (chrome.runtime.lastError) return;

        if (result.effect_sakura) toggleEffect('sakura', true);
        if (result.effect_snowfall) toggleEffect('snowfall', true);
        if (result.effect_ashes) toggleEffect('ashes', true);
        if (result.effect_particles) toggleEffect('particles', true);
      });
    }
  } catch (e) { }
}