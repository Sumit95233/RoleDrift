import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const SPORE_VERTEX = /* glsl */ `
  uniform float uTime;
  attribute float aSpeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec3 p = position;
    p.y = mod(position.y + uTime * aSpeed + 4.5, 15.0) - 4.5;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(24.0 / -mv.z, 2.0, 9.5);
    gl_Position = projectionMatrix * mv;
  }
`;

const SPORE_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r = length(d) * 2.0;
    if (r > 1.0 || r < 0.24) discard;
    float glow = pow(1.0 - r, 2.2);
    gl_FragColor = vec4(vColor, glow * 0.85);
  }
`;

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
      sin(world.x * 0.36 + uTime * 0.8) * cos(world.z * 0.32 - uTime * 0.62) * 0.92 +
      sin(length(world.xz * vec2(0.28, 0.22)) - uTime * 1.25) * 0.62;

    float valley = smoothstep(0.0, 9.2, abs(world.x)) * 1.55;
    float ripWave = 0.0;
    if (uRippleTime < 4.2) {
      float front = uRippleTime * 7.6;
      float band = exp(-pow((d - front) * 0.52, 2.0));
      ripWave = band * sin((d - front) * 3.6) * (1.0 - uRippleTime / 4.2) * 1.35;
    }

    world.y = wave + valley + ripWave - 3.65;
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
    float fade = 1.0 - smoothstep(10.5, 27.0, dist);

    vec2 grid = abs(fract(vWorldXZ * 0.54 - 0.5) - 0.5) / fwidth(vWorldXZ * 0.54);
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);
    line = smoothstep(0.0, 1.0, line);

    float crest = smoothstep(-0.3, 2.2, vElevation);
    float pulseSweep = 0.5 + 0.5 * sin(vWorldXZ.y * 0.4 - uTime * 1.8);

    vec3 abyss = vec3(0.04, 0.005, 0.015);
    vec3 crimson = vec3(0.98, 0.06, 0.19);
    vec3 molten = vec3(1.0, 0.38, 0.12);
    vec3 hot = vec3(1.0, 0.85, 0.68);

    vec3 baseCol = mix(abyss, crimson * 0.42, crest * 0.55);
    vec3 lineCol = mix(crimson, molten, crest * 0.78 + pulseSweep * 0.18 + vRipple * 0.65);
    lineCol = mix(lineCol, hot, clamp(vRipple * 0.9, 0.0, 0.95));

    vec3 col = mix(baseCol, lineCol * 1.55, line * (0.34 + crest * 0.64 + vRipple * 0.95));
    float alpha = fade * (0.48 + line * 0.56);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Volumetric Crimson Plasma Eclipse / Horizon Portal Shader behind the Helix
const PORTAL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float r = length(vUv);
    if (r > 1.0) discard;

    float ang = atan(vUv.y, vUv.x);
    float corona =
      0.5 + 0.5 * sin(ang * 7.0 - uTime * 1.9 + r * 6.0) *
      cos(ang * 4.0 + uTime * 1.3 - r * 5.0);

    float ring = exp(-pow((r - 0.62) * 8.5, 2.0));
    float innerHalo = exp(-pow((r - 0.52) * 4.2, 2.0)) * 0.65;
    float outerFade = (1.0 - smoothstep(0.62, 1.0, r)) * smoothstep(0.28, 0.52, r);

    vec3 crimson = vec3(1.0, 0.06, 0.20);
    vec3 ember = vec3(1.0, 0.42, 0.14);
    vec3 coreWhite = vec3(1.0, 0.92, 0.85);

    vec3 col = mix(crimson, ember, corona * 0.85 + ring * 0.5);
    col = mix(col, coreWhite, pow(ring, 2.4) * 0.72);

    float alpha = (ring * (0.55 + corona * 0.35) + innerHalo * 0.42 + outerFade * 0.34 * corona);
    gl_FragColor = vec4(col * 1.35, clamp(alpha, 0.0, 0.85));
  }
`;

