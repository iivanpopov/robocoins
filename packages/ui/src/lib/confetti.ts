import { prefersReducedMotion } from "./motion"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  rotation: number
  rotationSpeed: number
  shape: "coin" | "circle" | "rect"
  life: number
}

const CONFETTI_COLOR_TOKENS = [
  ["--brand", "#fd0"],
  ["--violet", "#7c3aed"],
  ["--orange", "#f96b27"],
  ["--pink", "#ec4899"],
  ["--success", "#22c55e"],
  ["--sky", "#0ea5e9"],
] as const

const readToken = (name: string, fallback: string) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}

const getConfettiPalette = () => ({
  colors: CONFETTI_COLOR_TOKENS.map(([token, fallback]) => readToken(token, fallback)),
  coinFace: readToken("--brand", "#fd0"),
  coinEdge: readToken("--brand-edge", "#c9a100"),
})

let activeCanvas: HTMLCanvasElement | undefined
let activeParticles: Particle[] = []
let activeFrameId: number | undefined
let activeCoinFace = "#fd0"
let activeCoinEdge = "#c9a100"

const ensureCanvas = () => {
  if (activeCanvas?.isConnected) return activeCanvas

  const canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  canvas.style.position = "fixed"
  canvas.style.inset = "0"
  canvas.style.width = "100vw"
  canvas.style.height = "100dvh"
  canvas.style.pointerEvents = "none"
  canvas.style.zIndex = "2000"
  document.body.append(canvas)
  activeCanvas = canvas
  return canvas
}

const sizeCanvas = (canvas: HTMLCanvasElement) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const width = window.innerWidth
  const height = window.innerHeight
  canvas.width = Math.max(1, Math.round(width * dpr))
  canvas.height = Math.max(1, Math.round(height * dpr))
  const context = canvas.getContext("2d")
  context?.setTransform(dpr, 0, 0, dpr, 0, 0)
  return context
}

const tick = () => {
  const canvas = activeCanvas
  if (!canvas) {
    activeFrameId = undefined
    return
  }

  const context = canvas.getContext("2d")
  if (!context) {
    activeFrameId = undefined
    return
  }

  context.clearRect(0, 0, window.innerWidth, window.innerHeight)
  activeParticles = activeParticles.filter((particle) => particle.life > 0.02)

  for (const particle of activeParticles) {
    particle.vy += 0.24
    particle.vx *= 0.985
    particle.x += particle.vx
    particle.y += particle.vy
    particle.rotation += particle.rotationSpeed
    particle.life -= 0.015

    context.save()
    context.globalAlpha = Math.max(0, particle.life)
    context.translate(particle.x, particle.y)
    context.rotate(particle.rotation)

    if (particle.shape === "coin") {
      context.fillStyle = activeCoinFace
      context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size)
      context.fillStyle = activeCoinEdge
      context.fillRect(particle.size / 2 - 2, -particle.size / 2, 2, particle.size)
    } else if (particle.shape === "circle") {
      context.fillStyle = particle.color
      context.beginPath()
      context.arc(0, 0, particle.size / 2.2, 0, Math.PI * 2)
      context.fill()
    } else {
      context.fillStyle = particle.color
      context.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size / 1.5)
    }
    context.restore()
  }

  if (activeParticles.length) {
    activeFrameId = requestAnimationFrame(tick)
    return
  }

  canvas.remove()
  activeCanvas = undefined
  activeFrameId = undefined
}

export interface FireConfettiOptions {
  origin?: Element | null
  count?: number
}

export const fireConfetti = ({ origin, count = 40 }: FireConfettiOptions = {}) => {
  if (typeof window === "undefined" || prefersReducedMotion()) return

  const canvas = ensureCanvas()
  sizeCanvas(canvas)

  const palette = getConfettiPalette()
  activeCoinFace = palette.coinFace
  activeCoinEdge = palette.coinEdge

  const rect = origin?.getBoundingClientRect()
  const originX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
  const originY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.35

  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9
    const speed = 3.5 + Math.random() * 6.5
    let shape: Particle["shape"] = "rect"
    if (i % 4 === 0) shape = "coin"
    else if (i % 3 === 0) shape = "circle"

    activeParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 5 + Math.random() * 6,
      color: palette.colors[i % palette.colors.length] ?? palette.coinFace,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.28,
      shape,
      life: 1,
    })
  }

  activeFrameId ??= requestAnimationFrame(tick)
}
