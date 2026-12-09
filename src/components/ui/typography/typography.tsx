import { useRender } from '@base-ui/react/use-render'

import { cn } from '#/lib/cn'

import styles from './typography.module.css'

export interface TypographyProps extends useRender.ComponentProps<'div'> {
  variant: 'title' | 'subtitle' | 'accent' | 'caption'
}

export const Typography = ({ variant, className, render, ...props }: TypographyProps) => {
  return useRender({
    defaultTagName: 'div',
    render,
    props: {
      'data-variant': variant,
      ...props,
      className: cn(styles.root, className),
    },
  })
}
