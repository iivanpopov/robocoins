import { useTranslate } from '@kanjou/react'
import type { ReactNode } from 'react'

import { Button, ChipGroup, Drawer, Loader } from '#/components/ui'
import { cn } from '#/lib/cn'
import { InlineError } from '#/routes/-components/inline-error'
import { AwardDirection } from '#/routes/_authorized/_teacher/group/-constants/enum'

import { useBalanceChange } from './hooks/use-balance-change'

import styles from './balance-change.module.css'

interface BalanceChangeProps {
  studentId: number
  groupId: number
  isEnabled: boolean
  onSuccess: () => void
  children: ReactNode
}

export const BalanceChange = (props: BalanceChangeProps) => {
  const t = useTranslate()
  const { state, queries, mutations, functions } = useBalanceChange(props)

  return (
    <>
      <Drawer.Body>
        {props.children}
        <div className={styles.reasonsSection}>
          <span className={styles.sectionLabel}>{t('award.reason.label')}</span>
          {queries.reasonsQuery.isPending && <Loader grow className={styles.loader} />}
          {queries.reasonsQuery.isError && (
            <InlineError
              onRetry={functions.handleRetryReasons}
              isRetrying={queries.reasonsQuery.isFetching}
            >
              {t('group.error')}
            </InlineError>
          )}
          <ChipGroup.Root wrap className={styles.reasonsList}>
            {state.reasons.map((reason) => (
              <ChipGroup.Item
                key={reason}
                tone={state.reasonTone}
                disabled={mutations.createAwardMutation.isPending}
                selected={state.selectedReasons.includes(reason)}
                onClick={() => functions.handleReasonClick(reason)}
              >
                {t.unsafe(`reason.${reason}`)}
              </ChipGroup.Item>
            ))}
          </ChipGroup.Root>
        </div>
      </Drawer.Body>
      <Drawer.Footer>
        <div className={styles.directionToggle}>
          <Button
            type="button"
            disabled={mutations.createAwardMutation.isPending}
            onClick={() => functions.handleDirectionSelect(AwardDirection.Reward)}
            aria-label={t('award.reward')}
            aria-pressed={state.isPlus}
            title={t('award.reward')}
          >
            {mutations.createAwardMutation.isPending && state.isPlus && <Loader />}
            {(!mutations.createAwardMutation.isPending || state.isMinus) && (
              <span aria-hidden="true" className={cn('i-ph:star-bold', styles.coinIcon)} />
            )}
          </Button>
          <Button
            type="button"
            disabled={mutations.createAwardMutation.isPending}
            data-variant={(state.isMinus && 'danger') || undefined}
            onClick={() => functions.handleDirectionSelect(AwardDirection.Punish)}
            aria-label={t('award.punish')}
            aria-pressed={state.isMinus}
            title={t('award.punish')}
          >
            {mutations.createAwardMutation.isPending && state.isMinus && <Loader />}
            {(!mutations.createAwardMutation.isPending || state.isPlus) && (
              <span aria-hidden="true" className={cn('i-ph:gavel-bold', styles.coinIcon)} />
            )}
          </Button>
        </div>
      </Drawer.Footer>
    </>
  )
}
