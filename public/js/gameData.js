export const DRINKS = {
  orange: {
    id: 'orange',
    name: '네온 오렌지',
    color: 0xff7b1c,
    cssColor: '#ff7b1c',
    price: 5500,
    desc: '탁하고 형광빛이 감도는 감귤 주스',
  },
  ink: {
    id: 'ink',
    name: '블랙베리 잉크',
    color: 0x3a1866,
    cssColor: '#6c38b5',
    price: 6500,
    desc: '잉크처럼 점성이 짙은 심야 베리 원액',
  },
  matcha: {
    id: 'matcha',
    name: '이끼 말차',
    color: 0x447a38,
    cssColor: '#569c47',
    price: 6000,
    desc: '비 온 뒤 흙냄새가 감도는 쌉쌀한 녹차',
  },
  crimson: {
    id: 'crimson',
    name: '석류 시럽',
    color: 0xa60c1d,
    cssColor: '#d91c32',
    price: 7500,
    desc: '피처럼 붉고 진한 금지된 인기 원액',
  },
};

export const TOPPINGS = {
  ice: {
    id: 'ice',
    name: '얼음',
    color: 0xa8ecff,
    cssColor: '#8ee6ff',
    price: 1000,
  },
  pearls: {
    id: 'pearls',
    name: '타피오카 펄',
    color: 0x16141c,
    cssColor: '#8d869c',
    price: 1500,
  },
  salt: {
    id: 'salt',
    name: '정화 소금',
    color: 0xf4f0e0,
    cssColor: '#f4f0e0',
    price: 0,
  },
};

export const SHIFT_RULES = [
  {
    day: 1,
    id: 'faceless_crimson',
    title: '수칙 #1 — 얼굴 없는 손님',
    text: '눈·코·입이 없는 손님에게는 절대 [석류 시럽]을 주지 마라. 석류를 주문하더라도 반드시 [이끼 말차]로 바꿔 건네라.',
  },
  {
    day: 2,
    id: 'unblinking_salt',
    title: '수칙 #2 — 깜박이지 않는 눈',
    text: '단 한 번도 눈을 깜박이지 않고 너를 노려보는 손님의 음료에는, 주문에 없더라도 [정화 소금]을 반드시 한 꼬집 넣어라.',
  },
  {
    day: 2,
    id: 'blackout_breaker',
    title: '수칙 #2-B — 심야 정전',
    text: '형광등이 나가면 뒤돌아 후면 벽의 [차단기]를 12초 안에 올려라. 어둠을 방치하면 무언가가 카운터 안으로 들어온다.',
  },
  {
    day: 3,
    id: 'necktilter_ice',
    title: '수칙 #3 — 기형적으로 꺾인 목',
    text: '목이 비정상적으로 길고 옆으로 꺾여 있는 손님이 [얼음]을 요구하면 절대 넣지 말고, 대신 [타피오카 펄]을 넣어라.',
  },
  {
    day: 3,
    id: 'window_knock',
    title: '수칙 #3-B — 유리창 노크',
    text: '창문 너머 어둠에서 누군가 유리를 두드리면 즉시 우측의 [셔터 레버]를 내려 3초간 닫아두어라.',
  },
  {
    day: 4,
    id: 'threeeyes_shutter',
    title: '수칙 #4 — 세 개의 눈 / 찢어진 미소',
    text: '이마에 세 번째 눈이 있거나 입이 찢어진 손님은 고객이 아니다. 음료를 주지 말고 [셔터]를 내려 쫓아내라.',
  },
];

