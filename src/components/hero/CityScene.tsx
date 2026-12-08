import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BUILDINGS, DROPS, HUB, ROUTES, SPAN, STREET, pointAt, routeLength } from "./cityLayout";
import { colors } from "../../theme/tokens";

// The hero's 3D city (three.js through React Three Fiber). Loaded lazily after the page text, hidden from screen readers
// (the words carry the message), still when the visitor asks for reduced motion, paused when scrolled out of view.
// Colours are the design tokens: ink navy ground and buildings, primary blue hub, accent orange routes and vehicles.
const C = { ground: colors.ink.DEFAULT, street: colors.ink.line, building: colors.city.building, buildingTop: colors.city.buildingTall,
  hub: colors.primary.DEFAULT, accent: colors.accent.DEFAULT, white: colors.white, sky: colors.city.sky };
const VEHICLES_PER_ROUTE = 2;

function Ground() {
  const size = SPAN * STREET * 2 + STREET;
  const streets = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number }[] = [];
    for (let k = -SPAN; k <= SPAN; k++) {
      out.push({ x: k * STREET, z: 0, w: 0.28, d: size });      // north–south
      out.push({ x: 0, z: k * STREET, w: size, d: 0.28 });      // east–west
    }
    return out;
  }, [size]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color={C.ground} />
      </mesh>
      {streets.map((s, i) => (
        <mesh key={i} position={[s.x, 0.005, s.z]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[s.w, s.d]} />
          <meshStandardMaterial color={C.street} />
        </mesh>
      ))}
    </group>
  );
}

// every building in one draw call (instancing) — hundreds of boxes, one batch for the GPU
function Buildings() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), color = new THREE.Color();
    BUILDINGS.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, color.set(b.h > 2.2 ? C.buildingTop : C.building));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, BUILDINGS.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.85} />
    </instancedMesh>
  );
}

// the routes as thin glowing strips along the streets
function Routes() {
  const strips = useMemo(() => ROUTES.flatMap((r) => r.slice(1).map((b, i) => {
    const a = r[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, len, rot: Math.atan2(b[0] - a[0], b[1] - a[1]) };
  }).filter((s) => s.len > 0)), []);
  return (
    <group>
      {strips.map((s, i) => (
        <mesh key={i} position={[s.x, 0.02, s.z]} rotation={[-Math.PI / 2, 0, s.rot]}>
          <planeGeometry args={[0.09, s.len]} />
          <meshBasicMaterial color={C.accent} transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function Hub({ still }: { still: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (still || !ring.current) return;
    const t = (clock.getElapsedTime() % 2) / 2;                // a pulse every 2 s: "dispatching"
    ring.current.scale.setScalar(1 + t * 2.2);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - t);
  });
  return (
    <group position={[HUB[0], 0, HUB[1]]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[1.5, 0.9, 1.1]} />
        <meshStandardMaterial color={C.hub} emissive={C.hub} emissiveIntensity={0.35} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.95, 1.05, 48]} />
        <meshBasicMaterial color={C.hub} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function Drops() {
  return (
    <group>
      {DROPS.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.7, 12]} />
            <meshBasicMaterial color={C.accent} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color={C.accent} emissive={C.accent} emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// EV delivery vehicles: out to the drop and back to the hub, each at its own pace — one instanced batch
function Vehicles({ still }: { still: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const fleet = useMemo(() => ROUTES.flatMap((route, r) => Array.from({ length: VEHICLES_PER_ROUTE }, (_, k) => ({
    route, offset: (r * 0.37 + k / VEHICLES_PER_ROUTE) % 1, speed: 1.6 / routeLength(route),   // ~1.6 units a second
  }))), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const place = (time: number) => {
    fleet.forEach((v, i) => {
      const phase = (v.offset + time * v.speed * 0.5) % 1;
      const t = phase < 0.5 ? phase * 2 : 2 - phase * 2;     // out, then back
      const { p, heading } = pointAt(v.route, t);
      q.setFromAxisAngle(up, heading);
      m.compose(new THREE.Vector3(p[0], 0.16, p[1]), q, new THREE.Vector3(0.28, 0.24, 0.5));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => place(0), []);            // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }) => { if (!still) place(clock.getElapsedTime()); });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, fleet.length]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={C.white} emissive={C.accent} emissiveIntensity={0.25} />
    </instancedMesh>
  );
}

export default function CityScene({ still, active }: { still: boolean; active: boolean }) {
  return (
    <Canvas aria-hidden="true" shadows dpr={[1, 1.75]} frameloop={still || !active ? "demand" : "always"}
      camera={{ position: [15, 15, 15], fov: 32, near: 0.1, far: 200 }} gl={{ antialias: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
      <color attach="background" args={[C.ground]} />
      <fog attach="fog" args={[C.ground, 26, 46]} />
      <hemisphereLight args={[C.sky, C.ground, 0.55]} />
      <directionalLight position={[8, 14, 6]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
      <Ground />
      <Buildings />
      <Routes />
      <Hub still={still} />
      <Drops />
      <Vehicles still={still} />
    </Canvas>
  );
}
