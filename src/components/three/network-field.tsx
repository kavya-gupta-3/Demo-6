"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from "@react-three/drei";
import { useTheme } from "next-themes";

/**
 * The hero's ambient scene: a slow neural lattice.
 *
 * Everything here was picked for what it costs, not for what it looks like in
 * isolation:
 *
 *  - Nodes are one `InstancedMesh` (1 draw call), not 90 meshes.
 *  - Edges are one `LineSegments` over a pre-allocated buffer whose
 *    `drawRange` is narrowed each frame, so the geometry is never
 *    reallocated and the GPU never sees a new buffer.
 *  - The distant dust is one `Points` object with a generated 64px sprite —
 *    no texture download, no second request.
 *  - There is no post-processing. Bloom on a full-screen background is the
 *    single most expensive thing you can add for the least visual return;
 *    the glow here is CSS radial gradients layered behind the canvas, which
 *    cost nothing and composite on the GPU anyway.
 *
 * The module is loaded through `next/dynamic`, so three.js is absent from the
 * initial bundle and never downloads at all on devices that fail the
 * capability probe in `useCanRender3D`.
 */

/**
 * Theme palette for the scene.
 *
 * Not a tint of the same setup. Additive blending is what makes the lattice
 * glow against near-black — and it is also what makes it *completely
 * invisible* against near-white, because adding light to white produces
 * white. So the light theme switches to normal blending, drops the colours
 * two steps darker, and raises the opacities to compensate for the loss of
 * the additive lift.
 */
const PALETTE = {
  dark: {
    node: "#a78bfa",
    nodeAlt: "#67e8f9",
    link: new THREE.Color("#7c8cf8"),
    linkStrength: 0.55,
    dust: "#9fb4ff",
    dustOpacity: 0.5,
    fog: "#0b0b16",
    blending: THREE.AdditiveBlending,
    nodeOpacity: 0.85,
  },
  light: {
    node: "#6d4bd8",
    nodeAlt: "#0e8fa8",
    link: new THREE.Color("#6f6bd0"),
    linkStrength: 0.42,
    dust: "#8a92c8",
    dustOpacity: 0.34,
    fog: "#eef0f8",
    blending: THREE.NormalBlending,
    nodeOpacity: 0.6,
  },
} as const;

type Palette = (typeof PALETTE)[keyof typeof PALETTE];

const NODE_COUNT = 78;
/** Nodes closer than this (world units) get an edge drawn between them. */
const LINK_DISTANCE = 2.35;
/** Ceiling on simultaneous edges — sizes the buffer once, at mount. */
const MAX_LINKS = 420;
const BOUNDS = new THREE.Vector3(11, 6.2, 4.5);

interface Node {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  scale: number;
}

function createNodes(): Node[] {
  const nodes: Node[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      position: new THREE.Vector3(
        (Math.random() * 2 - 1) * BOUNDS.x,
        (Math.random() * 2 - 1) * BOUNDS.y,
        (Math.random() * 2 - 1) * BOUNDS.z,
      ),
      // Slow enough that the lattice reads as "alive" rather than "animated".
      velocity: new THREE.Vector3(
        (Math.random() * 2 - 1) * 0.06,
        (Math.random() * 2 - 1) * 0.05,
        (Math.random() * 2 - 1) * 0.035,
      ),
      scale: 0.026 + Math.random() * 0.03,
    });
  }
  return nodes;
}

