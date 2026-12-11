export type TrackId = 'alpine' | 'downtown';

export interface TrackConfig {
  id: TrackId;
  name: string;
  subtitle: string;
  type: string;
  difficulty: 'Trung bình' | 'Kỹ thuật' | 'Tốc độ cao';
  points: [number, number][];
  boostPads: number[];
  scenery: 'alpine' | 'downtown';
  lengthApprox: number;
}

export const TRACK_CONFIGS: Record<TrackId, TrackConfig> = {
  alpine: {
    id: 'alpine',
    name: 'Alpine Circuit',
    subtitle: 'Đường nhựa ven đồi · Cua uốn lượn',
    type: 'VÒNG ĐUA VEN ĐỒI',
    difficulty: 'Trung bình',
    points: [
      [0, -65],
      [50, -65],
      [80, -35],
      [75, 15],
      [45, 45],
      [8, 48],
      [-28, 55],
      [-65, 40],
      [-80, -5],
      [-55, -50],
    ],
    boostPads: [0.08, 0.38, 0.62, 0.88],
    scenery: 'alpine',
    lengthApprox: 462,
  },
  downtown: {
    id: 'downtown',
    name: 'Downtown Circuit',
    subtitle: 'Đô thị tương lai · Tòa nhà chọc trời · Đại lộ Neon',
    type: 'ĐƯỜNG PHỐ CYBERPUNK',
    difficulty: 'Tốc độ cao',
    points: [
      [0, -90],
      [70, -90],
      [105, -50],
      [95, 5],
      [65, 45],
      [20, 48],
      [-25, 55],
      [-75, 55],
      [-105, 15],
      [-95, -45],
      [-50, -85],
    ],
    boostPads: [0.07, 0.28, 0.58, 0.84],
    scenery: 'downtown',
    lengthApprox: 600,
  },
};
