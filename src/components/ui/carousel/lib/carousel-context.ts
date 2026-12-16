import type { UseEmblaCarouselType } from 'embla-carousel-react'

import { createContext } from 'react'

export type CarouselApi = UseEmblaCarouselType[1]

export interface CarouselContextValue {
  carouselRef: UseEmblaCarouselType[0]
  api: CarouselApi
  selectedIndex: number
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (index: number) => void
}

export const CarouselContext = createContext<CarouselContextValue | null>(null)