export const DAYS_CONFIG = [
  {
    day: 1,
    targetMoney: 24000,
    shiftDurationSec: 135,
    spawnInterval: [6, 9],
    anomalyChance: 0.35,
    anomalies: ['faceless'],
    blackoutEnabled: false,
    knockEnabled: false,
    subtitle: '첫 야간 근무 — 수칙 #1 숙지 필수',
  },
  {
    day: 2,
    targetMoney: 36000,
    shiftDurationSec: 150,
    spawnInterval: [5.5, 8.5],
    anomalyChance: 0.45,
    anomalies: ['faceless', 'unblinking'],
    blackoutEnabled: true,
    knockEnabled: false,
    subtitle: '정전 시작 & 수칙 #2 해금',
  },
  {
    day: 3,
    targetMoney: 50000,
    shiftDurationSec: 165,
    spawnInterval: [5, 8],
    anomalyChance: 0.55,
    anomalies: ['faceless', 'unblinking', 'necktilter'],
    blackoutEnabled: true,
    knockEnabled: true,
    subtitle: '창문 노크 발생 & 수칙 #3 해금',
  },
  {
    day: 4,
    targetMoney: 68000,
    shiftDurationSec: 175,
    spawnInterval: [4.5, 7.5],
    anomalyChance: 0.62,
    anomalies: ['faceless', 'unblinking', 'necktilter', 'threeeyes'],
    blackoutEnabled: true,
    knockEnabled: true,
    subtitle: '수칙 #4 해금 — 셔터 퇴치 필요',
  },
  {
    day: 5,
    targetMoney: 88000,
    shiftDurationSec: 190,
    spawnInterval: [4, 6.8],
    anomalyChance: 0.72,
    anomalies: ['faceless', 'unblinking', 'necktilter', 'threeeyes'],
    blackoutEnabled: true,
    knockEnabled: true,
    subtitle: '마지막 심야 교대 — 모든 존재가 깨어난다',
  },
];

export const UPGRADES = [
  {
    id: 'blender',
    name: '고속 저소음 블렌더',
    desc: '블렌딩 시간이 크게 단축됩니다. (2.6초 → 1.7초 → 1.0초)',
    baseCost: 16000,
    costStep: 14000,
    maxLevel: 3,
  },
  {
    id: 'syrup',
    name: '프리미엄 원액 라인',
    desc: '모든 음료 판매 수익과 팁이 레벨당 +25% 증가합니다.',
    baseCost: 20000,
    costStep: 18000,
    maxLevel: 3,
  },
  {
    id: 'stabilizer',
    name: '전압 안정기',
    desc: '정전 발생 빈도가 낮아지고 복구 제한 시간이 늘어납니다.',
    baseCost: 18000,
    costStep: 15000,
    maxLevel: 3,
  },
  {
    id: 'incense',
    name: '정화 향초',
    desc: '교대 시작 시 정신력 회복 + 이상체 정신 피해 25% 경감.',
    baseCost: 22000,
    costStep: 18000,
    maxLevel: 3,
  },
  {
    id: 'lighting',
    name: '고출력 창문 조명',
    desc: '창밖 손님의 얼굴과 표정을 더 또렷하게 비춥니다.',
    baseCost: 14000,
    costStep: 14000,
    maxLevel: 2,
  },
];

export function getUpgradeCost(upgradeId, currentLevel) {
  const u = UPGRADES.find((item) => item.id === upgradeId);
  if (!u || currentLevel >= u.maxLevel) return null;
  return u.baseCost + u.costStep * currentLevel;
}

const NORMAL_LINES = [
  (d, t) => `안녕하세요. ${d}${t} 한 잔 주세요. 오늘 밤 안개가 유독 짙네요.`,
  (d, t) => `늦게까지 열어주셔서 감사합니다. ${d}${t} 부탁해요.`,
  (d, t) => `퇴근길에 들렀어요. ${d}${t} 잘 섞어서 주세요.`,
  (d, t) => `잠 좀 깨려고 왔습니다. ${d}${t} 한 잔 가능할까요?`,
];

const ANOMALY_LINES = {
  faceless: [
    (d, t) => `......${d}${t}...... 붉은... 달콤한...`,
    (d, t) => `(목소리가 유리창 안쪽에서 울린다) ${d}${t}. 지금.`,
  ],
  unblinking: [
    (d, t) => `날 보고 있네. ${d}${t} 줘. 눈 떼지 말고.`,
    (d, t) => `${d}${t}. 맛있겠네. 네 손가락도.`,
  ],
  necktilter: [
    (d, t) => `차갑게... 차갑게... ${d}${t}... 목이... 꺾일 것 같아...`,
    (d, t) => `우두둑... ${d}${t} 한 잔... 아니 한 잔...`,
  ],
  threeeyes: [
    (d, t) => `히히히... 여기 직원 새로 바뀌었네? ${d}${t} 줘, 어서 열어봐.`,
    (d, t) => `문 좀 열어줄래? ${d}${t} 마시고 싶어... 아주 가까이서.`,
  ],
};

