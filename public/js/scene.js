import * as THREE from 'three';
import { DRINKS } from './gameData.js';
import { makePSXTexture, psxLambert, psxBasic, getPSXResolution } from './psx.js';

function makePSXTileTexture(baseRgb, groutHex, tiles = 4) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');

  // Pixelated noisy tile background
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const n = (Math.random() - 0.5) * 26;
      const grime = Math.sin(x * 0.25) * Math.cos(y * 0.2) * 8;
      const r = Math.max(0, Math.min(255, Math.round(baseRgb[0] + n + grime)));
      const g = Math.max(0, Math.min(255, Math.round(baseRgb[1] + n + grime)));
      const b = Math.max(0, Math.min(255, Math.round(baseRgb[2] + n + grime)));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // Water stains / grime splotches
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = `rgba(10, 14, 10, ${0.15 + Math.random() * 0.2})`;
    ctx.fillRect(
      Math.floor(Math.random() * 60),
      Math.floor(Math.random() * 60),
      3 + Math.floor(Math.random() * 7),
      3 + Math.floor(Math.random() * 7)
    );
  }

  // Thick PS1 pixel grout lines
  const step = 64 / tiles;
  ctx.fillStyle = groutHex;
  for (let i = 0; i < tiles; i++) {
    const p = Math.floor(i * step);
    ctx.fillRect(p, 0, 2, 64);
    ctx.fillRect(0, p, 64, 2);
  }

  return makePSXTexture(c, 3, 3);
}

