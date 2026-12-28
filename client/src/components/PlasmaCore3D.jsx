import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSurge;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vObjPos;
  varying float vNoise;

  // Compact 3D trigonometric fBM turbulence for smooth 60 FPS plasma morphing
  float gyroid(vec3 p) {
    return dot(sin(p), cos(p.yzx));
  }

  float plasmaFbm(vec3 p) {
    float n = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      n += a * gyroid(p);
      p = p * 1.92 + vec3(uTime * 0.28, -uTime * 0.21, uTime * 0.17);
      a *= 0.5;
    }
    return n;
  }

  void main() {
    vObjPos = position;
    vec3 p = normalize(position) * 2.4 + vec3(uTime * 0.35, -uTime * 0.24, uTime * 0.19);
    float n = plasmaFbm(p);
    vNoise = n;

    float disp = n * (0.145 + uSurge * 0.14);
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
    float v = sin(p.x * 3.1 + uTime * 1.3) * cos(p.y * 2.9 - uTime * 1.1);
    v += 0.55 * sin(p.z * 4.2 + p.x * 2.2 - uTime * 1.7);
    v += 0.35 * cos(length(p.xy) * 5.0 - uTime * 2.0);
    return v;
  }

  void main() {
    vec3 viewDir = normalize(vViewPos);
    vec3 norm = normalize(vNormal);
    float fresnel = pow(1.0 - max(dot(viewDir, norm), 0.0), 2.3);

    float vein = plasmaField(normalize(vObjPos) * 2.1 + vNoise * 1.4);
    float heat = clamp(0.45 + vNoise * 0.65 + vein * 0.28 + fresnel * 0.72 + uSurge * 0.32, 0.0, 1.45);

    vec3 deepVoid   = vec3(0.11, 0.01, 0.03);
    vec3 crimson    = vec3(0.95, 0.06, 0.19);
    vec3 moltenRed  = vec3(1.0,  0.26, 0.12);
    vec3 emberGold  = vec3(1.0,  0.58, 0.22);
    vec3 whiteHot   = vec3(1.0,  0.94, 0.90);

    vec3 col = mix(deepVoid, crimson, smoothstep(0.08, 0.52, heat));
    col = mix(col, moltenRed, smoothstep(0.46, 0.85, heat));
    col = mix(col, emberGold, smoothstep(0.80, 1.15, heat));
    col = mix(col, whiteHot, smoothstep(1.08, 1.42, heat));

    // Rim flare boosts volumetric glowing red plasma silhouette
    col += vec3(1.0, 0.14, 0.24) * fresnel * (1.25 + uSurge * 0.7);
    col += vec3(1.0, 0.45, 0.18) * pow(fresnel, 4.0) * 1.3;

    gl_FragColor = vec4(col, 0.98);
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
    float rim = pow(clamp(1.0 - viewDot, 0.0, 1.0), 2.8);
    float pulse = 0.88 + 0.12 * sin(uTime * 2.4);
    vec3 glowCol = mix(vec3(1.0, 0.06, 0.18), vec3(1.0, 0.36, 0.14), rim);
    float alpha = rim * (0.68 + uSurge * 0.32) * pulse;
    gl_FragColor = vec4(glowCol * 1.35, alpha);
  }
