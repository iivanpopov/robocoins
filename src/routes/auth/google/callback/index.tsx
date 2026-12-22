import { useTranslate } from "@kanjou/react"
import { createFileRoute } from "@tanstack/react-router"
import * as v from "valibot"

import { Loader } from "#/components/ui"

import { useGoogleCallbackPage } from "./-hooks/use-google-callback-page"

import styles from "./index.module.css"

const CallbackSearchSchema = v.object({
  code: v.optional(v.string()),
  state: v.optional(v.string()),
  error: v.optional(v.string()),
})

const validateCallbackSearch = (search: Record<string, unknown>) => {
  const result = v.safeParse(CallbackSearchSchema, search)
  return result.success ? result.output : {}
}

const GoogleCallbackPage = () => {
  useGoogleCallbackPage()

  const t = useTranslate()

  return (
    <main className={styles.page}>
      <div role="status" className={styles.status}>
        <Loader />
        {t("google.callback.loading")}
      </div>
    </main>
  )
}

export const Route = createFileRoute("/auth/google/callback/")({
  validateSearch: validateCallbackSearch,
  head: () => ({ meta: [{ name: "referrer", content: "no-referrer" }] }),
  component: GoogleCallbackPage,
})
