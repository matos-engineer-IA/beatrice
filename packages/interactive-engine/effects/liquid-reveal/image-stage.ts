import { compileProgram, stage } from '../../runtime/stage';
import { flowShader, liquidWake } from './flow';

const vertex = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() { vUv = aPosition*.5+.5; gl_Position = vec4(aPosition,0.,1.); }
`;

const fragment = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec4 uWake[8];
uniform float uAspect;
uniform float uImageAspect;
${flowShader}
void main() {
  vec3 flow = liquid(vUv,uAspect);
  vec2 fit = vec2(min(1.,uAspect/uImageAspect),min(1.,uImageAspect/uAspect));
  vec2 uv = (vUv-.5)*fit+.5;
  vec3 image = texture2D(uImage,uv+flow.xy).rgb;
  float silver = dot(image,vec3(.21,.72,.07));
  vec3 base = mix(vec3(.055,.09,.12),vec3(.78,.84,.86),silver);
  gl_FragColor = vec4(mix(base,image,flow.z),1.);
}
`;

export function mountLiquidImage(canvas: HTMLCanvasElement, image: HTMLImageElement, onLoss: () => void) {
  const gl = canvas.getContext('webgl', { alpha:false, antialias:false, depth:false });
  if (!gl || !image.naturalWidth) return null;
  const program = compileProgram(gl,vertex,fragment);
  const texture = gl.createTexture();
  const buffer = gl.createBuffer();

  function release() {
    gl!.deleteProgram(program);
    gl!.deleteBuffer(buffer);
    gl!.deleteTexture(texture);
  }
  if (!texture || !buffer) { release(); return null; }
  try {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program,'aPosition');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1f(gl.getUniformLocation(program,'uImageAspect'),image.naturalWidth/image.naturalHeight);
    const aspect = gl.getUniformLocation(program,'uAspect');
    const uniforms = gl.getUniformLocation(program,'uWake[0]');
    const wake = liquidWake();
    const frames = stage(canvas,delta => {
      const flowing = wake.tick(delta);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(aspect,canvas.width/canvas.height);
      gl.uniform4fv(uniforms,wake.impulses);
      gl.drawArrays(gl.TRIANGLES,0,3);
      return flowing;
    },1);
    const lost = (event: Event) => { event.preventDefault(); onLoss(); };
    canvas.addEventListener('webglcontextlost',lost);
    return {
      move(x: number,y: number) { wake.move(x,y); frames.wake(); },
      leave: wake.leave,
      dispose() {
        frames.dispose();
        canvas.removeEventListener('webglcontextlost',lost);
        release();
      },
    };
  } catch {
    release();
    return null;
  }
}
