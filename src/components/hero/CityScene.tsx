import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BLOCKS, BUILDINGS, EX, EZ, STREET, TRAFFIC, pointAt, tripRoute, type P } from "./cityLayout";
import { colors } from "../../theme/tokens";
import type { Vehicle } from "../../data/sample";

// The hero's 3D map (three.js through React Three Fiber), in the page's light style: white buildings on soft grey streets.
// It draws the trip chosen in the booking card — A (pickup) and B (drop) pins, the route along the streets in blue, and the chosen
// vehicle driving it with a live arrival time — so the 3D is the product, not decoration. Loaded lazily; hidden from screen
// readers (the booking card carries the same facts); still with reduced motion; paused when off screen.
export type Labels = { pickup: RefObject<HTMLDivElement | null>; drop: RefObject<HTMLDivElement | null>; eta: RefObject<HTMLDivElement | null> };
type Trip = { from: string; to: string; vehicle: Vehicle; driveMin: number };
const CYCLE = 9, LOAD = 0.8, DRIVE = 7;            // seconds: loading at pickup, driving, then a pause at the drop

function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[EX * 2 + 40, EZ * 2 + 40]} /><meshStandardMaterial color={colors.map.ground} /></mesh>
      {BLOCKS.map((b, i) => (
        <mesh key={i} position={[b.x, 0.01, b.z]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[STREET - 0.36, STREET - 0.36]} />
          <meshStandardMaterial color={b.park ? colors.map.park : colors.map.block} />
        </mesh>
      ))}
    </group>
  );
}

function Buildings() {                               // every building in one draw call (instancing)
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    BUILDINGS.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, c.set(b.h > 0.7 ? colors.map.buildingTall : colors.map.building));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, BUILDINGS.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

function Route({ route }: { route: P[] }) {
  const strips = route.slice(1).map((b, i) => {
    const a = route[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, len, rot: Math.atan2(b[0] - a[0], b[1] - a[1]) };
  }).filter((s) => s.len > 0.3);
  return <group>{strips.map((s, i) => (
    <group key={i} position={[s.x, 0, s.z]} rotation={[-Math.PI / 2, 0, s.rot]}>
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[0.5, s.len + 0.24]} /><meshBasicMaterial color={colors.white} /></mesh>
      <mesh position={[0, 0, 0.04]}><planeGeometry args={[0.3, s.len + 0.04]} /><meshBasicMaterial color={colors.primary.DEFAULT} /></mesh>
    </group>
  ))}</group>;
}

function Halo({ at, color }: { at: P; color: string }) {     // a soft disc under each pin (the A / B markers are HTML)
  return (
    <mesh position={[at[0], 0.05, at[1]]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.55, 40]} /><meshBasicMaterial color={color} transparent opacity={0.22} /></mesh>
  );
}

// the camera fits the trip (with room around it) on any screen shape, looking down at a map-like angle; it glides when
// the trip changes, or jumps there with reduced motion
const TILT = (58 * Math.PI) / 180;
function CameraRig({ route, still }: { route: P[]; still: boolean }) {
  const { camera, size, invalidate, scene } = useThree();
  const goal = useMemo(() => {
    const xs = route.map((p) => p[0]), zs = route.map((p) => p[1]);
    return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cz: (Math.min(...zs) + Math.max(...zs)) / 2,
      hx: (Math.max(...xs) - Math.min(...xs)) / 2 + 3.4, hz: (Math.max(...zs) - Math.min(...zs)) / 2 + 2.6 };
  }, [route]);
  const look = useRef(new THREE.Vector3(goal.cx, 0, goal.cz)), first = useRef(true), want = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => { invalidate(); }, [goal, invalidate]);
  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera, tanV = Math.tan((cam.fov * Math.PI) / 360), tanH = tanV * (size.width / size.height);
    const d = Math.max(goal.hx / tanH, (goal.hz * Math.sin(TILT)) / tanV, 8);
    want.set(goal.cx, d * Math.sin(TILT), goal.cz + d * Math.cos(TILT));
    const k = still || first.current ? 1 : 1 - Math.exp(-dt * 3);
    first.current = false;
    cam.position.lerp(want, k);
    look.current.lerp(new THREE.Vector3(goal.cx, 0, goal.cz), k);
    cam.lookAt(look.current);
    if (scene.fog instanceof THREE.Fog) { scene.fog.near = d * 1.1; scene.fog.far = d * 1.9; }   // the edges fade into the page at any zoom
  });
  return null;
}

