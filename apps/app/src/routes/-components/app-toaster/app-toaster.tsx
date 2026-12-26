import type { ReactNode } from "react"
import { useTranslate } from "@kanjou/react"
import { Toaster } from "@robocoins/ui/toast"

interface AppToasterProps {
  children: ReactNode
}

export const AppToaster = ({ children }: AppToasterProps) => {
  const t = useTranslate()

  return <Toaster closeLabel={t("action.close")}>{children}</Toaster>
}
