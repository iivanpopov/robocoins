import { cn } from "../../../lib/cn"

import styles from "./mascot.module.css"

export type MascotMood = "idle" | "happy" | "wink" | "hyped" | "sleepy"

export interface MascotProps {
  mood?: MascotMood
  size?: "sm" | "md" | "lg"
  isBare?: boolean
  isAnimated?: boolean
  isBooping?: boolean
  className?: string
}

export const Mascot = ({
  mood = "idle",
  size = "md",
  isBare = false,
  isAnimated = true,
  isBooping = false,
  className,
}: MascotProps) => (
  <span
    className={cn(styles.root, className)}
    data-size={size}
    data-bare={isBare || undefined}
    aria-hidden="true"
  >
    <svg
      className={styles.svg}
      data-animated={isAnimated || undefined}
      data-boop={isBooping || undefined}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      shapeRendering="crispEdges"
    >
      <g transform="translate(2 2.5)">
        <rect x="10" y="0" width="2" height="1" fill="var(--surface, #fff)" />
        <rect x="10" y="1" width="2" height="1" fill="var(--brand, #fd0)" />
        <rect x="4" y="2" width="1" height="1" fill="var(--surface, #fff)" />
        <rect x="9" y="2" width="2" height="1" fill="var(--brand, #fd0)" />
        <rect x="3" y="3" width="2" height="1" fill="var(--brand, #fd0)" />
        <rect x="8" y="3" width="2" height="1" fill="var(--brand, #fd0)" />
        <rect x="4" y="4" width="8" height="1" fill="var(--brand, #fd0)" />
        <rect x="2" y="5" width="2" height="1" fill="var(--brand-highlight, #ffef7a)" />
        <rect x="4" y="5" width="8" height="1" fill="var(--brand, #fd0)" />
        <rect x="12" y="5" width="2" height="1" fill="var(--brand-edge, #c9a100)" />
        <rect x="2" y="6" width="1" height="1" fill="var(--brand-highlight, #ffef7a)" />
        <rect x="3" y="6" width="1" height="1" fill="var(--surface, #fff)" />
        <rect x="4" y="6" width="8" height="1" fill="var(--brand, #fd0)" />
        <rect x="12" y="6" width="2" height="1" fill="var(--brand-edge, #c9a100)" />
        <rect x="1" y="7" width="11" height="3" fill="var(--brand, #fd0)" />
        <rect x="12" y="7" width="3" height="3" fill="var(--brand-edge, #c9a100)" />
        <rect x="1" y="10" width="11" height="1" fill="var(--brand, #fd0)" />
        <rect x="12" y="10" width="3" height="1" fill="var(--brand-edge, #c9a100)" />
        <rect x="2" y="11" width="10" height="1" fill="var(--brand, #fd0)" />
        <rect x="12" y="11" width="2" height="1" fill="var(--brand-edge, #c9a100)" />
        <rect x="2" y="12" width="12" height="1" fill="var(--brand-edge, #c9a100)" />
        <rect x="3" y="13" width="10" height="1" fill="var(--brand-edge, #c9a100)" />
        <rect x="5" y="14" width="6" height="1" fill="var(--brand-edge, #c9a100)" />

        {mood === "idle" && (
          <>
            <rect x="7" y="7" width="1" height="3" fill="var(--foreground, #141419)" />
            <rect x="10" y="7" width="1" height="3" fill="var(--foreground, #141419)" />
          </>
        )}
        {mood === "happy" && (
          <>
            <rect x="6" y="8" width="1" height="1" fill="var(--foreground, #141419)" />
            <rect x="7" y="7" width="1" height="1" fill="var(--foreground, #141419)" />
            <rect x="8" y="8" width="1" height="1" fill="var(--foreground, #141419)" />
            <rect x="9" y="8" width="1" height="1" fill="var(--foreground, #141419)" />
            <rect x="10" y="7" width="1" height="1" fill="var(--foreground, #141419)" />
            <rect x="11" y="8" width="1" height="1" fill="var(--foreground, #141419)" />
            <rect x="5" y="9" width="1" height="1" fill="var(--orange, #f96b27)" opacity="0.6" />
            <rect x="12" y="9" width="1" height="1" fill="var(--orange, #f96b27)" opacity="0.6" />
          </>
        )}
        {mood === "wink" && (
          <>
            <rect x="7" y="7" width="1" height="3" fill="var(--foreground, #141419)" />
            <rect x="9" y="8" width="3" height="1" fill="var(--foreground, #141419)" />
            <rect x="5" y="9" width="1" height="1" fill="var(--pink, #ec4899)" opacity="0.55" />
          </>
        )}
        {mood === "hyped" && (
          <>
            <rect x="6" y="7" width="2" height="2" fill="var(--foreground, #141419)" />
            <rect x="6" y="7" width="1" height="1" fill="var(--surface, #fff)" />
            <rect x="10" y="7" width="2" height="2" fill="var(--foreground, #141419)" />
            <rect x="10" y="7" width="1" height="1" fill="var(--surface, #fff)" />
            <rect x="8" y="10" width="2" height="1" fill="var(--foreground, #141419)" />
            <rect x="14" y="1" width="1" height="3" fill="var(--surface, #fff)" />
            <rect x="13" y="2" width="3" height="1" fill="var(--surface, #fff)" />
          </>
        )}
        {mood === "sleepy" && (
          <>
            <rect x="6" y="8" width="2" height="1" fill="var(--foreground, #141419)" />
            <rect x="10" y="8" width="2" height="1" fill="var(--foreground, #141419)" />
            <rect x="13" y="1" width="2" height="1" fill="var(--violet-light, #a78bfa)" />
            <rect x="13" y="2" width="1" height="1" fill="var(--violet-light, #a78bfa)" />
            <rect x="13" y="3" width="2" height="1" fill="var(--violet-light, #a78bfa)" />
          </>
        )}
      </g>
    </svg>
  </span>
)
