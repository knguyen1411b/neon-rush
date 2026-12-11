import type { BufferGeometry } from 'three';
type RapierShapeAPI = Pick<typeof import('@dimforge/rapier3d-compat'), 'TriMesh' | 'TriMeshFlags'>;
export function makeRoadShape(rapier: RapierShapeAPI, geometry: BufferGeometry) {
  return new rapier.TriMesh(
    new Float32Array(geometry.attributes.position.array),
    new Uint32Array(geometry.index!.array),
    rapier.TriMeshFlags.FIX_INTERNAL_EDGES | rapier.TriMeshFlags.MERGE_DUPLICATE_VERTICES,
  );
}
