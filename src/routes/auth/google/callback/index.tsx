import { useTranslate } from '@kanjou/react'
import { createFileRoute } from '@tanstack/react-router'

import { Loader } from '#/components/ui'

import { useGoogleCallbackPage } from './-hooks/use-google-callback-page'

import styles from './index.module.css'

const GoogleCallbackPage = () => {
  useGoogleCallbackPage()

  const t = useTranslate()

  return (
    <main className={styles.page}>
      <div role="status" className={styles.status}>
        <Loader />
        {t('google.callback.loading')}
      </div>
    </main>
  )
}

export const Route = createFileRoute('/auth/google/callback/')({
  head: () => ({ meta: [{ name: 'referrer', content: 'no-referrer' }] }),
  component: GoogleCallbackPage,
})