function formatToppingOrder(toppings) {
  if (!toppings.length) return '';
  const names = toppings.map((id) => TOPPINGS[id].name);
  return ` (${names.join(' + ')} 추가)`;
}

export function generateCustomerOrder(dayIndex) {
  const cfg = DAYS_CONFIG[Math.min(dayIndex, DAYS_CONFIG.length - 1)];
  const isAnomaly = Math.random() < cfg.anomalyChance;
  let type = 'normal';

  if (isAnomaly) {
    type = cfg.anomalies[Math.floor(Math.random() * cfg.anomalies.length)];
  }

  const drinkKeys = Object.keys(DRINKS);
  let requestedDrink = drinkKeys[Math.floor(Math.random() * drinkKeys.length)];
  const requestedToppings = [];

  // Force interesting rule-triggering orders for anomalies so gameplay feels intentional
  if (type === 'faceless') {
    requestedDrink = Math.random() < 0.8 ? 'crimson' : requestedDrink;
    if (Math.random() < 0.5) requestedToppings.push('ice');
  } else if (type === 'necktilter') {
    requestedToppings.push('ice');
  } else if (type === 'unblinking') {
    if (Math.random() < 0.55) {
      requestedToppings.push(Math.random() < 0.5 ? 'ice' : 'pearls');
    }
  } else if (type === 'threeeyes') {
    requestedDrink = 'crimson';
    requestedToppings.push('pearls');
  } else {
    // Normal customer
    const roll = Math.random();
    if (roll < 0.4) requestedToppings.push('ice');
    else if (roll < 0.72) requestedToppings.push('pearls');
    else if (roll < 0.86) requestedToppings.push('ice', 'pearls');
  }

  const drinkName = DRINKS[requestedDrink].name;
  const topStr = formatToppingOrder(requestedToppings);
  const templates = type === 'normal' ? NORMAL_LINES : ANOMALY_LINES[type];
  const dialogue = templates[Math.floor(Math.random() * templates.length)](drinkName, topStr);

  // Subtle visual palette for coat/skin
  const coats = [0x1c222b, 0x2a1f24, 0x1e2b24, 0x2b2820, 0x181b22];
  const skins = [0xd8c3b2, 0xcab4a2, 0xbfa997, 0xd4c8bc];

  return {
    id: Math.random().toString(36).slice(2, 9),
    type,
    requestedDrink,
    requestedToppings,
    dialogue,
    patienceMax: type === 'threeeyes' ? 24 : 38,
    patience: type === 'threeeyes' ? 24 : 38,
    coatColor: coats[Math.floor(Math.random() * coats.length)],
    skinColor: type === 'normal' ? skins[Math.floor(Math.random() * skins.length)] : 0xdad5cc,
    heightScale: 0.94 + Math.random() * 0.14,
  };
}