function makePSXMetalTexture(baseRgb, rusty = false) {
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const ctx = c.getContext('2d');

  for (let y = 0; y < 48; y++) {
    const band = (y % 4 === 0 ? -12 : 0);
    for (let x = 0; x < 48; x++) {
      const n = (Math.random() - 0.5) * 24 + band;
      let r = baseRgb[0] + n;
      let g = baseRgb[1] + n;
      let b = baseRgb[2] + n;
      if (rusty && Math.random() > 0.86) {
        r += 45;
        g += 12;
        b -= 10;
      }
      ctx.fillStyle = `rgb(${Math.max(0, Math.min(255, Math.round(r)))},${Math.max(0, Math.min(255, Math.round(g)))},${Math.max(0, Math.min(255, Math.round(b)))})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makePSXTexture(c, 2, 2);
}

// Hand-scribbled taped notebook paper label in 3D space!
function makeScribbledLabelTexture(title, subtitle, accentColor) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');

  // Torn yellowed notebook scrap
  ctx.fillStyle = '#d6ceb6';
  ctx.fillRect(0, 0, 128, 64);

  // Notebook horizontal ruled lines
  ctx.fillStyle = 'rgba(70, 95, 130, 0.28)';
  for (let y = 14; y < 64; y += 12) {
    ctx.fillRect(0, y, 128, 1);
  }

  // Dirty ink border
  ctx.strokeStyle = '#1d1a18';
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 122, 58);

  // Colored marker highlight behind title
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(8, 10, 112, 24);
  ctx.globalAlpha = 1.0;

  ctx.fillStyle = '#141210';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 64, 29);

  ctx.fillStyle = '#7d1218';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(subtitle, 64, 50);

  return makePSXTexture(c);
}

function makeNeonSignTexture() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 48;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 160, 48);

  ctx.strokeStyle = '#b31b2c';
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 154, 42);

  ctx.fillStyle = '#9cf5d8';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('03:14 NECTAR', 80, 26);

  ctx.fillStyle = '#e04a5a';
  ctx.font = 'bold 9px monospace';
  ctx.fillText('NIGHT DRINK BOOTH', 80, 39);

  return makePSXTexture(c);
}

function makeRulesBoardTexture() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 200;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#241b13';
  ctx.fillRect(0, 0, 160, 200);
  ctx.strokeStyle = '#473625';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 154, 194);

  // Ruled notebook page pinned to corkboard
  ctx.fillStyle = '#d5ccb4';
  ctx.fillRect(14, 14, 132, 172);

  // Horizontal notebook lines
  ctx.fillStyle = 'rgba(72, 95, 130, 0.35)';
  for (let y = 30; y < 182; y += 11) {
    ctx.fillRect(14, y, 132, 1);
  }
  // Red vertical margin line
  ctx.fillStyle = 'rgba(165, 34, 42, 0.5)';
  ctx.fillRect(28, 14, 1, 172);

  // Scribbled red title
  ctx.fillStyle = '#8c0d16';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('야간 수칙 (필독!!)', 84, 34);

  ctx.fillStyle = '#181614';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    '1. 꼭 블렌더로 섞기',
    '2. 얼굴X → 석류 금지',
    '   (이끼 말차로 대체)',
    '3. 눈 안깜박임 → 소금!',
    '4. 목 꺾임 → 얼음X 펄O',
    '5. 3안/웃음 → 셔터!!',
    '6. 정전 → 뒤 차단기',
    '7. 노크 → 셔터 3초',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 32, 54 + i * 14));

  // Red frantic scribble underline
  ctx.strokeStyle = '#8c0d16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, 172);
  ctx.lineTo(136, 169);
  ctx.stroke();

  return makePSXTexture(c);
}

function makeKnockHandTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);

  ctx.fillStyle = 'rgba(155, 14, 22, 0.82)';
  ctx.fillRect(22, 32, 20, 22);
  ctx.fillRect(16, 18, 5, 18);
  ctx.fillRect(24, 10, 5, 22);
  ctx.fillRect(32, 8, 5, 24);
  ctx.fillRect(40, 14, 5, 20);
  ctx.fillRect(44, 30, 8, 10);

  return makePSXTexture(c);
}

export function buildKioskScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040606);
  // Classic oppressive PS1 linear fog that swallows distant geometry!
  scene.fog = new THREE.Fog(0x040606, 1.5, 8.4);

  const camera = new THREE.PerspectiveCamera(
    68,
    container.clientWidth / container.clientHeight,
    0.05,
    30
  );
  camera.position.set(0, 1.56, 0.3);

  // Authentic PSX Low-Res WebGL Renderer (no antialiasing, 1x pixel ratio, pixelated CSS upscale!)
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  const psxRes = getPSXResolution(container.clientWidth, container.clientHeight, 260);
  renderer.setSize(psxRes.width, psxRes.height, false);
  renderer.domElement.classList.add('psx-canvas');
  container.appendChild(renderer.domElement);

  const interactables = [];
  function registerInteractable(mesh, meta) {
    mesh.userData = { ...mesh.userData, ...meta };
    interactables.push(mesh);
    return mesh;
  }

  // PSX Materials (Gouraud/flat Lambert + vertex jitter + Bayer dithering)
  const floorTex = makePSXTileTexture([46, 52, 48], '#121614', 4);
  const wallTex = makePSXTileTexture([56, 66, 58], '#1c231e', 4);
  const counterMat = psxLambert({ map: makePSXMetalTexture([68, 72, 70], true) });
  const metalMat = psxLambert({ map: makePSXMetalTexture([96, 102, 104], false) });
  const darkMetalMat = psxLambert({ map: makePSXMetalTexture([38, 42, 44], true) });

  // --- ROOM STRUCTURE ---
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.4, 6, 6),
    psxLambert({ map: floorTex })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.4, 4, 4),
    psxLambert({ color: 0x1e2421 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 2.85;
  scene.add(ceiling);

  const wallMat = psxLambert({ map: wallTex });

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.85, 5, 4), wallMat);
  leftWall.position.set(-1.9, 1.425, 0);
  leftWall.rotation.y = Math.PI / 2;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.85, 5, 4), wallMat);
  rightWall.position.set(1.9, 1.425, 0);
  rightWall.rotation.y = -Math.PI / 2;
  scene.add(rightWall);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.85, 5, 4), wallMat);
  backWall.position.set(0, 1.425, 1.7);
  backWall.rotation.y = Math.PI;
  scene.add(backWall);

  const frontWallMat = psxLambert({ map: makePSXTileTexture([42, 49, 44], '#161b18', 3) });
  const frontBottom = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.96, 0.14), frontWallMat);
  frontBottom.position.set(0, 0.48, -1.7);
  scene.add(frontBottom);

  const frontTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.56, 0.14), frontWallMat);
  frontTop.position.set(0, 2.58, -1.7);
  scene.add(frontTop);

  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.38, 0.14), frontWallMat);
  frontLeft.position.set(-1.5, 1.65, -1.7);
  scene.add(frontLeft);

  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.38, 0.14), frontWallMat);
  frontRight.position.set(1.5, 1.65, -1.7);
  scene.add(frontRight);

  // Grimy Service Glass
  const glassMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.12),
    psxBasic({
      color: 0x8ea6a2,
      transparent: true,
      opacity: 0.15,
    })
  );
  glassMesh.position.set(0, 1.74, -1.7);
  scene.add(glassMesh);

  // Creepy handprint decal on window
  const knockDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.58),
    psxBasic({
      map: makeKnockHandTexture(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  knockDecal.position.set(0.28, 1.68, -1.69);
  scene.add(knockDecal);

  // Rusted Metal Shutter
  const shutterMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.22, 1.4, 0.06),
    psxLambert({ map: makePSXMetalTexture([54, 58, 60], true) })
  );
  shutterMesh.position.set(0, 2.95, -1.64);
  scene.add(shutterMesh);

  // Pixelated Neon Sign above window
  const neonSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.36, 0.06),
    psxBasic({ map: makeNeonSignTexture() })
  );
  neonSign.position.set(0, 2.56, -1.61);
  scene.add(neonSign);

  // --- COUNTERS ---
  const frontCounter = new THREE.Mesh(new THREE.BoxGeometry(3.72, 0.94, 0.66), counterMat);
  frontCounter.position.set(0, 0.47, -1.32);
  scene.add(frontCounter);

  const leftCounter = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.94, 2.38), counterMat);
  leftCounter.position.set(-1.54, 0.47, 0.2);
  scene.add(leftCounter);

  // --- INTERACTABLE: CUP DISPENSER ---
  const cupDispenserGroup = new THREE.Group();
  cupDispenserGroup.position.set(-1.05, 0.94, -1.22);
  scene.add(cupDispenserGroup);

  const dispenserStand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.06, 7), darkMetalMat);
  dispenserStand.position.y = 0.03;
  cupDispenserGroup.add(dispenserStand);

  const cupStackHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.062, 0.34, 7),
    psxLambert({ color: 0xd0dad8, transparent: true, opacity: 0.85 })
  );
  cupStackHitbox.position.y = 0.23;
  cupDispenserGroup.add(cupStackHitbox);
  registerInteractable(cupStackHitbox, {
    action: 'take_cup',
    label: '새 컵 집기',
  });

  const cupLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.11),
    psxBasic({ map: makeScribbledLabelTexture('빈 컵', '여기서 집기', '#4f6d7a') })
  );
  cupLabel.position.set(-1.05, 0.84, -0.98);
  scene.add(cupLabel);

  // --- INTERACTABLE: 4 DRINK DISPENSERS ---
  const drinkList = Object.values(DRINKS);
  const dispenserZ = [-0.72, -0.32, 0.08, 0.48];
  drinkList.forEach((drink, i) => {
    const z = dispenserZ[i];
    const g = new THREE.Group();
    g.position.set(-1.62, 0.94, z);
    scene.add(g);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), darkMetalMat);
    base.position.y = 0.07;
    g.add(base);

    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.44, 7),
      psxLambert({
        color: drink.color,
        emissive: drink.color,
        emissiveIntensity: 0.24,
        transparent: true,
        opacity: 0.92,
      })
    );
    tank.position.y = 0.36;
    g.add(tank);
    registerInteractable(tank, {
      action: 'pour_drink',
      drinkId: drink.id,
      label: `[${drink.name}] 따르기`,
    });

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.04, 7), metalMat);
    lid.position.y = 0.6;
    g.add(lid);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.09, 5), metalMat);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(0.12, 0.12, 0);
    g.add(nozzle);

    const labelPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.13),
      psxBasic({
        map: makeScribbledLabelTexture(drink.name, `₩${drink.price.toLocaleString()}`, drink.cssColor),
      })
    );
    labelPlane.position.set(0.13, 0.36, 0);
    labelPlane.rotation.y = Math.PI / 2;
    g.add(labelPlane);
  });

  // --- INTERACTABLE: 3 TOPPING JARS ---
  const toppingConfigs = [
    { id: 'ice', name: '얼음', color: 0x7fd8eb, css: '#5eb8d6', z: -0.52 },
    { id: 'pearls', name: '타피오카 펄', color: 0x221f2b, css: '#685b85', z: -0.1 },
    { id: 'salt', name: '정화 소금', color: 0xebe6d3, css: '#b5a87d', z: 0.32 },
  ];
  toppingConfigs.forEach((top) => {
    const g = new THREE.Group();
    g.position.set(-1.3, 0.94, top.z);
    scene.add(g);

    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.075, 0.16, 6),
      psxLambert({
        color: top.color,
        emissive: top.id === 'salt' ? 0x3b3629 : 0x000000,
        emissiveIntensity: top.id === 'salt' ? 0.35 : 0,
      })
    );
    jar.position.y = 0.08;
    g.add(jar);
    registerInteractable(jar, {
      action: 'add_topping',
      toppingId: top.id,
      label: `[${top.name}] 넣기`,
    });

    const lbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, 0.095),
      psxBasic({
        map: makeScribbledLabelTexture(top.name, top.id === 'salt' ? '★수칙용' : '토핑', top.css),
      })
    );
    lbl.position.set(0.095, 0.08, 0);
    lbl.rotation.y = Math.PI / 2;
    g.add(lbl);
  });

  // --- INTERACTABLE: BLENDER STATION ---
  const blenderGroup = new THREE.Group();
  blenderGroup.position.set(-1.52, 0.94, 0.98);
  scene.add(blenderGroup);

  const blenderBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.2, 7), darkMetalMat);
  blenderBase.position.y = 0.1;
  blenderGroup.add(blenderBase);

  const blenderPitcher = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 0.34, 7),
    psxLambert({ color: 0x99b8bf, transparent: true, opacity: 0.5 })
  );
  blenderPitcher.position.y = 0.36;
  blenderGroup.add(blenderPitcher);
  registerInteractable(blenderPitcher, {
    action: 'use_blender',
    label: '블렌더로 음료 믹싱하기',
  });
  registerInteractable(blenderBase, {
    action: 'use_blender',
    label: '블렌더로 음료 믹싱하기',
  });

  const blenderLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.072, 0.22, 6),
    psxLambert({ color: 0xff7b1c })
  );
  blenderLiquid.position.y = 0.31;
  blenderLiquid.visible = false;
  blenderGroup.add(blenderLiquid);

  const blenderLight = new THREE.PointLight(0x7af0c9, 0, 2.4);
  blenderLight.position.set(0.18, 0.38, 0);
  blenderGroup.add(blenderLight);

  // --- INTERACTABLE: SERVING TRAY ---
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.34), metalMat);
  tray.position.set(0, 0.96, -1.36);
  scene.add(tray);
  registerInteractable(tray, {
    action: 'serve_drink',
    label: '손님에게 음료 서빙하기',
  });

  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 6, 4, 0, Math.PI * 2, 0, Math.PI * 0.55),
    psxLambert({ color: 0xb59138 })
  );
  bell.position.set(0.45, 0.94, -1.32);
  scene.add(bell);

  // --- INTERACTABLE: SHUTTER LEVER ---
  const leverBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.1), darkMetalMat);
  leverBox.position.set(1.26, 1.48, -1.6);
  scene.add(leverBox);

  const leverHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.22, 5),
    psxLambert({ color: 0xb8222e, emissive: 0x450509 })
  );
  leverHandle.position.set(1.26, 1.48, -1.52);
  leverHandle.rotation.x = Math.PI * 0.25;
  scene.add(leverHandle);
  registerInteractable(leverHandle, {
    action: 'toggle_shutter',
    label: '셔터 내리기 / 올리기',
  });
  registerInteractable(leverBox, {
    action: 'toggle_shutter',
    label: '셔터 내리기 / 올리기',
  });

  const shutterLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.14),
    psxBasic({ map: makeScribbledLabelTexture('보안 셔터', '노크/3안 퇴치!', '#c92a38') })
  );
  shutterLabel.position.set(1.26, 1.72, -1.61);
  scene.add(shutterLabel);

  // --- INTERACTABLE: RULES BOARD ---
  const rulesBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.05, 0.82),
    psxLambert({ map: makeRulesBoardTexture() })
  );
  rulesBoard.position.set(1.86, 1.54, -0.35);
  scene.add(rulesBoard);
  registerInteractable(rulesBoard, {
    action: 'open_rules',
    label: '야간 근무 수칙 공책 펼치기 (R)',
  });

  // --- INTERACTABLE: TRASH BIN ---
  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.56, 7), darkMetalMat);
  trashBin.position.set(1.52, 0.28, 0.55);
  scene.add(trashBin);
  registerInteractable(trashBin, {
    action: 'trash_cup',
    label: '들고 있는 음료 폐기하기',
  });

  const trashLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.13),
    psxBasic({ map: makeScribbledLabelTexture('폐기통', '망한 음료 버림', '#59636b') })
  );
  trashLbl.position.set(1.33, 0.34, 0.55);
  trashLbl.rotation.y = -Math.PI / 2;
  scene.add(trashLbl);

  // --- INTERACTABLE: POWER BREAKER BOX ---
  const breakerGroup = new THREE.Group();
  breakerGroup.position.set(0, 1.48, 1.64);
  scene.add(breakerGroup);

  const breakerBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.14), darkMetalMat);
  breakerGroup.add(breakerBox);
  registerInteractable(breakerBox, {
    action: 'fix_breaker',
    label: '전원 차단기 올리기',
  });

  const breakerSwitch = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.12),
    psxLambert({ color: 0xc92c38 })
  );
  breakerSwitch.position.set(0, 0.04, -0.09);
  breakerGroup.add(breakerSwitch);
  registerInteractable(breakerSwitch, {
    action: 'fix_breaker',
    label: '전원 차단기 올리기',
  });

  const breakerLedMat = psxBasic({ color: 0x45e88c });
  const breakerLed = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.04), breakerLedMat);
  breakerLed.position.set(0.12, 0.16, -0.08);
  breakerGroup.add(breakerLed);

  const breakerLight = new THREE.PointLight(0x45e88c, 1.0, 2.5);
  breakerLight.position.set(0, 0.16, -0.18);
  breakerGroup.add(breakerLight);

  const breakerLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.15),
    psxBasic({ map: makeScribbledLabelTexture('전원 차단기', '정전시 12초내!', '#d98c2b') })
  );
  breakerLbl.position.set(0, 0.39, -0.02);
  breakerLbl.rotation.y = Math.PI;
  breakerGroup.add(breakerLbl);

  // --- OUTSIDE FOGGY PS1 STREET ---
  const streetGround = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 28, 12, 12),
    psxLambert({ map: makePSXTileTexture([22, 25, 26], '#0e1012', 2) })
  );
  streetGround.rotation.x = -Math.PI / 2;
  streetGround.position.set(0, -0.02, -15.5);
  scene.add(streetGround);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.8, 5), darkMetalMat);
  pole.position.set(-2.2, 2.4, -5.8);
  scene.add(pole);

  const lampBulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.18, 0.22),
    psxBasic({ color: 0xffc66e })
  );
  lampBulb.position.set(-1.88, 4.52, -5.8);
  scene.add(lampBulb);

  const streetLight = new THREE.PointLight(0xffae4a, 6.8, 15, 1.4);
  streetLight.position.set(-1.88, 4.35, -5.8);
  scene.add(streetLight);

  // --- LIGHTING ---
  const ambientLight = new THREE.AmbientLight(0x28302c, 0.72);
  scene.add(ambientLight);

  const tubeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.06, 0.14),
    psxBasic({ color: 0xd4ede4 })
  );
  tubeMesh.position.set(0, 2.8, -0.15);
  scene.add(tubeMesh);

  const mainLight = new THREE.PointLight(0xd2eee4, 4.2, 10.5, 1.25);
  mainLight.position.set(0, 2.55, -0.15);
  scene.add(mainLight);

  const emergencyLight = new THREE.PointLight(0xff1c2b, 0, 8.0, 1.4);
  emergencyLight.position.set(0, 2.55, 0.6);
  scene.add(emergencyLight);

  const windowLight = new THREE.SpotLight(0xe6f0ec, 4.0, 8.8, Math.PI * 0.36, 0.4, 1.15);
  windowLight.position.set(0, 2.38, -1.55);
  windowLight.target.position.set(0, 1.38, -2.35);
  scene.add(windowLight);
  scene.add(windowLight.target);

  // --- FIRST-PERSON HELD CUP VIEWMODEL (PSX Low-Poly!) ---
  const handCupGroup = new THREE.Group();
  handCupGroup.position.set(0.32, -0.29, -0.52);
  handCupGroup.visible = false;
  camera.add(handCupGroup);
  scene.add(camera);

  const handCupShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.048, 0.155, 7, 1, true),
    psxLambert({
      color: 0xdbe7e8,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
    })
  );
  handCupGroup.add(handCupShell);

  const handCupBottom = new THREE.Mesh(
    new THREE.CircleGeometry(0.048, 7),
    psxLambert({ color: 0xcbdbe0, transparent: true, opacity: 0.6 })
  );
  handCupBottom.rotation.x = -Math.PI / 2;
  handCupBottom.position.y = -0.076;
  handCupGroup.add(handCupBottom);

  const handLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.045, 0.115, 7),
    psxLambert({ color: 0xff7b1c })
  );
  handLiquid.position.y = -0.015;
  handLiquid.visible = false;
  handCupGroup.add(handLiquid);

  const handIceGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.024, 0.024),
      psxBasic({ color: 0xaeeeff, transparent: true, opacity: 0.88 })
    );
    cube.position.set((i - 1) * 0.022, 0.038, i % 2 === 0 ? 0.014 : -0.014);
    cube.rotation.set(i * 0.5, i * 0.8, 0.3);
    handIceGroup.add(cube);
  }
  handIceGroup.visible = false;
  handCupGroup.add(handIceGroup);

  const handPearlsGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.016, 0.016),
      psxBasic({ color: 0x0d0b12 })
    );
    p.position.set(Math.cos(angle) * 0.026, -0.058, Math.sin(angle) * 0.026);
    handPearlsGroup.add(p);
  }
  handPearlsGroup.visible = false;
  handCupGroup.add(handPearlsGroup);

  const handSaltMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.006, 4, 7),
    psxBasic({ color: 0xf7f2de })
  );
  handSaltMesh.rotation.x = Math.PI / 2;
  handSaltMesh.position.y = 0.046;
  handSaltMesh.visible = false;
  handCupGroup.add(handSaltMesh);

  const handStraw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.22, 5),
    psxBasic({ color: 0x16181c })
  );
  handStraw.position.set(0.018, 0.035, 0);
  handStraw.rotation.z = -0.18;
  handStraw.visible = false;
  handCupGroup.add(handStraw);

  function syncHeldCup(cupState) {
    handCupGroup.visible = Boolean(cupState && cupState.hasCup);
    if (!cupState || !cupState.hasCup) return;

    if (cupState.drink && DRINKS[cupState.drink]) {
      handLiquid.visible = true;
      const col = DRINKS[cupState.drink].color;
      handLiquid.material.color.setHex(col);
      handLiquid.material.emissive.setHex(cupState.blended ? col : 0x000000);
      handLiquid.material.emissiveIntensity = cupState.blended ? 0.3 : 0;
    } else {
      handLiquid.visible = false;
    }

    handIceGroup.visible = cupState.toppings.includes('ice');
    handPearlsGroup.visible = cupState.toppings.includes('pearls');
    handSaltMesh.visible = cupState.toppings.includes('salt');
    handStraw.visible = Boolean(cupState.blended);
  }

  function resizePSX() {
    camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
    camera.updateProjectionMatrix();
    const res = getPSXResolution(container.clientWidth, container.clientHeight, 260);
    renderer.setSize(res.width, res.height, false);
  }

  return {
    scene,
    camera,
    renderer,
    interactables,
    refs: {
      shutterMesh,
      leverHandle,
      knockDecal,
      blenderGroup,
      blenderLiquid,
      blenderLight,
      breakerSwitch,
      breakerLedMat,
      breakerLight,
      mainLight,
      tubeMesh,
      emergencyLight,
      windowLight,
      streetLight,
      handCupGroup,
      neonSign,
    },
    syncHeldCup,
    resizePSX,
  };
}
