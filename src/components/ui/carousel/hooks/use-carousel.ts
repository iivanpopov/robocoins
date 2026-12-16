import { use } from 'react'

import { CarouselContext } from '../lib/carousel-context'

export const useCarousel = () => {
  const context = use(CarouselContext)

  if (!context) throw new Error('useCarousel must be used within Carousel.Root')

  return context
}
