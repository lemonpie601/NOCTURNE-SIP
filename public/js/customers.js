import * as THREE from 'three';
import { psxLambert, psxBasic, makePSXTexture } from './psx.js';

function makeGrimySkinTexture(hexColor, isAnomaly) {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(hexColor);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const jitter = (Math.random() - 0.5) * (isAnomaly ? 28 : 18);
      const shade = y > 22 ? -18 : 0;
      const rr = Math.max(0, Math.min(255, Math.round(r + jitter + shade)));
      const gg = Math.max(0, Math.min(255, Math.round(g + jitter + shade)));
      const bb = Math.max(0, Math.min(255, Math.round(b + jitter + shade)));
      ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makePSXTexture(c);
}

function makeCoatTexture(hexColor) {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(hexColor);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const weave = ((x + y) % 2 === 0 ? 6 : -6) + (Math.random() - 0.5) * 16;
      const fold = x === 15 || x === 16 ? -18 : 0;
      const rr = Math.max(0, Math.min(255, Math.round(r + weave + fold)));
      const gg = Math.max(0, Math.min(255, Math.round(g + weave + fold)));
      const bb = Math.max(0, Math.min(255, Math.round(b + weave + fold)));
      ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makePSXTexture(c);
}

export class CustomerMeshController {
  constructor(scene) {
    this.scene = scene;
    this.group = null;
    this.data = null;
    this.state = 'none'; // none | approaching | waiting | leaving | jumpscare
    this.progress = 0;
    this.blinkTimer = 2.0;
    this.blinkDuration = 0;
    this.animTime = 0;
    this.parts = {};
  }

