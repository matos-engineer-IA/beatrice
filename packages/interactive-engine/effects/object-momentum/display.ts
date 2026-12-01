type Bottle = { x: number; speed: number; tilt: number };
const halfWidth = .09;

export function makeBottleDisplay() {
  const bottles: Bottle[] = [.22, .5, .78].map(x => ({ x, speed: 0, tilt: 0 }));
  let held = -1;

  function integrate(dt: number) {
    for (const [index, bottle] of bottles.entries()) {
      if (index === held) continue;
      bottle.speed *= Math.exp(-3.2 * dt);
      if (Math.abs(bottle.speed) < .003) bottle.speed = 0;
      bottle.x += bottle.speed * dt;
      if (bottle.x < halfWidth || bottle.x > 1 - halfWidth) {
        bottle.x = Math.max(halfWidth, Math.min(1 - halfWidth, bottle.x));
        bottle.speed *= -.52;
      }
      bottle.tilt += (bottle.speed * 11 - bottle.tilt) * Math.min(1, dt * 14);
      if (Math.abs(bottle.tilt) < .05) bottle.tilt = 0;
    }
    for (let i = 0; i < bottles.length - 1; i++) {
      const left = bottles[i];
      const right = bottles[i + 1];
      const deficit = 2 * halfWidth - (right.x - left.x);
      if (deficit <= 0) continue;
      if (held === i) right.x += deficit;
      else if (held === i + 1) left.x -= deficit;
      else { left.x -= deficit / 2; right.x += deficit / 2; }
      if (left.speed > right.speed) {
        const exchange = (left.speed - right.speed) * .76;
        left.speed -= exchange;
        right.speed += exchange;
      }
    }
  }

  return {
    bottles,
    tick(dt: number) {
      const steps = Math.max(1, Math.ceil(dt * 120));
      for (let step = 0; step < steps; step++) integrate(dt / steps);
      return bottles.some(bottle => bottle.speed !== 0 || bottle.tilt !== 0);
    },
    press(index: number) { held = index; bottles[index].speed = 0; },
    drag(index: number, x: number) {
      bottles[index].x = Math.max((2 * index + 1) * halfWidth,
        Math.min(1 - (2 * (bottles.length - index - 1) + 1) * halfWidth, x));
    },
    release(index: number, speed: number) {
      held = -1;
      bottles[index].speed = Math.max(-2, Math.min(2, speed));
    },
  };
}
