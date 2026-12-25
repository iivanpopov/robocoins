import type { Ref } from "react"
import { memo, useId } from "react"

const STRIPS = [
  { x: 0, width: 50, top: 36, bottom: 944 },
  { x: 50, width: 32, top: 8, bottom: 966 },
  { x: 82, width: 63, top: 23, bottom: 928 },
  { x: 145, width: 29, top: 0, bottom: 952 },
  { x: 174, width: 55, top: 16, bottom: 976 },
  { x: 229, width: 43, top: 50, bottom: 950 },
  { x: 272, width: 38, top: 4, bottom: 987 },
  { x: 310, width: 60, top: 12, bottom: 961 },
  { x: 370, width: 44, top: 32, bottom: 932 },
  { x: 414, width: 60, top: 8, bottom: 958 },
  { x: 474, width: 27, top: 54, bottom: 934 },
  { x: 501, width: 49, top: 15, bottom: 969 },
  { x: 550, width: 18, top: 38, bottom: 946 },
  { x: 568, width: 32, top: 2, bottom: 979 },
]

const STARS = Array.from({ length: 150 }, (_, i) => ({
  id: i,
  x: (i * 137.508) % 600,
  y: (i * 219.73) % 1000,
  radius: 0.45 + (i % 4) * 0.3,
  opacity: 0.2 + (i % 6) * 0.12,
}))

const SHOP_ORBITS = [
  { cx: 300, cy: 500, r: 220, stroke: "#e5edff", opacity: 0.16, dash: "6 10" },
  { cx: 300, cy: 500, r: 410, stroke: "#f5d81a", opacity: 0.2, dash: "8 12" },
  { cx: 300, cy: 500, r: 640, stroke: "#e5edff", opacity: 0.14, dash: "4 10" },
  { cx: 300, cy: 500, r: 900, stroke: "#f5d81a", opacity: 0.14, dash: "10 14" },
]

const PROFILE_ORBITS = [
  { cx: 300, cy: 360, r: 170, stroke: "#010101", opacity: 0.07, dash: "6 10" },
  { cx: 300, cy: 360, r: 300, stroke: "#e0be00", opacity: 0.28, dash: "8 12" },
  { cx: 300, cy: 360, r: 450, stroke: "#010101", opacity: 0.06, dash: "4 10" },
]

const NEBULAE = {
  mission: [
    { x: 530, y: 280, radiusX: 460, radiusY: 400, rotation: 0 },
    { x: 40, y: 780, radiusX: 380, radiusY: 300, rotation: 0 },
  ],
  home: [
    { x: 100, y: 300, radiusX: 310, radiusY: 230, rotation: -28 },
    { x: 480, y: 720, radiusX: 260, radiusY: 360, rotation: 32 },
  ],
  shop: [
    { x: 280, y: 420, radiusX: 520, radiusY: 200, rotation: -35 },
    { x: 550, y: 850, radiusX: 270, radiusY: 380, rotation: 20 },
    { x: -140, y: 100, radiusX: 250, radiusY: 300, rotation: -15 },
  ],
  profile: [
    { x: 120, y: 240, radiusX: 320, radiusY: 220, rotation: -25 },
    { x: 480, y: 740, radiusX: 300, radiusY: 340, rotation: 22 },
  ],
}

interface SpaceBackgroundProps {
  className?: string
  variant?: "mission" | "home" | "shop" | "profile"
  ref?: Ref<SVGSVGElement>
}

