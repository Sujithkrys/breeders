// A real GPU shader for the Framer film: domain-warped fbm "liquid light" (Framer Shaders-style), drawn with raw
// WebGL into a canvas each frame (deterministic in t). Palettes and seeds vary it; `grain` adds film noise.
import React, { useLayoutEffect, useRef } from "react";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision highp float;
uniform vec2 res; uniform float t; uniform float seed; uniform float scale; uniform float grain;
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3;
float h(vec2 p){ p += seed * 3.17; vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n(p); p = p * 2.02 + vec2(1.7, 9.2); a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / res; vec2 p = (gl_FragCoord.xy - 0.5 * res) / res.y * scale;
  vec2 q = vec2(fbm(p + 0.10 * t), fbm(p + vec2(5.2, 1.3) - 0.08 * t));
  vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + 0.15 * t), fbm(p + 3.0 * q + vec2(8.3, 2.8) - 0.12 * t));
  float f = fbm(p + 3.5 * r);
  vec3 col = mix(c0, c1, smoothstep(0.15, 0.65, f));
  col = mix(col, c2, smoothstep(0.45, 0.95, length(q)));
  col = mix(col, c3, smoothstep(0.62, 1.0, r.x) * 0.9);
  col += 0.18 * pow(smoothstep(0.55, 1.0, f), 3.0);
  col += grain * (h(gl_FragCoord.xy * 0.731 + fract(t) * 91.0) - 0.5) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`;
const hex = (c: string) => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];
export const PALETTES: Record<string, [string, string, string, string]> = {
  aurora: ["#05060F", "#1B2BFF", "#7A5CFF", "#9EF0FF"],
  dusk: ["#0B0614", "#5B1BFF", "#FF4FA3", "#FFD3A8"],
  ice: ["#030A12", "#0099FF", "#5AD1FF", "#F2FBFF"],
  ember: ["#0C0503", "#C2290A", "#FF8A3D", "#FFE3B0"],
  mint: ["#03100C", "#0AA37A", "#6BF2C5", "#E9FFF7"],
};
export const Shader: React.FC<{ w: number; h: number; t: number; palette?: keyof typeof PALETTES; seed?: number; scale?: number; grain?: number; style?: React.CSSProperties; res?: number }> = ({ w, h, t, palette = "aurora", seed = 0, scale = 1.6, grain = 1, style, res = 0.5 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false })!;
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const P = PALETTES[palette];
    gl.uniform2f(gl.getUniformLocation(pr, "res"), cv.width, cv.height);
    gl.uniform1f(gl.getUniformLocation(pr, "t"), t);
    gl.uniform1f(gl.getUniformLocation(pr, "seed"), seed);
    gl.uniform1f(gl.getUniformLocation(pr, "scale"), scale);
    gl.uniform1f(gl.getUniformLocation(pr, "grain"), grain);
    ["c0", "c1", "c2", "c3"].forEach((k, i) => gl.uniform3fv(gl.getUniformLocation(pr, k), hex(P[i])));
    gl.viewport(0, 0, cv.width, cv.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
  return <canvas ref={ref} width={Math.round(w * res * 2)} height={Math.round(h * res * 2)} style={{ width: w, height: h, display: "block", ...style }} />;
};
