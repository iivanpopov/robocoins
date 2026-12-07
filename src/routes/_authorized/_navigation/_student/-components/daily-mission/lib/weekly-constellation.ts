import { getISOWeek } from '#/lib/date'

type Satellite = readonly [number, number]

type ConstellationStar = {
  x: number
  y: number
  scale: number
  satellites: readonly Satellite[]
}

type Constellation = {
  name: 'robot' | 'gamepad' | 'rocket' | 'code' | 'circuit' | 'idea' | 'orbit' | 'plane'
  stars: readonly [
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
    ConstellationStar,
  ]
}

const CONSTELLATIONS = [
  {
    name: 'robot',
    stars: [
      {
        x: 300,
        y: 112,
        scale: 0.78,
        satellites: [
          [300, 140],
          [300, 162],
        ],
      },
      {
        x: 165,
        y: 185,
        scale: 0.86,
        satellites: [
          [210, 185],
          [255, 185],
          [345, 185],
          [390, 185],
        ],
      },
      {
        x: 435,
        y: 185,
        scale: 0.86,
        satellites: [
          [458, 232],
          [458, 272],
        ],
      },
      {
        x: 435,
        y: 350,
        scale: 0.82,
        satellites: [
          [390, 350],
          [345, 350],
          [255, 350],
          [210, 350],
        ],
      },
      {
        x: 165,
        y: 350,
        scale: 0.82,
        satellites: [
          [142, 272],
          [142, 232],
        ],
      },
      {
        x: 235,
        y: 245,
        scale: 0.9,
        satellites: [
          [250, 305],
          [300, 312],
          [350, 305],
        ],
      },
      {
        x: 365,
        y: 245,
        scale: 0.9,
        satellites: [
          [115, 252],
          [485, 252],
        ],
      },
    ],
  },
  {
    name: 'gamepad',
    stars: [
      {
        x: 170,
        y: 175,
        scale: 0.82,
        satellites: [
          [215, 182],
          [260, 185],
          [340, 185],
          [385, 182],
        ],
      },
      {
        x: 430,
        y: 175,
        scale: 0.82,
        satellites: [
          [472, 198],
          [502, 238],
        ],
      },
      {
        x: 515,
        y: 295,
        scale: 0.86,
        satellites: [
          [495, 342],
          [458, 365],
        ],
      },
      {
        x: 410,
        y: 360,
        scale: 0.78,
        satellites: [
          [368, 322],
          [325, 305],
          [275, 305],
          [232, 322],
        ],
      },
      {
        x: 190,
        y: 360,
        scale: 0.78,
        satellites: [
          [142, 365],
          [105, 342],
        ],
      },
      {
        x: 85,
        y: 295,
        scale: 0.86,
        satellites: [
          [98, 238],
          [128, 198],
        ],
      },
      {
        x: 195,
        y: 248,
        scale: 0.88,
        satellites: [
          [195, 224],
          [195, 272],
          [171, 248],
          [219, 248],
          [405, 228],
          [428, 248],
          [405, 268],
          [382, 248],
        ],
      },
    ],
  },
  {
    name: 'rocket',
    stars: [
      {
        x: 300,
        y: 112,
        scale: 0.9,
        satellites: [
          [268, 148],
          [332, 148],
        ],
      },
      {
        x: 350,
        y: 195,
        scale: 0.8,
        satellites: [
          [356, 235],
          [356, 275],
        ],
      },
      {
        x: 355,
        y: 315,
        scale: 0.82,
        satellites: [
          [390, 338],
          [418, 362],
        ],
      },
      {
        x: 300,
        y: 335,
        scale: 0.84,
        satellites: [
          [282, 368],
          [300, 392],
          [318, 368],
        ],
      },
      {
        x: 245,
        y: 315,
        scale: 0.82,
        satellites: [
          [210, 338],
          [182, 362],
        ],
      },
      {
        x: 250,
        y: 195,
        scale: 0.8,
        satellites: [
          [244, 235],
          [244, 275],
        ],
      },
      {
        x: 300,
        y: 235,
        scale: 0.88,
        satellites: [
          [300, 278],
          [258, 335],
          [342, 335],
        ],
      },
    ],
  },
  {
    name: 'code',
    stars: [
      {
        x: 195,
        y: 165,
        scale: 0.82,
        satellites: [
          [165, 195],
          [135, 225],
        ],
      },
      {
        x: 105,
        y: 255,
        scale: 0.88,
        satellites: [
          [135, 285],
          [165, 315],
        ],
      },
      {
        x: 195,
        y: 345,
        scale: 0.82,
        satellites: [],
      },
      {
        x: 332,
        y: 150,
        scale: 0.84,
        satellites: [
          [316, 200],
          [300, 255],
          [284, 310],
        ],
      },
      {
        x: 268,
        y: 360,
        scale: 0.84,
        satellites: [],
      },
      {
        x: 405,
        y: 165,
        scale: 0.82,
        satellites: [
          [435, 195],
          [465, 225],
        ],
      },
      {
        x: 495,
        y: 255,
        scale: 0.88,
        satellites: [
          [465, 285],
          [435, 315],
          [405, 345],
        ],
      },
    ],
  },
  {
    name: 'circuit',
    stars: [
      {
        x: 300,
        y: 250,
        scale: 0.92,
        satellites: [
          [255, 210],
          [345, 210],
          [255, 290],
          [345, 290],
        ],
      },
      {
        x: 145,
        y: 155,
        scale: 0.8,
        satellites: [
          [195, 155],
          [235, 185],
        ],
      },
      {
        x: 300,
        y: 130,
        scale: 0.78,
        satellites: [
          [300, 170],
          [300, 205],
        ],
      },
      {
        x: 455,
        y: 155,
        scale: 0.8,
        satellites: [
          [405, 155],
          [365, 185],
        ],
      },
      {
        x: 490,
        y: 280,
        scale: 0.82,
        satellites: [
          [440, 280],
          [390, 265],
        ],
      },
      {
        x: 390,
        y: 375,
        scale: 0.82,
        satellites: [
          [365, 340],
          [345, 315],
        ],
      },
      {
        x: 150,
        y: 350,
        scale: 0.84,
        satellites: [
          [195, 350],
          [235, 315],
          [110, 250],
          [185, 250],
        ],
      },
    ],
  },
  {
    name: 'idea',
    stars: [
      {
        x: 300,
        y: 135,
        scale: 0.88,
        satellites: [
          [300, 102],
          [245, 112],
          [355, 112],
        ],
      },
      {
        x: 205,
        y: 185,
        scale: 0.8,
        satellites: [
          [165, 155],
          [150, 225],
        ],
      },
      {
        x: 395,
        y: 185,
        scale: 0.8,
        satellites: [
          [435, 155],
          [450, 225],
        ],
      },
      {
        x: 410,
        y: 270,
        scale: 0.82,
        satellites: [
          [378, 302],
          [352, 328],
        ],
      },
      {
        x: 190,
        y: 270,
        scale: 0.82,
        satellites: [
          [222, 302],
          [248, 328],
        ],
      },
      {
        x: 265,
        y: 365,
        scale: 0.78,
        satellites: [
          [300, 365],
          [282, 390],
        ],
      },
      {
        x: 335,
        y: 365,
        scale: 0.78,
        satellites: [
          [318, 390],
          [300, 235],
          [278, 255],
          [322, 255],
        ],
      },
    ],
  },
  {
    name: 'orbit',
    stars: [
      {
        x: 300,
        y: 250,
        scale: 0.94,
        satellites: [
          [265, 230],
          [335, 270],
        ],
      },
      {
        x: 120,
        y: 300,
        scale: 0.82,
        satellites: [
          [145, 250],
          [180, 205],
        ],
      },
      {
        x: 235,
        y: 165,
        scale: 0.78,
        satellites: [
          [295, 145],
          [355, 140],
        ],
      },
      {
        x: 415,
        y: 155,
        scale: 0.84,
        satellites: [
          [460, 175],
          [490, 205],
        ],
      },
      {
        x: 495,
        y: 245,
        scale: 0.8,
        satellites: [
          [470, 290],
          [430, 325],
        ],
      },
      {
        x: 375,
        y: 350,
        scale: 0.84,
        satellites: [
          [315, 365],
          [255, 365],
        ],
      },
      {
        x: 195,
        y: 345,
        scale: 0.8,
        satellites: [
          [150, 330],
          [210, 295],
          [390, 205],
        ],
      },
    ],
  },
  {
    name: 'plane',
    stars: [
      {
        x: 505,
        y: 145,
        scale: 0.9,
        satellites: [
          [440, 162],
          [375, 180],
        ],
      },
      {
        x: 310,
        y: 198,
        scale: 0.8,
        satellites: [
          [245, 215],
          [180, 232],
        ],
      },
      {
        x: 115,
        y: 250,
        scale: 0.82,
        satellites: [
          [175, 265],
          [235, 280],
        ],
      },
      {
        x: 295,
        y: 295,
        scale: 0.82,
        satellites: [
          [365, 245],
          [435, 195],
        ],
      },
      {
        x: 345,
        y: 375,
        scale: 0.84,
        satellites: [
          [322, 335],
          [395, 315],
        ],
      },
      {
        x: 435,
        y: 270,
        scale: 0.8,
        satellites: [
          [470, 208],
          [265, 330],
        ],
      },
      {
        x: 215,
        y: 355,
        scale: 0.78,
        satellites: [
          [165, 378],
          [115, 395],
        ],
      },
    ],
  },
] as const satisfies readonly Constellation[]

