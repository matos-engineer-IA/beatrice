import { compileProgram, stage } from '../../runtime/stage';

const vertex = `
attribute vec2 aPosition;
varying vec2 vScreen;
void main() { vScreen = aPosition; gl_Position = vec4(aPosition, 0., 1.); }
`;

const fragment = `
precision highp float;
varying vec2 vScreen;
uniform float uAspect;
uniform float uTravel;
uniform float uTunnel;
uniform float uPavilion;

float box(vec3 p,vec3 size) {
  vec3 q=abs(p)-size;
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);
}

vec2 distanceField(vec3 p) {
  float spacing=mix(4.8,3.0,uTunnel);
  float ring=mod(p.z+spacing*.5,spacing)-spacing*.5;
  if (uPavilion>.5) {
    float column=box(vec3(abs(p.x)-2.38,p.y+.14,ring),vec3(.16,1.9,.18));
    float roof=box(vec3(p.x,p.y-1.65,ring),vec3(2.62,.13,spacing*.51));
    float floorPanel=abs(p.y+1.8)-.07;
    float wall=box(vec3(p.x+2.65,p.y+.1,ring),vec3(.08,1.61,spacing*.20));
    float glass=box(vec3(p.x-2.7,p.y+.1,ring),vec3(.035,1.6,.04));
    float stone=min(floorPanel,min(roof,column));
    if(wall<stone&&wall<glass)return vec2(wall,.75);
    return glass<stone ? vec2(glass,.95) : vec2(stone,.25);
  }
  vec2 xy=abs(p.xy);
  float octagon=max(max(xy.x*.82,xy.y),dot(xy,vec2(.65,.72)));
  float hull=mix(3.4,2.6,uTunnel);
  float casing=abs(octagon-hull)-.12;
  float rib=max(abs(octagon-hull+.35)-.23,abs(ring)-.14);
  float pillar=box(vec3(abs(p.x)-2.6,p.y+.4,ring),vec3(.23,2.32,.34));
  float rail=box(vec3(abs(p.x)-1.32,p.y+1.88,ring),vec3(.04,.025,spacing*.51));
  float deck=abs(p.y+1.94)-.06;
  float frame=min(casing,min(rib,min(pillar,deck)));
  return rail<frame ? vec2(rail,1.) : vec2(frame,rib<deck ? .34 : .13);
}
vec3 surfaceNormal(vec3 p) {
  vec2 e=vec2(.007,0.);
  return normalize(vec3(distanceField(p+e.xyy).x-distanceField(p-e.xyy).x,
    distanceField(p+e.yxy).x-distanceField(p-e.yxy).x,
    distanceField(p+e.yyx).x-distanceField(p-e.yyx).x));
}
vec3 path(float distance) {
  return vec3(sin(distance*.17)*.95*(1.-uTunnel), .09*cos(distance*.23),distance);
}
void main() {
  vec3 origin=path(uTravel);
  vec3 forward=normalize(path(uTravel+3.)-origin);
  vec3 right=normalize(cross(vec3(0.,1.,0.),forward));
  vec3 up=cross(forward,right);
  vec3 ray=normalize(forward*1.42 + right*vScreen.x*uAspect + up*vScreen.y);
  float depth=.1;
  vec3 atmosphere = mix(vec3(.025,.044,.058),vec3(.72,.80,.81),uPavilion);
  vec3 color=atmosphere;
  for(int step=0; step<78; step++) {
    vec3 p=origin+ray*depth;
    vec2 surface=distanceField(p);
    if(surface.x<.0035) {
      vec3 n=surfaceNormal(p);
      float lobe=max(0.,dot(n,normalize(vec3(-.3,.8,-.6))));
      float fresnel=pow(1.-abs(dot(n,ray)),3.);
      float segments=.76+.24*cos(p.z*1.34);
      float brush=.95+.05*sin(p.y*155.+p.x*48.);
      vec3 steel=vec3(.061,.085,.104)+vec3(.38,.45,.49)*lobe + fresnel*.14;
      vec3 lit=surface.y>.9 ? vec3(.72,.47,.25) : steel*segments*brush*(1.+surface.y);
      if(uPavilion>.5) {
        float sun=max(.0,dot(n,normalize(vec3(.8,.5,-.2))));
        float windows=smoothstep(-.36,.18,sin(p.z*1.31));
        vec3 concrete=vec3(.46,.43,.38)*(.77+sun*.48+windows*.16);
        vec3 oak=vec3(.67,.43,.23)*(.82+sun*.53)*(.96+.04*sin(p.y*88.));
        lit=surface.y>.9 ? vec3(.28,.43,.45) : surface.y>.5 ? oak : concrete;
      }
      color=mix(color,lit,exp(-depth*.048));
      break;
    }
    depth+=max(surface.x,.0035);
    if(depth>48.)break;
  }
  gl_FragColor=vec4(color*(1.-.21*length(vScreen)),1.);
}
`;

export function mountPassage(canvas: HTMLCanvasElement, tunnel: boolean, onLoss: () => void, pavilion = false) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = compileProgram(gl, vertex, fragment);
  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const aspect = gl.getUniformLocation(program, 'uAspect');
  const travel = gl.getUniformLocation(program, 'uTravel');
  gl.uniform1f(gl.getUniformLocation(program, 'uTunnel'), Number(tunnel));

  gl.uniform1f(gl.getUniformLocation(program, 'uPavilion'), Number(pavilion));

  let positionZ = 0;
  let target = 0;
  let speed = 1;
  let playing = false;
  const runner = stage(canvas, delta => {
    if (playing && tunnel) positionZ = (positionZ + delta * speed * 4) % 600;
    else if (!tunnel) {
      positionZ += (target-positionZ) * (1-Math.exp(-delta*6));
      if (Math.abs(positionZ-target)<.01) positionZ = target;
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(aspect,canvas.width/canvas.height);
    gl.uniform1f(travel,positionZ);
    gl.drawArrays(gl.TRIANGLES,0,3);
    return playing || (!tunnel && positionZ !== target);
  }, .75);

  function lost(event: Event) {
    event.preventDefault();
    onLoss();
  }
  canvas.addEventListener('webglcontextlost',lost);
  return {
    seek(amount: number) { target = Math.min(1,Math.max(0,amount))*28; runner.wake(); },
    play(active: boolean) { playing = tunnel && active; runner.wake(); },
    speed(value: number) { speed = Math.max(.25,Math.min(1.5,value)); },
    dispose() {
      runner.dispose();
      canvas.removeEventListener('webglcontextlost',lost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
