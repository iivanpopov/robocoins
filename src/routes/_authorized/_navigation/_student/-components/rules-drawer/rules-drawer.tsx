import { useTranslate } from '@kanjou/react'
import { useState } from 'react'

import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Loader,
  Typography,
} from '#/components/ui'
import { InlineError } from '#/routes/-components'
import { cn } from '#/utils/cn'

import styles from './rules-drawer.module.css'

const RULE_SECTIONS = [
  { type: 'reward', title: 'profile.rules.reward', icon: 'i-ph:star-bold' },
  { type: 'punish', title: 'profile.rules.punish', icon: 'i-ph:gavel-bold' },
] as const

interface RulesDrawerProps {
  className?: string
}

export const RulesDrawer = (props: RulesDrawerProps) => {
  const [open, setOpen] = useState(false)
  const t = useTranslate()
  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet({
    query: { enabled: open },
  })

  const handleOpenChange = (value: boolean) => {
    setOpen(value)
  }

  const handleRetry = () => {
    void reasonsQuery.refetch()
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} showSwipeHandle>
      <DrawerTrigger render={<Button className={props.className} variant="link" />}>
        {t('profile.rules')}
        <span aria-hidden="true" className="i-ph:caret-right-bold" />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className={styles.header}>
          <DrawerTitle render={<Typography variant="subtitle" />}>
            {t('profile.rules.title')}
          </DrawerTitle>
          <DrawerDescription render={<Typography variant="caption" />}>
            {t('profile.rules.description')}
          </DrawerDescription>
        </DrawerHeader>
        <div className={styles.body}>
          {reasonsQuery.isPending && (
            <div className={styles.loading} role="status" aria-label={t('profile.rules.loading')}>
              <Loader />
            </div>
          )}
          {reasonsQuery.isError && (
            <InlineError onRetry={handleRetry} isRetrying={reasonsQuery.isFetching}>
              {t('profile.rules.error')}
            </InlineError>
          )}
          {reasonsQuery.isSuccess &&
            RULE_SECTIONS.map((section) => (
              <section className={styles[section.type]} key={section.type}>
                <h2 className={styles.heading}>
                  <span aria-hidden="true" className={cn(styles.icon, section.icon)} />
                  {t(section.title)}
                </h2>
                <ul className={styles.reasons}>
                  {reasonsQuery.data.reasons
                    .filter((item) => item.type === section.type)
                    .map((item) => (
                      <li key={item.reason}>
                        {t.unsafe(`reason.${item.reason}`, { fallback: item.reason })}
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          <DrawerClose render={<Button variant="contain" />} className={styles.close}>
            {t('profile.rules.close')}
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
