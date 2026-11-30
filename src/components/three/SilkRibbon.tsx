"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Layered translucent silk bands in the Loyaltri brand colour family.
const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform float uAngle;
  uniform float uScroll;
  varying vec2 vUv;

  // Loyaltri brand family around #694BFD
  vec3 brand = vec3(0.412, 0.294, 0.992);
  vec3 deep  = vec3(0.271, 0.153, 0.761);
  vec3 light = vec3(0.796, 0.741, 1.000);
  vec3 sky   = vec3(0.560, 0.700, 1.000);
  vec3 white = vec3(1.0);

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float a = uAngle;
    p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
    p.y += uScroll * 0.25;

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float t = uTime * 0.12 + fi * 0.45;
      float center = 0.16 * sin(p.x * 1.6 + t) + 0.05 * sin(p.x * 3.9 - t * 1.4 + fi) + (fi - 3.0) * 0.028;
      float width = 0.07 + 0.045 * sin(p.x * 1.3 + t * 0.8 + fi * 1.7);
      float d = (p.y - center) / width;
      float inside = smoothstep(1.0, 0.7, abs(d));
      if (inside <= 0.0) continue;

      float fold = 0.5 + 0.5 * sin(d * 1.4 + p.x * 2.6 + t * 1.6);
      vec3 c = mix(deep, brand, smoothstep(-1.0, 0.4, d));
      c = mix(c, light, fold * 0.75);
      c = mix(c, sky, smoothstep(0.2, 1.4, p.x) * 0.35 * (fi / 6.0));
      c += white * pow(fold, 10.0) * 0.55;

      float layer = inside * (0.45 + 0.5 * fold);
      // front-to-back premultiplied compositing keeps colours clean (no grey haze)
      col += c * layer * (1.0 - alpha);
      alpha += layer * (1.0 - alpha);
    }

    // soften the ends of the ribbon
    float fade = smoothstep(-1.15, -0.55, p.x) * (1.0 - smoothstep(0.95, 1.4, p.x));
    vec3 outCol = alpha > 0.001 ? col / alpha : vec3(0.0);
    gl_FragColor = vec4(outCol, alpha * fade);
  }
`;

function Silk({ angle, scroll }: { angle: number; scroll?: React.RefObject<number> }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { size } = useThree();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uAngle: { value: angle },
      uScroll: { value: 0 },
    }),
    [angle],
  );

  useFrame((_, dt) => {
    const m = mat.current;
    if (!m) return;
    m.uniforms.uTime.value += Math.min(dt, 0.05);
    m.uniforms.uRes.value.set(size.width, size.height);
    if (scroll?.current !== undefined) m.uniforms.uScroll.value = scroll.current;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  );
}

export default function SilkRibbon({
  active,
  reduced,
  angle = -0.32,
  scroll,
}: {
  active: boolean;
  reduced: boolean;
  angle?: number;
  scroll?: React.RefObject<number>;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: "high-performance" }}
      frameloop={active ? (reduced ? "demand" : "always") : "never"}
      aria-hidden
    >
      <Silk angle={angle} scroll={scroll} />
    </Canvas>
  );
}
