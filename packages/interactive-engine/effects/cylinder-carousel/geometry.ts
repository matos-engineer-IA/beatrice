export function faceAngle(index: number, count: number) {
  return index * 360 / count;
}

export function snapSteps(distance: number, speed: number, width: number) {
  const predicted = distance + Math.max(-width, Math.min(width, speed * 110));
  return Math.abs(predicted) < Math.min(56, width * .15) ? 0 : Math.sign(-predicted);
}