// small low-poly models: the vehicle you chose, in the accent orange
function VehicleModel({ kind }: { kind: Vehicle }) {
  const body = colors.accent.DEFAULT, dark = colors.text.DEFAULT, white = colors.white;
  const box = (p: [number, number, number], s: [number, number, number], c: string) => (
    <mesh position={p} castShadow><boxGeometry args={s} /><meshStandardMaterial color={c} /></mesh>
  );
  if (kind === "2W EV") return <group scale={1.9}>{box([0, 0.12, 0], [0.12, 0.12, 0.5], dark)}{box([0, 0.3, 0.05], [0.16, 0.24, 0.16], body)}{box([0, 0.3, -0.18], [0.26, 0.24, 0.24], body)}</group>;
  if (kind === "3W EV") return <group scale={1.9}>{box([0, 0.24, 0.26], [0.36, 0.34, 0.26], body)}{box([0, 0.27, -0.12], [0.44, 0.4, 0.5], white)}{box([0, 0.07, 0], [0.4, 0.1, 0.7], dark)}</group>;
  return <group scale={1.9}>{box([0, 0.26, 0.38], [0.44, 0.38, 0.26], white)}{box([0, 0.33, -0.1], [0.5, 0.5, 0.72], body)}{box([0, 0.07, 0.05], [0.46, 0.1, 0.95], dark)}</group>;
}

function TripVehicle({ trip, route, still, labels }: { trip: Trip; route: P[]; still: boolean; labels: Labels }) {
  const ref = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const started = useRef<number | null>(null);
  const last = useRef("");
  useLayoutEffect(() => { started.current = null; }, [trip.from, trip.to, trip.vehicle]);   // a new trip starts from its pickup
  const place = (el: HTMLDivElement | null, x: number, y: number, z: number) => {
    if (!el) return;
    v.set(x, y, z).project(camera);
    el.style.transform = `translate(${(v.x * 0.5 + 0.5) * size.width}px, ${(-v.y * 0.5 + 0.5) * size.height}px) translate(-50%, -100%)`;
  };
  useFrame(({ clock }) => {
    if (started.current === null) started.current = clock.getElapsedTime();
    const t = still ? LOAD + DRIVE * 0.45 : (clock.getElapsedTime() - started.current) % CYCLE;
    const f = Math.min(1, Math.max(0, (t - LOAD) / DRIVE));
    const { p, heading } = pointAt(route, f);
    ref.current?.position.set(p[0], 0.04, p[1]);
    ref.current?.rotation.set(0, heading, 0);
    const a = route[0], b = route[route.length - 1];
    place(labels.pickup.current, a[0], 0.05, a[1]);
    place(labels.drop.current, b[0], 0.05, b[1]);
    place(labels.eta.current, p[0], 1.1, p[1]);
    const text = t < LOAD ? "Loading" : f >= 1 ? "Delivered ✓" : `${Math.max(1, Math.ceil(trip.driveMin * (1 - f)))} min to drop`;
    if (labels.eta.current && text !== last.current) { labels.eta.current.textContent = text; last.current = text; }
  });
  return <group ref={ref}><VehicleModel kind={trip.vehicle} /></group>;
}

function Traffic({ still }: { still: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []), q = useMemo(() => new THREE.Quaternion(), []), up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const place = (time: number) => {
    TRAFFIC.forEach((c, i) => {
      const ph = (c.offset + time * c.speed) % 1, t = ph < 0.5 ? ph * 2 : 2 - ph * 2;
      const { p, heading } = pointAt(c.route, t);
      q.setFromAxisAngle(up, heading);
      m.compose(new THREE.Vector3(p[0] + (ph < 0.5 ? 0.18 : -0.18), 0.13, p[1]), q, new THREE.Vector3(0.24, 0.2, 0.42));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => place(0), []);            // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }) => { if (!still) place(clock.getElapsedTime()); });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, TRAFFIC.length]} castShadow>
      <boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={colors.map.traffic} />
    </instancedMesh>
  );
}

export default function CityScene({ trip, still, active, labels }: { trip: Trip; still: boolean; active: boolean; labels: Labels }) {
  const route = useMemo(() => tripRoute(trip.from, trip.to), [trip.from, trip.to]);
  return (
    <Canvas aria-hidden="true" shadows dpr={[1, 1.75]} frameloop={still || !active ? "demand" : "always"}
      camera={{ position: [0, 18, 11], fov: 30, near: 0.1, far: 200 }} gl={{ antialias: true }}>
      <color attach="background" args={[colors.page]} />
      <fog attach="fog" args={[colors.page, 30, 60]} />
      <hemisphereLight args={[colors.map.sky, colors.map.ground, 1.1]} />
      <directionalLight position={[9, 18, 7]} intensity={1.6} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={12} shadow-camera-bottom={-12} />
      <CameraRig route={route} still={still} />
      <Ground />
      <Buildings />
      <Traffic still={still} />
      <Route route={route} />
      <Halo at={route[0]} color={colors.primary.DEFAULT} />
      <Halo at={route[route.length - 1]} color={colors.accent.text} />
      <TripVehicle trip={trip} route={route} still={still} labels={labels} />
    </Canvas>
  );
}
