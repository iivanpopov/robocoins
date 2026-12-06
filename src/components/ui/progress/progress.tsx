import type { ComponentProps } from 'react'

import { cn } from '#/lib/cn'

import styles from './progress.module.css'

export interface ProgressProps extends ComponentProps<'progress'> {
  tone?: 'brand' | 'success'
}

export const Progress = ({ tone = 'brand', className, ...props }: ProgressProps) => {
  return <progress {...props} data-tone={tone} className={cn(styles.root, className)} />
}