export function evaluateServedCup(customer, cup, upgrades) {
  const priceMult = 1 + (upgrades.syrup || 0) * 0.25;
  const sanityMitigation = 1 - (upgrades.incense || 0) * 0.22;

  if (!cup || !cup.hasCup || !cup.drink) {
    return {
      ok: false,
      horrorPenalty: false,
      money: 0,
      sanityDelta: -4,
      message: '빈 컵을 건넸습니다! 손님이 불쾌해하며 떠납니다.',
    };
  }

  if (!cup.blended) {
    return {
      ok: false,
      horrorPenalty: false,
      money: Math.round(1500 * priceMult),
      sanityDelta: -3,
      message: '블렌더로 섞지 않은 음료를 건넸습니다. (수익 대폭 감소)',
    };
  }

  // Rule #4: Three-Eyes / Wide-Grin MUST be chased away with Shutter!
  if (customer.type === 'threeeyes') {
    return {
      ok: false,
      horrorPenalty: true,
      money: 0,
      sanityDelta: -Math.round(28 * sanityMitigation),
      message: '수칙 #4 위반! 세 개의 눈을 가진 존재에게 슬롯을 열었습니다! 차가운 손톱이 스쳤습니다.',
    };
  }

  // Compute expected drink & toppings based on rules
  let expectedDrink = customer.requestedDrink;
  let expectedToppings = [...customer.requestedToppings];
  let requireSalt = false;

  if (customer.type === 'faceless' && customer.requestedDrink === 'crimson') {
    expectedDrink = 'matcha';
  }

  if (customer.type === 'unblinking') {
    requireSalt = true;
  }

  if (customer.type === 'necktilter' && expectedToppings.includes('ice')) {
    expectedToppings = expectedToppings.filter((t) => t !== 'ice');
    if (!expectedToppings.includes('pearls')) {
      expectedToppings.push('pearls');
    }
  }

  const cupToppings = new Set(cup.toppings);
  const hasSalt = cupToppings.has('salt');

  // Check specific horror rule violations first
  if (customer.type === 'faceless' && cup.drink === 'crimson') {
    return {
      ok: false,
      horrorPenalty: true,
      money: 0,
      sanityDelta: -Math.round(24 * sanityMitigation),
      message: '수칙 #1 위반! 얼굴 없는 손님이 석류 시럽을 마시자 얼굴에 붉은 틈이 갈라졌습니다...',
    };
  }

  if (customer.type === 'unblinking' && !hasSalt) {
    return {
      ok: false,
      horrorPenalty: true,
      money: 0,
      sanityDelta: -Math.round(22 * sanityMitigation),
      message: '수칙 #2 위반! 정화 소금이 빠졌습니다. 응시자의 동공이 창문 가득 번집니다...',
    };
  }

  if (customer.type === 'necktilter' && cupToppings.has('ice')) {
    return {
      ok: false,
      horrorPenalty: true,
      money: 0,
      sanityDelta: -Math.round(22 * sanityMitigation),
      message: '수칙 #3 위반! 얼음을 마신 손님의 목이 180도 뒤로 꺾이며 웃었습니다...',
    };
  }

  // Normal customer given salt
  if (customer.type === 'normal' && hasSalt) {
    return {
      ok: false,
      horrorPenalty: false,
      money: Math.round(2000 * priceMult),
      sanityDelta: -2,
      message: '일반 손님에게 소금을 넣었습니다! "으악, 왜 이렇게 짜요?"',
    };
  }

  // Check exact match
  const baseMatches = cup.drink === expectedDrink;
  const normalToppingsInCup = [...cupToppings].filter((t) => t !== 'salt').sort();
  const expectedTopsSorted = [...expectedToppings].sort();
  const topsMatch =
    normalToppingsInCup.length === expectedTopsSorted.length &&
    normalToppingsInCup.every((t, i) => t === expectedTopsSorted[i]);

  if (baseMatches && topsMatch && (!requireSalt || hasSalt)) {
    const basePrice =
      DRINKS[expectedDrink].price +
      expectedToppings.reduce((acc, t) => acc + TOPPINGS[t].price, 0);
    const anomalyBonus = customer.type !== 'normal' ? 3500 : 1200;
    const total = Math.round((basePrice + anomalyBonus) * priceMult);
    const msg =
      customer.type === 'normal'
        ? `완벽한 서빙! +₩${total.toLocaleString()} (팁 포함)`
        : `수칙 완벽 준수! 기괴한 손님이 고개를 끄덕이고 떠납니다. +₩${total.toLocaleString()}`;
    return {
      ok: true,
      horrorPenalty: false,
      money: total,
      sanityDelta: customer.type !== 'normal' ? 3 : 1,
      message: msg,
    };
  }

  // Partial / wrong recipe (not horror fatal)
  const partialMoney = Math.round(2500 * priceMult);
  return {
    ok: false,
    horrorPenalty: false,
    money: partialMoney,
    sanityDelta: -4,
    message: `주문이 잘못되었습니다. (요구: ${DRINKS[expectedDrink].name}${formatToppingOrder(expectedToppings)}${requireSalt ? ' + 정화 소금' : ''}) +₩${partialMoney.toLocaleString()}`,
  };
}
