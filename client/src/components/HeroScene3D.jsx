import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Tactical 3D Job-Radar Flight Deck:
 * Undulating topographic grid, 360° phosphor radar sweep beam,
 * vertical target lock beacons, and animated curving flight trajectories.
 */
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

    const width = container.clientWidth || 620;
    const height = container.clientHeight || 500;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070806, 0.055);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 4.9, 8.6);
    camera.lookAt(0, -0.35, 0);

    const rig = new THREE.Group();
    scene.add(rig);

    // 1. Undulating 3D Topographic Wireframe Terrain
    const terrainGeo = new THREE.PlaneGeometry(14, 14, 38, 38);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i += 1) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const dist = Math.hypot(x, z);
      const wave =
        (Math.sin(x * 0.6) * Math.cos(z * 0.6) * 0.42 +
          Math.sin(dist * 1.1) * 0.18) *
        Math.max(0.18, 1 - dist / 9.2);
      posAttr.setY(i, wave - 0.8);
      baseY[i] = wave - 0.8;
    }
    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0xc8ff3d,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    rig.add(terrain);

    // 2. Concentric Radar Range Rings
    const ringRadii = [1.5, 2.75, 4.0, 5.2];
    ringRadii.forEach((r, idx) => {
      const rGeo = new THREE.RingGeometry(r - 0.018, r + 0.018, 96);
      rGeo.rotateX(-Math.PI / 2);
      const rMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xc8ff3d : 0xff9f1c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: idx === 1 ? 0.42 : 0.22,
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.position.y = -0.52;
      rig.add(ring);
    });

    // Crosshair axis lines on radar floor
    const axisMat = new THREE.LineBasicMaterial({
      color: 0xf4f4ee,
      transparent: true,
      opacity: 0.12,
    });
    for (const angle of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) {
      const pts = [
        new THREE.Vector3(Math.cos(angle) * -5.4, -0.51, Math.sin(angle) * -5.4),
        new THREE.Vector3(Math.cos(angle) * 5.4, -0.51, Math.sin(angle) * 5.4),
      ];
      rig.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), axisMat));
    }

    // 3. Rotating 360° Phosphor Radar Sweep Wedge
    const sweepGeo = new THREE.CircleGeometry(5.18, 48, 0, Math.PI / 3.4);
    sweepGeo.rotateX(-Math.PI / 2);
    const sweepColors = [];
    const sPos = sweepGeo.attributes.position;
    for (let i = 0; i < sPos.count; i += 1) {
      const x = sPos.getX(i);
      const z = sPos.getZ(i);
      const ang = Math.atan2(-z, x);
      const intensity = Math.max(0, Math.min(1, ang / (Math.PI / 3.4)));
      const col = new THREE.Color(0xc8ff3d).multiplyScalar(0.08 + intensity * 0.65);
      sweepColors.push(col.r, col.g, col.b);
    }
    sweepGeo.setAttribute("color", new THREE.Float32BufferAttribute(sweepColors, 3));
    const sweepMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sweepMesh = new THREE.Mesh(sweepGeo, sweepMat);
    sweepMesh.position.y = -0.49;
    rig.add(sweepMesh);

    // Leading sharp edge of radar beam
    const leadLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.47, 0),
      new THREE.Vector3(5.2, -0.47, 0),
    ]);
    const leadLineMat = new THREE.LineBasicMaterial({ color: 0xc8ff3d, transparent: true, opacity: 0.9 });
    const leadLine = new THREE.Line(leadLineGeo, leadLineMat);
    sweepMesh.add(leadLine);

    // 4. Central Resume Core Hub Beacon
    const hubGeo = new THREE.OctahedronGeometry(0.46, 0);
    const hubMat = new THREE.MeshBasicMaterial({ color: 0xc8ff3d, wireframe: false });
    const hubMesh = new THREE.Mesh(hubGeo, hubMat);
    hubMesh.position.set(0, 0.45, 0);
    rig.add(hubMesh);

    const hubShellGeo = new THREE.OctahedronGeometry(0.72, 0);
    const hubShellMat = new THREE.MeshBasicMaterial({
      color: 0xff9f1c,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });
    const hubShell = new THREE.Mesh(hubShellGeo, hubShellMat);
    hubShell.position.set(0, 0.45, 0);
    rig.add(hubShell);

    // 5. Global Target Lock Pillars + Animated Flight Trajectory Arcs
    const targets = [
      { pos: [3.2, -0.5, -1.6], h: 1.5, color: 0xc8ff3d },   // India / APAC lock
      { pos: [-3.4, -0.5, -1.1], h: 1.9, color: 0xff9f1c },  // USA lock
      { pos: [-1.4, -0.5, -3.5], h: 1.3, color: 0x22e58b },  // Europe / UK lock
      { pos: [2.4, -0.5, 2.3], h: 1.2, color: 0xff9f1c },    // Singapore lock
      { pos: [-2.6, -0.5, 2.5], h: 1.65, color: 0xc8ff3d },  // Remote global lock
      { pos: [0.6, -0.5, 3.6], h: 1.1, color: 0x22e58b },    // Fresh ATS role
      { pos: [4.2, -0.5, 0.6], h: 1.35, color: 0xff9f1c },   // Fresh RSS role
    ];

    const arcs = [];
    const diamondGeo = new THREE.OctahedronGeometry(0.16, 0);
    const ringPingGeo = new THREE.RingGeometry(0.22, 0.28, 32);
    ringPingGeo.rotateX(-Math.PI / 2);

    targets.forEach((tgt, i) => {
      const [tx, ty, tz] = tgt.pos;
      const top = new THREE.Vector3(tx, ty + tgt.h, tz);

      // Vertical signal stem
      const stemGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(tx, ty, tz),
        top,
      ]);
      const stemMat = new THREE.LineBasicMaterial({ color: tgt.color, transparent: true, opacity: 0.72 });
      rig.add(new THREE.Line(stemGeo, stemMat));

      // Floating target diamond
      const dMesh = new THREE.Mesh(diamondGeo, new THREE.MeshBasicMaterial({ color: tgt.color }));
      dMesh.position.copy(top);
      rig.add(dMesh);

      // Base pulse ring
      const ping = new THREE.Mesh(
        ringPingGeo,
        new THREE.MeshBasicMaterial({
          color: tgt.color,
          transparent: true,
          opacity: 0.7,
          side: THREE.DoubleSide,
        })
      );
      ping.position.set(tx, ty + 0.03, tz);
      rig.add(ping);

      // Great-circle Bezier trajectory arc from hub to target
      const start = new THREE.Vector3(0, 0.45, 0);
      const mid = new THREE.Vector3(tx * 0.5, Math.max(tgt.h + 1.55, 2.2), tz * 0.5);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, top);
      const curvePts = curve.getPoints(44);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curvePts);
      const arcMat = new THREE.LineBasicMaterial({
        color: tgt.color,
        transparent: true,
        opacity: 0.26,
      });
      rig.add(new THREE.Line(arcGeo, arcMat));

      // Traveling luminous pulse bead along the arc
      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xf4f4ee })
      );
      rig.add(pulse);

      arcs.push({ curve, pulse, ping, diamond: dMesh, offset: i * 0.145, speed: 0.22 + (i % 3) * 0.06, baseH: ty + tgt.h });
    });

    // 6. Floating Tactical Telemetry Particles
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [new THREE.Color(0xc8ff3d), new THREE.Color(0xff9f1c), new THREE.Color(0xf4f4ee)];
    for (let i = 0; i < starCount; i += 1) {
      starPos[i * 3] = (Math.random() - 0.5) * 16;
      starPos[i * 3 + 1] = Math.random() * 6 - 0.5;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      const c = palette[i % palette.length];
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starsGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
    const stars = new THREE.Points(
      starsGeo,
      new THREE.PointsMaterial({
        size: 0.06,
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    rig.add(stars);

    // Smooth gimbal parallax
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

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 620;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.05 });
    io.observe(container);

    const onVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;

        rig.rotation.y = Math.sin(t * 0.14) * 0.18 + pointer.x * 0.32;
        rig.rotation.x = pointer.y * 0.12;

        // Sweep radar beam 360°
        sweepMesh.rotation.y = -t * 0.9;

        // Subtle breathing terrain
        for (let i = 0; i < posAttr.count; i += 1) {
          const x = posAttr.getX(i);
          const z = posAttr.getZ(i);
          posAttr.setY(i, baseY[i] + Math.sin(t * 1.1 + x * 0.55 + z * 0.45) * 0.08);
        }
        posAttr.needsUpdate = true;

        // Hub rotation
        hubMesh.rotation.y = t * 0.9;
        hubMesh.rotation.x = t * 0.45;
        hubShell.rotation.y = -t * 0.55;
        hubShell.rotation.z = t * 0.35;

        // Update traveling arc pulses & base pings
        for (const a of arcs) {
          const u = (t * a.speed + a.offset) % 1;
          a.curve.getPoint(u, a.pulse.position);
          a.diamond.rotation.y = t * 1.8;
          a.diamond.position.y = a.baseH + Math.sin(t * 2.4 + a.offset * 10) * 0.08;

          const pScale = 1 + ((t * 0.8 + a.offset * 4) % 1) * 1.8;
          a.ping.scale.set(pScale, pScale, 1);
          a.ping.material.opacity = Math.max(0, 0.72 * (1 - ((t * 0.8 + a.offset * 4) % 1)));
        }

        stars.rotation.y = t * 0.025;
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
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  if (fallback) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="h-64 w-64 rounded-full border border-[#c8ff3d]/40 shadow-[0_0_90px_rgba(200,255,61,0.2)]" />
        <div className="absolute h-40 w-40 rounded-full border border-[#ff9f1c]/45" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative cursor-crosshair ${className}`}
      aria-label="Interactive 3D JobPilot tactical radar deck"
    />
  );
}