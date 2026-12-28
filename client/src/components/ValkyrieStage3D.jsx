import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const TERRAIN_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uRippleCenter;
  uniform float uRippleTime;
  varying float vElevation;
  varying float vRipple;
  varying vec2 vWorldXZ;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float d = length(world.xz - uRippleCenter);

    float wave =
      sin(world.x * 0.38 + uTime * 0.72) * cos(world.z * 0.34 - uTime * 0.56) * 0.85 +
      sin(length(world.xz * vec2(0.28, 0.22)) - uTime * 1.1) * 0.55;

    // Gentle valley carving down the center so the helix sculpture stands proud
    float valley = smoothstep(0.0, 9.5, abs(world.x)) * 1.45;
    float ripWave = 0.0;
    if (uRippleTime < 3.6) {
      float front = uRippleTime * 8.2;
      float band = exp(-pow((d - front) * 0.55, 2.0));
      ripWave = band * sin((d - front) * 3.8) * (1.0 - uRippleTime / 3.6) * 1.25;
    }

    float y = wave + valley + ripWave - 3.65;
    world.y = y;

    vElevation = wave + valley + ripWave;
    vRipple = max(0.0, ripWave);
    vWorldXZ = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying float vElevation;
  varying float vRipple;
  varying vec2 vWorldXZ;

  void main() {
    float dist = length(vWorldXZ);
    float fade = 1.0 - smoothstep(10.0, 26.0, dist);

    // Crisp luminous wireframe coordinate lines inside the fragment shader
    vec2 grid = abs(fract(vWorldXZ * 0.55 - 0.5) - 0.5) / fwidth(vWorldXZ * 0.55);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);
    line = smoothstep(0.0, 1.0, line);

    float crest = smoothstep(-0.3, 2.1, vElevation);
    vec3 abyss = vec3(0.04, 0.006, 0.014);
    vec3 crimson = vec3(0.95, 0.06, 0.18);
    vec3 molten = vec3(1.0, 0.36, 0.12);
    vec3 hot = vec3(1.0, 0.82, 0.65);

    vec3 baseCol = mix(abyss, crimson * 0.35, crest * 0.55);
    vec3 lineCol = mix(crimson, molten, crest * 0.8 + vRipple * 0.6);
    lineCol = mix(lineCol, hot, clamp(vRipple * 0.85, 0.0, 0.9));

    vec3 col = mix(baseCol, lineCol * 1.45, line * (0.28 + crest * 0.62 + vRipple * 0.9));
    float alpha = fade * (0.45 + line * 0.55);
    gl_FragColor = vec4(col, alpha);
  }
