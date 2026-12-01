const limit = 8;

// A bounded wake stores position, direction and energy of recent pointer impulses.
export function liquidWake() {
  const impulses = new Float32Array(limit * 4);
  let next = 0;
  let previous: { x: number; y: number } | undefined;
  return {
    impulses,
    move(x: number, y: number) {
      const dx = previous ? x - previous.x : 0;
      const dy = previous ? y - previous.y : 0;
      previous = { x, y };
      if (Math.hypot(dx, dy) < .012) return;
      impulses.set([x, y, Math.atan2(dy, dx), Math.min(1, Math.hypot(dx, dy) * 12 + .25)], next * 4);
      next = (next + 1) % limit;
    },
    leave() { previous = undefined; },
    tick(delta: number) {
      let active = false;
      for (let index = 3; index < impulses.length; index += 4) {
        impulses[index] *= Math.exp(-delta * 3.8);
        if (impulses[index] < .008) impulses[index] = 0;
        active ||= impulses[index] > 0;
      }
      return active;
    },
  };
}

export const flowShader = `
vec3 liquid(vec2 uv, float aspect) {
  vec2 displacement = vec2(0.);
  float exposed = 0.;
  for (int i = 0; i < 8; i++) {
    vec4 stamp = uWake[i];
    vec2 delta = (uv - stamp.xy) * vec2(aspect, 1.);
    vec2 axis = vec2(cos(stamp.z), sin(stamp.z));
    vec2 across = vec2(-axis.y, axis.x);
    vec2 local = vec2(dot(delta,axis), dot(delta,across));
    local.x += .042 * (1.-stamp.w);
    local.y += .016*sin(local.x*48. + stamp.z);
    float weight = exp(-dot(local*vec2(8.,15.),local*vec2(8.,15.))) * stamp.w;
    displacement += weight * (axis*.017 + across*sin(local.x*32.)*.028);
    exposed += weight;
  }
  return vec3(displacement, smoothstep(.17, .86, exposed));
}
`;
