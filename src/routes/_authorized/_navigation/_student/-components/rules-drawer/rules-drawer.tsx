import { useTranslate } from '@kanjou/react'
import { useState } from 'react'

import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { Button, Drawer, Loader, Typography } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components'

import styles from './rules-drawer.module.css'

const RULE_SECTIONS = [
  { type: 'reward', title: 'profile.rules.reward', icon: 'i-ph:star-bold' },
  { type: 'punish', title: 'profile.rules.punish', icon: 'i-ph:gavel-bold' },
] as const

interface RulesDrawerProps {
  className?: string
}

export const RulesDrawer = ({ className }: RulesDrawerProps) => {
  const [open, setOpen] = useState(false)
  const t = useTranslate()
  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet({
    query: { enabled: open },
  })

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
  }

  const handleRetry = () => {
    void reasonsQuery.refetch()
  }

  return (
    <Drawer.Root open={open} onOpenChange={handleOpenChange} showSwipeHandle>
      <Drawer.Trigger render={<Button className={className} variant="link" />}>
        {t('profile.rules')}
        <span aria-hidden="true" className="i-ph:caret-right-bold" />
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header className={styles.header}>
          <Drawer.Title render={<Typography variant="subtitle" />}>
            {t('profile.rules.title')}
          </Drawer.Title>
          <Drawer.Description render={<Typography variant="caption" />}>
            {t('profile.rules.description')}
          </Drawer.Description>
        </Drawer.Header>
        <Drawer.Body className={styles.body}>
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
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close render={<Button variant="contain" />} className={styles.close}>
            {t('profile.rules.close')}
          </Drawer.Close>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  )
}
