// ===== GUMMY GAME - FULL JS v2.4.4 FIXED =====
let bridge = window.bridge || null;
let level = 1;
let score = 0;
let moves = 20;
let targetScore = 500;
let board = [];
let selected = null;
let isLockedLevel = false;
let unlockedLevels = JSON.parse(localStorage.getItem('unlockedLevels') || '[]');

const CANDIES = ['🍬','🍭','🍫','🍩','🍪','🧁'];
const BOARD_SIZE = 8;

// ===== BRIDGE INIT =====
async function initBridge(){
  try{
    if(window.playgamaBridge){
      bridge = window.playgamaBridge;
      await bridge.initialize();
      console.log('Bridge Ready');
    }
  }catch(e){ console.log('Bridge error', e); }
}
initBridge();

// ===== TOAST =====
function showToast(msg){
  let t = document.getElementById('toast');
  if(!t){
    t = document.createElement('div');
    t.id = 'toast';
    t.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:10px 18px;border-radius:20px;z-index:9999;font-size:14px;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.display = 'block';
  setTimeout(()=>{ t.style.display='none'; }, 2500);
}

// ===== ADS - CORRECT LOGIC =====
// Reward sirf tabhi milega jab ad PURA dekha ho
function showRewardedAd(onSuccess){
  if(!bridge || !bridge.advertisement){
    showToast('Ad nahi chala, try again!');
    return;
  }
  bridge.advertisement.showRewarded().then((result)=>{
    // Playgama 'completed' bhejta hai jab ad pura dekha ho
    // 'closed' / 'skipped' aaye to reward MAT do
    if(result === 'completed' || result === true || result === 'rewarded' || (result && result.state === 'completed')){
      onSuccess();
    } else {
      showToast('Ad pura dekho, reward nahi mila!');
    }
  }).catch(()=>{
    showToast('Ad nahi chala, try again!');
  });
}

function showInterstitialAd(onDone){
  if(!bridge || !bridge.advertisement){
    if(onDone) onDone();
    return;
  }
  try{
    bridge.advertisement.showInterstitial().then(()=>{
      if(onDone) onDone();
    }).catch(()=>{
      if(onDone) onDone();
    });
  }catch(e){
    if(onDone) onDone();
  }
}

// ===== GAME LOGIC =====
function createBoard(){
  board = [];
  for(let r=0;r<BOARD_SIZE;r++){
    let row=[];
    for(let c=0;c<BOARD_SIZE;c++){
      row.push(CANDIES[Math.floor(Math.random()*CANDIES.length)]);
    }
    board.push(row);
  }
}

function renderBoard(){
  const el = document.getElementById('board');
  if(!el) return;
  el.innerHTML = '';
  el.style.display = 'grid';
  el.style.gridTemplateColumns = `repeat(${BOARD_SIZE}, 1fr)`;
  el.style.gap = '4px';
  for(let r=0;r<BOARD_SIZE;r++){
    for(let c=0;c<BOARD_SIZE;c++){
      let div = document.createElement('div');
      div.textContent = board[r][c];
      div.style.cssText = 'font-size:28px;text-align:center;background:#fff;border-radius:10px;padding:6px;cursor:pointer;';
      div.onclick = ()=> onCandyClick(r,c,div);
      el.appendChild(div);
    }
  }
}

function onCandyClick(r,c,div){
  if(moves<=0) return;
  if(!selected){
    selected = {r,c};
    div.style.outline = '3px solid #ff4081';
    return;
  }
  // Swap
  let temp = board[r][c];
  board[r][c] = board[selected.r][selected.c];
  board[selected.r][selected.c] = temp;
  selected = null;
  moves--;
  score += 50;
  updateUI();
  renderBoard();
  checkWinLose();
}

function updateUI(){
  let lv = document.getElementById('levelText') || document.getElementById('level');
  let mv = document.getElementById('movesText') || document.getElementById('moves');
  let sc = document.getElementById('scoreText') || document.getElementById('score');
  if(lv) lv.textContent = 'Level ' + level;
  if(mv) mv.textContent = 'Moves: ' + moves;
  if(sc) sc.textContent = 'Score: ' + score;
}

function checkWinLose(){
  if(score >= targetScore){
    showWinPopup();
  } else if(moves<=0){
    showToast('Moves khatam! +50 Moves ke liye ad dekho 🎁');
  }
}

function showWinPopup(){
  let popup = document.getElementById('winPopup');
  if(popup){
    popup.style.display = 'flex';
  } else {
    showToast('Level Complete! 🎉');
    nextLevel();
  }
}

// ===== LEVEL & LOCK =====
function isLevelLocked(lv){
  if((lv===5 || lv===10 || lv===15) && !unlockedLevels.includes(lv)){
    return true;
  }
  return false;
}

function showLockedPopup(lv){
  let popup = document.getElementById('lockedPopup');
  if(!popup){
    popup = document.createElement('div');
    popup.id = 'lockedPopup';
    popup.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:9999;';
    popup.innerHTML = `
      <div style="background:#fff;padding:25px;border-radius:20px;text-align:center;max-width:300px;">
        <h2>🔒 Level ${lv} Locked</h2>
        <p>Unlock karne ke liye Ad dekho</p>
        <button id="unlockBtn" style="background:#ff4081;color:#fff;border:none;padding:12px 20px;border-radius:12px;font-size:16px;">📺 Watch Ad to Unlock</button>
        <br><br>
        <button id="closeLockBtn" style="background:#eee;border:none;padding:8px 16px;border-radius:10px;">Close</button>
      </div>`;
    document.body.appendChild(popup);
  } else {
    popup.querySelector('h2').textContent = '🔒 Level '+lv+' Locked';
    popup.style.display = 'flex';
  }
  document.getElementById('unlockBtn').onclick = ()=>{
    showRewardedAd(()=>{
      unlockedLevels.push(lv);
      localStorage.setItem('unlockedLevels', JSON.stringify(unlockedLevels));
      popup.style.display = 'none';
      showToast('Level '+lv+' Unlocked! 🎉');
      startLevel(lv);
    });
  };
  document.getElementById('closeLockBtn').onclick = ()=>{ popup.style.display='none'; };
}

function startLevel(lv){
  level = lv;
  score = 0;
  moves = 20 + lv * 2;
  targetScore = 500 + (lv-1)*200;
  if(isLevelLocked(lv)){
    showLockedPopup(lv);
    return;
  }
  createBoard();
  renderBoard();
  updateUI();
}

function nextLevel(){
  let next = level + 1;
  // Next pe Interstitial Ad
  showInterstitialAd(()=>{
    if(isLevelLocked(next)){
      showLockedPopup(next);
    } else {
      startLevel(next);
    }
    let popup = document.getElementById('winPopup');
    if(popup) popup.style.display = 'none';
  });
}

// ===== BUTTONS =====
window.addEventListener('DOMContentLoaded', ()=>{
  // Free Moves Button - Rewarded Ad ke liye sabse easy jagah
  let freeBtn = document.getElementById('freeMovesBtn');
  if(freeBtn){
    freeBtn.onclick = ()=>{
      showRewardedAd(()=>{
        moves += 50;
        updateUI();
        showToast('🎁 +50 Moves Mil Gaye!');
      });
    };
  }

  // Next Button
  let nextBtn = document.getElementById('nextBtn') || document.getElementById('nextLevelBtn');
  if(nextBtn){
    nextBtn.onclick = ()=> nextLevel();
  }

  // Hint Button
  let hintBtn = document.getElementById('hintBtn');
  if(hintBtn){
    hintBtn.onclick = ()=> showToast('Try same candies ko paas me lao!');
  }

  // Shuffle Button
  let shuffleBtn = document.getElementById('shuffleBtn');
  if(shuffleBtn){
    shuffleBtn.onclick = ()=>{
      createBoard();
      renderBoard();
      showToast('Board Shuffle ho gaya!');
    };
  }

  startLevel(1);
});