function Lattice({
  pointer,
  degraded,
  palette,
}: {
  pointer: React.RefObject<THREE.Vector2>;
  degraded: boolean;
  palette: Palette;
}) {
  const nodes = React.useMemo(createNodes, []);
  const dummy = React.useMemo(() => new THREE.Object3D(), []);

  const meshRef = React.useRef<THREE.InstancedMesh>(null);
  const linesRef = React.useRef<THREE.LineSegments>(null);
  const groupRef = React.useRef<THREE.Group>(null);

  /** Pre-allocated edge geometry. Positions and per-vertex alpha are written
   *  in place every frame; the buffers themselves never change size. */
  const linkGeometry = React.useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(MAX_LINKS * 6), 3),
    );
    geometry.setAttribute(
      "aAlpha",
      new THREE.BufferAttribute(new Float32Array(MAX_LINKS * 2), 1),
    );
    return geometry;
  }, []);

  React.useEffect(() => () => linkGeometry.dispose(), [linkGeometry]);

  /**
   * Edges fade with distance, and a `LineBasicMaterial` cannot do per-vertex
   * opacity — `vertexColors` only covers RGB. A ten-line ShaderMaterial is
   * cheaper and more honest than faking the falloff with three overlapping
   * line sets at fixed opacities.
   */
  const linkMaterial = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: palette.blending,
        uniforms: { uColor: { value: palette.link.clone() } },
        vertexShader: /* glsl */ `
          attribute float aAlpha;
          varying float vAlpha;
          void main() {
            vAlpha = aAlpha;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            gl_FragColor = vec4(uColor, vAlpha);
          }
        `,
      }),
    // Rebuilt on a theme change: `blending` is compiled into the material's
    // program, so mutating it in place would need `needsUpdate` anyway.
    [palette],
  );

  React.useEffect(() => () => linkMaterial.dispose(), [linkMaterial]);

  // Instance colours are static per theme — write them once, not every frame.
  React.useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const alt = new THREE.Color(palette.nodeAlt);
    const base = new THREE.Color(palette.node);
    for (let i = 0; i < NODE_COUNT; i++) {
      mesh.setColorAt(i, i % 3 === 0 ? alt : base);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [palette]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    const lines = linesRef.current;
    if (!mesh || !lines) return;

    // Clamp: a backgrounded tab resumes with a delta of several seconds, which
    // would teleport every node across the bounds in one step.
    const dt = Math.min(delta, 0.05);

    for (let i = 0; i < NODE_COUNT; i++) {
      const node = nodes[i];
      node.position.addScaledVector(node.velocity, dt);

      // Reflect at the bounds rather than wrapping — wrapping makes edges
      // snap across the full width of the screen when a node teleports.
      if (Math.abs(node.position.x) > BOUNDS.x) node.velocity.x *= -1;
      if (Math.abs(node.position.y) > BOUNDS.y) node.velocity.y *= -1;
      if (Math.abs(node.position.z) > BOUNDS.z) node.velocity.z *= -1;

      dummy.position.copy(node.position);
      dummy.scale.setScalar(node.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    // --- Edges -----------------------------------------------------------
    const positions = linkGeometry.attributes.position.array as Float32Array;
    const alphas = linkGeometry.attributes.aAlpha.array as Float32Array;
    let link = 0;

    for (let i = 0; i < NODE_COUNT && link < MAX_LINKS; i++) {
      for (let j = i + 1; j < NODE_COUNT && link < MAX_LINKS; j++) {
        // distanceToSquared avoids ~3,000 sqrt calls per frame; only the
        // survivors pay for the root.
        const d2 = nodes[i].position.distanceToSquared(nodes[j].position);
        if (d2 > LINK_DISTANCE * LINK_DISTANCE) continue;

        const fade = 1 - Math.sqrt(d2) / LINK_DISTANCE;
        const p = link * 6;
        const a = link * 2;

        positions[p] = nodes[i].position.x;
        positions[p + 1] = nodes[i].position.y;
        positions[p + 2] = nodes[i].position.z;
        positions[p + 3] = nodes[j].position.x;
        positions[p + 4] = nodes[j].position.y;
        positions[p + 5] = nodes[j].position.z;

        // Squared falloff: linear fade leaves a visible ring of half-lit
        // lines at exactly the threshold radius.
        alphas[a] = alphas[a + 1] = fade * fade * palette.linkStrength;
        link++;
      }
    }

    linkGeometry.setDrawRange(0, link * 2);
    linkGeometry.attributes.position.needsUpdate = true;
    linkGeometry.attributes.aAlpha.needsUpdate = true;

    // --- Parallax --------------------------------------------------------
    if (groupRef.current) {
      const p = pointer.current;
      const t = state.clock.elapsedTime;
      // Damped, not assigned: the lag is what makes the lattice feel like it
      // sits behind the page rather than being glued to the cursor.
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        p.x * 0.12 + Math.sin(t * 0.05) * 0.03,
        1.6,
        dt,
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -p.y * 0.09,
        1.6,
        dt,
      );
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, NODE_COUNT]}>
        <sphereGeometry args={[1, degraded ? 6 : 12, degraded ? 6 : 12]} />
        <meshBasicMaterial toneMapped={false} transparent opacity={palette.nodeOpacity} />
      </instancedMesh>

      <lineSegments ref={linesRef} geometry={linkGeometry} material={linkMaterial} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Distant dust — one draw call, one generated sprite                         */
/* -------------------------------------------------------------------------- */

function Dust({ palette, count = 900 }: { palette: Palette; count?: number }) {
  const ref = React.useRef<THREE.Points>(null);

  const geometry = React.useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() * 2 - 1) * 20;
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * 12;
      // Pushed behind the lattice so it reads as depth, not as more nodes.
      positions[i * 3 + 2] = -4 - Math.random() * 16;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  /** Soft round sprite, drawn once on a 64px canvas. A square `pointsMaterial`
   *  point is the tell of an unfinished particle field. */
  const sprite = React.useMemo(() => {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.45)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  // three does not garbage-collect GPU resources; dispose them explicitly.
  React.useEffect(
    () => () => {
      geometry.dispose();
      sprite.dispose();
    },
    [geometry, sprite],
  );

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.z = t * 0.008;
    ref.current.position.y = Math.sin(t * 0.06) * 0.5;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        map={sprite}
        size={0.09}
        sizeAttenuation
        color={palette.dust}
        transparent
        opacity={palette.dustOpacity}
        depthWrite={false}
        blending={palette.blending}
      />
    </points>
  );
}

