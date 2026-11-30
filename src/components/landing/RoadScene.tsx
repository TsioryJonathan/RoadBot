"use client";
import { useEffect, useRef, useState } from "react";

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

/**
 * A single full-screen fragment shader: an endless road toward the horizon.
 * Perspective is analytic (z = 1 / (y - horizon)), so there is no geometry, no textures,
 * and the cost is one cheap pass at reduced resolution.
 */
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;uniform float t;uniform float v;uniform float bend;uniform vec2 m;
const vec3 PAINT=vec3(.953,.937,.894),SIG=vec3(1.,.812,.122),SKY=vec3(.047,.051,.043),LAMP=vec3(1.,.72,.28);
float h(float n){return fract(sin(n*91.3458)*47453.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  float asp=r.x/r.y;
  float hor=.47+m.y*.012+sin(t*.7)*.0012;
  // camera sway: the world leans slightly with the pointer and the road
  uv.x+=(uv.y-hor)*m.x*.06+bend*.0009*(uv.y-hor);
  float spd=t*.9;
  vec3 col;
  if(uv.y>hor){
    float g=uv.y-hor;
    // sky: warm glow on the horizon fading into night, stars higher up
    col=mix(SKY,vec3(.30,.17,.04),exp(-g*7.5))*(1.+.35*exp(-abs(uv.x-.5)*3.));
    vec2 sc=floor(vec2(uv.x*asp,uv.y)*vec2(240.,240.));
    float star=step(.9965,h2(sc))*smoothstep(.16,.32,g)*(.55+.45*sin(t*2.+h2(sc)*40.));
    col+=star*vec3(.8,.85,1.);
    // hills (two layers) carrying city lights
    float hx=uv.x*asp*3.+bend*.01;
    float far=.026+.03*n1(hx*2.1+3.)+.012*n1(hx*7.);
    float near=.012+.028*n1(hx*1.3+9.)+.01*n1(hx*5.+2.);
    if(g<far){
      col=vec3(.03,.034,.03);
      vec2 c=floor(vec2(uv.x*asp*190.,g*210.));
      float on=step(.93,h2(c))*step(.004,g)*step(g,far-.003);
      col+=on*LAMP*.55*(.6+.4*sin(t*1.5+h2(c)*30.));
    }
    if(g<near){
      col=vec3(.016,.018,.016);
      vec2 c=floor(vec2(uv.x*asp*120.+40.,g*150.));
      col+=step(.965,h2(c))*step(.003,g)*step(g,near-.004)*LAMP*.3;
    }
  } else {
    float y=hor-uv.y;
    float z=1./(y*3.2);
    float x=(uv.x-.5)*asp*z*1.35;
    float sw=bend*z*z*.012+sin(t*.08+z*.05)*z*z*.0035;
    x-=sw;
    float ax=abs(x);
    float road=1.-smoothstep(1.,1.025,ax);
    float far=exp(-z*.022);
    // asphalt grain in world space, worn along the wheel tracks
    vec2 wp=vec2(floor(x*220.),floor((z+spd*.625)*60.));
    float grain=h2(wp);
    float wear=exp(-pow((ax-.45)*5.5,2.));
    vec3 asph=vec3(.105,.11,.098)+grain*.016*far+wear*.012;
    vec3 verge=vec3(.04,.045,.038)+h2(floor(vec2(x*8.,(z+spd*.625)*3.)))*.02*far;
    col=mix(verge,asph,road);
    // lines
    float dash=step(.5,fract(z*.16+spd*.1));
    float centre=(1.-smoothstep(.026,.032,ax))*dash;
    float edge=smoothstep(.885,.9,ax)*(1.-smoothstep(.955,.97,ax));
    col=mix(col,PAINT*.92,edge*road*far);
    col=mix(col,SIG,centre*road*(.35+.65*far));
    // cat's eyes on the centre line
    float stud=step(.93,fract(z*.16+spd*.1+.5))*(1.-smoothstep(.02,.05,ax));
    col+=stud*SIG*.5*far;
    // kerb stripes on the verge side
    float kerb=step(.5,fract(z*.32+spd*.2))*smoothstep(1.025,1.045,ax)*(1.-smoothstep(1.11,1.13,ax));
    col=mix(col,mix(PAINT,SIG,.25)*.55,kerb*far*.9);
    // light pools under the lamps (same spacing and speed as the lamps)
    float lf=fract((z+spd*.625)/7.);
    float ld=min(lf,1.-lf);
    col+=LAMP*.09*road*exp(-ld*ld*70.)*far;
  }
  // street lamps: projected points with additive glow
  for(int i=0;i<14;i++){
    for(int s=0;s<2;s++){
      float side=s==0?-1.:1.;
      float zl=float(i)*7.-mod(spd*.625,7.)+7.;
      if(zl<1.5) continue;
      float sw2=bend*zl*zl*.012+sin(t*.08+zl*.05)*zl*zl*.0035;
      vec2 p=vec2(.5+(side*1.28+sw2)/(asp*zl*1.35),hor-(.3125-.62)/zl);
      vec2 d=(uv-p)*vec2(asp,1.);
      float dd=dot(d,d);
      float k=1./(zl*.18+1.);
      col+=LAMP*(.0006/(dd+.0003))*k*smoothstep(2.,12.,zl)*clamp(asp*.9,.18,1.);
      // the pole
      float pole=step(abs(uv.x-p.x)*asp,.0012/zl*8.)*step(uv.y,p.y)*step(hor-.3125/zl-.002,uv.y);
      col=mix(col,vec3(.02),pole*.0);
    }
  }
  // tail lights of two cars ahead, drifting slowly
  for(int c=0;c<2;c++){
    float zc=26.+float(c)*17.+sin(t*.3+float(c)*3.)*3.;
    float lane=c==0?.5:-.5;
    float swc=bend*zc*zc*.012+sin(t*.08+zc*.05)*zc*zc*.0035;
    for(int w=0;w<2;w++){
      float wx=lane+(w==0?-.13:.13)+swc;
      vec2 p=vec2(.5+wx/(asp*zc*1.35),hor-(.3125-.04)/zc);
      vec2 d=(uv-p)*vec2(asp,1.);
      col+=vec3(1.,.08,.05)*(.000028/(dot(d,d)+.000012));
    }
  }
  // atmosphere near the horizon, then gentle vignette and film grain
  float dist=1.-smoothstep(0.,.1,abs(uv.y-hor));
  col=mix(col,vec3(.18,.1,.03),dist*.28);
  col*=1.-.35*pow(length((gl_FragCoord.xy/r-.5)*vec2(1.,1.3)),2.2);
  col+=(h2(gl_FragCoord.xy+fract(t))-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;

export default function RoadScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = el.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uR = u("r"), uT = u("t"), uV = u("v"), uB = u("bend"), uM = u("m");

    // Render at reduced resolution: the scene is smooth, the GPU stays cool.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.85;
    const resize = () => {
      el.width = Math.max(2, Math.round(el.clientWidth * scale));
      el.height = Math.max(2, Math.round(el.clientHeight * scale));
      gl.viewport(0, 0, el.width, el.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    let vel = 0;
    let boost = 0;
    const onVel = (e: Event) => (vel = Math.min(6, Math.abs((e as CustomEvent<number>).detail || 0)));
    window.addEventListener("road:velocity", onVel);
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let time = 0;
    let last = performance.now();
    let bend = 0;
    let first = true;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      boost += (vel - boost) * 0.08;
      vel *= 0.92;
      time += dt * (1 + boost * 0.8);
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      bend += (Math.sin(window.scrollY * 0.0016) * 40 - bend) * 0.05;
      gl.uniform2f(uR, el.width, el.height);
      gl.uniform1f(uT, time);
      gl.uniform1f(uV, boost);
      gl.uniform1f(uB, bend);
      gl.uniform2f(uM, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) {
        first = false;
        setLive(true);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("road:velocity", onVel);
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div className="road-scene" aria-hidden="true">
      {!live && <div className="road-fallback" />}
      <canvas ref={canvas} style={{ opacity: live ? 1 : 0, transition: "opacity .8s" }} />
    </div>
  );
}