export type TodayLabelPlacement =
  | 'bottom'
  | 'top'
  | 'right'
  | 'left'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'

type LabelBox = {
  x1: number
  y1: number
  x2: number
  y2: number
}

const STAR_BASE_RADIUS = 31
const LABEL_GAP = 10
const DIAGONAL_Y_FACTOR = 0.45
const SATELLITE_RADIUS = 5
const CLEAR_STAR_MARGIN = 14
const CLEAR_SATELLITE_MARGIN = 2

const LABEL_BOUNDS = {
  minX: 14,
  maxX: 586,
  minY: 48,
  maxY: 432,
} as const

const LABEL_SIZES = [
  { width: 126, height: 36 },
  { width: 80, height: 22 },
] as const

const LABEL_PLACEMENTS: readonly TodayLabelPlacement[] = [
  'bottom',
  'top',
  'right',
  'left',
  'bottom-right',
  'bottom-left',
  'top-right',
  'top-left',
]

const getPlacementAnchor = (star: ConstellationStar, placement: TodayLabelPlacement) => {
  const radius = STAR_BASE_RADIUS * star.scale

  if (placement === 'bottom') {
    return { x: star.x, y: star.y + radius + LABEL_GAP, tx: -0.5, ty: 0 }
  }
  if (placement === 'top') {
    return { x: star.x, y: star.y - radius - LABEL_GAP, tx: -0.5, ty: -1 }
  }
  if (placement === 'right') {
    return { x: star.x + radius + LABEL_GAP, y: star.y, tx: 0, ty: -0.5 }
  }
  if (placement === 'left') {
    return { x: star.x - radius - LABEL_GAP, y: star.y, tx: -1, ty: -0.5 }
  }
  if (placement === 'bottom-right') {
    return { x: star.x + radius + LABEL_GAP, y: star.y + radius * DIAGONAL_Y_FACTOR, tx: 0, ty: 0 }
  }
  if (placement === 'bottom-left') {
    return {
      x: star.x - radius - LABEL_GAP,
      y: star.y + radius * DIAGONAL_Y_FACTOR,
      tx: -1,
      ty: 0,
    }
  }
  if (placement === 'top-right') {
    return {
      x: star.x + radius + LABEL_GAP,
      y: star.y - radius * DIAGONAL_Y_FACTOR,
      tx: 0,
      ty: -1,
    }
  }
  return {
    x: star.x - radius - LABEL_GAP,
    y: star.y - radius * DIAGONAL_Y_FACTOR,
    tx: -1,
    ty: -1,
  }
}

