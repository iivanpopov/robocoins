import type { ComponentProps } from 'react'

import styles from './visually-hidden.module.css'

export const VisuallyHidden = (props: Omit<ComponentProps<'span'>, 'className'>) => {
  return <span {...props} className={styles.root} />
}
