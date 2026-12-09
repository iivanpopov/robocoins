import { useTranslate } from '@kanjou/react'

import { Navbar } from '#/components/ui'

import { useAppNavbar } from './hooks/use-app-navbar'

import styles from './app-navbar.module.css'

export const AppNavbar = () => {
  const t = useTranslate()

  const navbar = useAppNavbar()

  return (
    <Navbar.Root aria-label={t('navbar.label')} className={styles.navbar}>
      {navbar.items.map((item) => (
        <Navbar.Item
          key={item.to}
          active={navbar.activePath === item.to}
          onClick={() => navbar.handleNavigate(item.to)}
          aria-label={t(item.label)}
        >
          <div aria-hidden="true" className={item.icon} />
          <span>{t(item.label)}</span>
        </Navbar.Item>
      ))}
    </Navbar.Root>
  )
}
