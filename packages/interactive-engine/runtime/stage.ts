export type Frame = (seconds: number) => boolean;

export function stage(canvas: HTMLCanvasElement, draw: Frame, pixelRatio: number) {
  let visible = false;
  let frame = 0;
  let previous = 0;
  let disposed = false;

  function wake() {
    if (disposed || frame || !visible || document.hidden) return;
    frame = requestAnimationFrame(now => {
      frame = 0;
      const delta = previous ? Math.min((now - previous) / 1000, .05) : 1 / 60;
      previous = now;
      if (draw(delta)) wake();
      else previous = 0;
    });
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else stop();
  });
  const resize = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, pixelRatio, 960 / Math.max(1, canvas.clientWidth));
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    wake();
  });

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  }

  function visibility() {
    if (document.hidden) stop();
    else wake();
  }

  intersection.observe(canvas);
  resize.observe(canvas);
  document.addEventListener('visibilitychange', visibility);
  return {
    wake,
    dispose() {
      disposed = true;
      stop();
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    },
  };
}

export function compileProgram(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  function shader(type: number, source: string) {
    const item = gl.createShader(type);
    if (!item) throw Error('Shader allocation failed');
    gl.shaderSource(item, source);
    gl.compileShader(item);
    if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) {
      gl.deleteShader(item);
      throw Error('Shader compilation failed');
    }
    return item;
  }

  const program = gl.createProgram();
  if (!program) throw Error('Program allocation failed');
  const shaders: WebGLShader[] = [];
  try {
    shaders.push(shader(gl.VERTEX_SHADER, vertex));
    shaders.push(shader(gl.FRAGMENT_SHADER, fragment));
    for (const item of shaders) gl.attachShader(program, item);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Program link failed');
    return program;
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  } finally {
    for (const item of shaders) gl.deleteShader(item);
  }
}
