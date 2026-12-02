import { useTranslate } from '@kanjou/react'

import { Loader } from '#/components/ui/loader'

import styles from './pending-component.module.css'

export const PendingComponent = () => {
  const t = useTranslate()

  return (
    <div className={styles.pending}>
      <Loader label={t('status.loading')} />
    </div>
  )
}
