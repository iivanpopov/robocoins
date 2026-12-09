import { useTranslate } from '@kanjou/react'
import { type CSSProperties, useState } from 'react'

import { Button } from '#/components/ui'
import { cn } from '#/lib/cn'

import { SNOWFLAKES } from './constants/constants'

import styles from './snowfall.module.css'

export const Snowfall = () => {
  const [isPaused, setIsPaused] = useState(false)

  const t = useTranslate()
  const label = isPaused ? t('winter.snow.resume') : t('winter.snow.pause')

  const handleToggleSnowfall = () => {
    setIsPaused((wasPaused) => !wasPaused)
  }

  return (
    <>
      <Button className={styles.action} variant="link" type="button" onClick={handleToggleSnowfall}>
        {label}
      </Button>
      <div className={styles.root} aria-hidden="true" data-paused={isPaused || undefined}>
        {SNOWFLAKES.map((snowflake) => (
          <span
            key={snowflake.inline}
            className={cn('i-ph:snowflake-bold', styles.flake)}
            style={
              {
                '--flake-inline': snowflake.inline,
                '--flake-block': snowflake.block,
                '--flake-size': snowflake.size,
                '--flake-duration': snowflake.duration,
                '--flake-delay': snowflake.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  )
}
