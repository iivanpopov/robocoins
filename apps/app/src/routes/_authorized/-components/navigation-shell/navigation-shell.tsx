import type { ReactNode } from "react"
import { useTranslate } from "@kanjou/react"
import { Navbar } from "@robocoins/ui"

import type { NavigationItem } from "./lib/get-active-path"
import { useNavigationShell } from "./hooks/use-navigation-shell"

import styles from "./navigation-shell.module.css"

export interface NavigationShellProps {
  items: readonly NavigationItem[]
  children: ReactNode
}

export const NavigationShell = ({ items, children }: NavigationShellProps) => {
  const t = useTranslate()

  const navigation = useNavigationShell(items)

  return (
    <div className={styles.root}>
      <main className={styles.content} data-navigation-scroll>
        {children}
      </main>
      <Navbar.Root aria-label={t("navbar.label")} className={styles.navbar}>
        {items.map((item) => (
          <Navbar.Item
            key={item.to}
            active={navigation.activePath === item.to}
            onClick={() => navigation.handleNavigate(item.to)}
            aria-label={t(item.label)}
            data-tone={item.tone}
            className={styles.item}
          >
            <item.Icon data-duotone aria-hidden="true" />
            <span>{t(item.label)}</span>
          </Navbar.Item>
        ))}
      </Navbar.Root>
    </div>
  )
}