/* -------------------------------------------------------------------------- */
/*  Camera rig                                                                 */
/* -------------------------------------------------------------------------- */

function CameraRig({ pointer }: { pointer: React.RefObject<THREE.Vector2> }) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * 0.9, 1.4, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.current.y * 0.55, 1.4, dt);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* -------------------------------------------------------------------------- */
/*  Scene root                                                                 */
/* -------------------------------------------------------------------------- */

export default function NetworkField() {
  const pointer = React.useRef(new THREE.Vector2(0, 0));
  const [degraded, setDegraded] = React.useState(false);
  const { resolvedTheme } = useTheme();
  const palette = resolvedTheme === "light" ? PALETTE.light : PALETTE.dark;

  // Listening on window rather than the canvas means the lattice still
  // responds while the pointer is over the hero copy layered on top of it.
  React.useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      // Clamped DPR: a 3x display would otherwise render 9x the pixels for a
      // difference nobody can perceive on soft additive dots.
      dpr={[1, degraded ? 1 : 1.6]}
      gl={{
        antialias: !degraded,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      }}
      camera={{ position: [0, 0, 13], fov: 42 }}
      // Purely decorative; the hero copy layered above carries all meaning.
      aria-hidden
      style={{ pointerEvents: "none" }}
      // The scene is ambient — no reason to keep it at 60fps in a hidden tab.
      frameloop="always"
    >
      <PerformanceMonitor
        onDecline={() => setDegraded(true)}
        onIncline={() => setDegraded(false)}
      />
      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />

      {/* Fog is what stops the far edge of the lattice from ending in a hard
          line across the viewport. Its colour has to track the page
          background, or the far nodes fade toward the wrong end. */}
      <fog attach="fog" args={[palette.fog, 12, 30]} />

      <Lattice pointer={pointer} degraded={degraded} palette={palette} />
      {!degraded && <Dust palette={palette} />}
      <CameraRig pointer={pointer} />
    </Canvas>
  );
}
