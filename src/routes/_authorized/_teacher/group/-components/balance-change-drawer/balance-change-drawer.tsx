import { useTranslate } from '@kanjou/react'

import GavelBoldIcon from '~icons/ph/gavel-bold'
import StarBoldIcon from '~icons/ph/star-bold'

import { Button, ChipGroup, Drawer, Loader, SectionHeader } from '#/components/ui'
import { InlineError } from '#/routes/-components/inline-error'
import { AwardDirection } from '#/routes/_authorized/_teacher/-constants'

import { useBalanceChangeDrawer } from './hooks/use-balance-change-drawer'

import styles from './balance-change-drawer.module.css'

export interface BalanceChangeDrawerProps {
  isOpen: boolean
  studentId: number | null
  studentName: string
  groupId: number | null
  onOpenChange: (isOpen: boolean) => void
}

export const BalanceChangeDrawer = ({
  isOpen,
  studentId,
  studentName,
  groupId,
  onOpenChange,
}: BalanceChangeDrawerProps) => {
  const { state, queries, mutations, functions } = useBalanceChangeDrawer({
    studentId,
    groupId,
    onOpenChange,
  })

  const t = useTranslate()

  return (
    <Drawer.Root
      open={isOpen}
      onOpenChange={functions.handleOpenChange}
      onOpenChangeComplete={functions.handleOpenChangeComplete}
      showSwipeHandle
    >
      <Drawer.Content>
        <Drawer.Header className={styles.header}>
          <Drawer.Title>{studentName}</Drawer.Title>
          <div className={styles.actions}>
            <Button
              type="button"
              disabled={mutations.createAwardMutation.isPending}
              onClick={() => functions.handleDirectionSelect(AwardDirection.Reward)}
              aria-label={t('award.reward')}
              aria-pressed={state.isPlus}
              title={t('award.reward')}
            >
              <StarBoldIcon className={styles.icon} />
            </Button>
            <Button
              type="button"
              disabled={mutations.createAwardMutation.isPending}
              data-variant={state.isMinus ? 'danger' : 'contain'}
              onClick={() => functions.handleDirectionSelect(AwardDirection.Punish)}
              aria-label={t('award.punish')}
              aria-pressed={state.isMinus}
              title={t('award.punish')}
            >
              <GavelBoldIcon className={styles.icon} />
            </Button>
          </div>
        </Drawer.Header>

        <Drawer.Body className={styles.body}>
          <section className={styles.section}>
            <SectionHeader.Root>
              <SectionHeader.Title size="sm">{t('award.standard.label')}</SectionHeader.Title>
            </SectionHeader.Root>
            {queries.reasonsQuery.isPending && <Loader grow className={styles.loader} />}
            {queries.reasonsQuery.isError && (
              <InlineError
                onRetry={functions.handleRetryReasons}
                isRetrying={queries.reasonsQuery.isFetching}
              >
                {t('group.error')}
              </InlineError>
            )}
            <ChipGroup.Root wrap className={styles.list}>
              {state.standardReasons.map((reason) => (
                <ChipGroup.Item
                  key={reason}
                  tone={state.reasonTone}
                  disabled={functions.isStandardReasonDisabled(reason)}
                  selected={state.selectedStandardReasons.includes(reason)}
                  onClick={() => functions.handleStandardReasonClick(reason)}
                >
                  {t.unsafe(`reason.${reason}`)}
                </ChipGroup.Item>
              ))}
            </ChipGroup.Root>
          </section>

          {state.isPlus && !!state.customReasons.length && (
            <section className={styles.section}>
              <SectionHeader.Root>
                <SectionHeader.Title size="sm">{t('award.custom.label')}</SectionHeader.Title>
                <SectionHeader.Action>
                  <span className={styles.caption}>{t('award.custom.hint')}</span>
                </SectionHeader.Action>
              </SectionHeader.Root>
              <ChipGroup.Root wrap className={styles.list}>
                {state.customReasons.map((reason) => {
                  const isSelected = state.selectedCustomReasonId === reason.id
                  const isDisabled = functions.isCustomReasonDisabled(reason.id, reason.amount)

                  return (
                    <ChipGroup.Item
                      key={reason.id}
                      tone={state.reasonTone}
                      disabled={isDisabled}
                      selected={isSelected}
                      onClick={() => functions.handleCustomReasonClick(reason.id)}
                    >
                      {reason.title}
                    </ChipGroup.Item>
                  )
                })}
              </ChipGroup.Root>
            </section>
          )}
        </Drawer.Body>

        <Drawer.Footer>
          <Button
            type="button"
            className={styles.submit}
            disabled={!state.canSubmit}
            aria-busy={mutations.createAwardMutation.isPending}
            onClick={functions.handleSubmit}
          >
            {mutations.createAwardMutation.isPending && <Loader />}
            {!state.hasSelection && t('award.submit.empty')}
            {state.hasSelection &&
              state.isPlus &&
              t('award.submit.award', { amount: state.totalAmount })}
            {state.hasSelection &&
              state.isMinus &&
              t('award.submit.deduct', { amount: Math.abs(state.totalAmount) })}
          </Button>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  )
}
