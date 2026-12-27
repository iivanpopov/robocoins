import { useTranslate } from "@kanjou/react"
import { Button, Typography } from "@robocoins/ui"
import { createFileRoute, Link } from "@tanstack/react-router"

import SmileyWinkBoldIcon from "~icons/solar/sticker-smile-circle-bold"

import { AuthLayout } from "../-components/auth-layout"

import styles from "./index.module.css"

const RouteComponent = () => {
  const t = useTranslate()

  return (
    <AuthLayout.Root className={styles.root}>
      <AuthLayout.Top>
        <div className={styles.content}>
          <SmileyWinkBoldIcon className={styles.icon} />
          <AuthLayout.Title className={styles.title}>{t("step.name.meme.title")}</AuthLayout.Title>
          <Typography variant="caption" className={styles.caption}>
            {t("step.name.meme.description")}
          </Typography>
        </div>
      </AuthLayout.Top>

      <AuthLayout.Bottom>
        <Button size="lg" nativeButton={false} render={<Link to="/register" />}>
          {t("step.name.meme.action")}
        </Button>
      </AuthLayout.Bottom>
    </AuthLayout.Root>
  )
}

export const Route = createFileRoute("/_auth/real-name/")({
  component: RouteComponent,
})
