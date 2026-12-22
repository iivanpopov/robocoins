import { TranslateProvider } from "@kanjou/react"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import messages from "virtual:kanjou/uk/auth"

import { validateGoogleLoginSearch } from "#/routes/-features/google-oauth"
import { getHomePathByRole } from "#/routes/-lib/get-home-path"
import { querySession } from "#/routes/-lib/get-session"
import { queryClient } from "#/routes/-lib/query"

import styles from "./route.module.css"

const RouteComponent = () => {
  return (
    <TranslateProvider messages={messages}>
      <div className={styles.wrapper} data-auth-scroll>
        <Outlet />
      </div>
    </TranslateProvider>
  )
}

export const Route = createFileRoute("/_auth")({
  beforeLoad: async (match) => {
    const pathname = match.location.pathname.replace(/\/+$/, "")
    if (pathname === "/login" && validateGoogleLoginSearch(match.location.search).google) return

    const user = await querySession(queryClient)
    if (!user?.role) return

    throw redirect({ to: getHomePathByRole(user.role) })
  },
  component: RouteComponent,
})
