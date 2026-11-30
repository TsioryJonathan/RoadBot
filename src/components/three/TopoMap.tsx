"use client";
import { useEffect, useRef, useState } from "react";
import {
  invert,
  lookAt,
  multiply,
  perspective,
  pickGround,
  project,
  type Vec3,
} from "@/lib/gl/math";
import {
  buildRibbon,
  buildTerrain,
  makeHeight,
  spline,
  type XZ,
} from "@/lib/gl/terrain";

export type Milestone = { t: number; label: string; sub?: string };

type Props = {
  /** Route control points on the ground plane (x, z). */
  route: XZ[];
  milestones: Milestone[];
  /** Duration of the route-drawing intro, in ms. */
  intro?: number;
  /** Camera framing preset. */
  framing?: "hero" | "panel";
  /** How far the route is drawn (0–1). Changes animate smoothly. Default: the whole route. */
  progress?: number;
  className?: string;
};

const TERRAIN_VS = `#version 300 es
in vec3 aPos;in vec3 aNor;uniform mat4 uVP;out vec3 vPos;out vec3 vNor;
void main(){vPos=aPos;vNor=aNor;gl_Position=uVP*vec4(aPos,1.);}`;

// Contour lines from the interpolated height, analytic anti-aliasing with fwidth,
// relief shading, a pointer "torch" and distance fog into the page background.
const TERRAIN_FS = `#version 300 es
precision highp float;
in vec3 vPos;in vec3 vNor;uniform vec3 uCam;uniform vec2 uTorch;uniform vec3 uBg;uniform float uTorchOn;out vec4 o;
float iso(float v,float w){float f=fract(v);float d=min(f,1.-f);float fw=fwidth(v);return 1.-smoothstep(fw*(w-.5),fw*(w+.5),d);}
void main(){
  float h=vPos.y*7.;
  float minor=iso(h,1.);
  float major=iso(h/5.,1.5);
  vec3 L=normalize(vec3(-.5,.75,.45));
  float lam=clamp(dot(normalize(vNor),L),0.,1.);
  vec3 col=uBg+vec3(.035,.037,.031)*lam+vec3(.012)*(vPos.y+.6);
  float md=distance(vPos.xz,uTorch);
  float torch=exp(-md*md*.22)*uTorchOn;
  vec3 ink=vec3(.953,.937,.894);
  col+=ink*(minor*.055+major*.15)*(1.+torch*2.6);
  col=mix(col,vec3(1.,.81,.12),(major*.55+minor*.25)*torch*.6);
  float fog=smoothstep(5.5,18.,distance(vPos,uCam));
  o=vec4(mix(col,uBg,fog),1.);
}`;

const RIBBON_VS = `#version 300 es
in vec3 aPos;in vec2 aUv;uniform mat4 uVP;out vec2 vUv;out float vD;uniform vec3 uCam;
void main(){vUv=aUv;vD=distance(aPos,uCam);gl_Position=uVP*vec4(aPos,1.);}`;

const RIBBON_FS = `#version 300 es
precision highp float;
in vec2 vUv;in float vD;uniform float uProgress;uniform float uTime;out vec4 o;
void main(){
  float s=abs(vUv.y);
  float core=1.-smoothstep(.16,.3,s);
  float glow=exp(-s*s*5.);
  float fog=1.-smoothstep(7.,19.,vD);
  vec3 sig=vec3(1.,.81,.12);
  if(vUv.x>uProgress){
    float dash=step(.55,fract(vUv.x*70.-uTime*.4));
    o=vec4(vec3(.95,.93,.88)*core*dash*.22*fog,1.);
    return;
  }
  float head=exp(-pow((uProgress-vUv.x)*40.,2.));
  float pulse=exp(-pow((vUv.x-fract(uTime*.09)*uProgress)*28.,2.))*step(.02,uProgress);
  vec3 c=sig*(core*(.9+pulse*.9+head*1.4)+glow*.35);
  o=vec4(c*fog,1.);
}`;

