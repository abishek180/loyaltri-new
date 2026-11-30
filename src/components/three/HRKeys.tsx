"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/*
 * Performance notes:
 * - Two shared MeshStandardMaterials (one shader program) instead of a physical material per key.
 * - One low-poly rounded-box geometry per key width, shared across keys.
 * - Reflections from a one-time PMREM RoomEnvironment; no real-time shadow maps.
 * - A baked soft shadow texture under the board instead of a per-frame shadow pass.
 * - Cursor name tags are sprites, not DOM overlays.
 */

export interface KeyDef {
  id: string;
  label: string;
  sub: string;
  x: number;
  z: number;
  w: number;
  accent?: boolean;
}

const U = 1.18; // key pitch

export const KEYS: KeyDef[] = [
  { id: "hire", label: "Hire", sub: "AI shortlist", x: 0, z: 0, w: 1 },
  { id: "onboard", label: "Onboard", sub: "Day-one ready", x: 1, z: 0, w: 1 },
  { id: "checkin", label: "Check in", sub: "Geo · Face ID", x: 2, z: 0, w: 1 },
  { id: "leave", label: "Approve leave", sub: "One tap", x: 3, z: 0, w: 2, accent: true },
  { id: "payroll", label: "Run payroll", sub: "Review exceptions", x: 0, z: 1, w: 2, accent: true },
  { id: "payslip", label: "Payslip", sub: "In the app", x: 2, z: 1, w: 1 },
  { id: "claim", label: "Claim", sub: "Scan receipt", x: 3, z: 1, w: 1 },
  { id: "visit", label: "Plan visit", sub: "Field", x: 4, z: 1, w: 1 },
  { id: "review", label: "Review", sub: "Goals & growth", x: 0, z: 2, w: 1 },
  { id: "docs", label: "Documents", sub: "Expiry alerts", x: 1, z: 2, w: 1 },
  { id: "ask", label: "Ask AI", sub: "Loyaltri AI", x: 2, z: 2, w: 3 },
];

const COLS = 5;
const ROWS = 3;

function keyCenter(k: KeyDef): [number, number] {
  const x0 = -((COLS - 1) * U) / 2;
  const z0 = -((ROWS - 1) * U) / 2;
  return [x0 + (k.x + (k.w - 1) / 2) * U, z0 + k.z * U];
}

function labelTexture(k: KeyDef, w: number, font: string) {
  const c = document.createElement("canvas");
  const px = 192;
  c.width = px * w;
  c.height = px;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = k.accent ? "#ffffff" : "#0E0C1F";
  ctx.font = `600 ${k.label.length > 7 && w < 2 ? 30 : 38}px ${font}`;
  ctx.fillText(k.label, 22, px - 44);
  ctx.globalAlpha = 0.55;
  ctx.font = `500 20px ${font}`;
  ctx.fillText(k.sub, 22, px - 18);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Shared resources, created once per canvas. */
function useShared() {
  return useMemo(() => {
    const keyGeo = new Map<number, RoundedBoxGeometry>();
    [1, 2, 3].forEach((w) => keyGeo.set(w, new RoundedBoxGeometry(w * U - 0.14, 0.42, 1.04, 3, 0.15)));
    return {
      keyGeo,
      boardGeo: new RoundedBoxGeometry(COLS * U + 0.5, 0.36, ROWS * U + 0.5, 4, 0.26),
      white: new THREE.MeshStandardMaterial({ color: "#F7F7FB", roughness: 0.32, metalness: 0 }),
      brand: new THREE.MeshStandardMaterial({ color: "#694BFD", roughness: 0.3, metalness: 0 }),
      board: new THREE.MeshStandardMaterial({ color: "#ECE8FF", roughness: 0.5, metalness: 0 }),
    };
  }, []);
}

type Shared = ReturnType<typeof useShared>;

function Key({ k, pressed, onPress, font, shared }: { k: KeyDef; pressed: boolean; onPress: (id: string) => void; font: string; shared: Shared }) {
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const [cx, cz] = keyCenter(k);
  const width = k.w * U - 0.14;
  const tex = useMemo(() => labelTexture(k, k.w, font), [k, font]);
  useEffect(() => () => tex.dispose(), [tex]);

  useFrame(() => {
    if (!g.current) return;
    const target = pressed ? -0.16 : hover ? 0.04 : 0;
    const y = g.current.position.y;
    if (Math.abs(y - target) > 0.0005) g.current.position.y = THREE.MathUtils.lerp(y, target, 0.25);
  });

  return (
    <group
      ref={g}
      position={[cx, 0, cz]}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = "";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onPress(k.id);
      }}
    >
      <mesh geometry={shared.keyGeo.get(k.w)} material={k.accent ? shared.brand : shared.white} position={[0, 0.21, 0]} />
      <mesh position={[0, 0.425, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 0.08, 0.96]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

const CURSORS = [
  { name: "Aisha · HR", color: "#694BFD" },
  { name: "Omar · Finance", color: "#0E0C1F" },
  { name: "Priya · Manager", color: "#4527C2" },
];

function cursorTexture(name: string, color: string, font: string) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  ctx.font = `600 26px ${font}`;
  const textW = ctx.measureText(name).width;
  c.width = Math.ceil(textW + 70);
  c.height = 84;
  // arrow
  ctx.fillStyle = color;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, 4);
  ctx.lineTo(16, 34);
  ctx.lineTo(21, 21);
  ctx.lineTo(34, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // pill
  const x = 22;
  const y = 30;
  const w = textW + 36;
  const h = 46;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 23);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `600 26px ${font}`;
  ctx.textBaseline = "middle";
  ctx.fillText(name, x + 18, y + h / 2 + 1);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, aspect: c.width / c.height };
}