`;

/**
 * Interactive 3D GLSL Red Plasma Reactor Core:
 * - Real-time morphing plasma sphere (custom vertex + fragment shaders)
 * - Outer additive Fresnel corona shell
 * - 3 counter-rotating gyroscope rings with glowing nodes
 * - 7 orbiting job-feed satellites linked by curving plasma filament arcs
 * - 950+ swirling orbital plasma embers
 * - Click-triggered expanding 3D shockwave pulse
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

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 8.6);

    const rig = new THREE.Group();
    scene.add(rig);

    // 1. Custom GLSL Red Plasma Core Sphere
    const coreUniforms = {
      uTime: { value: 0 },
      uSurge: { value: 0 },
    };
    const coreGeo = new THREE.IcosahedronGeometry(1.52, 64);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: coreUniforms,
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      transparent: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rig.add(coreMesh);

    // 2. Volumetric Fresnel Corona Halo
    const haloGeo = new THREE.SphereGeometry(2.12, 48, 48);
    const haloMat = new THREE.ShaderMaterial({
      uniforms: coreUniforms,
      vertexShader: HALO_VERTEX_SHADER,
      fragmentShader: HALO_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    rig.add(haloMesh);

    // Inner wireframe plasma lattice
    const latticeGeo = new THREE.IcosahedronGeometry(1.88, 2);
    const latticeMat = new THREE.MeshBasicMaterial({
      color: 0xff2a4a,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
    });
    const lattice = new THREE.Mesh(latticeGeo, latticeMat);
    rig.add(lattice);

    // 3. Three Counter-Rotating 3D Gyroscope Rings
    const ringConfigs = [
      { r: 2.38, tube: 0.022, color: 0xff1e3c, tilt: [1.18, 0.25, 0], speed: 0.48, nodes: 4 },
      { r: 2.74, tube: 0.016, color: 0xff6a2a, tilt: [-0.95, 0.72, 0.3], speed: -0.34, nodes: 3 },
      { r: 3.12, tube: 0.014, color: 0xff2e55, tilt: [0.42, -1.1, 0.5], speed: 0.26, nodes: 5 },
    ];
    const rings = ringConfigs.map((cfg) => {
      const grp = new THREE.Group();
      grp.rotation.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2]);
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.r, cfg.tube, 12, 128),
        new THREE.MeshBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
        })
      );
      grp.add(mesh);

      // Glowing tick beacons mounted directly on each gyroscope ring
      const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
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

    // 4. 7 Orbiting Live-Feed Satellites + Plasma Arc Filaments
    const satellites = [];
    const satCount = 7;
    const satGeo = new THREE.SphereGeometry(0.095, 16, 16);
    const beadGeo = new THREE.SphereGeometry(0.052, 10, 10);

    for (let i = 0; i < satCount; i += 1) {
      const angle = (i / satCount) * Math.PI * 2;
      const radius = 2.95 + (i % 3) * 0.28;
      const yOffset = Math.sin(i * 2.1) * 1.15;
      const end = new THREE.Vector3(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
      const start = end.clone().normalize().multiplyScalar(1.56);
      const mid = start
        .clone()
        .lerp(end, 0.5)
        .add(new THREE.Vector3(Math.sin(i * 3.3) * 0.65, 0.65, Math.cos(i * 2.7) * 0.65));

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      const arcMat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0xff2a4a : 0xff7040,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
      });
      rig.add(new THREE.Line(arcGeo, arcMat));

      const satMesh = new THREE.Mesh(
        satGeo,
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xff5e3a : 0xff1e3c,
          blending: THREE.AdditiveBlending,
        })
      );
      satMesh.position.copy(end);
      rig.add(satMesh);

      const bead = new THREE.Mesh(
        beadGeo,
        new THREE.MeshBasicMaterial({ color: 0xfff5ee, blending: THREE.AdditiveBlending })
      );
      rig.add(bead);

      satellites.push({ curve, bead, satMesh, offset: i * 0.142, speed: 0.32 + (i % 3) * 0.08 });
    }

    // 5. Swirling 3D Plasma Ember Vortex (950 Particles)
    const particleCount = 950;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0xff1e3c),
      new THREE.Color(0xff4d2a),
      new THREE.Color(0xff9248),
      new THREE.Color(0xfff0ea),
    ];

    for (let i = 0; i < particleCount; i += 1) {
      const r = 1.9 + Math.pow(Math.random(), 0.72) * 3.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      pPositions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.052,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rig.add(particles);

    // 6. Click-Triggered 3D Plasma Shockwave Ring
    const shockGeo = new THREE.RingGeometry(1.5, 1.62, 72);
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xff5e3a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockwave = new THREE.Mesh(shockGeo, shockMat);
    rig.add(shockwave);

    // Interaction state
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let targetSurge = 0;
    let currentSurge = 0;
    let shockProgress = 1;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetSurge = 0.25;
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      targetSurge = 0;
    };
    const onPointerDown = () => {
      targetSurge = 1.0;
      shockProgress = 0;
    };
    const onPointerUp = () => {
      targetSurge = 0.25;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    container.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisChange);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();
      coreUniforms.uTime.value = prefersReducedMotion ? 0.5 : t;

      if (!prefersReducedMotion) {
        pointer.x += (pointer.tx - pointer.x) * 0.055;
        pointer.y += (pointer.ty - pointer.y) * 0.055;
        currentSurge += (targetSurge - currentSurge) * 0.07;
        coreUniforms.uSurge.value = currentSurge;

        rig.rotation.y = t * 0.14 + pointer.x * 0.55;
        rig.rotation.x = Math.sin(t * 0.22) * 0.12 + pointer.y * 0.35;

        coreMesh.rotation.y = t * 0.18;
        lattice.rotation.y = -t * 0.22;
        lattice.rotation.x = t * 0.12;

        rings.forEach((r, idx) => {
          r.grp.rotation.z = t * r.speed;
          r.grp.rotation.x += Math.sin(t * 0.3 + idx) * 0.001;
        });

        for (const sat of satellites) {
          const u = (t * sat.speed + sat.offset) % 1;
          sat.curve.getPoint(u, sat.bead.position);
          const s = 0.88 + Math.sin(t * 4.5 + sat.offset * 12) * 0.24;
          sat.satMesh.scale.setScalar(s);
        }

        particles.rotation.y = -t * 0.09;
        particles.rotation.z = Math.sin(t * 0.15) * 0.08;

        if (shockProgress < 1) {
          shockProgress = Math.min(1, shockProgress + 0.028);
          const ease = 1 - Math.pow(1 - shockProgress, 3);
          shockwave.lookAt(camera.position);
          shockwave.scale.setScalar(1 + ease * 2.15);
          shockMat.opacity = (1 - shockProgress) * 0.85;
        } else {
          shockMat.opacity = 0;
        }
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
        <div className="h-64 w-64 rounded-full bg-[radial-gradient(circle,#fff1e6_0%,#ff5e3a_28%,#ff1e3c_58%,transparent_75%)] shadow-[0_0_120px_rgba(255,30,60,0.8)]" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative cursor-pointer select-none ${className}`}
      title="Move cursor to orbit · Click to fire plasma shockwave"
      aria-label="Interactive 3D glowing red plasma reactor core"
    />
  );
}