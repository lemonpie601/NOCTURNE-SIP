import * as THREE from 'three';

/**
 * Configures a CanvasTexture for authentic PSX nearest-neighbor pixelated look
 * (no mipmaps, sharp chunky texels).
 */
export function makePSXTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Patches any Three.js material with authentic PlayStation 1 (PSX) GTE effects:
 * 1) Clip-space vertex snapping (classic PS1 polygon wobble/jitter)
 * 2) 4x4 Ordered Bayer dithering + 15-bit RGB555 color quantization
 */
export function applyPSXMaterial(material, options = {}) {
  const snapX = options.snapX ?? 160.0;
  const snapY = options.snapY ?? 120.0;
  const colorSteps = options.colorSteps ?? 26.0; // ~5-bit per channel

  if (options.flatShading !== false && 'flatShading' in material) {
    material.flatShading = true;
  }

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPsxSnap = { value: new THREE.Vector2(snapX, snapY) };
    shader.uniforms.uPsxSteps = { value: colorSteps };

    // Inject clip-space vertex snapping right after #include <project_vertex>
    shader.vertexShader =
      `uniform vec2 uPsxSnap;\n` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
        #include <project_vertex>
        if (gl_Position.w > 0.0001) {
          vec2 snapped = floor((gl_Position.xy / gl_Position.w) * uPsxSnap + 0.5) / uPsxSnap;
          gl_Position.xy = snapped * gl_Position.w;
        }
        `
      );

    // Inject 4x4 Bayer dithering + RGB555 color banding at end of fragment shader
    const bayerFn = `
      uniform float uPsxSteps;
      float psxBayer4x4(vec2 pos) {
        int x = int(mod(pos.x, 4.0));
        int y = int(mod(pos.y, 4.0));
        int idx = y * 4 + x;
        if (idx == 0) return 0.0 / 16.0;
        if (idx == 1) return 8.0 / 16.0;
        if (idx == 2) return 2.0 / 16.0;
        if (idx == 3) return 10.0 / 16.0;
        if (idx == 4) return 12.0 / 16.0;
        if (idx == 5) return 4.0 / 16.0;
        if (idx == 6) return 14.0 / 16.0;
        if (idx == 7) return 6.0 / 16.0;
        if (idx == 8) return 3.0 / 16.0;
        if (idx == 9) return 11.0 / 16.0;
        if (idx == 10) return 1.0 / 16.0;
        if (idx == 11) return 9.0 / 16.0;
        if (idx == 12) return 15.0 / 16.0;
        if (idx == 13) return 7.0 / 16.0;
        if (idx == 14) return 13.0 / 16.0;
        return 5.0 / 16.0;
      }
    `;

    shader.fragmentShader =
      bayerFn +
      shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        #include <dithering_fragment>
        float dither = (psxBayer4x4(gl_FragCoord.xy) - 0.5) / uPsxSteps;
        gl_FragColor.rgb = floor((gl_FragColor.rgb + dither) * uPsxSteps + 0.5) / uPsxSteps;
        `
      );
  };

  material.customProgramCacheKey = () => `psx_${snapX}_${snapY}_${colorSteps}`;
  return material;
}

/**
 * Helper to create a PSX-styled Lambert material (classic Gouraud/flat look).
 */
export function psxLambert(params, psxOpts = {}) {
  return applyPSXMaterial(new THREE.MeshLambertMaterial(params), psxOpts);
}

/**
 * Helper to create a PSX-styled Basic material (emissive/unlit labels, eyes, neon).
 */
export function psxBasic(params, psxOpts = {}) {
  return applyPSXMaterial(new THREE.MeshBasicMaterial(params), {
    flatShading: false,
    ...psxOpts,
  });
}

/**
 * Computes low-resolution PS1 render dimensions matching the viewport aspect ratio.
 */
export function getPSXResolution(containerWidth, containerHeight, targetHeight = 260) {
  const aspect = Math.max(0.5, containerWidth / Math.max(1, containerHeight));
  const h = targetHeight;
  const w = Math.max(160, Math.round(h * aspect));
  return { width: w, height: h };
}
