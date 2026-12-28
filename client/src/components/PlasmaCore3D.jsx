import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSurge;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vObjPos;
  varying float vNoise;

  float gyroid(vec3 p) {
    return dot(sin(p), cos(p.yzx));
  }

  float plasmaFbm(vec3 p) {
    float n = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      n += a * gyroid(p);
      p = p * 1.94 + vec3(uTime * 0.30, -uTime * 0.22, uTime * 0.19);
      a *= 0.5;
    }
    return n;
  }

  void main() {
    vObjPos = position;
    vec3 p = normalize(position) * 2.5 + vec3(uTime * 0.38, -uTime * 0.25, uTime * 0.21);
    float n = plasmaFbm(p);
    vNoise = n;

    float disp = n * (0.155 + uSurge * 0.16);
    vec3 displaced = position + normal * disp;

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSurge;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vObjPos;
  varying float vNoise;

  float plasmaField(vec3 p) {
    float v = sin(p.x * 3.3 + uTime * 1.4) * cos(p.y * 3.0 - uTime * 1.2);
    v += 0.55 * sin(p.z * 4.4 + p.x * 2.4 - uTime * 1.85);
    v += 0.38 * cos(length(p.xy) * 5.2 - uTime * 2.2);
    return v;
  }

  void main() {
    vec3 viewDir = normalize(vViewPos);
    vec3 norm = normalize(vNormal);
    float fresnel = pow(1.0 - max(dot(viewDir, norm), 0.0), 2.2);

    float vein = plasmaField(normalize(vObjPos) * 2.2 + vNoise * 1.45);
    float heat = clamp(0.46 + vNoise * 0.68 + vein * 0.30 + fresnel * 0.78 + uSurge * 0.35, 0.0, 1.5);

    vec3 deepVoid  = vec3(0.09, 0.01, 0.025);
    vec3 crimson   = vec3(0.96, 0.05, 0.19);
    vec3 moltenRed = vec3(1.0,  0.26, 0.11);
    vec3 emberGold = vec3(1.0,  0.60, 0.22);
    vec3 whiteHot  = vec3(1.0,  0.95, 0.91);

    vec3 col = mix(deepVoid, crimson, smoothstep(0.06, 0.48, heat));
    col = mix(col, moltenRed, smoothstep(0.44, 0.84, heat));
    col = mix(col, emberGold, smoothstep(0.78, 1.15, heat));
    col = mix(col, whiteHot, smoothstep(1.06, 1.42, heat));

    col += vec3(1.0, 0.12, 0.24) * fresnel * (1.35 + uSurge * 0.75);
    col += vec3(1.0, 0.48, 0.18) * pow(fresnel, 3.8) * 1.35;

    gl_FragColor = vec4(col, 0.99);
  }
`;

const HALO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSurge;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    float viewDot = abs(dot(normalize(vNormal), normalize(vViewPos)));
    float rim = pow(clamp(1.0 - viewDot, 0.0, 1.0), 2.6);
    float pulse = 0.86 + 0.14 * sin(uTime * 2.5);
    vec3 glowCol = mix(vec3(1.0, 0.05, 0.17), vec3(1.0, 0.38, 0.15), rim);
    float alpha = rim * (0.72 + uSurge * 0.35) * pulse;
    gl_FragColor = vec4(glowCol * 1.42, alpha);
  }
`;

// Swirling Saturn-like glowing plasma accretion disc shader
const DISC_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISC_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSurge;
  varying vec2 vUv;

  void main() {
    float r = length(vUv);
    if (r < 0.44 || r > 1.0) discard;

    float angle = atan(vUv.y, vUv.x);
    float spiral1 = sin(angle * 5.0 - r * 16.0 + uTime * 3.2) * 0.5 + 0.5;
    float spiral2 = sin(angle * 9.0 + r * 22.0 - uTime * 2.4) * 0.5 + 0.5;
    float energy = spiral1 * 0.65 + spiral2 * 0.35;

    float fadeIn = smoothstep(0.44, 0.54, r);
    float fadeOut = 1.0 - smoothstep(0.68, 1.0, r);
    float band = fadeIn * fadeOut;

    vec3 innerCol = vec3(1.0, 0.72, 0.35);
    vec3 midCol   = vec3(1.0, 0.12, 0.24);
    vec3 outerCol = vec3(0.55, 0.02, 0.14);

    vec3 col = mix(innerCol, midCol, smoothstep(0.44, 0.72, r));
    col = mix(col, outerCol, smoothstep(0.72, 1.0, r));
    col *= 0.8 + energy * (1.2 + uSurge * 0.8);

    float alpha = band * (0.25 + energy * 0.52 + uSurge * 0.18);
    gl_FragColor = vec4(col, alpha);
  }
`;

const createGlowTexture = () => {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.24, "rgba(255,180,150,0.92)");
  g.addColorStop(0.55, "rgba(255,30,60,0.42)");
  g.addColorStop(1, "rgba(255,10,35,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
};

/**
 * Hyper-Reactor 3D Red Plasma Core:
 * - Morphing GLSL plasma sphere + Fresnel corona halo + wireframe lattice
 * - Swirling GLSL Saturn-style accretion vortex disc
 * - 3 counter-rotating gyroscope rings with diamond beacons
 * - 4 animated crackling 3D plasma lightning arcs
 * - 7 orbiting job-feed satellites linked by curving energy filaments
 * - 1,400 radial-glow vortex particles
 * - Hexagonal holographic projection ring beneath the reactor
 * - Dual click-triggered expanding 3D shockwaves
 */
export default function PlasmaCore3D({ className = "" }) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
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

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 560;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 8.35);

    const rig = new THREE.Group();
    scene.add(rig);

    const uniforms = { uTime: { value: 0 }, uSurge: { value: 0 } };

    // 1. Molten Red GLSL Plasma Sphere
    const coreMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.56, 64),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: CORE_VERTEX_SHADER,
        fragmentShader: CORE_FRAGMENT_SHADER,
        transparent: true,
      })
    );
    rig.add(coreMesh);

    // 2. Outer Fresnel Corona Shell
    const haloMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.18, 48, 48),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: HALO_VERTEX_SHADER,
        fragmentShader: HALO_FRAGMENT_SHADER,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      })
    );
    rig.add(haloMesh);

    // Wireframe plasma lattice shell
    const lattice = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.92, 2),
      new THREE.MeshBasicMaterial({
        color: 0xff2a4a,
        wireframe: true,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
      })
    );
    rig.add(lattice);

    // 3. Swirling GLSL Plasma Accretion Vortex Disc
    const accretionDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(7.35, 7.35, 1, 1),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: DISC_VERTEX_SHADER,
        fragmentShader: DISC_FRAGMENT_SHADER,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    accretionDisc.rotation.set(-Math.PI * 0.42, 0.24, 0);
    rig.add(accretionDisc);

    // 4. Three Counter-Rotating 3D Gyroscope Rings
    const ringConfigs = [
      { r: 2.48, tube: 0.025, color: 0xff1e3c, tilt: [1.18, 0.25, 0], speed: 0.52, nodes: 4 },
      { r: 2.86, tube: 0.018, color: 0xff6a2a, tilt: [-0.95, 0.72, 0.3], speed: -0.36, nodes: 4 },
      { r: 3.24, tube: 0.014, color: 0xff2e55, tilt: [0.42, -1.1, 0.5], speed: 0.28, nodes: 6 },
    ];
    const rings = ringConfigs.map((cfg) => {
      const grp = new THREE.Group();
      grp.rotation.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2]);
      grp.add(
        new THREE.Mesh(
          new THREE.TorusGeometry(cfg.r, cfg.tube, 12, 128),
          new THREE.MeshBasicMaterial({
            color: cfg.color,
            transparent: true,
            opacity: 0.78,
            blending: THREE.AdditiveBlending,
          })
        )
      );
      const nodeGeo = new THREE.OctahedronGeometry(0.095, 0);
      for (let i = 0; i < cfg.nodes; i += 1) {
        const a = (i / cfg.nodes) * Math.PI * 2;
        const node = new THREE.Mesh(
          nodeGeo,
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xfff0ea : 0xff405a,
            blending: THREE.AdditiveBlending,
          })
        );
        node.position.set(Math.cos(a) * cfg.r, Math.sin(a) * cfg.r, 0);
        grp.add(node);
      }
      rig.add(grp);
      return { grp, speed: cfg.speed };
    });

    // 5. Hexagonal Holographic Base Projection Platform
    const baseGrp = new THREE.Group();
    baseGrp.position.y = -2.35;
    [1.65, 2.35, 3.05].forEach((r, i) => {
      const hex = new THREE.RingGeometry(r - 0.025, r + 0.025, 6);
      hex.rotateX(-Math.PI / 2);
      baseGrp.add(
        new THREE.Mesh(
          hex,
          new THREE.MeshBasicMaterial({
            color: i === 1 ? 0xff6a2a : 0xff1e3c,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.34 - i * 0.07,
            blending: THREE.AdditiveBlending,
          })
        )
      );
    });
    rig.add(baseGrp);

    // 6. 7 Orbiting Live-Feed Satellites + Filament Arcs
    const satellites = [];
    const satGeo = new THREE.SphereGeometry(0.098, 16, 16);
    const beadGeo = new THREE.SphereGeometry(0.056, 10, 10);
    for (let i = 0; i < 7; i += 1) {
      const angle = (i / 7) * Math.PI * 2;
      const radius = 3.08 + (i % 3) * 0.25;
      const yOffset = Math.sin(i * 2.1) * 1.18;
      const end = new THREE.Vector3(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
      const start = end.clone().normalize().multiplyScalar(1.6);
      const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3(Math.sin(i * 3.3) * 0.65, 0.68, Math.cos(i * 2.7) * 0.65));

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      rig.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)),
          new THREE.LineBasicMaterial({
            color: i % 2 === 0 ? 0xff2a4a : 0xff7040,
            transparent: true,
            opacity: 0.48,
            blending: THREE.AdditiveBlending,
          })
        )
      );
      const satMesh = new THREE.Mesh(
        satGeo,
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff5e3a : 0xff1e3c, blending: THREE.AdditiveBlending })
      );
      satMesh.position.copy(end);
      rig.add(satMesh);
      const bead = new THREE.Mesh(beadGeo, new THREE.MeshBasicMaterial({ color: 0xfff5ee, blending: THREE.AdditiveBlending }));
      rig.add(bead);
      satellites.push({ curve, bead, satMesh, offset: i * 0.142, speed: 0.34 + (i % 3) * 0.08 });
    }

    // 7. Crackling 3D Plasma Lightning Bolts
    const boltSegments = 14;
    const bolts = Array.from({ length: 4 }, (_, i) => {
      const positions = new Float32Array((boltSegments + 1) * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0xffe4d6 : 0xff425c,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      });
      const line = new THREE.Line(geo, mat);
      rig.add(line);
      return { line, geo, mat, seed: i * 1.7 + 0.5 };
    });

    const updateBolt = (bolt, t) => {
      const pos = bolt.geo.attributes.position.array;
      const theta = bolt.seed * 2.3 + Math.floor(t * 7.5 + bolt.seed) * 1.3;
      const phi = (Math.sin(bolt.seed * 4.1 + Math.floor(t * 6.0)) * 0.65) + Math.PI * 0.5;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      );
      const innerR = 1.56;
      const outerR = 2.65 + (bolt.seed % 0.5);
      const jitterScale = 0.24 + uniforms.uSurge.value * 0.18;

      for (let s = 0; s <= boltSegments; s += 1) {
        const u = s / boltSegments;
        const r = innerR + (outerR - innerR) * u;
        const envelope = Math.sin(u * Math.PI);
        pos[s * 3] = dir.x * r + (Math.random() - 0.5) * jitterScale * envelope;
        pos[s * 3 + 1] = dir.y * r + (Math.random() - 0.5) * jitterScale * envelope;
        pos[s * 3 + 2] = dir.z * r + (Math.random() - 0.5) * jitterScale * envelope;
      }
      bolt.geo.attributes.position.needsUpdate = true;
      bolt.mat.opacity = (0.3 + Math.random() * 0.58) * (0.65 + uniforms.uSurge.value * 0.55);
    };

    // 8. 1,400 Soft Radial-Glow Orbital Plasma Vortex Particles
    const glowTex = createGlowTexture();
    const particleCount = 1400;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0xff1e3c),
      new THREE.Color(0xff542c),
      new THREE.Color(0xff9c48),
      new THREE.Color(0xfff2eb),
    ];

    for (let i = 0; i < particleCount; i += 1) {
      const band = i % 3 === 0 ? 0.34 : 0.85;
      const r = 1.92 + Math.pow(Math.random(), 0.72) * 3.55;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * band;
      pPositions[i * 3 + 2] = r * Math.cos(phi);
      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.135,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    rig.add(particles);

    // 9. Dual Expanding 3D Shockwave Rings
    const makeShock = (col) =>
      new THREE.Mesh(
        new THREE.RingGeometry(1.5, 1.66, 72),
        new THREE.MeshBasicMaterial({
          color: col,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
    const shockA = makeShock(0xff6a33);
    const shockB = makeShock(0xff1e3c);
    rig.add(shockA);
    rig.add(shockB);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let targetSurge = 0;
    let currentSurge = 0;
    let shockAProgress = 1;
    let shockBProgress = 1;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetSurge = 0.28;
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      targetSurge = 0;
    };
    const onPointerDown = () => {
      targetSurge = 1.0;
      shockAProgress = 0;
      shockBProgress = -0.18;
    };
    const onPointerUp = () => { targetSurge = 0.28; };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    container.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver((entries) => { isVisible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.05 });
    io.observe(container);
    const onVisChange = () => { isVisible = !document.hidden; };
    document.addEventListener("visibilitychange", onVisChange);

    let rafId = 0;
    let boltTick = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();
      uniforms.uTime.value = prefersReducedMotion ? 0.5 : t;

      if (!prefersReducedMotion) {
        pointer.x += (pointer.tx - pointer.x) * 0.055;
        pointer.y += (pointer.ty - pointer.y) * 0.055;
        currentSurge += (targetSurge - currentSurge) * 0.075;
        uniforms.uSurge.value = currentSurge;

        rig.rotation.y = t * 0.14 + pointer.x * 0.6;
        rig.rotation.x = Math.sin(t * 0.22) * 0.1 + pointer.y * 0.35;

        coreMesh.rotation.y = t * 0.2;
        lattice.rotation.y = -t * 0.24;
        lattice.rotation.x = t * 0.14;
        accretionDisc.rotation.z = t * 0.28;
        baseGrp.rotation.y = -t * 0.18;

        rings.forEach((r, idx) => {
          r.grp.rotation.z = t * r.speed;
          r.grp.rotation.x += Math.sin(t * 0.3 + idx) * 0.001;
        });

        for (const sat of satellites) {
          const u = (t * sat.speed + sat.offset) % 1;
          sat.curve.getPoint(u, sat.bead.position);
          const s = 0.88 + Math.sin(t * 4.5 + sat.offset * 12) * 0.25;
          sat.satMesh.scale.setScalar(s);
        }

        boltTick += 1;
        if (boltTick % 3 === 0) {
          bolts.forEach((b) => updateBolt(b, t));
        }

        particles.rotation.y = -t * 0.085;
        particles.rotation.z = Math.sin(t * 0.16) * 0.08;

        if (shockAProgress < 1) {
          shockAProgress = Math.min(1, shockAProgress + 0.026);
          const ease = 1 - Math.pow(1 - shockAProgress, 3);
          shockA.lookAt(camera.position);
          shockA.scale.setScalar(1 + ease * 2.4);
          shockA.material.opacity = (1 - shockAProgress) * 0.9;
        } else shockA.material.opacity = 0;

        if (shockBProgress < 1) {
          shockBProgress = Math.min(1, shockBProgress + 0.024);
          if (shockBProgress > 0) {
            const ease = 1 - Math.pow(1 - shockBProgress, 3);
            shockB.lookAt(camera.position);
            shockB.scale.setScalar(1 + ease * 2.9);
            shockB.material.opacity = (1 - shockBProgress) * 0.65;
          } else shockB.material.opacity = 0;
        } else shockB.material.opacity = 0;
      }

      renderer.render(scene, camera);
    };

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (isVisible) renderFrame();
    };

    renderFrame();
    if (!prefersReducedMotion) loop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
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
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="h-72 w-72 rounded-full bg-[radial-gradient(circle,#fff1e6_0%,#ff5e3a_28%,#ff1e3c_58%,transparent_75%)] shadow-[0_0_130px_rgba(255,30,60,0.85)]" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative cursor-pointer select-none ${className}`}
      title="Move cursor to orbit · Click core to fire dual plasma shockwaves"
      aria-label="Interactive 3D glowing red plasma hyper-reactor core"
    />
  );
}