function Cursor({ target, i, font }: { target: string; i: number; font: string }) {
  const g = useRef<THREE.Sprite>(null);
  const k = KEYS.find((x) => x.id === target)!;
  const [cx, cz] = keyCenter(k);
  const { tex, aspect } = useMemo(() => cursorTexture(CURSORS[i].name, CURSORS[i].color, font), [i, font]);
  useEffect(() => () => tex.dispose(), [tex]);
  useFrame(() => {
    if (!g.current) return;
    g.current.position.x = THREE.MathUtils.lerp(g.current.position.x, cx + 0.25 + (0.6 * aspect) / 2, 0.06);
    g.current.position.z = THREE.MathUtils.lerp(g.current.position.z, cz + 0.2, 0.06);
  });
  return (
    <sprite ref={g} position={[cx, 1.05, cz]} scale={[0.6 * aspect, 0.6, 1]} renderOrder={10}>
      <spriteMaterial map={tex} transparent depthTest={false} toneMapped={false} />
    </sprite>
  );
}

/** Soft baked shadow under the board. */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
    g.addColorStop(0, "rgba(31,17,102,0.45)");
    g.addColorStop(0.6, "rgba(31,17,102,0.18)");
    g.addColorStop(1, "rgba(31,17,102,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

function Board({ pressed, onPress, cursors, font, onReady }: { pressed: string | null; onPress: (id: string) => void; cursors: string[]; font: string; onReady?: () => void }) {
  const g = useRef<THREE.Group>(null);
  const readySent = useRef(false);
  const shared = useShared();
  const shadow = useShadowTexture();
  useEffect(
    () => () => {
      shared.keyGeo.forEach((x) => x.dispose());
      shared.boardGeo.dispose();
      [shared.white, shared.brand, shared.board].forEach((m) => m.dispose());
      shadow.dispose();
    },
    [shared, shadow],
  );

  useFrame((state) => {
    if (!readySent.current) {
      readySent.current = true;
      onReady?.();
    }
    if (!g.current) return;
    g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, -0.5 + state.pointer.x * 0.08, 0.05);
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, state.pointer.y * -0.04, 0.05);
  });

  return (
    <group ref={g} rotation={[0, -0.5, 0]} position={[0.3, -0.4, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.32, 0.15]} scale={[COLS * U * 1.5, ROWS * U * 1.9, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <mesh geometry={shared.boardGeo} material={shared.board} position={[0, -0.12, 0]} />
      {KEYS.map((k) => (
        <Key key={k.id} k={k} pressed={pressed === k.id} onPress={onPress} font={font} shared={shared} />
      ))}
      {cursors.map((t, i) => (
        <Cursor key={i} target={t} i={i} font={font} />
      ))}
    </group>
  );
}

export default function HRKeys({
  active,
  pressed,
  onPress,
  cursors,
  onReady,
}: {
  active: boolean;
  pressed: string | null;
  onPress: (id: string) => void;
  cursors: string[];
  onReady?: () => void;
}) {
  const [font, setFont] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) setFont(getComputedStyle(document.body).fontFamily);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 7.6, 8.4], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      // "demand" still renders once on mount, so shaders compile before the visitor arrives
      frameloop={active ? "always" : "demand"}
      onCreated={({ camera, gl, scene }) => {
        camera.lookAt(0, -0.6, 0);
        // One-time reflections for the glossy keys (no per-frame cost).
        const pmrem = new THREE.PMREMGenerator(gl);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
      }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 8, 3]} intensity={1.4} />
      {font && <Board pressed={pressed} onPress={onPress} cursors={cursors} font={font} onReady={onReady} />}
    </Canvas>
  );
}
