import * as THREE from 'three';
import {
  DRINKS,
  TOPPINGS,
  SHIFT_RULES,
  DAYS_CONFIG,
  UPGRADES,
  getUpgradeCost,
  generateCustomerOrder,
  evaluateServedCup,
} from './gameData.js';
import { SoundEngine } from './audio.js';
import { buildKioskScene } from './scene.js';
import { CustomerMeshController } from './customers.js';

// --- DOM ELEMENTS ---
const canvasContainer = document.getElementById('canvas-container');
const hudEl = document.getElementById('hud');
const titleScreen = document.getElementById('title-screen');
const rulesModal = document.getElementById('rules-modal');
const pauseModal = document.getElementById('pause-modal');
const shopModal = document.getElementById('shop-modal');
const endingModal = document.getElementById('ending-modal');

const hudDay = document.getElementById('hud-day');
const hudClock = document.getElementById('hud-clock');
const hudDayMoney = document.getElementById('hud-day-money');
const hudTargetMoney = document.getElementById('hud-target-money');
const hudWallet = document.getElementById('hud-wallet');
const hudSanityVal = document.getElementById('hud-sanity-val');
const hudSanityBar = document.getElementById('hud-sanity-bar');
const sanityVignette = document.getElementById('sanity-vignette');
const sanityScribbles = document.getElementById('sanity-scribbles');
const flashOverlay = document.getElementById('flash-overlay');

const hazardBanner = document.getElementById('hazard-banner');
const customerBox = document.getElementById('customer-box');
const customerDialogue = document.getElementById('customer-dialogue');
const customerPatienceBar = document.getElementById('customer-patience-bar');
const toastBox = document.getElementById('toast-box');
const crosshair = document.getElementById('crosshair');
const interactPrompt = document.getElementById('interact-prompt');
const cupStatusText = document.getElementById('cup-status-text');
const blenderPanel = document.getElementById('blender-panel');
const blenderBar = document.getElementById('blender-bar');

const rulesListEl = document.getElementById('rules-list');
const shopDayBadge = document.getElementById('shop-day-badge');
const shopWallet = document.getElementById('shop-wallet');
const shopSummary = document.getElementById('shop-summary');
const shopNewRule = document.getElementById('shop-new-rule');
const upgradeGrid = document.getElementById('upgrade-grid');

const endingBadge = document.getElementById('ending-badge');
const endingTitle = document.getElementById('ending-title');
const endingDesc = document.getElementById('ending-desc');
const endingStats = document.getElementById('ending-stats');

const btnStart = document.getElementById('btn-start');
const btnCloseRules = document.getElementById('btn-close-rules');
const btnResume = document.getElementById('btn-resume');
const btnPauseRules = document.getElementById('btn-pause-rules');
const btnToggleMute = document.getElementById('btn-toggle-mute');
const btnRestartPause = document.getElementById('btn-restart-pause');
const btnNextDay = document.getElementById('btn-next-day');
const btnPlayAgain = document.getElementById('btn-play-again');

// --- CORE SYSTEMS ---
const sound = new SoundEngine();
const world = buildKioskScene(canvasContainer);
const customerCtrl = new CustomerMeshController(world.scene);
const raycaster = new THREE.Raycaster();
const centerScreen = new THREE.Vector2(0, 0);

// --- GAME STATE ---
let state = createInitialState();

function createInitialState() {
  return {
    phase: 'title', // title | playing | paused | rules | shop | ending
    dayIndex: 0, // 0..4
    shiftTime: 0,
    wallet: 0,
    dayMoney: 0,
    totalEarned: 0,
    totalServed: 0,
    sanity: 100,
    upgrades: {
      blender: 0,
      syrup: 0,
      stabilizer: 0,
      incense: 0,
      lighting: 0,
    },
    cup: {
      hasCup: false,
      drink: null,
      toppings: [],
      blended: false,
    },
    blender: {
      active: false,
      cup: null,
      elapsed: 0,
      duration: 2.6,
    },
    shutterClosed: false,
    shutterClosedTimer: 0,
    blackout: {
      active: false,
      timer: 0,
      maxTime: 12,
      cooldown: 22,
    },
    windowKnock: {
      active: false,
      timer: 0,
      maxTime: 9.5,
      cooldown: 24,
      knockSoundTimer: 0,
    },
    spawnTimer: 2.5,
    cameraShake: 0,
    yaw: 0,
    pitch: -0.05,
    walkBob: 0,
    toastTimer: 0,
    hoveredTarget: null,
  };
}

// --- INPUT HANDLING ---
const keys = {};
let isPointerLocked = false;
let isMouseDragging = false;

