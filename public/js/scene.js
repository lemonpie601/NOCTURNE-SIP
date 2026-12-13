import * as THREE from 'three';
import { DRINKS } from './gameData.js';

function makeTileTexture(baseHex, groutHex, tiles = 8) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Grime patches
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 4 + Math.random() * 24;
    ctx.fillStyle = `rgba(0,0,0,${0.02 + Math.random() * 0.04})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grout grid
  const step = 512 / tiles;
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 4;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(512, i * step);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  return tex;
}

function makeLabelTexture(title, subtitle, bgColor, accentColor) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 118);

  ctx.fillStyle = '#f2f2ee';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 58);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(subtitle, 128, 96);

  return new THREE.CanvasTexture(c);
}

function makeNeonSignTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090a0d';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#ff2a4b';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.shadowColor = '#32f5c8';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#b9fff0';
  ctx.font = 'bold 46px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('03:14  NECTAR', 256, 76);

  ctx.shadowColor = '#ff2a4b';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ff8095';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('24H NIGHT BEVERAGE KIOSK', 256, 106);

  return new THREE.CanvasTexture(c);
}

function makeRulesBoardTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d241b';
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = '#5c4734';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 622);

  ctx.fillStyle = '#dfd6be';
  ctx.fillRect(42, 46, 428, 548);

  ctx.fillStyle = '#8f111c';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('야간 근무 수칙', 256, 110);

  ctx.fillStyle = '#24201c';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    '1. 모든 음료는 블렌더로 섞어 서빙.',
    '2. 얼굴 없는 손님: 석류 시럽 금지',
    '   → 이끼 말차로 대체할 것.',
    '3. 눈 깜박임 없는 손님:',
    '   → 반드시 [정화 소금] 첨가.',
    '4. 목이 꺾인 손님: 얼음 금지',
    '   → [타피오카 펄]로 대체.',
    '5. 세 번째 눈 / 찢어진 미소:',
    '   → 절대 서빙 금지, 셔터로 퇴치.',
    '6. 정전 시 뒤편 차단기 즉시 복구.',
    '7. 창문 노크 시 셔터 3초 닫기.',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, 64, 168 + i * 35);
  });

  ctx.fillStyle = '#8f111c';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('[ 클릭하여 자세히 읽기 ]', 256, 566);

  return new THREE.CanvasTexture(c);
}

function makeKnockHandTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(180, 20, 30, 0.72)';
  ctx.beginPath();
  ctx.ellipse(128, 152, 42, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  const fingers = [
    { x: 84, y: 112, rot: -0.35, h: 64 },
    { x: 106, y: 88, rot: -0.14, h: 78 },
    { x: 130, y: 80, rot: 0.02, h: 84 },
    { x: 154, y: 92, rot: 0.18, h: 74 },
    { x: 174, y: 138, rot: 0.55, h: 52 },
  ];
  fingers.forEach((f) => {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.beginPath();
    ctx.roundRect(-10, -f.h * 0.5, 20, f.h, 10);
    ctx.fill();
    ctx.restore();
  });

  return new THREE.CanvasTexture(c);
}

export function buildKioskScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040608);
  scene.fog = new THREE.FogExp2(0x040608, 0.135);

  const camera = new THREE.PerspectiveCamera(
    68,
    container.clientWidth / container.clientHeight,
    0.05,
    45
  );
  camera.position.set(0, 1.56, 0.3);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const interactables = [];
  function registerInteractable(mesh, meta) {
    mesh.userData = { ...mesh.userData, ...meta };
    interactables.push(mesh);
    return mesh;
  }

  // Materials
  const floorTex = makeTileTexture('#242929', '#111515', 8);
  const wallTex = makeTileTexture('#28312e', '#171d1b', 6);
  const counterMat = new THREE.MeshStandardMaterial({ color: 0x32373a, roughness: 0.55, metalness: 0.25 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x586268, roughness: 0.35, metalness: 0.72 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.45, metalness: 0.6 });

  // --- ROOM STRUCTURE ---
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.4),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x171b1c, roughness: 0.95 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 2.85;
  scene.add(ceiling);

  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.85), wallMat);
  leftWall.position.set(-1.9, 1.425, 0);
  leftWall.rotation.y = Math.PI / 2;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.85), wallMat);
  rightWall.position.set(1.9, 1.425, 0);
  rightWall.rotation.y = -Math.PI / 2;
  scene.add(rightWall);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.85), wallMat);
  backWall.position.set(0, 1.425, 1.7);
  backWall.rotation.y = Math.PI;
  scene.add(backWall);

  const frontWallMat = new THREE.MeshStandardMaterial({ color: 0x1e2524, roughness: 0.85 });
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

  // Service Glass
  const glassMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.12),
    new THREE.MeshPhysicalMaterial({
      color: 0xbcd4d8,
      transparent: true,
      opacity: 0.16,
      roughness: 0.12,
      metalness: 0.1,
    })
  );
  glassMesh.position.set(0, 1.74, -1.7);
  scene.add(glassMesh);

  // Creepy handprint decal on window
  const knockDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.55),
    new THREE.MeshBasicMaterial({
      map: makeKnockHandTexture(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  knockDecal.position.set(0.28, 1.68, -1.69);
  scene.add(knockDecal);

  // Corrugated Metal Shutter
  const shutterMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.22, 1.4, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0x262b30,
      roughness: 0.55,
      metalness: 0.75,
    })
  );
  shutterMesh.position.set(0, 2.95, -1.64);
  scene.add(shutterMesh);

  // Neon Sign above window
  const neonTex = makeNeonSignTexture();
  const neonSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.36, 0.06),
    new THREE.MeshStandardMaterial({
      map: neonTex,
      emissiveMap: neonTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.3,
    })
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

  const dispenserStand = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.06, 12), darkMetalMat);
  dispenserStand.position.y = 0.03;
  cupDispenserGroup.add(dispenserStand);

  const cupStackHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.062, 0.34, 14),
    new THREE.MeshStandardMaterial({
      color: 0xdbe9ee,
      transparent: true,
      opacity: 0.78,
      roughness: 0.22,
    })
  );
  cupStackHitbox.position.y = 0.23;
  cupDispenserGroup.add(cupStackHitbox);
  registerInteractable(cupStackHitbox, {
    action: 'take_cup',
    label: '새 컵 집기',
  });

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
      new THREE.CylinderGeometry(0.095, 0.095, 0.44, 14),
      new THREE.MeshStandardMaterial({
        color: drink.color,
        emissive: drink.color,
        emissiveIntensity: 0.28,
        roughness: 0.2,
        transparent: true,
        opacity: 0.88,
      })
    );
    tank.position.y = 0.36;
    g.add(tank);
    registerInteractable(tank, {
      action: 'pour_drink',
      drinkId: drink.id,
      label: `[${drink.name}] 따르기`,
    });

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.04, 14), metalMat);
    lid.position.y = 0.6;
    g.add(lid);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.09, 8), metalMat);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(0.12, 0.12, 0);
    g.add(nozzle);

    const labelPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.13),
      new THREE.MeshBasicMaterial({
        map: makeLabelTexture(drink.name, `₩${drink.price.toLocaleString()}`, '#14171c', drink.cssColor),
      })
    );
    labelPlane.position.set(0.13, 0.36, 0);
    labelPlane.rotation.y = Math.PI / 2;
    g.add(labelPlane);
  });

  // --- INTERACTABLE: 3 TOPPING JARS ---
  const toppingConfigs = [
    { id: 'ice', name: '얼음', color: 0x8be9ff, z: -0.52 },
    { id: 'pearls', name: '타피오카 펄', color: 0x201d29, z: -0.1 },
    { id: 'salt', name: '정화 소금', color: 0xf5f0df, z: 0.32 },
  ];
  toppingConfigs.forEach((top) => {
    const g = new THREE.Group();
    g.position.set(-1.3, 0.94, top.z);
    scene.add(g);

    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.075, 0.16, 12),
      new THREE.MeshStandardMaterial({
        color: top.color,
        emissive: top.id === 'salt' ? 0x454134 : 0x000000,
        emissiveIntensity: top.id === 'salt' ? 0.35 : 0,
        roughness: 0.35,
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
      new THREE.PlaneGeometry(0.2, 0.09),
      new THREE.MeshBasicMaterial({
        map: makeLabelTexture(top.name, top.id === 'salt' ? '수칙용' : '토핑', '#17191d', '#d9d4c5'),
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

  const blenderBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.2, 14), darkMetalMat);
  blenderBase.position.y = 0.1;
  blenderGroup.add(blenderBase);

  const blenderPitcher = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 0.34, 14),
    new THREE.MeshStandardMaterial({
      color: 0xaad2dc,
      transparent: true,
      opacity: 0.45,
      roughness: 0.15,
    })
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
    new THREE.CylinderGeometry(0.095, 0.072, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: 0xff7b1c, emissive: 0x000000, roughness: 0.25 })
  );
  blenderLiquid.position.y = 0.31;
  blenderLiquid.visible = false;
  blenderGroup.add(blenderLiquid);

  const blenderLight = new THREE.PointLight(0x32f5c8, 0, 2.2);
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
    new THREE.SphereGeometry(0.055, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0xd4a644, metalness: 0.85, roughness: 0.25 })
  );
  bell.position.set(0.45, 0.94, -1.32);
  scene.add(bell);

  // --- INTERACTABLE: SHUTTER LEVER ---
  const leverBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.1), darkMetalMat);
  leverBox.position.set(1.26, 1.48, -1.6);
  scene.add(leverBox);

  const leverHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0xc92632, emissive: 0x4a060b, roughness: 0.4 })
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
    new THREE.PlaneGeometry(0.32, 0.13),
    new THREE.MeshBasicMaterial({ map: makeLabelTexture('보안 셔터', '노크/이상체 퇴치', '#16161b', '#ff5464') })
  );
  shutterLabel.position.set(1.26, 1.72, -1.61);
  scene.add(shutterLabel);

  // --- INTERACTABLE: RULES BOARD ---
  const rulesBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.05, 0.82),
    new THREE.MeshStandardMaterial({ map: makeRulesBoardTexture(), roughness: 0.85 })
  );
  rulesBoard.position.set(1.86, 1.54, -0.35);
  scene.add(rulesBoard);
  registerInteractable(rulesBoard, {
    action: 'open_rules',
    label: '야간 근무 수칙 자세히 보기 (R)',
  });

  // --- INTERACTABLE: TRASH BIN ---
  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.56, 12), darkMetalMat);
  trashBin.position.set(1.52, 0.28, 0.55);
  scene.add(trashBin);
  registerInteractable(trashBin, {
    action: 'trash_cup',
    label: '들고 있는 음료 폐기하기',
  });

  const trashLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.12),
    new THREE.MeshBasicMaterial({ map: makeLabelTexture('폐기통', '음료 버리기', '#1b1d20', '#9ea9b5') })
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
    label: '전원 차단기 조작',
  });

  const breakerSwitch = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.4 })
  );
  breakerSwitch.position.set(0, 0.04, -0.09);
  breakerGroup.add(breakerSwitch);
  registerInteractable(breakerSwitch, {
    action: 'fix_breaker',
    label: '전원 차단기 조작',
  });

  const breakerLedMat = new THREE.MeshBasicMaterial({ color: 0x32f588 });
  const breakerLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), breakerLedMat);
  breakerLed.position.set(0.12, 0.16, -0.08);
  breakerGroup.add(breakerLed);

  const breakerLight = new THREE.PointLight(0x32f588, 0.8, 2.2);
  breakerLight.position.set(0, 0.16, -0.18);
  breakerGroup.add(breakerLight);

  const breakerLbl = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.14),
    new THREE.MeshBasicMaterial({ map: makeLabelTexture('전원 차단기', '정전 시 복구', '#16161b', '#ffba42') })
  );
  breakerLbl.position.set(0, 0.38, -0.02);
  breakerLbl.rotation.y = Math.PI;
  breakerGroup.add(breakerLbl);

  // --- OUTSIDE FOGGY STREET ---
  const streetGround = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 30),
    new THREE.MeshStandardMaterial({ color: 0x101317, roughness: 0.75, metalness: 0.15 })
  );
  streetGround.rotation.x = -Math.PI / 2;
  streetGround.position.set(0, -0.02, -16.5);
  scene.add(streetGround);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.8, 8), darkMetalMat);
  pole.position.set(-2.3, 2.4, -6.2);
  scene.add(pole);

  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffc978 })
  );
  lampBulb.position.set(-1.95, 4.55, -6.2);
  scene.add(lampBulb);

  const streetLight = new THREE.PointLight(0xffb454, 6.5, 16, 1.5);
  streetLight.position.set(-1.95, 4.4, -6.2);
  scene.add(streetLight);

  // --- LIGHTING ---
  const ambientLight = new THREE.AmbientLight(0x1f282c, 0.62);
  scene.add(ambientLight);

  const tubeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.06, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xdff7f0 })
  );
  tubeMesh.position.set(0, 2.8, -0.15);
  scene.add(tubeMesh);

  const mainLight = new THREE.PointLight(0xd9f5ee, 3.8, 9.5, 1.3);
  mainLight.position.set(0, 2.55, -0.15);
  scene.add(mainLight);

  const emergencyLight = new THREE.PointLight(0xff1e2d, 0, 7.5, 1.5);
  emergencyLight.position.set(0, 2.55, 0.6);
  scene.add(emergencyLight);

  const windowLight = new THREE.SpotLight(0xeef7f5, 3.6, 8.5, Math.PI * 0.34, 0.45, 1.2);
  windowLight.position.set(0, 2.38, -1.55);
  windowLight.target.position.set(0, 1.38, -2.35);
  scene.add(windowLight);
  scene.add(windowLight.target);

  // --- FIRST-PERSON HELD CUP VIEWMODEL ---
  const handCupGroup = new THREE.Group();
  handCupGroup.position.set(0.32, -0.29, -0.52);
  handCupGroup.visible = false;
  camera.add(handCupGroup);
  scene.add(camera);

  const handCupShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.048, 0.155, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xeaf6fa,
      transparent: true,
      opacity: 0.42,
      roughness: 0.15,
      side: THREE.DoubleSide,
    })
  );
  handCupGroup.add(handCupShell);

  const handCupBottom = new THREE.Mesh(
    new THREE.CircleGeometry(0.048, 16),
    new THREE.MeshStandardMaterial({ color: 0xd9eef5, transparent: true, opacity: 0.55 })
  );
  handCupBottom.rotation.x = -Math.PI / 2;
  handCupBottom.position.y = -0.076;
  handCupGroup.add(handCupBottom);

  const handLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.045, 0.115, 14),
    new THREE.MeshStandardMaterial({ color: 0xff7b1c, roughness: 0.22 })
  );
  handLiquid.position.y = -0.015;
  handLiquid.visible = false;
  handCupGroup.add(handLiquid);

  const handIceGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.022, 0.022),
      new THREE.MeshStandardMaterial({ color: 0xbef5ff, transparent: true, opacity: 0.85, roughness: 0.1 })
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
      new THREE.SphereGeometry(0.01, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x0f0d14, roughness: 0.3 })
    );
    p.position.set(Math.cos(angle) * 0.026, -0.058, Math.sin(angle) * 0.026);
    handPearlsGroup.add(p);
  }
  handPearlsGroup.visible = false;
  handCupGroup.add(handPearlsGroup);

  const handSaltMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.005, 6, 12),
    new THREE.MeshBasicMaterial({ color: 0xfaf7e8 })
  );
  handSaltMesh.rotation.x = Math.PI / 2;
  handSaltMesh.position.y = 0.046;
  handSaltMesh.visible = false;
  handCupGroup.add(handSaltMesh);

  const handStraw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0055, 0.0055, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.4 })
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
      handLiquid.material.emissiveIntensity = cupState.blended ? 0.25 : 0;
    } else {
      handLiquid.visible = false;
    }

    handIceGroup.visible = cupState.toppings.includes('ice');
    handPearlsGroup.visible = cupState.toppings.includes('pearls');
    handSaltMesh.visible = cupState.toppings.includes('salt');
    handStraw.visible = Boolean(cupState.blended);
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
  };
}