/**
 * Maximum-Overdrive Full-Bleed 3D Plasma World:
 * - Volumetric GLSL crimson eclipse/portal corona framing the centerpiece
 * - Counter-rotating Career DNA double-helix with glowing traveling energy pulses
 * - Infinite GLSL molten wave canyon with autonomous periodic shockwave rings
 * - Flanking obsidian monolith spires projecting vertical plasma light cones
 * - 6 orbiting translucent glass resume monoliths with laser scan sweeps
 * - 3D warp-speed crimson/gold star streaks + 1,200 rising glowing embers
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
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    const width = Math.max(320, Math.round((container.clientWidth || window.innerWidth) * 0.92));
    const height = Math.max(240, Math.round((container.clientHeight || 760) * 0.92));
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060103, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 130);
    camera.position.set(0, 1.8, 12.8);
    camera.lookAt(0, -0.35, -2);

    // 1. Infinite GLSL Plasma Wave Canyon Floor
    const terrainUniforms = {
      uTime: { value: 0 },
      uRippleCenter: { value: new THREE.Vector2(0, -1.5) },
      uRippleTime: { value: 0.4 },
    };
    const terrainGeo = new THREE.PlaneGeometry(58, 46, 48, 36);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrain = new THREE.Mesh(
      terrainGeo,
      new THREE.ShaderMaterial({
        uniforms: terrainUniforms,
        vertexShader: TERRAIN_VERTEX,
        fragmentShader: TERRAIN_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(terrain);

    // 2. Towering GLSL Plasma Eclipse Portal Halo behind the Helix
    const portalUniforms = { uTime: { value: 0 } };
    const portalMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(13.4, 13.4, 1, 1),
      new THREE.ShaderMaterial({
        uniforms: portalUniforms,
        vertexShader: PORTAL_VERTEX,
        fragmentShader: PORTAL_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    portalMesh.position.set(0, 0.55, -8.2);
    scene.add(portalMesh);

    // Crisp outer segmented mechanical orbital ring framing the portal
    const haloRingA = new THREE.Mesh(
      new THREE.TorusGeometry(4.95, 0.025, 6, 64),
      new THREE.MeshBasicMaterial({ color: 0xff2a4a, transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending })
    );
    haloRingA.position.set(0, 0.55, -7.8);
    scene.add(haloRingA);

    const haloRingB = new THREE.Mesh(
      new THREE.TorusGeometry(5.6, 0.014, 6, 64),
      new THREE.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending })
    );
    haloRingB.position.set(0, 0.55, -7.6);
    scene.add(haloRingB);

    // 3. Monumental Double-Helix Career DNA Sculpture + Traveling Energy Pulses
    const helixGroup = new THREE.Group();
    helixGroup.position.set(0, 0.35, -2.8);
    scene.add(helixGroup);

    const rungCount = 28;
    const helixRadius = 2.85;
    const helixHeight = 12.2;
    const strandAPts = [];
    const strandBPts = [];
    const nodeGeo = new THREE.OctahedronGeometry(0.18, 0);
    const matA = new THREE.MeshBasicMaterial({ color: 0xff1e3c, blending: THREE.AdditiveBlending });
    const matB = new THREE.MeshBasicMaterial({ color: 0xff8a3d, blending: THREE.AdditiveBlending });
    const matRung = new THREE.LineBasicMaterial({ color: 0xff465c, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending });

    for (let i = 0; i < rungCount; i += 1) {
      const frac = i / (rungCount - 1);
      const y = (frac - 0.5) * helixHeight;
      const a = frac * Math.PI * 3.6;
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
        new THREE.TubeGeometry(curveA, 84, 0.042, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xff1e3c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
      )
    );
    helixGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curveB, 84, 0.042, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xff7038, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
      )
    );

    // Bright traveling white-hot energy beads racing along both helix strands
    const pulseGeo = new THREE.SphereGeometry(0.13, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfff4ea, blending: THREE.AdditiveBlending });
    const helixPulses = [0, 0.33, 0.66].flatMap((off) => [
      { mesh: new THREE.Mesh(pulseGeo, pulseMat), curve: curveA, offset: off, speed: 0.24 },
      { mesh: new THREE.Mesh(pulseGeo, pulseMat), curve: curveB, offset: off + 0.16, speed: 0.24 },
    ]);
    helixPulses.forEach((p) => helixGroup.add(p.mesh));

    // 4. Flanking Obsidian Monolith Spires + Vertical Plasma Light Beams
    const spires = [];
    const spireCoords = [
      { x: -9.2, y: -0.6, z: -2.4, sx: 1.1, sy: 6.2, sz: 0.95, rot: 0.12, beam: true },
      { x: -6.8, y: -1.7, z: -0.6, sx: 0.68, sy: 3.8, sz: 0.68, rot: -0.18, beam: false },
      { x: -11.4, y: 0.3, z: -5.2, sx: 1.5, sy: 7.8, sz: 1.2, rot: 0.07, beam: true },
      { x: 9.2, y: -0.5, z: -2.2, sx: 1.1, sy: 6.2, sz: 0.95, rot: -0.12, beam: true },
      { x: 6.8, y: -1.8, z: -0.4, sx: 0.68, sy: 3.7, sz: 0.68, rot: 0.2, beam: false },
      { x: 11.5, y: 0.4, z: -5.0, sx: 1.5, sy: 8.0, sz: 1.2, rot: -0.08, beam: true },
    ];
    const spireEdgeMat = new THREE.LineBasicMaterial({ color: 0xff2c48, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending });
    const spireFillMat = new THREE.MeshBasicMaterial({ color: 0x160408, transparent: true, opacity: 0.84 });
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff2444, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

    spireCoords.forEach((cfg, idx) => {
      const geo = new THREE.BoxGeometry(cfg.sx, cfg.sy, cfg.sz);
      const grp = new THREE.Group();
      grp.position.set(cfg.x, cfg.y, cfg.z);
      grp.rotation.z = cfg.rot;
      grp.rotation.y = idx * 0.42;
      grp.add(new THREE.Mesh(geo, spireFillMat));
      grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), spireEdgeMat));
      if (cfg.beam) {
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.28, 12, 8, 1, true), beamMat);
        beam.position.y = cfg.sy * 0.5 + 5.8;
        grp.add(beam);
      }
      scene.add(grp);
      spires.push({ grp, baseY: cfg.y, speed: 0.48 + idx * 0.08, phase: idx * 1.1 });
    });

    // 5. 6 Orbiting Translucent Glass Resume Sheets with Laser Scan Bars
    const sheets = [];
    const sheetGeo = new THREE.PlaneGeometry(1.18, 1.58);
    const sheetEdgeGeo = new THREE.EdgesGeometry(sheetGeo);
    const barGeo = new THREE.PlaneGeometry(1.16, 0.06);
    for (let i = 0; i < 6; i += 1) {
      const grp = new THREE.Group();
      grp.add(
        new THREE.Mesh(
          sheetGeo,
          new THREE.MeshBasicMaterial({ color: 0xff1e3c, transparent: true, opacity: 0.08, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
        )
      );
      grp.add(
        new THREE.LineSegments(
          sheetEdgeGeo,
          new THREE.LineBasicMaterial({ color: i % 2 === 0 ? 0xff425c : 0xff8a4c, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
        )
      );
      const scanBar = new THREE.Mesh(
        barGeo,
        new THREE.MeshBasicMaterial({ color: 0xffe2d0, transparent: true, opacity: 0.95, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
      );
      scanBar.position.z = 0.01;
      grp.add(scanBar);
      scene.add(grp);
      sheets.push({ grp, scanBar, angle: (i / 6) * Math.PI * 2, radius: 5.1 + (i % 2) * 1.4, yBase: -0.3 + (i % 3) * 0.95, speed: 0.17 + (i % 3) * 0.04 });
    }

    // 6. 3D Warp-Speed Depth Streaks racing subtly toward the camera
    const streakCount = 32;
    const streaks = [];
    const streakMat = new THREE.LineBasicMaterial({ color: 0xff5430, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending });
    for (let i = 0; i < streakCount; i += 1) {
      const x = (Math.random() - 0.5) * 28;
      const y = (Math.random() - 0.5) * 14 + 0.5;
      const z = -22 + Math.random() * 32;
      const len = 0.9 + Math.random() * 1.8;
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, len)]);
      const line = new THREE.Line(geo, streakMat);
      line.position.set(x, y, z);
      scene.add(line);
      streaks.push({ line, speed: 4.5 + Math.random() * 6.5 });
    }

    // 7. 520 Pure-GPU Rising Ember Spores (zero CPU loop, zero buffer re-upload per frame)
    const sporeUniforms = { uTime: { value: 0 } };
    const sporeCount = 520;
    const spPos = new Float32Array(sporeCount * 3);
    const spCol = new Float32Array(sporeCount * 3);
    const spSpeed = new Float32Array(sporeCount);
    const pal = [new THREE.Color(0xff1738), new THREE.Color(0xff622e), new THREE.Color(0xffb268), new THREE.Color(0xfff2eb)];
    for (let i = 0; i < sporeCount; i += 1) {
      spPos[i * 3] = (Math.random() - 0.5) * 34;
      spPos[i * 3 + 1] = Math.random() * 15 - 4.5;
      spPos[i * 3 + 2] = (Math.random() - 0.5) * 26 - 2;
      const c = pal[i % pal.length];
      spCol[i * 3] = c.r;
      spCol[i * 3 + 1] = c.g;
      spCol[i * 3 + 2] = c.b;
      spSpeed[i] = 0.55 + (i % 7) * 0.16;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3));
    spGeo.setAttribute("aColor", new THREE.BufferAttribute(spCol, 3));
    spGeo.setAttribute("aSpeed", new THREE.BufferAttribute(spSpeed, 1));
    scene.add(
      new THREE.Points(
        spGeo,
        new THREE.ShaderMaterial({
          uniforms: sporeUniforms,
          vertexShader: SPORE_VERTEX,
          fragmentShader: SPORE_FRAGMENT,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );

    let isVisible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      if (!isVisible) return;
      pointer.tx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      pointer.ty = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = Math.max(320, Math.round((container.clientWidth || window.innerWidth) * 0.92));
      const h = Math.max(240, Math.round((container.clientHeight || 760) * 0.92));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    const io = new IntersectionObserver((entries) => { isVisible = entries[0]?.isIntersecting ?? true; }, { rootMargin: "-68px 0px 0px 0px", threshold: 0.05 });
    io.observe(container);
    const onVis = () => { isVisible = !document.hidden; };
    document.addEventListener("visibilitychange", onVis);

    let rafId = 0;
    const clock = new THREE.Clock();

    const draw = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      terrainUniforms.uTime.value = prefersReduced ? 0.5 : t;
      portalUniforms.uTime.value = prefersReduced ? 0.5 : t;
      sporeUniforms.uTime.value = prefersReduced ? 0.5 : t;

      if (!prefersReduced) {
        // Autonomous continuous breathing shockwave across the canyon floor every 4.2s
        terrainUniforms.uRippleTime.value += dt * 0.92;
        if (terrainUniforms.uRippleTime.value > 4.2) {
          terrainUniforms.uRippleTime.value = 0;
          terrainUniforms.uRippleCenter.value.set(Math.sin(t * 0.4) * 3.5, -1.8);
        }

        pointer.x += (pointer.tx - pointer.x) * 0.045;
        pointer.y += (pointer.ty - pointer.y) * 0.045;

        camera.position.x = pointer.x * 2.3;
        camera.position.y = 1.9 + -pointer.y * 0.95 + Math.sin(t * 0.28) * 0.24;
        camera.lookAt(0, -0.35, -2.4);

        portalMesh.rotation.z = t * 0.08;
        haloRingA.rotation.z = t * 0.16;
        haloRingA.rotation.x = Math.sin(t * 0.25) * 0.18;
        haloRingB.rotation.z = -t * 0.11;
        haloRingB.rotation.y = Math.cos(t * 0.22) * 0.2;

        helixGroup.rotation.y = t * 0.3 + pointer.x * 0.38;
        helixGroup.rotation.z = Math.sin(t * 0.22) * 0.09 + 0.16;

        helixPulses.forEach((p) => {
          const u = (t * p.speed + p.offset) % 1;
          p.curve.getPoint(u, p.mesh.position);
        });

        spires.forEach((sp) => {
          sp.grp.position.y = sp.baseY + Math.sin(t * sp.speed + sp.phase) * 0.36;
          sp.grp.rotation.y += 0.0024;
        });

        sheets.forEach((sh, i) => {
          const a = t * sh.speed + sh.angle;
          sh.grp.position.set(Math.cos(a) * sh.radius, sh.yBase + Math.sin(t * 0.95 + i) * 0.4, Math.sin(a) * (sh.radius * 0.6) - 2.4);
          sh.grp.lookAt(0, sh.grp.position.y, 12);
          sh.scanBar.position.y = Math.sin(t * 2.4 + i * 1.3) * 0.7;
        });

        streaks.forEach((s) => {
          s.line.position.z += s.speed * dt;
          if (s.line.position.z > 13) s.line.position.z = -24;
        });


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
      window.removeEventListener("pointermove", onMove);
      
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
      <div className={`pointer-events-none bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,23,56,0.34),transparent_65%)] ${className}`} />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none will-change-transform ${className}`}
      aria-hidden="true"
    />
  );
}