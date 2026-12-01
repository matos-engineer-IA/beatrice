import { stage } from '../../runtime/stage';

export function mountGenie(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const context = canvas.getContext('2d');
  if (!context || !image.naturalWidth) return null;
  let progress = 0;
  let target = 0;
  let intensity = .8;
  const runner = stage(canvas, delta => {
    progress += (target - progress) * (1 - Math.exp(-delta * 11));
    if (Math.abs(target - progress) < .002) progress = target;
    const { width, height } = canvas;
    const rows = 72;
    const sourceBand = image.naturalHeight / rows;
    const amount = Math.sin(Math.PI * progress) * intensity;
    context.clearRect(0, 0, width, height);
    for (let row = 0; row < rows; row++) {
      const v = row / rows;
      const curve = Math.pow(v, 1.68);
      const span = width * (.94 - amount * curve * .72);
      const origin = width * (.5 - amount * .33 * curve);
      const top = height * (.1 + v * (.82 - amount * .14) + amount * Math.sin(v * Math.PI) * .11);
      const next = (row + 1) / rows;
      const bottom = height * (.1 + next * (.82 - amount * .14) + amount * Math.sin(next * Math.PI) * .11);
      context.drawImage(image, 0, row * sourceBand, image.naturalWidth, sourceBand,
        origin - span / 2, top, span, bottom - top + 1);
    }
    return progress !== target;
  }, 1);
  return {
    seek(value: number) { target = Math.min(1, Math.max(0,value)); runner.wake(); },
    curve(value: number) { intensity = Math.min(1, Math.max(0,value)); runner.wake(); },
    dispose: runner.dispose,
  };
}
