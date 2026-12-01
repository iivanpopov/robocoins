import { useRender } from '@base-ui/react/use-render'

import { cn } from '#/utils/cn'

import styles from './typography.module.css'

export interface TypographyProps extends useRender.ComponentProps<'div'> {
  variant: 'title' | 'subtitle' | 'accent' | 'caption'
}

export const Typography = (props: TypographyProps) => {
  const elementProps = { ...props, render: undefined, variant: undefined }

  return useRender({
    defaultTagName: 'div',
    render: props.render,
    props: {
      ...elementProps,
      className: cn(styles[props.variant], props.className),
    },
  })
}