export const SpaceBackground = memo(
  ({ className, variant = "mission", ref }: SpaceBackgroundProps) => {
    const id = useId()

    const seamless = variant !== "mission"
    const isGraphicSky = variant === "shop" || variant === "profile"
    const isLight = variant === "profile"
    const strips = STRIPS
    const viewBox = variant === "shop" ? "-600 -1000 1800 3000" : "0 0 600 1000"
    const preserveAspectRatio = isLight ? "xMidYMid slice" : "none"
    const clipPath = seamless ? undefined : `url(#${id})`
    const nebulaStartColor = isLight ? "#f5d81a" : "#27354c"
    const nebulaStartOpacity = isLight ? "0.09" : "0.55"
    const nebulaEndColor = isLight ? "#ffffff" : "#050608"
    let backgroundFill = "#050608"
    if (isLight) backgroundFill = "#ffffff"
    else if (variant === "shop") backgroundFill = "#12151e"

    let orbits: typeof SHOP_ORBITS = []
    if (variant === "shop") orbits = SHOP_ORBITS
    else if (variant === "profile") orbits = PROFILE_ORBITS

    return (
      <svg
        viewBox={viewBox}
        preserveAspectRatio={preserveAspectRatio}
        className={className}
        ref={ref}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={id}>
            {strips.map((strip) => (
              <rect
                key={strip.x}
                x={strip.x}
                y={strip.top}
                width={strip.width + 0.5}
                height={strip.bottom - strip.top}
              />
            ))}
          </clipPath>
          <radialGradient id={`${id}-nebula`}>
            <stop stopColor={nebulaStartColor} stopOpacity={nebulaStartOpacity} />
            <stop offset="1" stopColor={nebulaEndColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-trail`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#647287" stopOpacity="0" />
            <stop offset="1" stopColor="#647287" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={`${id}-lower-trail`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#647287" stopOpacity="0.9" />
            <stop offset="1" stopColor="#647287" stopOpacity="0" />
          </linearGradient>
          <pattern id={`${id}-stars`} width="600" height="1000" patternUnits="userSpaceOnUse">
            {STARS.map((star) => {
              const neutralColor = isLight ? "#010101" : "#e5edff"
              const accentColor = isLight ? "#e0be00" : "#f5d81a"
              const dotOpacity = isLight ? star.opacity * 0.24 : star.opacity
              const shapeOpacity = isLight
                ? Math.min(0.45, star.opacity * 0.55)
                : Math.min(0.95, star.opacity + 0.3)

              if (isGraphicSky && star.id % 15 === 0) {
                const size = 4.5 + (star.id % 3) * 1.5
                const fill = star.id % 30 === 0 ? accentColor : neutralColor
                const opacity = star.id % 30 === 0 && isLight ? 0.65 : shapeOpacity
                return (
                  <path
                    key={star.id}
                    d={`M${star.x} ${star.y - size}L${star.x + size * 0.28} ${star.y - size * 0.28}L${star.x + size} ${star.y}L${star.x + size * 0.28} ${star.y + size * 0.28}L${star.x} ${star.y + size}L${star.x - size * 0.28} ${star.y + size * 0.28}L${star.x - size} ${star.y}L${star.x - size * 0.28} ${star.y - size * 0.28}Z`}
                    fill={fill}
                    opacity={opacity}
                  />
                )
              }
              if (isGraphicSky && star.id % 11 === 0) {
                const size = 3 + (star.id % 2) * 1.5
                const stroke = star.id % 22 === 0 ? accentColor : neutralColor
                const opacity = star.id % 22 === 0 && isLight ? 0.55 : shapeOpacity
                return (
                  <path
                    key={star.id}
                    d={`M${star.x - size} ${star.y}H${star.x + size}M${star.x} ${star.y - size}V${star.y + size}`}
                    stroke={stroke}
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity={opacity}
                  />
                )
              }
              const circleFill = isGraphicSky && star.id % 19 === 0 ? accentColor : neutralColor
              return (
                <circle
                  key={star.id}
                  cx={star.x}
                  cy={star.y}
                  r={star.radius}
                  fill={circleFill}
                  opacity={dotOpacity}
                />
              )
            })}
          </pattern>
        </defs>
        {!seamless &&
          strips.map((strip, i) => (
            <g key={strip.x}>
              {strip.top !== strips[i - 1]?.top && (
                <rect
                  x={strip.x}
                  y={strip.top - 36}
                  width="1.6"
                  height="36"
                  fill={`url(#${id}-trail)`}
                />
              )}
              {strip.top !== strips[i + 1]?.top && (
                <rect
                  x={strip.x + strip.width - 1}
                  y={strip.top - 18}
                  width="1"
                  height="18"
                  fill={`url(#${id}-trail)`}
                />
              )}
              {strip.bottom !== strips[i + 1]?.bottom && (
                <rect
                  x={strip.x + strip.width - 1.6}
                  y={strip.bottom}
                  width="1.6"
                  height="36"
                  fill={`url(#${id}-lower-trail)`}
                />
              )}
            </g>
          ))}
        <g clipPath={clipPath}>
          <path fill={backgroundFill} d="M-600-1000h1800v3000H-600z" />
          {!isLight &&
            NEBULAE[variant].map((nebula) => (
              <ellipse
                key={`${nebula.x}-${nebula.y}`}
                cx={nebula.x}
                cy={nebula.y}
                rx={nebula.radiusX}
                ry={nebula.radiusY}
                transform={`rotate(${nebula.rotation} ${nebula.x} ${nebula.y})`}
                fill={`url(#${id}-nebula)`}
              />
            ))}
          {orbits.map((orbit) => (
            <circle
              key={orbit.r}
              cx={orbit.cx}
              cy={orbit.cy}
              r={orbit.r}
              fill="none"
              stroke={orbit.stroke}
              strokeWidth="1.5"
              strokeDasharray={orbit.dash}
              opacity={orbit.opacity}
            />
          ))}
          <path fill={`url(#${id}-stars)`} d="M-600-1000h1800v3000H-600z" />
        </g>
      </svg>
    )
  },
)
