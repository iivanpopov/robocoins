import type { ComponentProps, KeyboardEvent } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { useCallback, useEffect, useState } from "react"

import type { CarouselApi } from "./lib/carousel-context"
import { usePrefersReducedMotion } from "../../../hooks/use-reduced-motion"
import { cn } from "../../../lib/cn"
import { prefersReducedMotion } from "../../../lib/motion"
import { useCarousel } from "./hooks/use-carousel"
import { CarouselContext } from "./lib/carousel-context"

import styles from "./carousel.module.css"

export type { CarouselApi } from "./lib/carousel-context"
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
export type CarouselOptions = UseCarouselParameters[0]
export type CarouselPlugin = UseCarouselParameters[1]

export interface CarouselProps extends ComponentProps<"div"> {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  onApiChange?: (api: CarouselApi) => void
}

const CarouselRoot = ({
  opts,
  plugins,
  onApiChange,
  className,
  children,
  ...props
}: CarouselProps) => {
  const reducedMotion = usePrefersReducedMotion()
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      ...(reducedMotion.isReduced && { duration: 0 }),
      axis: "x",
      breakpoints: {
        ...opts?.breakpoints,
        "(prefers-reduced-motion: reduce)": {
          ...opts?.breakpoints?.["(prefers-reduced-motion: reduce)"],
          duration: 0,
        },
      },
    },
    plugins,
  )
  const [selectedIndex, setSelectedIndex] = useState(opts?.startIndex ?? 0)

  useEffect(() => {
    if (!api || !onApiChange) return
    onApiChange(api)
  }, [api, onApiChange])

  useEffect(() => {
    if (!api) return

    const onSelect = (emblaApi: NonNullable<CarouselApi>) =>
      setSelectedIndex(emblaApi.selectedScrollSnap())
    const handlePointerUp = (emblaApi: NonNullable<CarouselApi>) => {
      if (prefersReducedMotion()) emblaApi.scrollTo(emblaApi.selectedScrollSnap(), true)
    }

    onSelect(api)
    api.on("reInit", onSelect)
    api.on("select", onSelect)
    api.on("pointerUp", handlePointerUp)

    return () => {
      api.off("reInit", onSelect)
      api.off("select", onSelect)
      api.off("pointerUp", handlePointerUp)
    }
  }, [api])

  const scrollPrev = useCallback(() => api?.scrollPrev(prefersReducedMotion()), [api])
  const scrollNext = useCallback(() => api?.scrollNext(prefersReducedMotion()), [api])
  const scrollTo = useCallback(
    (index: number) => api?.scrollTo(index, prefersReducedMotion()),
    [api],
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement && event.target.type === "radio") return

    if (event.key === "ArrowLeft") {
      event.preventDefault()
      scrollPrev()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      scrollNext()
    }
  }

  return (
    <CarouselContext value={{ carouselRef, api, selectedIndex, scrollPrev, scrollNext, scrollTo }}>
      <div
        {...props}
        onKeyDownCapture={handleKeyDown}
        className={cn(styles.carousel, className)}
        role="region"
        aria-roledescription="carousel"
      >
        {children}
      </div>
    </CarouselContext>
  )
}

export interface CarouselContentProps extends ComponentProps<"div"> {}

const CarouselContent = ({ className, ...props }: CarouselContentProps) => {
  const carousel = useCarousel()

  return (
    <div
      ref={(node) => {
        carousel.carouselRef(node)
      }}
      className={styles.viewport}
    >
      <div {...props} className={cn(styles.container, className)} />
    </div>
  )
}

export interface CarouselItemProps extends ComponentProps<"div"> {}

const CarouselItem = ({ className, ...props }: CarouselItemProps) => (
  <div
    {...props}
    role="group"
    aria-roledescription="slide"
    className={cn(styles.item, className)}
  />
)

export const Carousel = {
  Root: CarouselRoot,
  Content: CarouselContent,
  Item: CarouselItem,
}