  spawn(orderData) {
    this.clear();
    this.data = orderData;
    this.state = 'approaching';
    this.progress = 0;
    this.animTime = 0;
    this.blinkTimer = 1.5 + Math.random() * 2.1;
    this.blinkDuration = 0;

    const isAnomaly = orderData.type !== 'normal';
    const root = new THREE.Group();

    const skinMat = psxLambert({
      map: makeGrimySkinTexture(orderData.skinColor, isAnomaly),
      color: 0xffffff,
    });
    const coatMat = psxLambert({
      map: makeCoatTexture(orderData.coatColor),
      color: 0xffffff,
    });
    const darkMat = psxLambert({ color: 0x0b0b0d });

    // Crunchy low-poly PS1 torso (6-sided!)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.06, 6), coatMat);
    torso.position.y = 0.88;
    root.add(torso);

    // Blocky PS1 shoulders
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.28), coatMat);
    shoulders.position.y = 1.33;
    root.add(shoulders);

    // Collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.13, 6), darkMat);
    collar.position.y = 1.44;
    root.add(collar);

    // Neck (grotesquely elongated for necktilter!)
    const isNeckTilter = orderData.type === 'necktilter';
    const neckLen = isNeckTilter ? 0.36 : 0.12;
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 1.45, 0);
    root.add(neckPivot);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.08, neckLen, 5),
      skinMat
    );
    neckMesh.position.y = neckLen * 0.5;
    neckPivot.add(neckMesh);

    // Low-poly angular PS1 head (7x5 segments!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, neckLen + 0.14, 0);
    neckPivot.add(headGroup);

    const headGeo = new THREE.SphereGeometry(0.18, 7, 6);
    headGeo.scale(0.9, 1.15, 0.94);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headGroup.add(headMesh);

    // Hair / Hat cap (absent on faceless for stark uncanny silhouette)
    if (orderData.type !== 'faceless') {
      const hairMat = psxLambert({ color: 0x141316 });
      const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.54),
        hairMat
      );
      hair.scale.set(0.92, 1.12, 0.96);
      hair.position.y = 0.025;
      headGroup.add(hair);
    }

    const eyelids = [];
    const scleraMat = psxBasic({
      color: orderData.type === 'unblinking' ? 0xf7f5eb : 0xdad7cc,
    });
    const pupilMat = psxBasic({ color: 0x050506 });
    const socketMat = psxBasic({ color: 0x171413 });

    if (orderData.type !== 'faceless') {
      const eyeScale = orderData.type === 'unblinking' ? 1.62 : 1.05;

      [-0.062, 0.062].forEach((xOff) => {
        const eyeHolder = new THREE.Group();
        eyeHolder.position.set(xOff, 0.025, 0.146);
        headGroup.add(eyeHolder);

        // Dark sunken PS1 eye socket
        const socket = new THREE.Mesh(
          new THREE.PlaneGeometry(0.062 * eyeScale, 0.044 * eyeScale),
          socketMat
        );
        socket.position.z = 0.002;
        eyeHolder.add(socket);

        const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.044 * eyeScale, 0.028 * eyeScale, 0.012), scleraMat);
        sclera.position.z = 0.008;
        eyeHolder.add(sclera);

        const pupilSize = orderData.type === 'unblinking' ? 0.018 : 0.014;
        const pupil = new THREE.Mesh(new THREE.BoxGeometry(pupilSize, pupilSize, 0.01), pupilMat);
        pupil.position.z = 0.015;
        eyeHolder.add(pupil);

        // Eyelid bar for blinking
        const lid = new THREE.Mesh(
          new THREE.BoxGeometry(0.058 * eyeScale, 0.038 * eyeScale, 0.018),
          skinMat
        );
        lid.position.set(0, 0.017 * eyeScale, 0.017);
        lid.scale.y = 0.06;
        eyeHolder.add(lid);
        eyelids.push(lid);
      });

      if (orderData.type === 'threeeyes') {
        // Forehead third bloodshot glowing eye
        const thirdEyeGroup = new THREE.Group();
        thirdEyeGroup.position.set(0, 0.095, 0.142);
        headGroup.add(thirdEyeGroup);

        const thirdSocket = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.04, 0.012), socketMat);
        thirdEyeGroup.add(thirdSocket);

        const thirdSclera = new THREE.Mesh(
          new THREE.BoxGeometry(0.056, 0.028, 0.012),
          psxBasic({ color: 0xffd5c2 })
        );
        thirdSclera.position.z = 0.008;
        thirdEyeGroup.add(thirdSclera);

        const thirdPupil = new THREE.Mesh(
          new THREE.BoxGeometry(0.018, 0.022, 0.01),
          psxBasic({ color: 0x8f060c })
        );
        thirdPupil.position.z = 0.015;
        thirdEyeGroup.add(thirdPupil);

        // Jagged wide ear-to-ear PS1 grin
        const grin = new THREE.Mesh(
          new THREE.TorusGeometry(0.098, 0.016, 4, 8, Math.PI),
          psxBasic({ color: 0x160204 })
        );
        grin.position.set(0, -0.026, 0.145);
        grin.rotation.z = Math.PI;
        headGroup.add(grin);
      } else {
        const mouth = new THREE.Mesh(
          new THREE.BoxGeometry(0.062, 0.012, 0.01),
          psxBasic({ color: 0x2b1918 })
        );
        mouth.position.set(0, -0.068, 0.154);
        headGroup.add(mouth);
      }
    }

    // Blocky arms
    [-0.37, 0.37].forEach((xOff) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.8, 5), coatMat);
      arm.position.set(xOff, 0.94, 0.04);
      root.add(arm);
    });

    root.scale.setScalar(orderData.heightScale || 1.0);
    root.position.set(-1.9, 0.0, -5.6);
    root.rotation.y = 0;

    this.scene.add(root);
    this.group = root;
    this.parts = { neckPivot, headGroup, eyelids };
  }

  dismiss(isJumpscare = false) {
    if (!this.group) return;
    this.state = isJumpscare ? 'jumpscare' : 'leaving';
    this.progress = 0;
  }

  clear() {
    if (this.group) {
      this.scene.remove(this.group);
      this.group = null;
    }
    this.data = null;
    this.state = 'none';
    this.parts = {};
  }

  update(dt, cameraPos) {
    if (!this.group || this.state === 'none') return;
    this.animTime += dt;

    const targetZ = -2.26;
    const { neckPivot, headGroup, eyelids } = this.parts;

    if (this.state === 'approaching') {
      this.progress = Math.min(1, this.progress + dt * 0.42);
      const ease = 1 - Math.pow(1 - this.progress, 3);
      this.group.position.x = THREE.MathUtils.lerp(-1.9, 0.0, ease);
      this.group.position.z = THREE.MathUtils.lerp(-5.6, targetZ, ease);
      this.group.position.y = Math.abs(Math.sin(this.animTime * 6.5)) * 0.05 * (1 - ease * 0.6);
      if (this.progress >= 1) {
        this.state = 'waiting';
        this.group.position.set(0, 0, targetZ);
      }
    } else if (this.state === 'waiting') {
      this.group.position.y = Math.sin(this.animTime * 2.1) * 0.014;
      this.group.position.x = 0;
      this.group.position.z = targetZ;
    } else if (this.state === 'jumpscare') {
      this.progress += dt * 4.0;
      this.group.position.z = THREE.MathUtils.lerp(targetZ, -1.82, Math.min(1, this.progress));
      this.group.position.x = (Math.random() - 0.5) * 0.1;
      this.group.position.y = (Math.random() - 0.5) * 0.06;
      if (this.progress >= 2.2) {
        this.state = 'leaving';
        this.progress = 0;
      }
    } else if (this.state === 'leaving') {
      this.progress = Math.min(1, this.progress + dt * 0.55);
      const ease = this.progress * this.progress;
      this.group.position.x = THREE.MathUtils.lerp(0.0, 2.6, ease);
      this.group.position.z = THREE.MathUtils.lerp(targetZ, -6.2, ease);
      this.group.position.y = Math.abs(Math.sin(this.animTime * 7.2)) * 0.045;
      if (this.progress >= 1) {
        this.clear();
        return;
      }
    }

    if (!this.data || !headGroup) return;

    const type = this.data.type;
    if (type === 'necktilter') {
      const baseTilt = 0.94 + Math.sin(this.animTime * 0.9) * 0.17;
      const twitch = Math.sin(this.animTime * 21) > 0.92 ? 0.18 : 0;
      neckPivot.rotation.z = baseTilt + twitch;
      headGroup.rotation.z = 0.28;
    } else if (type === 'unblinking') {
      const dx = cameraPos.x - this.group.position.x;
      const dz = cameraPos.z - this.group.position.z;
      const yaw = Math.atan2(dx, dz);
      headGroup.rotation.y = THREE.MathUtils.clamp(yaw, -0.78, 0.78) + (Math.random() - 0.5) * 0.02;
      headGroup.rotation.x = -0.04 + (Math.random() - 0.5) * 0.015;
      neckPivot.rotation.z = 0;
    } else if (type === 'threeeyes') {
      headGroup.rotation.z = Math.sin(this.animTime * 5.0) * 0.2;
      headGroup.rotation.x = Math.sin(this.animTime * 10.0) * 0.08;
      neckPivot.rotation.z = Math.sin(this.animTime * 2.5) * 0.09;
    } else if (type === 'faceless') {
      headGroup.rotation.z = Math.sin(this.animTime * 0.85) * 0.24;
      headGroup.rotation.y = Math.sin(this.animTime * 0.55) * 0.2;
    } else {
      const dx = cameraPos.x - this.group.position.x;
      const dz = cameraPos.z - this.group.position.z;
      const yaw = Math.atan2(dx, dz) * 0.45;
      headGroup.rotation.y = THREE.MathUtils.lerp(
        headGroup.rotation.y,
        THREE.MathUtils.clamp(yaw, -0.4, 0.4),
        dt * 3
      );
      headGroup.rotation.z = Math.sin(this.animTime * 1.1) * 0.03;
    }

    // Blink logic: unblinking NEVER blinks!
    if (eyelids.length > 0 && type !== 'unblinking') {
      if (this.blinkDuration > 0) {
        this.blinkDuration -= dt;
        const closed = this.blinkDuration > 0 ? 1.0 : 0.06;
        eyelids.forEach((lid) => {
          lid.scale.y = closed;
        });
      } else {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          this.blinkDuration = 0.14;
          this.blinkTimer = 1.9 + Math.random() * 2.4;
        }
      }
    }
  }
}