const POINT_VS = `#version 300 es
in vec3 aPos;in float aT;uniform mat4 uVP;uniform float uProgress;uniform float uSize;out float vOn;
void main(){vOn=smoothstep(aT-.005,aT+.02,uProgress);gl_Position=uVP*vec4(aPos,1.);gl_PointSize=clamp(uSize/gl_Position.w,8.,72.)*(.75+.25*vOn);}`;

const POINT_FS = `#version 300 es
precision highp float;
in float vOn;uniform float uTime;out vec4 o;
void main(){
  vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;
  float ring=smoothstep(1.,.88,r)*smoothstep(.6,.72,r);
  float core=1.-smoothstep(.3,.4,r);
  float halo=exp(-r*r*2.5)*.35*vOn*(.6+.4*sin(uTime*2.4));
  vec3 c=mix(vec3(.5,.5,.46),vec3(1.,.81,.12),vOn);
  float a=max(max(ring*(.45+.55*vOn),core*(.3+.7*vOn)),halo);
  o=vec4(c*a,a);
}`;

const PRESETS = {
  hero: {
    wide: {
      eye: [-1.4, 3.6, 7.6] as Vec3,
      target: [2.0, 0, -1.6] as Vec3,
      fov: 36,
    },
    tall: {
      eye: [1.0, 6.2, 8.8] as Vec3,
      target: [1.2, 0, -1.8] as Vec3,
      fov: 48,
    },
  },
  panel: {
    wide: { eye: [0, 6.4, 6.2] as Vec3, target: [0, 0, 0] as Vec3, fov: 46 },
    tall: { eye: [0, 7.4, 7.4] as Vec3, target: [0, 0, 0] as Vec3, fov: 54 },
  },
};

const BG: Vec3 = [0.047, 0.051, 0.043];

function compile(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) ?? "link");
  return p;
}

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * A topographic map rendered with raw WebGL2: terrain contours, a route that draws itself,
 * milestone markers and HTML labels projected onto them. Reusable through props.
 * Falls back to a static SVG when WebGL2 is missing; renders a single still frame
 * under prefers-reduced-motion.
 */
