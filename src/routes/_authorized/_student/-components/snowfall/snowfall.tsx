import type { CSSProperties } from "react"
import { useTranslate } from "@kanjou/react"
import { useState } from "react"

import SnowflakeBoldIcon from "~icons/ph/snowflake-bold"

import { Button } from "#/components/ui"

import { SNOWFLAKES } from "./constants"

import styles from "./snowfall.module.css"

export const Snowfall = () => {
  const [isPaused, setIsPaused] = useState(false)

  const t = useTranslate()
  const label = isPaused ? t("winter.snow.resume") : t("winter.snow.pause")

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
          <SnowflakeBoldIcon
            key={snowflake.inline}
            className={styles.flake}
            style={
              {
                "--flake-inline": snowflake.inline,
                "--flake-block": snowflake.block,
                "--flake-size": snowflake.size,
                "--flake-duration": snowflake.duration,
                "--flake-delay": snowflake.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  )
}
