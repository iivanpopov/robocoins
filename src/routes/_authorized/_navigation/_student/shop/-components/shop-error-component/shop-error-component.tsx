import { useTranslate } from '@kanjou/react'

import { Button } from '#/components/ui/button'
import { Typography } from '#/components/ui/typography'

import styles from './shop-error-component.module.css'

export const ShopErrorComponent = () => {
  const t = useTranslate()

  return (
    <main className={styles.page} data-galaxy="">
      <p className={styles.code}>{t('error.code')}</p>
      <div>
        <Typography variant="title" className={styles.title}>
          {t('error.title')}
        </Typography>
        <Typography variant="caption" className={styles.description}>
          {t('error.description')}
        </Typography>
        <Button className={styles.retry} onClick={() => window.location.reload()}>
          {t('error.retry')}
        </Button>
      </div>
    </main>
  )
}
