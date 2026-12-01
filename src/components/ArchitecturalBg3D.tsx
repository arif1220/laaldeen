import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface ArchitecturalBg3DProps {
  className?: string;
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2') ||
      probe.getContext('webgl') ||
      probe.getContext('experimental-webgl');
    if (!gl) return true;
    const glCtx = gl as WebGLRenderingContext;
    const ext = glCtx.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const rendererName = String(
        glCtx.getParameter(ext.UNMASKED_RENDERER_WEBGL) || ''
      );
      if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName)) {
        glCtx.getExtension('WEBGL_lose_context')?.loseContext();
        return true;
      }
    }
    glCtx.getExtension('WEBGL_lose_context')?.loseContext();
    return false;
  } catch {
    return true;
  }
}

function createMarbleTexture(
  baseHex: string,
  veinHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.5, 'rgba(0,0,0,0.04)');
    grad.addColorStop(1, 'rgba(255,255,255,0.05)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = veinHex;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 0.75;
      ctx.globalAlpha = i % 3 === 0 ? 0.28 : 0.16;
      let x = ((i * 37) % size) - 20;
      let y = 0;
      ctx.moveTo(x, y);
      for (let step = 1; step <= 8; step++) {
        x += Math.sin(step * 1.1 + i * 0.9) * 26 + 12;
        y = (step / 8) * size;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.globalAlpha = 0.14;
    ctx.fillStyle = accentHex;
    for (let p = 0; p < 48; p++) {
      const px = (p * 73) % size;
      const py = (p * 137) % size;
      ctx.fillRect(px, py, (p % 3) + 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSlabBevelGeometry(
  width: number,
  height: number,
  depth: number,
  chamfer = 0.05
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: chamfer,
    bevelSize: chamfer,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

interface SlabAssembly {
  group: THREE.Group;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  phase: number;
  bobAmp: number;
  rotSpeedY: number;
  rotSpeedX: number;
  parallaxWeight: number;
}

export function ArchitecturalBg3D({ className = '' }: ArchitecturalBg3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 720;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(0, 0.05, 11.2);

    const hemiLight = new THREE.HemisphereLight(0xfcfbf9, 0x3b0a11, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.9);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdce6f5, 1.05);
    rimLight.position.set(-7, -3, 5);
    scene.add(rimLight);

    const warmUnderLight = new THREE.DirectionalLight(0xc8a878, 0.65);
    warmUnderLight.position.set(0, -6, 3);
    scene.add(warmUnderLight);

    // Muted luxury stone textures so light and dark foreground text remain crisp
    const smokedTravertineTex = createMarbleTexture('#B8A592', '#6E584A', '#C8A878');
    const warmBasaltTex = createMarbleTexture('#3B2226', '#C8A878', '#1F0B0E');
    const oxbloodStoneTex = createMarbleTexture('#4C0E18', '#C8A878', '#22060A');

    const smokedTravertineMat = new THREE.MeshPhysicalMaterial({
      map: smokedTravertineTex,
      roughness: 0.48,
      metalness: 0.05,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
      transparent: true,
      opacity: 0.38,
    });

    const warmBasaltMat = new THREE.MeshStandardMaterial({
      map: warmBasaltTex,
      roughness: 0.42,
      metalness: 0.16,
      transparent: true,
      opacity: 0.48,
    });

    const oxbloodGlazeMat = new THREE.MeshPhysicalMaterial({
      map: oxbloodStoneTex,
      roughness: 0.28,
      metalness: 0.14,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      transparent: true,
      opacity: 0.56,
    });

    const champagneBrassMat = new THREE.MeshStandardMaterial({
      color: 0xc8a878,
      metalness: 0.92,
      roughness: 0.24,
      transparent: true,
      opacity: 0.72,
    });

    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: 0x361419,
      metalness: 0.72,
      roughness: 0.38,
      transparent: true,
      opacity: 0.5,
    });

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const disposableGeometries: THREE.BufferGeometry[] = [];

    function buildCompositeSlab(
      slabW: number,
      slabH: number,
      slabD: number,
      faceMat: THREE.Material
    ): THREE.Group {
      const g = new THREE.Group();

      const coreGeo = createSlabBevelGeometry(slabW, slabH, slabD, 0.04);
      disposableGeometries.push(coreGeo);
      const coreMesh = new THREE.Mesh(coreGeo, faceMat);
      g.add(coreMesh);

      const trimThickness = 0.028;
      const trimDepth = slabD + 0.09;
      const hBarGeo = new THREE.BoxGeometry(slabW + 0.11, trimThickness, trimDepth);
      const vBarGeo = new THREE.BoxGeometry(trimThickness, slabH + 0.11, trimDepth);
      disposableGeometries.push(hBarGeo, vBarGeo);

      const topBar = new THREE.Mesh(hBarGeo, champagneBrassMat);
      topBar.position.y = slabH / 2 + 0.04;
      const bottomBar = new THREE.Mesh(hBarGeo, champagneBrassMat);
      bottomBar.position.y = -slabH / 2 - 0.04;
      const leftBar = new THREE.Mesh(vBarGeo, champagneBrassMat);
      leftBar.position.x = -slabW / 2 - 0.04;
      const rightBar = new THREE.Mesh(vBarGeo, champagneBrassMat);
      rightBar.position.x = slabW / 2 + 0.04;
      g.add(topBar, bottomBar, leftBar, rightBar);

      const inlayGeo = new THREE.BoxGeometry(slabW * 0.74, 0.02, slabD + 0.1);
      const backPlateGeo = new THREE.BoxGeometry(slabW * 0.86, slabH * 0.86, 0.04);
      disposableGeometries.push(inlayGeo, backPlateGeo);

      const inlay = new THREE.Mesh(inlayGeo, champagneBrassMat);
      inlay.position.set(0, slabH * 0.22, 0.01);
      const backPlate = new THREE.Mesh(backPlateGeo, darkBronzeMat);
      backPlate.position.set(0.06, -0.06, -slabD * 0.65);
      g.add(inlay, backPlate);

      return g;
    }

    // Flank-framed architectural compositions keeping central hero & reading column open
    const slabConfigs: Array<{
      w: number;
      h: number;
      d: number;
      mat: THREE.Material;
      pos: [number, number, number];
      rot: [number, number, number];
      phase: number;
      bobAmp: number;
      rotSpeedY: number;
      rotSpeedX: number;
      parallax: number;
    }> = [
      {
        w: 2.05,
        h: 2.95,
        d: 0.16,
        mat: warmBasaltMat,
        pos: [-6.4, 1.45, -3.4],
        rot: [0.22, 0.56, -0.14],
        phase: 0.3,
        bobAmp: 0.18,
        rotSpeedY: 0.11,
        rotSpeedX: 0.05,
        parallax: 0.9,
      },
      {
        w: 2.3,
        h: 3.3,
        d: 0.18,
        mat: oxbloodGlazeMat,
        pos: [6.15, 0.95, -3.0],
        rot: [-0.18, -0.58, 0.12],
        phase: 1.7,
        bobAmp: 0.2,
        rotSpeedY: -0.1,
        rotSpeedX: 0.06,
        parallax: 1.05,
      },
      {
        w: 1.65,
        h: 2.35,
        d: 0.14,
        mat: oxbloodGlazeMat,
        pos: [-6.15, -2.5, -2.9],
        rot: [-0.26, 0.44, 0.18],
        phase: 3.1,
        bobAmp: 0.16,
        rotSpeedY: 0.12,
        rotSpeedX: -0.05,
        parallax: 0.85,
      },
      {
        w: 1.8,
        h: 2.5,
        d: 0.14,
        mat: smokedTravertineMat,
        pos: [5.95, -2.3, -2.8],
        rot: [0.24, -0.46, -0.16],
        phase: 4.4,
        bobAmp: 0.18,
        rotSpeedY: -0.11,
        rotSpeedX: -0.06,
        parallax: 0.9,
      },
      {
        w: 1.25,
        h: 1.75,
        d: 0.12,
        mat: smokedTravertineMat,
        pos: [-4.1, 3.65, -5.8],
        rot: [0.34, 0.28, -0.2],
        phase: 2.3,
        bobAmp: 0.12,
        rotSpeedY: 0.08,
        rotSpeedX: 0.04,
        parallax: 0.45,
      },
      {
        w: 1.3,
        h: 1.85,
        d: 0.12,
        mat: warmBasaltMat,
        pos: [3.95, -3.65, -5.6],
        rot: [-0.3, -0.28, 0.2],
        phase: 5.1,
        bobAmp: 0.14,
        rotSpeedY: -0.08,
        rotSpeedX: 0.04,
        parallax: 0.5,
      },
    ];

    const assemblies: SlabAssembly[] = slabConfigs.map((cfg) => {
      const group = buildCompositeSlab(cfg.w, cfg.h, cfg.d, cfg.mat);
      group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      group.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      worldGroup.add(group);
      return {
        group,
        basePos: new THREE.Vector3(...cfg.pos),
        baseRot: new THREE.Euler(...cfg.rot),
        phase: cfg.phase,
        bobAmp: cfg.bobAmp,
        rotSpeedY: cfg.rotSpeedY,
        rotSpeedX: cfg.rotSpeedX,
        parallaxWeight: cfg.parallax,
      };
    });

    // Subtle isometric architectural CAD datum grid in deep background
    const gridPoints: number[] = [];
    const span = 16;
    const step = 2.2;
    for (let x = -span; x <= span; x += step) {
      gridPoints.push(x, -span, -8.5, x, span, -8.5);
    }
    for (let y = -span; y <= span; y += step) {
      gridPoints.push(-span, y, -8.5, span, y, -8.5);
    }
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(gridPoints, 3)
    );
    disposableGeometries.push(gridGeo);
    const gridMat = new THREE.LineBasicMaterial({
      color: 0xc8a878,
      transparent: true,
      opacity: 0.14,
    });
    const architecturalGrid = new THREE.LineSegments(gridGeo, gridMat);
    architecturalGrid.rotation.set(0.18, -0.14, 0.06);
    worldGroup.add(architecturalGrid);

    // Subtle floating brass prism accents on outer architectural margin
    const prismGeo = new THREE.OctahedronGeometry(0.13, 0);
    disposableGeometries.push(prismGeo);
    const prismOffsets: Array<[number, number, number]> = [
      [-4.95, 2.55, -2.1],
      [4.9, 2.35, -2.0],
      [-4.85, -1.55, -1.9],
      [4.75, -1.45, -1.9],
    ];
    const prisms = prismOffsets.map((p, idx) => {
      const m = new THREE.Mesh(prismGeo, champagneBrassMat);
      m.position.set(p[0], p[1], p[2]);
      m.userData = { base: new THREE.Vector3(...p), phase: idx * 1.4 };
      worldGroup.add(m);
      return m;
    });

    const updateCameraFraming = (w: number, h: number) => {
      const aspect = Math.max(w / Math.max(h, 1), 0.45);
      camera.aspect = aspect;
      camera.position.z = aspect < 0.8 ? 16.2 : aspect < 1.2 ? 13.0 : 11.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    updateCameraFraming(width, height);

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let targetScrollRatio = 0;
    let smoothScrollRatio = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      targetMouseX = THREE.MathUtils.clamp(nx, -1, 1);
      targetMouseY = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      targetScrollRatio = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth || 1280;
      const h = container.clientHeight || window.innerHeight || 720;
      updateCameraFraming(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    onScroll();

    let disposed = false;
    let animId = 0;
    let timeoutId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const rawGl = renderer.getContext() as WebGL2RenderingContext;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      if (isSoftwareGl && typeof rawGl.fenceSync === 'function') {
        const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          const poll = () => {
            if (disposed) return;
            const status = rawGl.clientWaitSync(sync, 0, 0);
            if (status === rawGl.TIMEOUT_EXPIRED) {
              timeoutId = window.setTimeout(poll, 4);
              return;
            }
            rawGl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 80);
          };
          timeoutId = window.setTimeout(poll, 4);
          return;
        }
      }
      if (isSoftwareGl) {
        timeoutId = window.setTimeout(cb, 80);
      } else {
        animId = window.requestAnimationFrame(cb);
      }
    };

    const renderSceneFrame = (dt: number) => {
      elapsed += dt;
      smoothMouseX = THREE.MathUtils.damp(smoothMouseX, targetMouseX, 3.2, dt);
      smoothMouseY = THREE.MathUtils.damp(smoothMouseY, targetMouseY, 3.2, dt);
      smoothScrollRatio = THREE.MathUtils.damp(
        smoothScrollRatio,
        targetScrollRatio,
        4.0,
        dt
      );

      camera.position.x = smoothMouseX * 0.45;
      camera.position.y = 0.05 - smoothScrollRatio * 1.2 - smoothMouseY * 0.28;
      camera.lookAt(0, -smoothScrollRatio * 1.0, -2.2);

      architecturalGrid.rotation.z = 0.06 + smoothScrollRatio * 0.14;
      architecturalGrid.position.y = -smoothScrollRatio * 0.85;

      for (let i = 0; i < assemblies.length; i++) {
        const a = assemblies[i];
        const t = elapsed + a.phase;
        a.group.position.x =
          a.basePos.x + smoothMouseX * 0.25 * a.parallaxWeight;
        a.group.position.y =
          a.basePos.y +
          Math.sin(t * 0.55) * a.bobAmp +
          (0.5 - smoothScrollRatio) * 0.65 * a.parallaxWeight;
        a.group.rotation.y =
          a.baseRot.y +
          Math.sin(t * 0.35) * 0.16 +
          smoothMouseX * 0.14 * a.parallaxWeight +
          smoothScrollRatio * a.rotSpeedY * 2.0;
        a.group.rotation.x =
          a.baseRot.x +
          Math.cos(t * 0.3) * 0.1 -
          smoothMouseY * 0.11 * a.parallaxWeight +
          smoothScrollRatio * a.rotSpeedX * 1.8;
      }

      for (let i = 0; i < prisms.length; i++) {
        const p = prisms[i];
        const base = p.userData.base as THREE.Vector3;
        const ph = p.userData.phase as number;
        p.position.y = base.y + Math.sin(elapsed * 0.8 + ph) * 0.16;
        p.rotation.y = elapsed * 0.45 + ph;
        p.rotation.x = elapsed * 0.3 + ph;
      }

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderSceneFrame(0.016);
    } else {
      const tick = () => {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        renderSceneFrame(dt);
        afterDraw(tick);
      };
      renderSceneFrame(0.016);
      afterDraw(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      disposableGeometries.forEach((g) => g.dispose());
      smokedTravertineTex.dispose();
      warmBasaltTex.dispose();
      oxbloodStoneTex.dispose();
      smokedTravertineMat.dispose();
      warmBasaltMat.dispose();
      oxbloodGlazeMat.dispose();
      champagneBrassMat.dispose();
      darkBronzeMat.dispose();
      gridMat.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`fixed inset-0 z-[5] pointer-events-none select-none overflow-hidden opacity-85 ${className}`}
    />
  );
}
