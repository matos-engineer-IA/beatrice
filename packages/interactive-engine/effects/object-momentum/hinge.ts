const limit = .62;

export function sprungHinge() {
  let angle = 0;
  let velocity = 0;
  let restitution = .36;
  return {
    tick(delta: number) {
      // Semi-implicit Euler substeps keep the hinge stable on slow renderers.
      const steps = Math.max(1, Math.ceil(delta * 120));
      const step = delta / steps;
      for (let index = 0; index < steps; index++) {
        velocity += (-angle * 26 - velocity * 5.4) * step;
        const next = angle + velocity * step;
        angle = Math.max(-limit, Math.min(limit, next));
        if (angle !== next) velocity *= -restitution;
      }
      if (Math.abs(angle) + Math.abs(velocity) < .002) {
        angle = 0;
        velocity = 0;
      }
      return angle;
    },
    impulse(force: number) { velocity = Math.max(-7, Math.min(7, velocity + force)); },
    drag(next: number) { angle = Math.max(-limit, Math.min(limit, next)); velocity = 0; },
    bounce(value: number) { restitution = Math.max(0, Math.min(.8, value)); },
    moving() { return angle !== 0 || velocity !== 0; },
  };
}
