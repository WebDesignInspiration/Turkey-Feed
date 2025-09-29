// Simple state
const state = {
  hunger: 60, // 0 = full, 100 = starving (we invert bar fill visually)
  hygiene: 70,
  happiness: 45,
  tokens: 0,
};

// Elements
const hungerBar = document.getElementById('hungerBar');
const hygieneBar = document.getElementById('hygieneBar');
const happinessBar = document.getElementById('happinessBar');
const tokenCount = document.getElementById('tokenCount');
const starsToReward = document.getElementById('starsToReward');
const poult = document.getElementById('poult');
const confetti = document.getElementById('confetti');
const feedBtn = document.getElementById('feedBtn');
const careBtn = document.getElementById('careBtn');
const year = document.getElementById('year');
const installBtn = document.getElementById('installBtn');

year.textContent = new Date().getFullYear();

function clamp(n, min=0, max=100){ return Math.max(min, Math.min(max, n)); }
function updateUI(){
  // Bars are filled from left to right with "goodness".
  // Hunger is inverted: more hunger -> less fill.
  hungerBar.style.width = `${100 - clamp(state.hunger)}%`;
  hygieneBar.style.width = `${clamp(state.hygiene)}%`;
  happinessBar.style.width = `${clamp(state.happiness)}%`;
  tokenCount.textContent = state.tokens;
  const toNext = 100 - state.happiness;
  starsToReward.textContent = toNext <= 0 ? 'Reward ready! 🎉' : `Fill Happiness to earn 1 ⭐ ( +${toNext} )`;
}

function playPeep(){
  // Lightweight WebAudio chirp (no assets required)
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.08);
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.21);
  }catch(e){/* no‑op on older browsers */}
}

function flashConfetti(){
  confetti.classList.remove('active');
  void confetti.offsetWidth; // reflow to restart animation
  confetti.classList.add('active');
  setTimeout(()=>confetti.classList.remove('active'), 900);
}

function animatePoult(className){
  poult.classList.remove('pecking','hopping');
  void poult.offsetWidth;
  poult.classList.add(className);
  setTimeout(()=>{
    poult.classList.remove(className);
  }, 550);
}

function maybeReward(){
  if(state.happiness >= 100){
    state.happiness = 0;
    state.tokens += 1;
    flashConfetti();
    // Future: unlock cosmetics based on tokens
  }
}

function feed(){
  animatePoult('pecking');
  playPeep();
  state.hunger = clamp(state.hunger - 18); // less hungry
  state.happiness = clamp(state.happiness + 12);
  updateUI();
  maybeReward();
}

function care(){
  animatePoult('hopping');
  playPeep();
  state.hygiene = clamp(state.hygiene + 14);
  state.happiness = clamp(state.happiness + 16);
  updateUI();
  maybeReward();
}

feedBtn.addEventListener('click', feed);
careBtn.addEventListener('click', care);

// Idle drift: slight decay to encourage interaction
setInterval(()=>{
  state.hunger = clamp(state.hunger + 2);
  state.hygiene = clamp(state.hygiene - 1);
  state.happiness = clamp(state.happiness - 1);
  updateUI();
}, 5000);

// PWA install prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e)=>{
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn?.addEventListener('click', async ()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

// Initialize UI on load
updateUI();
