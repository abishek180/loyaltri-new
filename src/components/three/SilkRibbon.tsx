"use client";

import { useEffect, useRef } from "react";

/*
 * Brand silk ribbon. Plain WebGL (no three.js) so the hero ships almost no JS,
 * rendered at reduced resolution because the ribbon is soft by design.
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform float uTime;
uniform vec2 uRes;
uniform float uAngle;
uniform float uScroll;
varying vec2 vUv;

const vec3 brand = vec3(0.412, 0.294, 0.992);
const vec3 deep  = vec3(0.271, 0.153, 0.761);
const vec3 light = vec3(0.796, 0.741, 1.000);
const vec3 sky   = vec3(0.560, 0.700, 1.000);

void main() {
  vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float a = uAngle;
  p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
  p.y += uScroll * 0.25;

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float t = uTime * 0.12 + fi * 0.6;
    float center = 0.16 * sin(p.x * 1.6 + t) + 0.05 * sin(p.x * 3.9 - t * 1.4 + fi) + (fi - 2.0) * 0.036;
    float width = 0.08 + 0.045 * sin(p.x * 1.3 + t * 0.8 + fi * 1.7);
    float d = (p.y - center) / width;
    float inside = smoothstep(1.0, 0.7, abs(d));
    if (inside > 0.0) {
      float fold = 0.5 + 0.5 * sin(d * 1.4 + p.x * 2.6 + t * 1.6);
      vec3 c = mix(deep, brand, smoothstep(-1.0, 0.4, d));
      c = mix(c, light, fold * 0.75);
      c = mix(c, sky, smoothstep(0.2, 1.4, p.x) * 0.35 * (fi / 4.0));
      c += vec3(pow(fold, 10.0) * 0.55);
      float layer = inside * (0.5 + 0.5 * fold);
      col += c * layer * (1.0 - alpha);
      alpha += layer * (1.0 - alpha);
    }
  }

  float fade = smoothstep(-1.15, -0.55, p.x) * (1.0 - smoothstep(0.95, 1.4, p.x));
  vec3 outCol = alpha > 0.001 ? col / alpha : vec3(0.0);
  gl_FragColor = vec4(outCol, alpha * fade);
}
`;

const RESOLUTION = 0.6; // fraction of CSS pixels rendered

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("[SilkRibbon]", gl.getShaderInfoLog(s));
    return null;
  }
  return s;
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    // one oversized triangle covers the viewport
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uAngle = gl.getUniformLocation(prog, "uAngle");
    const uScroll = gl.getUniformLocation(prog, "uScroll");
    gl.uniform1f(uAngle, angle);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const s = Math.min(window.devicePixelRatio || 1, 1.5) * RESOLUTION;
      canvas.width = Math.max(1, Math.round(r.width * s));
      canvas.height = Math.max(1, Math.round(r.height * s));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let t = 0;
    let last = performance.now();
    const draw = () => {
      gl.uniform1f(uTime, t);
      gl.uniform1f(uScroll, scroll?.current ?? 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!activeRef.current || document.hidden) return;
      t += dt;
      draw();
    };

    if (reduced) draw();
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [angle, reduced, scroll]);

  return <canvas ref={canvasRef} className="block h-full w-full" aria-hidden />;
}
