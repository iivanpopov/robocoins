type SlideDirection = 'slide-forward' | 'slide-backward'

export const getTabViewTransition = (
  currentIndex: number,
  nextIndex: number,
  extraType?: string,
): false | { types: Array<string> } => {
  if (currentIndex === -1 || nextIndex === -1 || currentIndex === nextIndex) return false
  const direction: SlideDirection = nextIndex > currentIndex ? 'slide-forward' : 'slide-backward'
  return { types: extraType ? [direction, extraType] : [direction] }
}
