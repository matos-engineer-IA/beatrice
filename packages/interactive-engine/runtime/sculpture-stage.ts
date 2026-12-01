import { flowShader, liquidWake } from '../effects/liquid-reveal/flow';
import { sprungHinge } from '../effects/object-momentum/hinge';
import { glassSdf, samplePlates, sculptureSdf } from '../effects/particle-disintegration/sculpture';
import { compileProgram, stage } from './stage';

const camera = `
uniform float uAspect;
uniform float uAngle;
uniform float uZoom;
mat2 turn(float angle) { return mat2(cos(angle),-sin(angle),sin(angle),cos(angle)); }
vec3 eye() { return vec3(2.5,.95,5.6); }
vec3 forward() { return normalize(-eye()); }
vec3 right() { return normalize(cross(forward(),vec3(0.,1.,0.))); }
vec3 up() { return cross(right(),forward()); }
`;

const surfaceVertex = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition*.5+.5;
  gl_Position = vec4(aPosition,0.,1.);
}`;

export type SculpturePreset = 'titanium' | 'glass' | 'helmet';

const helmetSdf = `
  vec3 q = p / vec3(.92,1.02,1.14);
  float shell = max((length(q - vec3(0.,.12,-.06))-1.)*.88, -p.y-.76);
  float chin = roundedBox(p-vec3(0.,-.49,.52),vec3(.68,.27,.64),.23);
  float body = min(shell,chin);
  vec3 visorPoint = (p-vec3(0.,.22,.62))/vec3(.8,.38,.61);
  float visor = (length(visorPoint)-1.)*.37;
  float cut = max(-visor,p.z > .35 ? -.18 : .2);
  float face = max(body,cut);
  float lens = max(visor,body+.038);
  return nearest(vec2(face,.26),vec2(lens,.97));
  `;

const surfaceFragment = (preset: SculpturePreset) => `
precision highp float;
varying vec2 vUv;
uniform vec4 uWake[8];
uniform float uIntensity;
uniform float uBreak;
${camera}
${flowShader}
float roundedBox(vec3 p, vec3 size, float radius) {
  vec3 q = abs(p)-size+radius;
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-radius;
}
vec2 nearest(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
vec2 scene(vec3 p) {
  p.xz = turn(-uAngle)*p.xz;
  vec2 hit = vec2(100.,0.);
  ${preset === "helmet" ? helmetSdf : ""}
  ${preset === "glass" ? glassSdf : sculptureSdf}
  ${preset === "titanium" ? `
  // At most three ribs can be closer than a plate for points inside the stack.
  float center = clamp(floor(p.y/.22+6.5),1.,11.);
  for (int neighbor = -1; neighbor <= 1; neighbor++) {
    float i = center + float(neighbor);
    vec3 rib = vec3(-.26+.21*sin(i*.4),(i-6.)*.22,.38+i*.012);
    float material = mod(i,5.) == 0. ? .81 : .5;
    hit = nearest(hit, vec2(roundedBox(p-rib,vec3(.49,.074,.29),.032),material));
  }
  ` : ""}
  return hit;
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(.002,0.);
  return normalize(vec3(scene(p+e.xyy).x-scene(p-e.xyy).x,
    scene(p+e.yxy).x-scene(p-e.yxy).x,scene(p+e.yyx).x-scene(p-e.yyx).x));
}
float noise(vec2 cell) { return fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453); }
void main() {
  vec2 screen = vUv*2.-1.;
  vec3 flow = liquid(vUv,uAspect)*uIntensity;
  vec2 view = (screen+flow.xy)*vec2(uAspect,1.);
  vec3 ray = normalize(forward()*uZoom + right()*view.x + up()*view.y);
  vec3 color = mix(vec3(.037,.049,.062),vec3(.125,.153,.175),
    exp(-dot(screen*vec2(.8,.45),screen*vec2(.8,.45))*2.8));
  float floorDistance = (-1.66-eye().y)/ray.y;
  vec3 floorPoint = eye()+ray*floorDistance;
  if(floorDistance>0.) {
    float shadow = exp(-dot(floorPoint.xz*vec2(1.1,.62),floorPoint.xz*vec2(1.1,.62)));
    color *= 1.-shadow*.48;
    float joint = 1.-smoothstep(.005,.045,abs(fract(floorPoint.z*.52)-.5));
    color += joint*.012*exp(-floorDistance*.14);
  }
  // The bounding sphere avoids evaluating the plate field for empty pixels.
  float closest = dot(-eye(),ray);
  vec3 offset = eye()+ray*closest;
  float bound = 3.85-dot(offset,offset);
  if (bound > 0.) {
    float extent = sqrt(bound);
    float distance = max(0.,closest-extent);
    for (int step = 0; step < 56; step++) {
      vec3 point = eye()+ray*distance;
      vec2 samplePoint = scene(point);
      if (samplePoint.x < .002) {
        vec3 normal = normalAt(point);
        vec3 light = normalize(vec3(-.8,1.25,1.));
        vec3 reflection = reflect(ray,normal);
        float key = max(dot(normal,light),0.);
        float edge = pow(1.-max(dot(-ray,normal),0.),3.);
        float strip = exp(-pow((reflection.y-.56)*5.,2.));
        float brushed = .91+.09*sin(point.y*720.+sin(point.x*180.)*3.);
        float cavity = clamp(scene(point+normal*.09).x/.09,.35,1.);
        vec3 metal = (vec3(.13,.17,.21)+vec3(.39,.43,.46)*key
          +vec3(.5,.53,.55)*strip+vec3(.2,.24,.28)*edge)*brushed*cavity;
        metal *= .52 + samplePoint.y*.75;
        ${preset === "glass" ? "metal = mix(vec3(.08,.24,.31),vec3(.67,.91,.98),clamp(edge*.55+strip*.68+key*.37,0.,1.))*max(.64,cavity);" : ""}
        ${preset === "helmet" ? "if(samplePoint.y>.9) metal=vec3(.025,.044,.058)+strip*vec3(.18,.29,.35)+edge*.17; else metal*=.72;" : ""}
        vec3 copper = vec3(.38,.14,.085)*(key+.58)+strip*vec3(.35,.28,.19);
        metal = mix(metal,copper,clamp(flow.z,0.,1.)*.9);
        float dust = noise(floor(gl_FragCoord.xy*.65));
        float dissolve = smoothstep(uBreak-.08,uBreak+.08,dust);
        color = mix(color,metal,dissolve);
        break;
      }
      distance += samplePoint.x;
      if (distance > closest+extent) break;
    }
  }
  color *= 1.-.24*smoothstep(.45,1.55,length(screen));
  gl_FragColor = vec4(color+(noise(gl_FragCoord.xy)-.5)*.018,1.);
}`;

const pointVertex = `
precision highp float;
attribute vec4 aPosition;
uniform float uBreak;
uniform float uTime;
uniform float uPixelRatio;
uniform vec2 uPointer;
varying float vVisible;
varying float vTone;
${camera}
void main() {
  float seed = aPosition.w;
  vec3 p = aPosition.xyz;
  float amount = smoothstep(seed*.72,seed*.72+.24,uBreak);
  vec3 direction = normalize(vec3(p.x*.8+.42,p.y*.29,p.z*.65+.32));
  vec3 curl = sin(p.yzx*8.+uTime*2.+seed*17.)*.16;
  p += amount*(direction*(.4+seed*1.4)+curl+vec3(uPointer*.23,0.));
  p.xz = turn(uAngle)*p.xz;
  vec3 relative = p-eye();
  float z = dot(relative,forward());
  gl_Position = vec4(dot(relative,right())*uZoom/uAspect,dot(relative,up())*uZoom,0.,z);
  gl_PointSize = (1.1+seed*2.7)*uPixelRatio*5./z;
  vVisible = smoothstep(.01,.23,amount)*(1.-seed*.42);
  vTone = seed;
}`;

const pointFragment = `
precision mediump float;
varying float vVisible;
varying float vTone;
void main() {
  float diameter = length(gl_PointCoord-.5);
  float alpha = (1.-smoothstep(.27,.5,diameter))*vVisible;
  gl_FragColor = vec4(mix(vec3(.51,.61,.69),vec3(.91,.82,.7),vTone),alpha);
}`;

export type SculptureMode = 'combined' | 'particle' | 'liquid' | 'momentum' | 'product';

export function mountSculpture(canvas: HTMLCanvasElement, mode: SculptureMode, onFailure: () => void, preset: SculpturePreset = "titanium") {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const programs: WebGLProgram[] = [];
  const buffers: WebGLBuffer[] = [];
  const cleanup = () => {
    for (const program of programs) gl.deleteProgram(program);
    for (const buffer of buffers) gl.deleteBuffer(buffer);
  };
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const count = compact ? 2800 : 7500;

  function pass(vertex: string, fragment: string, data: Float32Array, width: number, keys: string[]) {
    const program = compileProgram(gl!, vertex, fragment);
    programs.push(program);
    const buffer = gl!.createBuffer();
    if (!buffer) throw Error('Buffer allocation failed');
    buffers.push(buffer);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
    gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.STATIC_DRAW);
    const attribute = gl!.getAttribLocation(program, 'aPosition');
    const uniforms = Object.fromEntries(keys.map(key => [key, gl!.getUniformLocation(program, key)]));
    return {
      bind() {
        gl!.useProgram(program);
        gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
        gl!.enableVertexAttribArray(attribute);
        gl!.vertexAttribPointer(attribute, width, gl!.FLOAT, false, 0, 0);
        return uniforms;
      },
    };
  }

  try {
    const surface = pass(surfaceVertex, surfaceFragment(preset), new Float32Array([-1,-1,3,-1,-1,3]), 2,
      ['uAspect', 'uAngle', 'uWake[0]', 'uIntensity', 'uBreak', 'uZoom']);
    const points = mode !== 'particle' && mode !== 'combined' ? null : pass(pointVertex, pointFragment, samplePlates(count, preset === "glass"), 4,
      ['uAspect', 'uAngle', 'uTime', 'uPixelRatio', 'uPointer', 'uBreak', 'uZoom']);
    const wake = liquidWake();
    let target = 0;
    let progress = 0;
    let intensity = 1;
    const hinge = sprungHinge();
    let viewAngle = 0;
    let viewTarget = 0;
    let zoom = preset === "titanium" ? 2.65 : 3.65;
    let time = 0;
    let pointer = [0,0];
    const loop = stage(canvas, delta => {
      time += delta;
      progress += (target - progress)*(1-Math.exp(-delta*7));
      if (Math.abs(target-progress)<.002) progress = target;
      viewAngle += (viewTarget - viewAngle) * (1 - Math.exp(-delta * 12));
      if (Math.abs(viewTarget - viewAngle) < .002) viewAngle = viewTarget;
      const angle = hinge.tick(delta) + viewAngle;
      const flowing = wake.tick(delta);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.disable(gl.BLEND);
      const aspect = canvas.width/canvas.height;
      const solid = surface.bind();
      gl.uniform1f(solid.uAspect,aspect);
      gl.uniform1f(solid.uAngle,angle);
      gl.uniform1f(solid.uBreak,progress);
      gl.uniform1f(solid.uZoom,zoom);
      gl.uniform1f(solid.uIntensity,mode === 'liquid' || mode === 'combined' ? intensity : 0);
      gl.uniform4fv(solid['uWake[0]'],wake.impulses);
      gl.drawArrays(gl.TRIANGLES,0,3);
      if (progress > 0 && points) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        const particles = points.bind();
        gl.uniform1f(particles.uAspect,aspect);
        gl.uniform1f(particles.uAngle,angle);
        gl.uniform1f(particles.uBreak,progress);
        gl.uniform1f(particles.uZoom,zoom);
        gl.uniform1f(particles.uTime,time);
        gl.uniform1f(particles.uPixelRatio,canvas.width / Math.max(1,canvas.clientWidth));
        gl.uniform2f(particles.uPointer,pointer[0],pointer[1]);
        gl.drawArrays(gl.POINTS,0,count);
      }
      return flowing || progress !== target || hinge.moving() || viewAngle !== viewTarget;
    }, compact ? .65 : 1);

    function contextLost(event: Event) {
      event.preventDefault();
      loop.dispose();
      onFailure();
    }

    canvas.addEventListener('webglcontextlost', contextLost);
    return {
      move(x: number, y: number) {
        pointer = [x-.5,y-.5];
        if (mode === 'combined' || mode === 'liquid') wake.move(x,y);
        loop.wake();
      },
      leave() { wake.leave(); },
      impulse(force = .95) { hinge.impulse(force); loop.wake(); },
      drag(angle: number) { hinge.drag(angle); loop.wake(); },
      bounce(value: number) { hinge.bounce(value); },
      view(angle: number) { viewTarget = angle; loop.wake(); },
      zoom(value: number) { zoom = Math.max(2,Math.min(preset === "helmet" ? 4.35 : 3.18,value)); loop.wake(); },
      progress(value: number) { target = points ? Math.max(0,Math.min(1,value)) : 0; loop.wake(); },
      intensity(value: number) { intensity = Math.max(0,Math.min(2,value)); loop.wake(); },
      dispose() {
        loop.dispose();
        canvas.removeEventListener('webglcontextlost',contextLost);
        cleanup();
      },
    };
  } catch {
    cleanup();
    return null;
  }
}
