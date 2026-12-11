import { BufferGeometry, Float32BufferAttribute } from 'three';
export function cabinGeometry() {
  const g = new BufferGeometry();
  g.setAttribute(
    'position',
    new Float32BufferAttribute(
      [
        -0.76, 0.32, -1.25, 0.76, 0.32, -1.25, 0.76, 0.32, 0.72, -0.76, 0.32, 0.72, -0.61, 0.83,
        -0.82, 0.61, 0.83, -0.82, 0.61, 0.83, 0.13, -0.61, 0.83, 0.13,
      ],
      3,
    ),
  );
  g.setIndex([
    0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7,
  ]);
  g.setIndex(Array.from(g.index!.array).reverse());
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  g.dispose();
  return flat;
}
