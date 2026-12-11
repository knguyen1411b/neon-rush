export type CarId = 'apex-gt' | 'phantom' | 'titan';

export interface CarSpec {
  id: CarId;
  name: string;
  tagline: string;
  category: string;
  description: string;
  engineForce: number;
  boostForce: number;
  maxSpeed: number;
  boostMaxSpeed: number;
  lateralGrip: number;
  handbrakeGrip: number;
  steering: number;
  nitroChargeRate: number;
  defaultColor: string;
  colors: string[];
  stats: {
    speed: number;
    acceleration: number;
    drift: number;
    handling: number;
  };
}

export const CARS: Record<CarId, CarSpec> = {
  'apex-gt': {
    id: 'apex-gt',
    name: 'Apex GT',
    tagline: 'Cân bằng & Linh hoạt',
    category: 'SPORT COUPE',
    description:
      'Chiếc xe thể thao cân bằng hoàn hảo giữa lực kéo, độ bám đường và khả năng kiểm soát cua mượt mà.',
    engineForce: 16,
    boostForce: 28,
    maxSpeed: 42,
    boostMaxSpeed: 56,
    lateralGrip: 9.0,
    handbrakeGrip: 1.8,
    steering: 1.65,
    nitroChargeRate: 0.28,
    defaultColor: '#00f0ff',
    colors: ['#00f0ff', '#d7f58b', '#ff007f', '#ffe600', '#76bce7', '#f0f6fc'],
    stats: {
      speed: 7.5,
      acceleration: 7.0,
      drift: 7.5,
      handling: 8.5,
    },
  },
  phantom: {
    id: 'phantom',
    name: 'Neon Phantom',
    tagline: 'Chuyên gia Drift & Nạp Nitro',
    category: 'DRIFT TUNER',
    description:
      'Trọng lượng siêu nhẹ, góc văng đuôi cực rộng và tốc độ nạp Nitro nhanh hơn 60% mỗi khi drift.',
    engineForce: 18,
    boostForce: 30,
    maxSpeed: 40,
    boostMaxSpeed: 58,
    lateralGrip: 7.2,
    handbrakeGrip: 1.3,
    steering: 1.95,
    nitroChargeRate: 0.45,
    defaultColor: '#ff007f',
    colors: ['#ff007f', '#00f0ff', '#bd00ff', '#ffe600', '#ff3366', '#ffffff'],
    stats: {
      speed: 7.0,
      acceleration: 8.5,
      drift: 10.0,
      handling: 7.0,
    },
  },
  titan: {
    id: 'titan',
    name: 'Titan Muscle',
    tagline: 'Tốc độ Cực đại & Gia tốc Khủng',
    category: 'HYPER MUSCLE',
    description:
      'Khối động cơ V8 siêu nạp uy lực xé gió trên các đoạn thẳng, bứt tốc mạnh mẽ nhưng vào cua đầm chắc.',
    engineForce: 22,
    boostForce: 34,
    maxSpeed: 46,
    boostMaxSpeed: 62,
    lateralGrip: 10.2,
    handbrakeGrip: 2.2,
    steering: 1.45,
    nitroChargeRate: 0.22,
    defaultColor: '#ffaa00',
    colors: ['#ffaa00', '#ff2200', '#00f0ff', '#ffe600', '#222222', '#ffffff'],
    stats: {
      speed: 9.5,
      acceleration: 9.5,
      drift: 6.0,
      handling: 6.5,
    },
  },
};
