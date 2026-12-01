type Vec3 = [number, number, number];
type Plate = { center: Vec3; half: Vec3; metal: number };

// Recessed core, alternating ribs, forward shield and exposed fastening strips.
const fixedPlates: Plate[] = [
  { center: [0, 0, -.18], half: [.55, 1.54, .53], metal: .12 },
  { center: [.37, .12, .44], half: [.33, 1.43, .12], metal: .72 },
  { center: [.68, .91, .15], half: [.34, .33, .44], metal: .42 },
  { center: [-.64, -.85, -.1], half: [.26, .62, .43], metal: .42 },
  { center: [.49, .12, .581], half: [.025, 1.18, .025], metal: .93 },
];

const ribs = Array.from({ length: 13 }, (_, i): Plate => ({
  center: [-.26 + .21 * Math.sin(i * .4), (i - 6) * .22, .38 + i * .012],
  half: [.49, .074, .29],
  metal: i % 5 === 0 ? .81 : .5,
}));

const plates = [...fixedPlates, ...ribs];

const glassPlates: Plate[] = Array.from({length: 7}, (_, index) => ({
  center: [(index - 3) * .23, (3 - index) * .04, index * .09 - .28],
  half: [.105, 1.05 - Math.abs(index - 3) * .13, .31],
  metal: .52 + index * .054,
}));

const vector = (values: Vec3) => `vec3(${values.map(value => value.toFixed(4)).join(',')})`;

const plateField = (input: Plate[]) => input.map(({ center, half, metal }) =>
  `hit = nearest(hit, vec2(roundedBox(p-${vector(center)},${vector(half)},.032),${metal.toFixed(3)}));`).join('\n');

export const sculptureSdf = plateField(fixedPlates);
export const glassSdf = plateField(glassPlates);

export function samplePlates(count: number, glass = false) {
  let seed = 1069;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const faces = (glass ? glassPlates : plates).flatMap(plate => [0, 1, 2].flatMap(axis => [-1, 1].map(side => ({
    plate, axis, side, area: plate.half[(axis + 1) % 3] * plate.half[(axis + 2) % 3],
  }))));
  const area = faces.reduce((sum, face) => sum + face.area, 0);
  const points = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    let location = rand() * area;
    const face = faces.find(item => (location -= item.area) <= 0) ?? faces[0];
    const position = face.plate.center.map((center, axis) => center + face.plate.half[axis] *
      (axis === face.axis ? face.side : rand() * 2 - 1));
    points.set([...position, rand()], i * 4);
  }
  return points;
}