window.addEventListener('keydown', (e) => {
  const code = e.code;
  keys[code] = true;

  if (code === 'KeyE' && state.phase === 'playing') {
    triggerInteraction();
  } else if (code === 'KeyR') {
    if (state.phase === 'playing') {
      openRulesModal();
    } else if (state.phase === 'rules') {
      closeRulesModal();
    }
  } else if (code === 'KeyM') {
    toggleMute();
  } else if (code === 'Escape') {
    if (state.phase === 'rules') {
      closeRulesModal();
    } else if (state.phase === 'playing') {
      openPauseModal();
    } else if (state.phase === 'paused') {
      resumePlaying();
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

document.addEventListener('pointerlockchange', () => {
  isPointerLocked = document.pointerLockElement === world.renderer.domElement;
  if (!isPointerLocked && state.phase === 'playing') {
    openPauseModal();
  }
});

window.addEventListener('mousemove', (e) => {
  if (state.phase !== 'playing') return;
  if (!isPointerLocked && !isMouseDragging) return;
  const sens = 0.0022;
  state.yaw -= e.movementX * sens;
  state.pitch = THREE.MathUtils.clamp(state.pitch - e.movementY * sens, -1.15, 1.05);
});

world.renderer.domElement.addEventListener('mousedown', (e) => {
  if (state.phase !== 'playing') return;
  sound.init();
  if (!isPointerLocked) {
    requestLock();
  }
  if (e.button === 0) {
    triggerInteraction();
  } else if (e.button === 2) {
    isMouseDragging = true;
  }
});

window.addEventListener('mouseup', () => {
  isMouseDragging = false;
});

window.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('resize', () => {
  world.resizePSX();
});

function requestLock() {
  if (world.renderer.domElement.requestPointerLock) {
    try {
      world.renderer.domElement.requestPointerLock();
    } catch {
      // Fallback gracefully if blocked
    }
  }
}

function exitLock() {
  if (document.pointerLockElement && document.exitPointerLock) {
    document.exitPointerLock();
  }
}

// --- UI HELPERS ---
function showToast(message, isError = false, duration = 3.2) {
  toastBox.textContent = message;
  toastBox.classList.toggle('error', isError);
  toastBox.classList.remove('hidden');
  state.toastTimer = duration;
}

function triggerHorrorFlash() {
  flashOverlay.classList.add('horror-flash');
  state.cameraShake = 0.55;
  sound.playHorrorSting();
  setTimeout(() => flashOverlay.classList.remove('horror-flash'), 340);
}

function toggleMute() {
  sound.setMuted(!sound.muted);
  btnToggleMute.textContent = `소리: ${sound.muted ? '꺼짐' : '켜짐'}`;
  showToast(sound.muted ? '사운드 꺼짐' : '사운드 켜짐', false, 1.5);
}

function updateCupHUD() {
  const c = state.cup;
  world.syncHeldCup(c);

  if (!c.hasCup) {
    cupStatusText.textContent = '없음 — 정면 왼쪽에서 컵을 집으세요';
    return;
  }
  const drinkName = c.drink ? DRINKS[c.drink].name : '빈 컵';
  const topNames = c.toppings.map((id) => TOPPINGS[id].name);
  const topPart = topNames.length ? ` + ${topNames.join(', ')}` : '';
  const blendPart = c.drink ? (c.blended ? ' [믹싱 완료]' : ' [미믹싱]') : '';
  cupStatusText.textContent = `${drinkName}${topPart}${blendPart}`;
}

function updateFinanceAndSanityHUD() {
  const cfg = DAYS_CONFIG[state.dayIndex];
  hudDay.textContent = `DAY ${cfg.day} / ${DAYS_CONFIG.length}`;
  hudDayMoney.textContent = `₩${state.dayMoney.toLocaleString()}`;
  hudTargetMoney.textContent = `/ ₩${cfg.targetMoney.toLocaleString()}`;
  hudWallet.textContent = `₩${state.wallet.toLocaleString()}`;

  const s = Math.max(0, Math.min(100, Math.round(state.sanity)));
  hudSanityVal.textContent = `${s}%`;
  hudSanityBar.style.width = `${s}%`;
  hudSanityBar.classList.toggle('warn', s <= 55 && s > 28);
  hudSanityBar.classList.toggle('danger', s <= 28);

  const darkAlpha = 0.72 + ((100 - s) / 100) * 0.25;
  const redGlow = s < 50 ? `inset 0 0 ${Math.round((50 - s) * 2.8)}px rgba(155, 10, 18, 0.58)` : 'none';
  sanityVignette.style.background = `radial-gradient(circle at center, transparent ${34 + s * 0.16}%, rgba(0, 0, 0, ${darkAlpha}) 100%)`;
  sanityVignette.style.boxShadow = redGlow;

  if (sanityScribbles) {
    const scribbleAlpha = s < 65 ? Math.min(0.92, (65 - s) / 55) : 0;
    sanityScribbles.style.opacity = String(scribbleAlpha);
  }
}

function formatShiftClock(elapsedSec, totalSec) {
  const ratio = Math.min(1, elapsedSec / totalSec);
  const totalMinutes = Math.floor(ratio * 360); // 00:00 -> 06:00
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function renderRulesList() {
  const currentDay = DAYS_CONFIG[state.dayIndex].day;
  const unlocked = SHIFT_RULES.filter((r) => r.day <= currentDay);
  rulesListEl.innerHTML = unlocked
    .map(
      (r) => `
      <li>
        <strong>${r.title} (DAY ${r.day})</strong>
        <span>${r.text}</span>
      </li>`
    )
    .join('');
}

function openRulesModal() {
  renderRulesList();
  state.phase = 'rules';
  exitLock();
  rulesModal.classList.remove('hidden');
  pauseModal.classList.add('hidden');
}

function closeRulesModal() {
  rulesModal.classList.add('hidden');
  state.phase = 'playing';
  requestLock();
}

function openPauseModal() {
  state.phase = 'paused';
  exitLock();
  pauseModal.classList.remove('hidden');
}

function resumePlaying() {
  pauseModal.classList.add('hidden');
  rulesModal.classList.add('hidden');
  state.phase = 'playing';
  requestLock();
}

// --- SHIFT LIFECYCLE ---
function startDay(dayIdx) {
  state.dayIndex = dayIdx;
  const cfg = DAYS_CONFIG[dayIdx];
  state.shiftTime = 0;
  state.dayMoney = 0;
  state.cup = { hasCup: false, drink: null, toppings: [], blended: false };
  state.blender = {
    active: false,
    cup: null,
    elapsed: 0,
    duration: Math.max(0.95, 2.6 - state.upgrades.blender * 0.55),
  };
  state.shutterClosed = false;
  state.shutterClosedTimer = 0;
  state.blackout = {
    active: false,
    timer: 0,
    maxTime: 12 + state.upgrades.stabilizer * 3,
    cooldown: 22 + state.upgrades.stabilizer * 12,
  };
  state.windowKnock = {
    active: false,
    timer: 0,
    maxTime: 9.5,
    cooldown: 26,
    knockSoundTimer: 0,
  };
  state.spawnTimer = 2.8;

  // Incense heals sanity slightly at start of each shift
  if (dayIdx > 0 && state.upgrades.incense > 0) {
    state.sanity = Math.min(100, state.sanity + state.upgrades.incense * 10);
  }

  // Lighting upgrade boosts customer face spotlight
  world.refs.windowLight.intensity = 3.6 + state.upgrades.lighting * 2.2;
  world.camera.position.set(0, 1.56, 0.3);
  state.yaw = 0;
  state.pitch = -0.05;

  customerCtrl.clear();
  customerBox.classList.add('hidden');
  hazardBanner.classList.add('hidden');
  blenderPanel.classList.add('hidden');
  world.refs.blenderLiquid.visible = false;
  world.refs.blenderLight.intensity = 0;
  world.refs.knockDecal.material.opacity = 0;
  sound.stopBlender();
  sound.setPowerHum(true);

  titleScreen.classList.add('hidden');
  shopModal.classList.add('hidden');
  endingModal.classList.add('hidden');
  pauseModal.classList.add('hidden');
  rulesModal.classList.add('hidden');
  hudEl.classList.remove('hidden');

  state.phase = 'playing';
  updateCupHUD();
  updateFinanceAndSanityHUD();
  showToast(`DAY ${cfg.day}: ${cfg.subtitle} (R키로 수칙 확인)`, false, 4.2);
  requestLock();
}

function finishShift() {
  sound.stopBlender();
  customerCtrl.clear();
  exitLock();

  const cfg = DAYS_CONFIG[state.dayIndex];
  const passedQuota = state.dayMoney >= cfg.targetMoney;

  // Fail quota check (debt foreclosed if can't even cover shortfall from wallet)
  if (!passedQuota) {
    const shortfall = cfg.targetMoney - state.dayMoney;
    if (state.wallet >= shortfall) {
      state.wallet -= shortfall;
      showToast(`목표 미달성 차액 ₩${shortfall.toLocaleString()}을 보유 자금에서 충당했습니다.`, true, 4.5);
    } else {
      triggerEnding(
        'CONTRACT TERMINATED',
        '엔딩 D — 계약 위반 (채무 불이행)',
        `DAY ${cfg.day} 목표 매출(₩${cfg.targetMoney.toLocaleString()})을 채우지 못했습니다. 새벽 6시가 되자 철문이 밖에서 잠겼고, 점장의 서늘한 목소리가 인터폰에서 흘러나옵니다. "빚은 몸으로 갚아야지."`
      );
      return;
    }
  }

  // Final day completed!
  if (state.dayIndex >= DAYS_CONFIG.length - 1) {
    if (state.sanity >= 50) {
      triggerEnding(
        'TRUE SURVIVAL ENDING',
        '엔딩 A — 무사 퇴직',
        '새벽 6시. 짙던 안개가 마침내 걷히며 4번 국도에 붉은 아침 해가 떠오릅니다. 당신은 모든 수칙을 지켜내며 5일간의 계약을 완수했고, 카운터 열쇠를 내려놓은 채 부스 밖으로 걸어 나갑니다.'
      );
    } else {
      triggerEnding(
        'UNCANNY ASSIMILATION ENDING',
        '엔딩 B — 새로운 심야 점장',
        '5일간의 목표 매출은 모두 채웠습니다. 하지만 거울 속 당신의 눈동자가 더 이상 깜박이지 않습니다. 창밖의 기괴한 손님들이 이제는 평범한 단골처럼 보이기 시작했고, 당신은 스스로 6일차 형광등 스위치를 올립니다.'
      );
    }
    return;
  }

  // Open Shop for next day
  openShopModal(cfg, passedQuota);
}

function openShopModal(cfg, passedQuota) {
  state.phase = 'shop';
  hudEl.classList.add('hidden');
  shopModal.classList.remove('hidden');

  if (sanityScribbles) {
    sanityScribbles.style.opacity = '0';
  }
  shopDayBadge.textContent = `DAY ${cfg.day} 마감 — 06:00`;
  shopWallet.textContent = `₩${state.wallet.toLocaleString()}`;
  shopSummary.innerHTML = `
    <div>금일 매출: <strong>₩${state.dayMoney.toLocaleString()}</strong> / 목표 ₩${cfg.targetMoney.toLocaleString()} (${passedQuota ? '달성 완료' : '보유 자금으로 차액 보전'})</div>
    <div>현재 정신력: <strong>${Math.round(state.sanity)}%</strong></div>
  `;

  const nextDayNum = DAYS_CONFIG[state.dayIndex + 1].day;
  const newlyUnlocked = SHIFT_RULES.filter((r) => r.day === nextDayNum);
  if (newlyUnlocked.length > 0) {
    shopNewRule.classList.remove('hidden');
    shopNewRule.innerHTML = `<strong>[다음 날 DAY ${nextDayNum} 신규 수칙 예고]</strong><br/>${newlyUnlocked
      .map((r) => `• ${r.title}: ${r.text}`)
      .join('<br/>')}`;
  } else {
    shopNewRule.classList.add('hidden');
  }

  renderUpgradeCards();
}

function renderUpgradeCards() {
  shopWallet.textContent = `₩${state.wallet.toLocaleString()}`;
  upgradeGrid.innerHTML = '';

  UPGRADES.forEach((u) => {
    const lvl = state.upgrades[u.id] || 0;
    const cost = getUpgradeCost(u.id, lvl);
    const card = document.createElement('div');
    card.className = 'upgrade-card';
    card.innerHTML = `
      <div>
        <div class="upgrade-meta">
          <span>Lv.${lvl} / ${u.maxLevel}</span>
          <span>${cost !== null ? `₩${cost.toLocaleString()}` : 'MAX'}</span>
        </div>
        <h4>${u.name}</h4>
        <p>${u.desc}</p>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'btn-buy';
    if (cost === null) {
      btn.textContent = '최대 강화 완료';
      btn.disabled = true;
    } else {
      btn.textContent = `구매하기 (₩${cost.toLocaleString()})`;
      btn.disabled = state.wallet < cost;
      btn.addEventListener('click', () => {
        if (state.wallet < cost) return;
        state.wallet -= cost;
        state.upgrades[u.id] = lvl + 1;
        sound.playCash();
        renderUpgradeCards();
      });
    }
    card.appendChild(btn);
    upgradeGrid.appendChild(card);
  });
}

function triggerEnding(badge, title, desc) {
  state.phase = 'ending';
  sound.stopBlender();
  customerCtrl.clear();
  exitLock();

  hudEl.classList.add('hidden');
  if (sanityScribbles) {
    sanityScribbles.style.opacity = '0';
  }
  shopModal.classList.add('hidden');
  pauseModal.classList.add('hidden');
  rulesModal.classList.add('hidden');
  endingModal.classList.remove('hidden');

  endingBadge.textContent = badge;
  endingTitle.textContent = title;
  endingDesc.textContent = desc;
  endingStats.innerHTML = `
    도달 일차: <strong>DAY ${DAYS_CONFIG[state.dayIndex].day}</strong><br/>
    총 서빙 음료: <strong>${state.totalServed}잔</strong><br/>
    누적 수익: <strong>₩${state.totalEarned.toLocaleString()}</strong><br/>
    최종 정신력: <strong>${Math.max(0, Math.round(state.sanity))}%</strong>
  `;
}

// --- PLAYER INTERACTIONS ---
function triggerInteraction() {
  const target = state.hoveredTarget;
  if (!target) return;

  const { action, drinkId, toppingId } = target.userData;

  if (action === 'take_cup') {
    if (state.cup.hasCup) {
      showToast('이미 컵을 들고 있습니다. 버리려면 우측 폐기통을 사용하세요.', true, 2.2);
      return;
    }
    if (state.blender.active) {
      showToast('블렌더가 음료를 섞는 중입니다.', false, 1.8);
      return;
    }
    state.cup = { hasCup: true, drink: null, toppings: [], blended: false };
    sound.playClick();
    updateCupHUD();
    return;
  }

  if (action === 'pour_drink') {
    if (!state.cup.hasCup) {
      showToast('먼저 정면 왼쪽에서 새 컵을 집어주세요!', true, 2.2);
      return;
    }
    if (state.cup.blended) {
      showToast('이미 믹싱된 음료입니다. 새로 만들려면 폐기통에 버리세요.', true, 2.2);
      return;
    }
    state.cup.drink = drinkId;
    sound.playPour();
    updateCupHUD();
    showToast(`${DRINKS[drinkId].name} 원액을 따랐습니다.`, false, 1.6);
    return;
  }

  if (action === 'add_topping') {
    if (!state.cup.hasCup) {
      showToast('먼저 새 컵을 집어주세요!', true, 2.0);
      return;
    }
    if (state.cup.toppings.includes(toppingId)) {
      showToast(`이미 ${TOPPINGS[toppingId].name}이(가) 들어있습니다.`, false, 1.5);
      return;
    }
    state.cup.toppings.push(toppingId);
    sound.playTopping(toppingId);
    updateCupHUD();
    showToast(`${TOPPINGS[toppingId].name}을(를) 추가했습니다.`, false, 1.5);
    return;
  }

  if (action === 'use_blender') {
    if (state.blackout.active) {
      showToast('정전 상태입니다! 뒤편 차단기를 먼저 올리세요!', true, 2.5);
      return;
    }
    if (state.blender.active) {
      showToast('블렌더가 돌아가는 중입니다. 잠시만 기다리세요...', false, 1.5);
      return;
    }
    if (!state.cup.hasCup || !state.cup.drink) {
      showToast('원액이 담긴 컵을 들고 블렌더를 사용하세요!', true, 2.2);
      return;
    }
    if (state.cup.blended) {
      showToast('이미 믹싱이 완료된 음료입니다. 정면 트레이에 서빙하세요!', false, 2.0);
      return;
    }

    // Place cup in blender
    state.blender.active = true;
    state.blender.cup = { ...state.cup, toppings: [...state.cup.toppings] };
    state.blender.elapsed = 0;
    state.cup = { hasCup: false, drink: null, toppings: [], blended: false };

    world.refs.blenderLiquid.visible = true;
    world.refs.blenderLiquid.material.color.setHex(DRINKS[state.blender.cup.drink].color);
    world.refs.blenderLight.intensity = 2.0;
    blenderPanel.classList.remove('hidden');
    blenderBar.style.width = '0%';

    sound.startBlender(state.upgrades.blender);
    updateCupHUD();
    showToast('블렌더 작동 시작! 소음이 큽니다...', false, 1.8);
    return;
  }

  if (action === 'serve_drink') {
    if (state.shutterClosed) {
      showToast('셔터가 닫혀 있습니다! 셔터를 먼저 올려주세요.', true, 2.0);
      return;
    }
    if (customerCtrl.state !== 'waiting' || !customerCtrl.data) {
      showToast('현재 창문 앞에 기다리는 손님이 없습니다.', false, 1.8);
      return;
    }
    if (!state.cup.hasCup) {
      showToast('서빙할 음료를 들고 있지 않습니다.', true, 2.0);
      return;
    }

    const result = evaluateServedCup(customerCtrl.data, state.cup, state.upgrades);
    state.cup = { hasCup: false, drink: null, toppings: [], blended: false };
    updateCupHUD();

    state.dayMoney += result.money;
    state.wallet += result.money;
    state.totalEarned += result.money;
    state.sanity = Math.max(0, Math.min(100, state.sanity + result.sanityDelta));
    if (result.ok) state.totalServed += 1;

    if (result.horrorPenalty) {
      triggerHorrorFlash();
      customerCtrl.dismiss(true);
    } else {
      if (result.ok) sound.playCash();
      else sound.playClick();
      customerCtrl.dismiss(false);
    }

    customerBox.classList.add('hidden');
    showToast(result.message, !result.ok, 4.0);
    updateFinanceAndSanityHUD();

    if (state.sanity <= 0) {
      triggerEnding(
        'SANITY DEPLETED',
        '엔딩 C — 안개 속으로 (정신 붕괴)',
        '정신력이 완전히 무너졌습니다. 천장 형광등이 꺼진 어둠 속에서 창문 너머를 바라보자, 당신과 똑같은 얼굴이 기괴하게 웃으며 주문을 기다리고 있습니다.'
      );
    }
    return;
  }

  if (action === 'trash_cup') {
    if (!state.cup.hasCup) {
      showToast('버릴 컵이 없습니다.', false, 1.5);
      return;
    }
    state.cup = { hasCup: false, drink: null, toppings: [], blended: false };
    sound.playTrash();
    updateCupHUD();
    showToast('음료를 폐기했습니다.', false, 1.6);
    return;
  }

  if (action === 'toggle_shutter') {
    state.shutterClosed = !state.shutterClosed;
    state.shutterClosedTimer = 0;
    sound.playShutter();
    showToast(state.shutterClosed ? '보안 셔터를 내렸습니다.' : '보안 셔터를 올렸습니다.', false, 1.6);
    return;
  }

  if (action === 'fix_breaker') {
    if (!state.blackout.active) {
      showToast('전력이 정상 공급 중입니다.', false, 1.6);
      return;
    }
    state.blackout.active = false;
    state.blackout.timer = 0;
    state.blackout.cooldown = 24 + Math.random() * 14 + state.upgrades.stabilizer * 12;
    sound.playBreaker(true);
    if (state.blender.active) {
      sound.startBlender(state.upgrades.blender);
    }
    showToast('전원 복구 완료! 형광등이 다시 켜집니다.', false, 2.5);
    return;
  }

  if (action === 'open_rules') {
    sound.playClick();
    openRulesModal();
  }
}

// --- MAIN LOOP ---
const clock = new THREE.Clock();
const moveForward = new THREE.Vector3();
const moveRight = new THREE.Vector3();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');

function updateMovement(dt) {
  let fwd = 0;
  let right = 0;
  if (keys.KeyW || keys.ArrowUp) fwd += 1;
  if (keys.KeyS || keys.ArrowDown) fwd -= 1;
  if (keys.KeyD || keys.ArrowRight) right += 1;
  if (keys.KeyA || keys.ArrowLeft) right -= 1;

  const speed = 2.25;
  if (fwd !== 0 || right !== 0) {
    moveForward.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
    moveRight.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw));

    const moveVec = new THREE.Vector3()
      .addScaledVector(moveForward, fwd)
      .addScaledVector(moveRight, right)
      .normalize()
      .multiplyScalar(speed * dt);

    world.camera.position.x = THREE.MathUtils.clamp(world.camera.position.x + moveVec.x, -0.92, 1.05);
    world.camera.position.z = THREE.MathUtils.clamp(world.camera.position.z + moveVec.z, -0.68, 1.08);
    state.walkBob += dt * 9.5;
  } else {
    state.walkBob = THREE.MathUtils.lerp(state.walkBob, 0, dt * 6);
  }

  // Camera shake & subtle low-sanity sway
  let shakeX = 0;
  let shakeY = 0;
  if (state.cameraShake > 0) {
    state.cameraShake = Math.max(0, state.cameraShake - dt * 1.4);
    shakeX = (Math.random() - 0.5) * 0.08 * state.cameraShake;
    shakeY = (Math.random() - 0.5) * 0.08 * state.cameraShake;
  }

  const lowSanityRoll = state.sanity < 45 ? Math.sin(performance.now() * 0.002) * ((45 - state.sanity) / 900) : 0;

  world.camera.position.y = 1.56 + Math.sin(state.walkBob) * 0.025 + shakeY;
  euler.set(state.pitch + shakeY * 0.6, state.yaw + shakeX, lowSanityRoll);
  world.camera.quaternion.setFromEuler(euler);

  // Subtle held cup bob
  world.refs.handCupGroup.position.y = -0.29 + Math.sin(state.walkBob) * 0.012;
  world.refs.handCupGroup.position.x = 0.32 + Math.cos(state.walkBob * 0.5) * 0.008;
}

function updateRaycast() {
  raycaster.setFromCamera(centerScreen, world.camera);
  raycaster.far = 3.1;
  const hits = raycaster.intersectObjects(world.interactables, false);

  if (hits.length > 0) {
    const obj = hits[0].object;
    state.hoveredTarget = obj;
    crosshair.classList.add('active');
    interactPrompt.textContent = `[클릭 / E] ${obj.userData.label}`;
    interactPrompt.classList.remove('hidden');
  } else {
    state.hoveredTarget = null;
    crosshair.classList.remove('active');
    interactPrompt.classList.add('hidden');
  }
}

function updateGameplay(dt, nowMs) {
  const cfg = DAYS_CONFIG[state.dayIndex];
  const sanityMitigation = 1 - state.upgrades.incense * 0.22;

  // Shift Clock
  state.shiftTime += dt;
  hudClock.textContent = formatShiftClock(state.shiftTime, cfg.shiftDurationSec);
  if (state.shiftTime >= cfg.shiftDurationSec) {
    finishShift();
    return;
  }

  // Toast fadeout
  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) {
      toastBox.classList.add('hidden');
    }
  }

  // Blender Update (pauses during blackout)
  if (state.blender.active && !state.blackout.active) {
    state.blender.elapsed += dt;
    const pct = Math.min(1, state.blender.elapsed / state.blender.duration);
    blenderBar.style.width = `${Math.round(pct * 100)}%`;

    // Vibrate blender & flicker light
    world.refs.blenderGroup.position.x = -1.52 + (Math.random() - 0.5) * 0.015;
    world.refs.blenderLiquid.rotation.y += dt * 18;

    if (pct >= 1) {
      state.blender.active = false;
      world.refs.blenderGroup.position.x = -1.52;
      world.refs.blenderLiquid.visible = false;
      world.refs.blenderLight.intensity = 0;
      blenderPanel.classList.add('hidden');
      sound.stopBlender();
      sound.playBell();

      // Return completed cup directly into player's hand
      state.cup = {
        ...state.blender.cup,
        blended: true,
      };
      state.blender.cup = null;
      updateCupHUD();
      showToast('음료 믹싱 완료! 정면 트레이에 서빙하세요.', false, 2.2);
    }
  }

  // Shutter Animation & Defense Logic
  const targetShutterY = state.shutterClosed ? 1.62 : 2.95;
  world.refs.shutterMesh.position.y = THREE.MathUtils.lerp(
    world.refs.shutterMesh.position.y,
    targetShutterY,
    dt * 8
  );
  world.refs.leverHandle.rotation.x = THREE.MathUtils.lerp(
    world.refs.leverHandle.rotation.x,
    state.shutterClosed ? -Math.PI * 0.25 : Math.PI * 0.25,
    dt * 10
  );

  if (state.shutterClosed) {
    state.shutterClosedTimer += dt;

    // Defend against Window Knock after 2.6 seconds closed
    if (state.windowKnock.active && state.shutterClosedTimer >= 2.6) {
      state.windowKnock.active = false;
      state.windowKnock.timer = 0;
      state.windowKnock.cooldown = 24 + Math.random() * 14;
      world.refs.knockDecal.material.opacity = 0;
      showToast('유리창 밖의 무언가가 물러갔습니다! 셔터를 올리셔도 됩니다.', false, 3.0);
    }

    // Rule #4: Chase away Three-Eyes / Wide-Grin customer with Shutter!
    if (
      customerCtrl.state === 'waiting' &&
      customerCtrl.data &&
      customerCtrl.data.type === 'threeeyes' &&
      state.shutterClosedTimer >= 2.3
    ) {
      const reward = Math.round(7000 * (1 + state.upgrades.syrup * 0.25));
      state.dayMoney += reward;
      state.wallet += reward;
      state.totalEarned += reward;
      state.totalServed += 1;
      state.sanity = Math.min(100, state.sanity + 3);
      customerCtrl.dismiss(false);
      customerBox.classList.add('hidden');
      sound.playCash();
      updateFinanceAndSanityHUD();
      showToast(`수칙 #4 완벽 대처! 셔터 너머로 쫓아냈습니다. (위험 수당 +₩${reward.toLocaleString()})`, false, 3.6);
    }
  }

  // Blackout Hazard (Day 2+)
  if (cfg.blackoutEnabled) {
    if (!state.blackout.active) {
      state.blackout.cooldown -= dt;
      if (state.blackout.cooldown <= 0) {
        state.blackout.active = true;
        state.blackout.timer = state.blackout.maxTime;
        sound.playBreaker(false);
        if (state.blender.active) {
          sound.stopBlender();
        }
        showToast('정전 발생! 뒤편 벽의 [차단기]를 즉시 올리세요!', true, 3.5);
      }
    } else {
      state.blackout.timer -= dt;
      if (state.blackout.timer <= 0) {
        state.blackout.active = false;
        state.blackout.cooldown = 26 + state.upgrades.stabilizer * 10;
        state.sanity = Math.max(0, state.sanity - Math.round(24 * sanityMitigation));
        triggerHorrorFlash();
        sound.playBreaker(true);
        updateFinanceAndSanityHUD();
        showToast('어둠 속에서 무언가가 목덜미를 스치고 지나갔습니다...', true, 4.0);
      }
    }
  }

  // Window Knock Hazard (Day 3+)
  if (cfg.knockEnabled) {
    if (!state.windowKnock.active) {
      state.windowKnock.cooldown -= dt;
      if (state.windowKnock.cooldown <= 0 && !state.shutterClosed) {
        state.windowKnock.active = true;
        state.windowKnock.timer = state.windowKnock.maxTime;
        state.windowKnock.knockSoundTimer = 0;
        sound.playKnock();
        showToast('창문 밖에서 격렬한 노크 소리가 들립니다! 셔터를 3초간 내리세요!', true, 3.6);
      }
    } else {
      state.windowKnock.timer -= dt;
      state.windowKnock.knockSoundTimer += dt;
      world.refs.knockDecal.material.opacity = 0.55 + Math.sin(nowMs * 0.015) * 0.3;

      if (state.windowKnock.knockSoundTimer >= 2.2) {
        state.windowKnock.knockSoundTimer = 0;
        sound.playKnock();
      }
      if (state.windowKnock.timer <= 0) {
        state.windowKnock.active = false;
        state.windowKnock.cooldown = 25 + Math.random() * 12;
        world.refs.knockDecal.material.opacity = 0;
        state.sanity = Math.max(0, state.sanity - Math.round(22 * sanityMitigation));
        triggerHorrorFlash();
        updateFinanceAndSanityHUD();
        showToast('유리창에 금이 가는 소리와 함께 차가운 숨결이 스며들었습니다...', true, 4.0);
      }
    }
  }

  // Hazard Banner UI
  const hazards = [];
  if (state.blackout.active) {
    hazards.push(`⚠ 정전 발생! 뒤편 차단기 복구까지 ${Math.ceil(state.blackout.timer)}초`);
  }
  if (state.windowKnock.active) {
    if (state.shutterClosed) {
      hazards.push(`🛡 셔터 방어 유지 중... (${Math.max(0, (2.6 - state.shutterClosedTimer)).toFixed(1)}초)`);
    } else {
      hazards.push(`⚠ 창문 노크 감지! 우측 셔터를 내리세요 (${Math.ceil(state.windowKnock.timer)}초)`);
    }
  }
  if (hazards.length > 0) {
    hazardBanner.textContent = hazards.join('  |  ');
    hazardBanner.classList.remove('hidden');
  } else {
    hazardBanner.classList.add('hidden');
  }

  // Customer Spawning & Patience
  if (customerCtrl.state === 'none') {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && !state.shutterClosed) {
      const order = generateCustomerOrder(state.dayIndex);
      customerCtrl.spawn(order);
      sound.playCustomerArrive(order.type !== 'normal');
      const [minSp, maxSp] = cfg.spawnInterval;
      state.spawnTimer = minSp + Math.random() * (maxSp - minSp);
    }
  } else if (customerCtrl.state === 'waiting' && customerCtrl.data) {
    const cust = customerCtrl.data;
    if (!state.shutterClosed) {
      customerBox.classList.remove('hidden');
      customerDialogue.textContent = cust.dialogue;
    } else {
      customerBox.classList.add('hidden');
    }

    if (!(state.windowKnock.active && state.shutterClosed && cust.type !== 'threeeyes')) {
      cust.patience -= dt;
    }
    customerPatienceBar.style.width = `${Math.max(0, (cust.patience / cust.patienceMax) * 100)}%`;

    if (cust.patience <= 0) {
      customerBox.classList.add('hidden');
      if (cust.type === 'threeeyes') {
        state.sanity = Math.max(0, state.sanity - Math.round(20 * sanityMitigation));
        triggerHorrorFlash();
        customerCtrl.dismiss(true);
        showToast('세 개의 눈을 가진 존재를 쫓아내지 못했습니다! 유리에 얼굴을 들이밀었습니다.', true, 4.0);
      } else {
        state.sanity = Math.max(0, state.sanity - 5);
        customerCtrl.dismiss(false);
        showToast('손님이 너무 오래 기다리다 화를 내며 떠났습니다.', true, 3.0);
      }
      updateFinanceAndSanityHUD();
    }
  }

  customerCtrl.update(dt, world.camera.position);

  // Lighting & Atmosphere Flicker
  const refs = world.refs;
  if (state.blackout.active) {
    refs.mainLight.intensity = 0;
    refs.tubeMesh.material.color.setHex(0x141819);
    refs.windowLight.intensity = 0.25;
    refs.emergencyLight.intensity = 1.6 + Math.sin(nowMs * 0.01) * 1.1;
    const blinkRed = Math.sin(nowMs * 0.015) > 0;
    refs.breakerLedMat.color.setHex(blinkRed ? 0xff2233 : 0x330508);
    refs.breakerLight.color.setHex(0xff2233);
    refs.breakerLight.intensity = blinkRed ? 2.4 : 0.3;
    refs.breakerSwitch.position.y = -0.05;
  } else {
    const flicker =
      Math.random() > (state.blender.active ? 0.86 : 0.985)
        ? 0.45 + Math.random() * 0.4
        : 1.0;
    refs.mainLight.intensity = 3.8 * flicker;
    refs.tubeMesh.material.color.setHex(flicker < 0.8 ? 0x708b85 : 0xdff7f0);
    refs.windowLight.intensity = (3.6 + state.upgrades.lighting * 2.2) * (0.9 + flicker * 0.1);
    refs.emergencyLight.intensity = 0;
    refs.breakerLedMat.color.setHex(0x32f588);
    refs.breakerLight.color.setHex(0x32f588);
    refs.breakerLight.intensity = 0.8;
    refs.breakerSwitch.position.y = 0.05;
  }

  // Distant streetlamp eerie flicker
  refs.streetLight.intensity = Math.random() > 0.97 ? 2.5 : 6.4;

  // Low sanity heartbeat audio
  sound.tickHeartbeat(nowMs, state.sanity);

  if (state.sanity <= 0 && state.phase === 'playing') {
    triggerEnding(
      'SANITY DEPLETED',
      '엔딩 C — 안개 속으로 (정신 붕괴)',
      '정신력이 완전히 무너졌습니다. 천장 형광등이 꺼진 어둠 속에서 창문 너머를 바라보자, 당신과 똑같은 얼굴이 기괴하게 웃으며 주문을 기다리고 있습니다.'
    );
  }
}

function animate(nowMs) {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (state.phase === 'playing') {
    updateMovement(dt);
    updateRaycast();
    updateGameplay(dt, nowMs);
  } else if (state.phase === 'title') {
    // Slow atmospheric idle camera sway on title screen
    const t = nowMs * 0.00035;
    world.camera.position.set(Math.sin(t) * 0.22, 1.56, 0.35);
    world.camera.lookAt(0, 1.48, -2.5);
  }

  world.renderer.render(world.scene, world.camera);
}

// --- BUTTON HOOKS ---
btnStart.addEventListener('click', () => {
  sound.init();
  state = createInitialState();
  startDay(0);
});

btnCloseRules.addEventListener('click', closeRulesModal);
btnResume.addEventListener('click', resumePlaying);
btnPauseRules.addEventListener('click', openRulesModal);
btnToggleMute.addEventListener('click', toggleMute);

btnRestartPause.addEventListener('click', () => {
  sound.init();
  state = createInitialState();
  startDay(0);
});

btnNextDay.addEventListener('click', () => {
  sound.init();
  startDay(state.dayIndex + 1);
});

btnPlayAgain.addEventListener('click', () => {
  sound.init();
  state = createInitialState();
  startDay(0);
});

// Start render loop
requestAnimationFrame(animate);