`;

const createGlowSprite = () => {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.28, "rgba(255,165,130,0.88)");
  g.addColorStop(0.6, "rgba(255,24,56,0.38)");
  g.addColorStop(1, "rgba(255,10,30,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
};

/**
 * Full-bleed 3D Architectural Career-Helix & Molten Plasma Canyon Stage.
 * Completely distinct from generic sphere hero scenes:
 * - Infinite GLSL plasma wave canyon with click-triggered 3D shockwave ripples
 * - Counter-rotating Double-Helix DNA sculpture (Resume <-> Live Jobs sync)
 * - 5 orbiting translucent glass resume monolith sheets with animated laser scan bars
 * - Flanking crystalline obsidian spires for rich left/right widescreen depth
 * - 1,100 radial-glow ember spores drifting upward
 */
export default function ValkyrieStage3D({ className = "" }) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060103, 0.036);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
    camera.position.set(0, 1.8, 12.6);
    camera.lookAt(0, -0.4, 0);

    // 1. Full-bleed GLSL Plasma Wave Canyon Floor
    const terrainUniforms = {
      uTime: { value: 0 },
      uRippleCenter: { value: new THREE.Vector2(0, 0) },
      uRippleTime: { value: 99 },
    };
    const terrainGeo = new THREE.PlaneGeometry(54, 42, 92, 72);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = new THREE.ShaderMaterial({
      uniforms: terrainUniforms,
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrain);

    // 2. Monumental Double-Helix Career DNA Sculpture (center back depth)
    const helixGroup = new THREE.Group();
    helixGroup.position.set(0, 0.4, -2.5);
    scene.add(helixGroup);

    const rungCount = 26;
    const helixRadius = 2.65;
    const helixHeight = 11.4;
    const strandAPts = [];
    const strandBPts = [];
    const nodeGeo = new THREE.OctahedronGeometry(0.16, 0);
    const matA = new THREE.MeshBasicMaterial({ color: 0xff1e3c, blending: THREE.AdditiveBlending });
    const matB = new THREE.MeshBasicMaterial({ color: 0xff8a3d, blending: THREE.AdditiveBlending });
    const matRung = new THREE.LineBasicMaterial({ color: 0xff4058, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending });

    for (let i = 0; i < rungCount; i += 1) {
      const frac = i / (rungCount - 1);
      const y = (frac - 0.5) * helixHeight;
      const a = frac * Math.PI * 3.4;
      const pA = new THREE.Vector3(Math.cos(a) * helixRadius, y, Math.sin(a) * helixRadius);
      const pB = new THREE.Vector3(Math.cos(a + Math.PI) * helixRadius, y, Math.sin(a + Math.PI) * helixRadius);
      strandAPts.push(pA);
      strandBPts.push(pB);

      const nA = new THREE.Mesh(nodeGeo, matA);
      nA.position.copy(pA);
      helixGroup.add(nA);
      const nB = new THREE.Mesh(nodeGeo, matB);
      nB.position.copy(pB);
      helixGroup.add(nB);

      if (i % 2 === 0) {
        helixGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pA, pB]), matRung));
      }
    }

    const curveA = new THREE.CatmullRomCurve3(strandAPts);
    const curveB = new THREE.CatmullRomCurve3(strandBPts);
    helixGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curveA, 120, 0.032, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xff1e3c, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      )
    );
    helixGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curveB, 120, 0.032, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xff7038, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      )
    );

    // 3. Flanking Crystalline Obsidian & Plasma Monolith Spires (rich LEFT & RIGHT composition!)
    const spires = [];
    const spireCoords = [
      { x: -8.6, y: -0.6, z: -2.2, sx: 1.05, sy: 5.8, sz: 0.9, rot: 0.14 },
      { x: -6.4, y: -1.6, z: -0.6, sx: 0.65, sy: 3.6, sz: 0.65, rot: -0.2 },
      { x: -10.8, y: 0.2, z: -4.8, sx: 1.4, sy: 7.4, sz: 1.2, rot: 0.08 },
      { x: 8.6, y: -0.5, z: -2.0, sx: 1.05, sy: 5.9, sz: 0.9, rot: -0.14 },
      { x: 6.4, y: -1.7, z: -0.4, sx: 0.65, sy: 3.5, sz: 0.65, rot: 0.22 },
      { x: 10.9, y: 0.3, z: -4.6, sx: 1.4, sy: 7.6, sz: 1.2, rot: -0.09 },
    ];
    const spireEdgeMat = new THREE.LineBasicMaterial({
      color: 0xff2c48,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
    });
    const spireFillMat = new THREE.MeshBasicMaterial({
      color: 0x160408,
      transparent: true,
      opacity: 0.78,
    });

    spireCoords.forEach((cfg, idx) => {
      const geo = new THREE.BoxGeometry(cfg.sx, cfg.sy, cfg.sz);
      const grp = new THREE.Group();
      grp.position.set(cfg.x, cfg.y, cfg.z);
      grp.rotation.z = cfg.rot;
      grp.rotation.y = idx * 0.4;
      grp.add(new THREE.Mesh(geo, spireFillMat));
      grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), spireEdgeMat));
      scene.add(grp);
      spires.push({ grp, baseY: cfg.y, speed: 0.45 + idx * 0.1, phase: idx * 1.1 });
    });

    // 4. 6 Orbiting Translucent 3D Resume-Sheet Monoliths with Laser Scan Bars
    const sheets = [];
    const sheetGeo = new THREE.PlaneGeometry(1.15, 1.55);
    const sheetEdgeGeo = new THREE.EdgesGeometry(sheetGeo);
    const barGeo = new THREE.PlaneGeometry(1.12, 0.055);
    for (let i = 0; i < 6; i += 1) {
      const grp = new THREE.Group();
      grp.add(
        new THREE.Mesh(
          sheetGeo,
          new THREE.MeshBasicMaterial({
            color: 0xff1e3c,
            transparent: true,
            opacity: 0.06,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      );
      grp.add(
        new THREE.LineSegments(
          sheetEdgeGeo,
          new THREE.LineBasicMaterial({ color: i % 2 === 0 ? 0xff3b56 : 0xff8a4c, transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending })
        )
      );
      const scanBar = new THREE.Mesh(
        barGeo,
        new THREE.MeshBasicMaterial({ color: 0xffd2b8, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
      );
      scanBar.position.z = 0.01;
      grp.add(scanBar);
      scene.add(grp);
      sheets.push({ grp, scanBar, angle: (i / 6) * Math.PI * 2, radius: 4.8 + (i % 2) * 1.35, yBase: -0.4 + (i % 3) * 0.95, speed: 0.16 + (i % 3) * 0.04 });
    }

    // 5. 1,100 Soft Glowing Ember Spores
    const glowTex = createGlowSprite();
    const sporeCount = 1100;
    const spPos = new Float32Array(sporeCount * 3);
    const spCol = new Float32Array(sporeCount * 3);
    const pal = [new THREE.Color(0xff1738), new THREE.Color(0xff5e2e), new THREE.Color(0xffaa60), new THREE.Color(0xfff0ea)];
    for (let i = 0; i < sporeCount; i += 1) {
      spPos[i * 3] = (Math.random() - 0.5) * 32;
      spPos[i * 3 + 1] = Math.random() * 14 - 4.5;
      spPos[i * 3 + 2] = (Math.random() - 0.5) * 24 - 2;
      const c = pal[i % pal.length];
      spCol[i * 3] = c.r;
      spCol[i * 3 + 1] = c.g;
      spCol[i * 3 + 2] = c.b;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3));
    spGeo.setAttribute("color", new THREE.BufferAttribute(spCol, 3));
    const spores = new THREE.Points(
      spGeo,
      new THREE.PointsMaterial({
        size: 0.18,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(spores);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onClick = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const nz = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      terrainUniforms.uRippleCenter.value.set(nx * 14, nz * 10);
      terrainUniforms.uRippleTime.value = 0;
    };

    container.addEventListener("pointermove", onMove, { passive: true });
    container.addEventListener("pointerdown", onClick, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver((entries) => { isVisible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.02 });
    io.observe(container);
    const onVis = () => { isVisible = !document.hidden; };
    document.addEventListener("visibilitychange", onVis);

    let rafId = 0;
    const clock = new THREE.Clock();

    const draw = () => {
      const dt = clock.getDelta();
      const t = clock.elapsedTime;
      terrainUniforms.uTime.value = prefersReduced ? 0.5 : t;

      if (!prefersReduced) {
        if (terrainUniforms.uRippleTime.value < 3.6) {
          terrainUniforms.uRippleTime.value += Math.min(0.05, dt * 1.15);
        }

        pointer.x += (pointer.tx - pointer.x) * 0.04;
        pointer.y += (pointer.ty - pointer.y) * 0.04;

        camera.position.x = pointer.x * 2.1;
        camera.position.y = 1.9 + -pointer.y * 0.9 + Math.sin(t * 0.25) * 0.22;
        camera.lookAt(0, -0.35, -2);

        helixGroup.rotation.y = t * 0.28 + pointer.x * 0.35;
        helixGroup.rotation.z = Math.sin(t * 0.2) * 0.08 + 0.16;

        spires.forEach((sp) => {
          sp.grp.position.y = sp.baseY + Math.sin(t * sp.speed + sp.phase) * 0.35;
          sp.grp.rotation.y += 0.0022;
        });

        sheets.forEach((sh, i) => {
          const a = t * sh.speed + sh.angle;
          sh.grp.position.set(Math.cos(a) * sh.radius, sh.yBase + Math.sin(t * 0.9 + i) * 0.38, Math.sin(a) * (sh.radius * 0.58) - 2.2);
          sh.grp.lookAt(0, sh.grp.position.y, 12);
          sh.scanBar.position.y = Math.sin(t * 2.2 + i * 1.3) * 0.68;
        });

        const pos = spGeo.attributes.position.array;
        for (let i = 0; i < sporeCount; i += 1) {
          pos[i * 3 + 1] += 0.012 + (i % 5) * 0.002;
          if (pos[i * 3 + 1] > 9.5) pos[i * 3 + 1] = -4.2;
        }
        spGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (isVisible) draw();
    };

    draw();
    if (!prefersReduced) loop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerdown", onClick);
      glowTex.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  if (fallback) {
    return (
      <div className={`pointer-events-none bg-[radial-gradient(ellipse_at_50%_70%,rgba(255,23,56,0.32),transparent_65%)] ${className}`} />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`cursor-crosshair select-none ${className}`}
      aria-label="Interactive 3D molten plasma canyon and career DNA helix"
    />
  );
}