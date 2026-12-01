import { useTranslate } from '@kanjou/react'

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  IconButton,
} from '#/components/ui'
import { UserCard } from '#/routes/-components'
import { cn } from '#/utils/cn'

import recencyStyles from '../reward-recency.module.css'
import styles from './rewards-guide.module.css'

export const RewardsGuide = () => {
  const t = useTranslate()

  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<IconButton title={t('group.rewards.guide.title')} />}>
        <span aria-hidden="true" className="i-ph:question-mark-bold" />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t('group.rewards.guide.title')}</DrawerTitle>
          <DrawerDescription>{t('group.rewards.guide.description')}</DrawerDescription>
        </DrawerHeader>
        <div className={styles.body}>
          <section className={styles.section}>
            <h3 className={styles.heading}>{t('group.rewards.guide.example')}</h3>
            <UserCard.Root className={styles.example}>
              <UserCard.Avatar name={t('group.rewards.guide.student')} avatar="alien-monster" />
              <UserCard.Content>
                <UserCard.Name>{t('group.rewards.guide.student')}</UserCard.Name>
                <span className={styles.strip} aria-hidden="true">
                  <span className={cn(styles.mark, recencyStyles.marker)} data-recency="recent">
                    <span className="i-ph:book-open-bold" />3
                  </span>
                  <span className={cn(styles.mark, recencyStyles.marker)} data-recency="older">
                    <span className="i-ph:wrench-bold" />1
                  </span>
                  <span className={cn(styles.mark, recencyStyles.marker)} data-recency="earlier">
                    <span className="i-ph:lightning-bold" />1
                  </span>
                </span>
              </UserCard.Content>
              <UserCard.Meta>
                <UserCard.Balance value={21.4} />
              </UserCard.Meta>
            </UserCard.Root>
          </section>
          <section className={styles.section}>
            <h3 className={styles.heading}>{t('group.rewards.guide.breakdown')}</h3>
            <dl className={styles.list}>
              <div className={styles.entry}>
                <dt className={styles.term}>
                  <span
                    aria-hidden="true"
                    className={cn(styles.mark, recencyStyles.marker)}
                    data-recency="recent"
                  >
                    <span className="i-ph:book-open-bold" />3
                  </span>
                  {t('reason.theory')}
                </dt>
                <dd>{t('group.rewards.guide.theory-example')}</dd>
              </div>
              <div className={styles.entry}>
                <dt className={styles.term}>
                  <span
                    aria-hidden="true"
                    className={cn(styles.mark, recencyStyles.marker)}
                    data-recency="older"
                  >
                    <span className="i-ph:wrench-bold" />1
                  </span>
                  {t('reason.practice_completed')}
                </dt>
                <dd>{t('group.rewards.guide.practice-example')}</dd>
              </div>
              <div className={styles.entry}>
                <dt className={styles.term}>
                  <span
                    aria-hidden="true"
                    className={cn(styles.mark, recencyStyles.marker)}
                    data-recency="earlier"
                  >
                    <span className="i-ph:lightning-bold" />1
                  </span>
                  {t('reason.additional_task_completed')}
                </dt>
                <dd>{t('group.rewards.guide.task-example')}</dd>
              </div>
            </dl>
          </section>
          <section className={styles.section}>
            <h3 className={styles.heading}>{t('group.rewards.guide.colors')}</h3>
            <dl className={styles.timeline}>
              <div>
                <dt className={recencyStyles.marker} data-recency="recent">
                  {t('group.rewards.guide.red')}
                </dt>
                <dd>{t('group.rewards.guide.red-time')}</dd>
              </div>
              <div>
                <dt className={recencyStyles.marker} data-recency="warm">
                  {t('group.rewards.guide.yellow')}
                </dt>
                <dd>{t('group.rewards.guide.yellow-time')}</dd>
              </div>
              <div>
                <dt className={recencyStyles.marker} data-recency="earlier">
                  {t('group.rewards.guide.green')}
                </dt>
                <dd>{t('group.rewards.guide.green-time')}</dd>
              </div>
              <div>
                <dt className={recencyStyles.marker} data-recency="older">
                  {t('group.rewards.guide.blue')}
                </dt>
                <dd>{t('group.rewards.guide.blue-time')}</dd>
              </div>
            </dl>
          </section>
          <p className={styles.note}>{t('group.rewards.guide.counts')}</p>
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button />}>{t('group.rewards.guide.close')}</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
