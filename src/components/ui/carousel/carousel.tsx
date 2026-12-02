import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import {
  ComponentProps,
  createContext,
  KeyboardEvent,
  use,
  useCallback,
  useEffect,
  useState,
} from 'react'

import { useMotionPreference } from '#/hooks/use-motion-preference'
import { cn } from '#/utils/cn'
import { prefersReducedMotion } from '#/utils/motion'

import styles from './carousel.module.css'

export type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
export type CarouselOptions = UseCarouselParameters[0]
export type CarouselPlugin = UseCarouselParameters[1]

export interface CarouselProps extends ComponentProps<'div'> {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  setApi?: (api: CarouselApi) => void
}

interface CarouselContextValue {
  carouselRef: UseEmblaCarouselType[0]
  api: CarouselApi
  selectedIndex: number
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (index: number) => void
}

const CarouselContext = createContext<CarouselContextValue | null>(null)

export const useCarousel = () => {
  const context = use(CarouselContext)

  if (!context) throw new Error('useCarousel must be used within Carousel.Root')

  return context
}

const CarouselRoot = ({ opts, plugins, setApi, className, children, ...props }: CarouselProps) => {
  const motionPreference = useMotionPreference()
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      ...(motionPreference.reducedMotion && { duration: 0 }),
      axis: 'x',
      breakpoints: {
        ...opts?.breakpoints,
        '(prefers-reduced-motion: reduce)': {
          ...opts?.breakpoints?.['(prefers-reduced-motion: reduce)'],
          duration: 0,
        },
      },
    },
    plugins,
  )
  const [selectedIndex, setSelectedIndex] = useState(opts?.startIndex ?? 0)

  useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  useEffect(() => {
    if (!api) return

    const onSelect = (api: NonNullable<CarouselApi>) => setSelectedIndex(api.selectedScrollSnap())
    const handlePointerUp = (api: NonNullable<CarouselApi>) => {
      if (prefersReducedMotion()) api.scrollTo(api.selectedScrollSnap(), true)
    }

    onSelect(api)
    api.on('reInit', onSelect)
    api.on('select', onSelect)
    api.on('pointerUp', handlePointerUp)

    return () => {
      api.off('reInit', onSelect)
      api.off('select', onSelect)
      api.off('pointerUp', handlePointerUp)
    }
  }, [api])

  const scrollPrev = useCallback(() => api?.scrollPrev(prefersReducedMotion()), [api])
  const scrollNext = useCallback(() => api?.scrollNext(prefersReducedMotion()), [api])
  const scrollTo = useCallback(
    (index: number) => api?.scrollTo(index, prefersReducedMotion()),
    [api],
  )

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement && event.target.type === 'radio') return

    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      scrollPrev()
    } else if (event.key === 'ArrowRight') {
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

export interface CarouselContentProps extends ComponentProps<'div'> {}

const CarouselContent = ({ className, ...props }: CarouselContentProps) => {
  const carousel = useCarousel()

  return (
    <div ref={carousel.carouselRef} className={styles.viewport}>
      <div {...props} className={cn(styles.container, className)} />
    </div>
  )
}

export interface CarouselItemProps extends ComponentProps<'div'> {}

const CarouselItem = ({ className, ...props }: CarouselItemProps) => {
  return (
    <div
      {...props}
      role="group"
      aria-roledescription="slide"
      className={cn(styles.item, className)}
    />
  )
}

export const Carousel = {
  Root: CarouselRoot,
  Content: CarouselContent,
  Item: CarouselItem,
}
