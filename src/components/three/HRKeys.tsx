"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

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
  const px = 256;
  c.width = px * w;
  c.height = px;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = k.accent ? "#ffffff" : "#0E0C1F";
  ctx.font = `600 ${k.label.length > 7 && w < 2 ? 40 : 50}px ${font}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(k.label, 30, px - 58);
  ctx.globalAlpha = 0.55;
  ctx.font = `500 26px ${font}`;
  ctx.fillText(k.sub, 30, px - 24);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function Key({ k, pressed, onPress, font }: { k: KeyDef; pressed: boolean; onPress: (id: string) => void; font: string }) {
  const g = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const [cx, cz] = keyCenter(k);
  const width = k.w * U - 0.14;
  const tex = useMemo(() => labelTexture(k, k.w, font), [k, font]);

  useFrame(() => {
    if (!g.current) return;
    const target = pressed ? -0.16 : hover ? 0.04 : 0;
    g.current.position.y = THREE.MathUtils.lerp(g.current.position.y, target, 0.25);
  });

  const color = k.accent ? "#694BFD" : "#F7F7FB";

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
      <RoundedBox args={[width, 0.42, 1.04]} radius={0.16} smoothness={5} position={[0, 0.21, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={1} clearcoatRoughness={0.25} sheen={0.4} sheenColor={k.accent ? "#CBBDFF" : "#ffffff"} />
      </RoundedBox>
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

function Cursor({ target, i }: { target: string; i: number }) {
  const g = useRef<THREE.Group>(null);
  const k = KEYS.find((x) => x.id === target)!;
  const [cx, cz] = keyCenter(k);
  useFrame(() => {
    if (!g.current) return;
    g.current.position.x = THREE.MathUtils.lerp(g.current.position.x, cx + 0.25, 0.06);
    g.current.position.z = THREE.MathUtils.lerp(g.current.position.z, cz + 0.2, 0.06);
  });
  const c = CURSORS[i];
  return (
    <group ref={g} position={[cx, 0.9, cz]}>
      <Html center={false} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 2, transform: "translate(-2px,-2px)" }}>
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path d="M2 2l5.5 13 2-5.5 5.5-2Z" fill={c.color} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span
            style={{
              marginTop: 12,
              background: c.color,
              color: "#fff",
              fontSize: 12,
              fontWeight: 600,
              padding: "4px 9px",
              borderRadius: 999,
              whiteSpace: "nowrap",
              boxShadow: "0 8px 20px -8px rgba(14,12,31,.5)",
            }}
          >
            {c.name}
          </span>
        </div>
      </Html>
    </group>
  );
}

function Board({ pressed, onPress, cursors, font }: { pressed: string | null; onPress: (id: string) => void; cursors: string[]; font: string }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    g.current.rotation.y = THREE.MathUtils.lerp(g.current.rotation.y, -0.5 + state.pointer.x * 0.08, 0.05);
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, state.pointer.y * -0.04, 0.05);
  });
  return (
    <group ref={g} rotation={[0, -0.5, 0]} position={[0.3, -0.4, 0]}>
      <RoundedBox args={[COLS * U + 0.5, 0.36, ROWS * U + 0.5]} radius={0.28} smoothness={6} position={[0, -0.12, 0]} receiveShadow castShadow>
        <meshPhysicalMaterial color="#ECE8FF" roughness={0.45} clearcoat={0.6} clearcoatRoughness={0.4} />
      </RoundedBox>
      {KEYS.map((k) => (
        <Key key={k.id} k={k} pressed={pressed === k.id} onPress={onPress} font={font} />
      ))}
      {cursors.map((t, i) => (
        <Cursor key={i} target={t} i={i} />
      ))}
    </group>
  );
}

export default function HRKeys({
  active,
  pressed,
  onPress,
  cursors,
}: {
  active: boolean;
  pressed: string | null;
  onPress: (id: string) => void;
  cursors: string[];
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
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 7.6, 8.4], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      frameloop={active ? "always" : "never"}
      onCreated={({ camera }) => camera.lookAt(0, -0.6, 0)}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 3]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <Environment resolution={256}>
        <Lightformer intensity={2.2} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />
        <Lightformer intensity={1.4} color="#DDD5FF" position={[-5, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 4, 1]} />
        <Lightformer intensity={1} position={[5, 1, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 4, 1]} />
      </Environment>
      {font && <Board pressed={pressed} onPress={onPress} cursors={cursors} font={font} />}
      <ContactShadows position={[0, -0.72, 0]} opacity={0.35} scale={14} blur={2.6} far={3} color="#1F1166" />
    </Canvas>
  );
}