export default function TopoMap({
  route,
  milestones,
  intro = 3200,
  framing = "hero",
  progress: goal = 1,
  className = "",
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const [live, setLive] = useState(false);
  const goalRef = useRef(goal);
  useEffect(() => {
    goalRef.current = goal;
  }, [goal]);

  useEffect(() => {
    const el = canvas.current;
    const box = wrap.current;
    if (!el || !box) return;
    const gl = el.getContext("webgl2", {
      antialias: true,
      alpha: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let progs: Record<"terrain" | "ribbon" | "point", WebGLProgram>;
    try {
      progs = {
        terrain: compile(gl, TERRAIN_VS, TERRAIN_FS),
        ribbon: compile(gl, RIBBON_VS, RIBBON_FS),
        point: compile(gl, POINT_VS, POINT_FS),
      };
    } catch {
      return;
    }

    // --- Geometry (CPU, once) ---
    const path = spline(route, 180);
    const height = makeHeight(path);
    const terrain = buildTerrain(
      height,
      { x0: -10, x1: 13, z0: -16, z1: 9 },
      200,
    );
    const ribbon = buildRibbon(path, height, 0.16, 0.035);
    const marks = milestones.map((m) => {
      const [x, z] = path[Math.round(m.t * (path.length - 1))];
      return { ...m, pos: [x, height(x, z) + 0.06, z] as Vec3 };
    });
    const centre: [number, number] = [
      path.reduce((a, p) => a + p[0], 0) / path.length,
      path.reduce((a, p) => a + p[1], 0) / path.length,
    ];
    const pointData = new Float32Array(marks.flatMap((m) => [...m.pos, m.t]));

    const vao = (
      prog: WebGLProgram,
      data: Float32Array,
      layout: [string, number][],
      index?: Uint16Array,
    ) => {
      const v = gl.createVertexArray()!;
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const stride = layout.reduce((s, [, n]) => s + n, 0) * 4;
      let off = 0;
      for (const [name, size] of layout) {
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off);
        off += size * 4;
      }
      if (index) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      }
      gl.bindVertexArray(null);
      return v;
    };
    const tVao = vao(
      progs.terrain,
      terrain.data,
      [
        ["aPos", 3],
        ["aNor", 3],
      ],
      terrain.idx,
    );
    const rVao = vao(progs.ribbon, ribbon, [
      ["aPos", 3],
      ["aUv", 2],
    ]);
    const pVao = vao(progs.point, pointData, [
      ["aPos", 3],
      ["aT", 1],
    ]);
    const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
    const U = {
      tVP: u(progs.terrain, "uVP"),
      tCam: u(progs.terrain, "uCam"),
      tTorch: u(progs.terrain, "uTorch"),
      tBg: u(progs.terrain, "uBg"),
      tOn: u(progs.terrain, "uTorchOn"),
      rVP: u(progs.ribbon, "uVP"),
      rP: u(progs.ribbon, "uProgress"),
      rT: u(progs.ribbon, "uTime"),
      rCam: u(progs.ribbon, "uCam"),
      pVP: u(progs.point, "uVP"),
      pP: u(progs.point, "uProgress"),
      pS: u(progs.point, "uSize"),
      pT: u(progs.point, "uTime"),
    };

    // --- Sizing ---
    let W = 1,
      H = 1,
      dpr = 1;
    const resize = () => {
      const r = box.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
      gl.viewport(0, 0, el.width, el.height);
      if (still) draw(performance.now());
    };

    // --- Input ---
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -1, py: -1, on: 0, ton: 0 };
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      pointer.px = e.clientX - r.left;
      pointer.py = e.clientY - r.top;
      pointer.tx = (pointer.px / W - 0.5) * 2;
      pointer.ty = (pointer.py / H - 0.5) * 2;
      pointer.ton = e.pointerType === "mouse" ? 1 : 0;
    };
    const onLeave = () => (pointer.ton = 0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(box);

    const preset = PRESETS[framing];
    const start = performance.now();
    let raf = 0;
    let first = true;
    let drawn = still ? goalRef.current : 0;

    function draw(now: number) {
      const t = (now - start) / 1000;
      const aim =
        goalRef.current *
        (still
          ? 1
          : ease(Math.max(0, Math.min(1, (now - start - 350) / intro))));
      drawn = still ? goalRef.current : drawn + (aim - drawn) * 0.12;
      const progress = drawn;
      const scroll = still
        ? 0
        : Math.min(1, Math.max(0, window.scrollY / Math.max(1, H)));
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      pointer.on += (pointer.ton - pointer.on) * 0.08;

      const base = W / H < 0.95 ? preset.tall : preset.wide;
      // Panels centre the camera on the route itself.
      const cfg =
        framing === "panel"
          ? {
              ...base,
              eye: [
                centre[0] + 0.2,
                base.eye[1],
                centre[1] + base.eye[2] * 0.75,
              ] as Vec3,
              target: [centre[0], 0, centre[1] - 0.4] as Vec3,
            }
          : base;
      const drift = still ? 0 : Math.sin(t * 0.12) * 0.35;
      const eye: Vec3 = [
        cfg.eye[0] + pointer.x * 0.55 + drift,
        cfg.eye[1] - pointer.y * 0.25 - scroll * 1.2,
        cfg.eye[2] - scroll * 2.6,
      ];
      const target: Vec3 = [
        cfg.target[0] + drift * 0.5,
        cfg.target[1],
        cfg.target[2] - scroll * 1.8,
      ];
      const vp = multiply(
        perspective((cfg.fov * Math.PI) / 180, W / H, 0.1, 60),
        lookAt(eye, target),
      );
      const torch =
        pointer.px >= 0
          ? pickGround(invert(vp), pointer.px, pointer.py, W, H)
          : null;

      gl!.clearColor(BG[0], BG[1], BG[2], 1);
      gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
      gl!.enable(gl!.DEPTH_TEST);
      gl!.disable(gl!.BLEND);
      gl!.depthMask(true);

      gl!.useProgram(progs.terrain);
      gl!.uniformMatrix4fv(U.tVP, false, vp);
      gl!.uniform3fv(U.tCam, eye);
      gl!.uniform3fv(U.tBg, BG);
      gl!.uniform2f(U.tTorch, torch?.[0] ?? 999, torch?.[1] ?? 999);
      gl!.uniform1f(U.tOn, pointer.on);
      gl!.bindVertexArray(tVao);
      gl!.drawElements(
        gl!.TRIANGLES,
        terrain.idx.length,
        gl!.UNSIGNED_SHORT,
        0,
      );

      gl!.enable(gl!.BLEND);
      gl!.blendFunc(gl!.ONE, gl!.ONE);
      gl!.depthMask(false);
      gl!.useProgram(progs.ribbon);
      gl!.uniformMatrix4fv(U.rVP, false, vp);
      gl!.uniform1f(U.rP, progress);
      gl!.uniform1f(U.rT, t);
      gl!.uniform3fv(U.rCam, eye);
      gl!.bindVertexArray(rVao);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, ribbon.length / 5);

      gl!.disable(gl!.DEPTH_TEST);
      gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
      gl!.useProgram(progs.point);
      gl!.uniformMatrix4fv(U.pVP, false, vp);
      gl!.uniform1f(U.pP, progress);
      gl!.uniform1f(U.pS, 150 * dpr);
      gl!.uniform1f(U.pT, t);
      gl!.bindVertexArray(pVao);
      gl!.drawArrays(gl!.POINTS, 0, marks.length);
      gl!.bindVertexArray(null);

      // HTML labels follow their markers.
      marks.forEach((m, i) => {
        const node = labels.current[i];
        if (!node) return;
        const p = project(vp, [m.pos[0], m.pos[1], m.pos[2]], W, H);
        const on = progress >= m.t - 0.005;
        // Hide labels that would be clipped by the edges of the map.
        const half = node.offsetWidth / 2 + 8;
        if (!p || p[0] < half || p[0] > W - half || p[1] < 72 || p[1] > H - 8) {
          node.style.opacity = "0";
          return;
        }
        node.style.opacity = "";
        node.style.transform = `translate3d(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px, 0)`;
        node.dataset.on = on ? "true" : "false";
      });

      if (first) {
        first = false;
        setLive(true);
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      draw(now);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();
    if (still) draw(performance.now());
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [route, milestones, intro, framing]);

  return (
    <div
      ref={wrap}
      className={`topo ${live ? "is-live" : ""} ${className}`}
      aria-hidden="true"
    >
      <svg
        className="topo-fallback"
        viewBox="0 0 600 400"
        preserveAspectRatio="xMidYMid slice"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path
            key={i}
            d={`M-20 ${300 - i * 34} C 150 ${250 - i * 40}, 300 ${330 - i * 30}, 620 ${220 - i * 36}`}
            fill="none"
            stroke="#f3efe4"
            strokeOpacity={0.07}
          />
        ))}
        <path
          d="M120 380 C 200 300, 260 330, 330 250 S 420 160, 520 120"
          fill="none"
          stroke="#ffcf1f"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <canvas ref={canvas} />
      {milestones.map((m, i) => (
        <div
          key={m.label}
          className="topo-label"
          ref={(n) => {
            labels.current[i] = n;
          }}
          data-on="false"
        >
          <b>{m.label}</b>
          {m.sub && <span>{m.sub}</span>}
        </div>
      ))}
    </div>
  );
}
