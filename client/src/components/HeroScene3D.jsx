import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function HeroScene3D({ className = "" }) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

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
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    // Lighting
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0x6366f1, 28, 25);
    keyLight.position.set(4.5, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x22d3ee, 24, 25);
    rimLight.position.set(-4.5, -3.5, 4);
    scene.add(rimLight);

    const magentaLight = new THREE.PointLight(0xc084fc, 16, 20);
    magentaLight.position.set(0, -4, -3);
    scene.add(magentaLight);

    // Main rotating group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Inner faceted glass/metallic core
    const coreGeo = new THREE.IcosahedronGeometry(1.38, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x312e81,
      emissive: 0x1e1b4b,
      emissiveIntensity: 0.6,
      metalness: 0.55,
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // 2. Outer glowing geodesic wireframe shell
    const wireGeo = new THREE.IcosahedronGeometry(1.88, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // 3. Precision orbital rings (representing AI matching pipelines)
    const ring1Geo = new THREE.TorusGeometry(2.55, 0.022, 16, 120);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.65,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI / 2.6, 0.25, 0);
    rootGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.05, 0.015, 16, 140);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.42,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI / 3.1, 0.6, 0.4);
    rootGroup.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(2.15, 0.014, 12, 100);
    const ring3Mat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.45,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.set(0.85, -0.7, 0.2);
    rootGroup.add(ring3);

    // 4. Orbiting job-node satellites
    const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
    const nodeColors = [0x22d3ee, 0x34d399, 0xa5b4fc, 0xc084fc, 0xfbbf24];
    const satellites = [];
    for (let i = 0; i < 10; i += 1) {
      const mat = new THREE.MeshStandardMaterial({
        color: nodeColors[i % nodeColors.length],
        emissive: nodeColors[i % nodeColors.length],
        emissiveIntensity: 0.75,
        metalness: 0.4,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      const radius = 2.35 + (i % 3) * 0.42;
      const angle = (i / 10) * Math.PI * 2;
      const inclination = (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.16);
      satellites.push({ mesh, radius, angle, speed: 0.22 + (i % 4) * 0.07, inclination });
      rootGroup.add(mesh);
    }

    // 5. Starfield / neural dust particles
    const particleCount = 420;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x6366f1),
      new THREE.Color(0x22d3ee),
      new THREE.Color(0xc084fc),
      new THREE.Color(0xe2e8f0),
    ];

    for (let i = 0; i < particleCount; i += 1) {
      const r = 3.2 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Smooth pointer parallax
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });

    // Resize observer
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    // Pause when offscreen or tab hidden
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;

        rootGroup.rotation.y = t * 0.16 + pointer.x * 0.45;
        rootGroup.rotation.x = Math.sin(t * 0.25) * 0.1 + pointer.y * 0.35;

        coreMesh.rotation.z = t * 0.14;
        wireMesh.rotation.y = -t * 0.22;
        wireMesh.rotation.x = t * 0.12;

        ring1.rotation.z = t * 0.35;
        ring2.rotation.z = -t * 0.26;
        ring3.rotation.y = t * 0.4;

        for (const sat of satellites) {
          const a = sat.angle + t * sat.speed;
          sat.mesh.position.set(
            Math.cos(a) * sat.radius,
            Math.sin(a * 1.1) * Math.sin(sat.inclination) * sat.radius * 0.65,
            Math.sin(a) * sat.radius
          );
          sat.mesh.rotation.x = t * 1.1;
          sat.mesh.rotation.y = t * 0.9;
        }

        stars.rotation.y = -t * 0.03 + pointer.x * 0.08;
        stars.rotation.x = pointer.y * 0.06;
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
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="h-64 w-64 rounded-full bg-gradient-to-br from-indigo-500/35 via-cyan-400/20 to-purple-500/35 blur-2xl" />
        <div className="absolute h-52 w-52 rounded-full border border-indigo-400/40 shadow-[0_0_80px_rgba(99,102,241,0.35)]" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D JobPilot AI orbital visualization"
    />
  );
}