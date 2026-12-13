import * as THREE from 'three';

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
    this.blinkTimer = 1.6 + Math.random() * 2.2;
    this.blinkDuration = 0;

    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({
      color: orderData.skinColor,
      roughness: 0.78,
      metalness: 0.04,
    });
    const coatMat = new THREE.MeshStandardMaterial({
      color: orderData.coatColor,
      roughness: 0.9,
      metalness: 0.05,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0f,
      roughness: 0.5,
    });

    // Body / Coat
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.05, 12), coatMat);
    torso.position.y = 0.88;
    root.add(torso);

    // Shoulders
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.22, 0.28), coatMat);
    shoulders.position.y = 1.32;
    root.add(shoulders);

    // Collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.12, 10), darkMat);
    collar.position.y = 1.43;
    root.add(collar);

    // Neck (extra long for necktilter!)
    const isNeckTilter = orderData.type === 'necktilter';
    const neckLen = isNeckTilter ? 0.34 : 0.13;
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 1.44, 0);
    root.add(neckPivot);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.078, neckLen, 10),
      skinMat
    );
    neckMesh.position.y = neckLen * 0.5;
    neckPivot.add(neckMesh);

    // Head group attached to top of neck
    const headGroup = new THREE.Group();
    headGroup.position.set(0, neckLen + 0.13, 0);
    neckPivot.add(headGroup);

    const headGeo = new THREE.SphereGeometry(0.175, 16, 14);
    headGeo.scale(0.92, 1.12, 0.96);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headGroup.add(headMesh);

    // Hair / Hood cap (not on faceless to accentuate smooth pale dome)
    if (orderData.type !== 'faceless') {
      const hairMat = new THREE.MeshStandardMaterial({
        color: 0x151418,
        roughness: 0.95,
      });
      const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.182, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
        hairMat
      );
      hair.scale.set(0.94, 1.1, 0.98);
      hair.position.y = 0.025;
      headGroup.add(hair);
    }

    const eyelids = [];
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 0xf0eee6,
      roughness: 0.3,
      emissive: orderData.type === 'unblinking' ? 0x22201c : 0x000000,
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050507 });

    // Face features depending on customer type
    if (orderData.type !== 'faceless') {
      const eyeScale = orderData.type === 'unblinking' ? 1.52 : 1.0;

      [-0.062, 0.062].forEach((xOff) => {
        const eyeHolder = new THREE.Group();
        eyeHolder.position.set(xOff, 0.025, 0.148);
        headGroup.add(eyeHolder);

        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.024 * eyeScale, 10, 8), scleraMat);
        sclera.scale.set(1.1, 0.85, 0.55);
        eyeHolder.add(sclera);

        const pupilSize = orderData.type === 'unblinking' ? 0.017 : 0.013;
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(pupilSize, 8, 8), pupilMat);
        pupil.position.z = 0.012 * eyeScale;
        eyeHolder.add(pupil);

        // Eyelid bar for normal/necktilter blinking
        const lid = new THREE.Mesh(
          new THREE.BoxGeometry(0.062 * eyeScale, 0.044 * eyeScale, 0.02),
          skinMat
        );
        lid.position.set(0, 0.022 * eyeScale, 0.014 * eyeScale);
        lid.scale.y = 0.05;
        eyeHolder.add(lid);
        eyelids.push(lid);
      });

      // Mouth
      if (orderData.type === 'threeeyes') {
        // Third glowing/eerie eye on forehead!
        const thirdEyeGroup = new THREE.Group();
        thirdEyeGroup.position.set(0, 0.092, 0.145);
        headGroup.add(thirdEyeGroup);

        const thirdSclera = new THREE.Mesh(
          new THREE.SphereGeometry(0.03, 10, 8),
          new THREE.MeshStandardMaterial({
            color: 0xfff0d0,
            emissive: 0x6b1414,
            emissiveIntensity: 0.75,
          })
        );
        thirdSclera.scale.set(1.25, 0.72, 0.5);
        thirdEyeGroup.add(thirdSclera);

        const thirdPupil = new THREE.Mesh(
          new THREE.SphereGeometry(0.014, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0x160000 })
        );
        thirdPupil.position.z = 0.014;
        thirdEyeGroup.add(thirdPupil);

        // Grotesque wide grin
        const grin = new THREE.Mesh(
          new THREE.TorusGeometry(0.095, 0.014, 8, 16, Math.PI),
          new THREE.MeshBasicMaterial({ color: 0x1a0305 })
        );
        grin.position.set(0, -0.025, 0.146);
        grin.rotation.z = Math.PI;
        headGroup.add(grin);
      } else {
        const mouth = new THREE.Mesh(
          new THREE.BoxGeometry(0.064, 0.011, 0.01),
          new THREE.MeshStandardMaterial({ color: 0x4a2a28, roughness: 0.9 })
        );
        mouth.position.set(0, -0.068, 0.156);
        headGroup.add(mouth);
      }
    }

    // Arms resting down
    [-0.36, 0.36].forEach((xOff) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.78, 8), coatMat);
      arm.position.set(xOff, 0.94, 0.04);
      root.add(arm);
    });

    root.scale.setScalar(orderData.heightScale || 1.0);
    // Start in the foggy street outside window (-Z)
    root.position.set(-1.9, 0.0, -5.6);
    root.rotation.y = 0; // Facing +Z (into the kiosk window)

    this.scene.add(root);
    this.group = root;
    this.parts = { neckPivot, headGroup, eyelids };
  }

  dismiss(isJumpscare = false) {
    if (!this.group) return;
    if (isJumpscare) {
      this.state = 'jumpscare';
      this.progress = 0;
    } else {
      this.state = 'leaving';
      this.progress = 0;
    }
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

    const targetZ = -2.28;
    const { neckPivot, headGroup, eyelids } = this.parts;

    if (this.state === 'approaching') {
      this.progress = Math.min(1, this.progress + dt * 0.42);
      const ease = 1 - Math.pow(1 - this.progress, 3);
      this.group.position.x = THREE.MathUtils.lerp(-1.9, 0.0, ease);
      this.group.position.z = THREE.MathUtils.lerp(-5.6, targetZ, ease);
      // Walking bob
      this.group.position.y = Math.abs(Math.sin(this.animTime * 6.5)) * 0.045 * (1 - ease * 0.6);
      if (this.progress >= 1) {
        this.state = 'waiting';
        this.group.position.set(0, 0, targetZ);
      }
    } else if (this.state === 'waiting') {
      // Subtle breathing
      this.group.position.y = Math.sin(this.animTime * 2.1) * 0.012;
      this.group.position.x = 0;
      this.group.position.z = targetZ;
    } else if (this.state === 'jumpscare') {
      this.progress += dt * 3.8;
      // Lunge right up against the window glass!
      this.group.position.z = THREE.MathUtils.lerp(targetZ, -1.84, Math.min(1, this.progress));
      this.group.position.x = (Math.random() - 0.5) * 0.08;
      this.group.position.y = (Math.random() - 0.5) * 0.05;
      if (this.progress >= 2.2) {
        this.state = 'leaving';
        this.progress = 0;
      }
    } else if (this.state === 'leaving') {
      this.progress = Math.min(1, this.progress + dt * 0.55);
      const ease = this.progress * this.progress;
      this.group.position.x = THREE.MathUtils.lerp(0.0, 2.6, ease);
      this.group.position.z = THREE.MathUtils.lerp(targetZ, -6.2, ease);
      this.group.position.y = Math.abs(Math.sin(this.animTime * 7.2)) * 0.04;
      if (this.progress >= 1) {
        this.clear();
        return;
      }
    }

    if (!this.data || !headGroup) return;

    // Anomaly-specific unsettling animations
    const type = this.data.type;
    if (type === 'necktilter') {
      // Creepy sharp sideways neck crank + sporadic twitch
      const baseTilt = 0.92 + Math.sin(this.animTime * 0.9) * 0.16;
      const twitch = Math.sin(this.animTime * 19) > 0.94 ? 0.14 : 0;
      neckPivot.rotation.z = baseTilt + twitch;
      headGroup.rotation.z = 0.25;
    } else if (type === 'unblinking') {
      // Relentlessly track player's eye position with micro-shiver
      const dx = cameraPos.x - this.group.position.x;
      const dz = cameraPos.z - this.group.position.z;
      const yaw = Math.atan2(dx, dz);
      headGroup.rotation.y = THREE.MathUtils.clamp(yaw, -0.75, 0.75) + (Math.random() - 0.5) * 0.014;
      headGroup.rotation.x = -0.04 + (Math.random() - 0.5) * 0.012;
      neckPivot.rotation.z = 0;
    } else if (type === 'threeeyes') {
      // Erratic laughing head bob & shoulder tremor
      headGroup.rotation.z = Math.sin(this.animTime * 4.5) * 0.18;
      headGroup.rotation.x = Math.sin(this.animTime * 9.0) * 0.07;
      neckPivot.rotation.z = Math.sin(this.animTime * 2.2) * 0.08;
    } else if (type === 'faceless') {
      // Slow eerie listening tilt
      headGroup.rotation.z = Math.sin(this.animTime * 0.85) * 0.22;
      headGroup.rotation.y = Math.sin(this.animTime * 0.55) * 0.18;
    } else {
      // Normal polite slight head look
      const dx = cameraPos.x - this.group.position.x;
      const dz = cameraPos.z - this.group.position.z;
      const yaw = Math.atan2(dx, dz) * 0.45;
      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, THREE.MathUtils.clamp(yaw, -0.4, 0.4), dt * 3);
      headGroup.rotation.z = Math.sin(this.animTime * 1.1) * 0.03;
    }

    // Blink logic: unblinking NEVER blinks!
    if (eyelids.length > 0 && type !== 'unblinking') {
      if (this.blinkDuration > 0) {
        this.blinkDuration -= dt;
        const closed = this.blinkDuration > 0 ? 1.0 : 0.05;
        eyelids.forEach((lid) => {
          lid.scale.y = closed;
        });
      } else {
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          this.blinkDuration = 0.13;
          this.blinkTimer = 2.0 + Math.random() * 2.6;
        }
      }
    }
  }
}
