import { init } from '@sentry/react'

import { SENTRY_DSN } from '#/constants'

init({
  dsn: SENTRY_DSN,
  enabled: import.meta.env.PROD,
  environment: import.meta.env.MODE,
})