const getLabelBox = (
  anchor: { x: number; y: number; tx: number; ty: number },
  size: { width: number; height: number },
): LabelBox => {
  const x1 = anchor.x + anchor.tx * size.width
  const y1 = anchor.y + anchor.ty * size.height
  return {
    x1,
    y1,
    x2: x1 + size.width,
    y2: y1 + size.height,
  }
}

const isBoxInBounds = (box: LabelBox) => {
  return (
    box.x1 >= LABEL_BOUNDS.minX &&
    box.x2 <= LABEL_BOUNDS.maxX &&
    box.y1 >= LABEL_BOUNDS.minY &&
    box.y2 <= LABEL_BOUNDS.maxY
  )
}

const getBoxDistanceToPoint = (box: LabelBox, x: number, y: number, radius: number) => {
  const clampedX = Math.max(box.x1, Math.min(x, box.x2))
  const clampedY = Math.max(box.y1, Math.min(y, box.y2))
  return Math.hypot(x - clampedX, y - clampedY) - radius
}

export const getTodayLabelPosition = (constellation: Constellation, weekday: number) => {
  const todayStar = constellation.stars[weekday]
  if (!todayStar) return undefined

  const otherStars = constellation.stars.filter((_, i) => i !== weekday)
  const allSatellites = constellation.stars.flatMap((star) => star.satellites)

  const candidates = LABEL_PLACEMENTS.map((placement, index) => {
    const anchor = getPlacementAnchor(todayStar, placement)
    const boxes = LABEL_SIZES.map((size) => getLabelBox(anchor, size))
    const isInBounds = boxes.every((box) => isBoxInBounds(box))
    const minStarDistance = Math.min(
      ...otherStars.map((star) =>
        Math.min(
          ...boxes.map((box) =>
            getBoxDistanceToPoint(box, star.x, star.y, STAR_BASE_RADIUS * star.scale),
          ),
        ),
      ),
    )
    const minSatelliteDistance = allSatellites.length
      ? Math.min(
          ...allSatellites.map((satellite) =>
            Math.min(
              ...boxes.map((box) =>
                getBoxDistanceToPoint(box, satellite[0], satellite[1], SATELLITE_RADIUS),
              ),
            ),
          ),
        )
      : Number.POSITIVE_INFINITY

    return {
      placement,
      index,
      x: anchor.x,
      y: anchor.y,
      isInBounds,
      minStarDistance,
      minSatelliteDistance,
    }
  })

  const bounded = candidates.filter((candidate) => candidate.isInBounds)
  const pool = bounded.length ? bounded : candidates

  pool.sort((first, second) => {
    const isFirstClear = first.minStarDistance >= CLEAR_STAR_MARGIN ? 1 : 0
    const isSecondClear = second.minStarDistance >= CLEAR_STAR_MARGIN ? 1 : 0
    if (isFirstClear !== isSecondClear) return isSecondClear - isFirstClear
    if (!isFirstClear) return second.minStarDistance - first.minStarDistance

    const isFirstCardinal = first.index < 4 ? 1 : 0
    const isSecondCardinal = second.index < 4 ? 1 : 0
    if (isFirstCardinal !== isSecondCardinal) return isSecondCardinal - isFirstCardinal

    const isFirstSatelliteClear = first.minSatelliteDistance >= CLEAR_SATELLITE_MARGIN ? 1 : 0
    const isSecondSatelliteClear = second.minSatelliteDistance >= CLEAR_SATELLITE_MARGIN ? 1 : 0
    if (isFirstSatelliteClear !== isSecondSatelliteClear) {
      return isSecondSatelliteClear - isFirstSatelliteClear
    }

    return second.minStarDistance - first.minStarDistance
  })

  const best = pool[0]
  if (!best) return undefined

  return {
    x: best.x,
    y: best.y,
    placement: best.placement,
  }
}

export const getWeeklyConstellation = (date?: string): Constellation => {
  const weekOfYear = date ? getISOWeek(date) : 1
  return CONSTELLATIONS[(weekOfYear - 1) % CONSTELLATIONS.length] ?? CONSTELLATIONS[0]
}
