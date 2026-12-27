import { useTranslate } from "@kanjou/react"
import { Button, Drawer, IconButton } from "@robocoins/ui"
import { cn } from "@robocoins/ui/cn"

import LightningBoldIcon from "~icons/solar/bolt-bold"
import BookOpenBoldIcon from "~icons/solar/book-2-bold"
import QuestionMarkBoldIcon from "~icons/solar/question-mark-bold"
import WrenchBoldIcon from "~icons/solar/wrench-bold"

import { UserCard } from "#/routes/-components/user-card"

import recencyStyles from "../reward-recency.module.css"
import styles from "./rewards-guide.module.css"

export const RewardsGuide = () => {
  const t = useTranslate()

  return (
    <Drawer.Root showSwipeHandle>
      <Drawer.Trigger render={<IconButton title={t("group.rewards.guide.title")} />}>
        <QuestionMarkBoldIcon />
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>{t("group.rewards.guide.title")}</Drawer.Title>
          <Drawer.Description>{t("group.rewards.guide.description")}</Drawer.Description>
        </Drawer.Header>
        <Drawer.Body className={styles.body}>
          <section className={styles.section}>
            <h3 className={styles.heading}>{t("group.rewards.guide.example")}</h3>
            <UserCard.Root className={styles.example}>
              <UserCard.Avatar name={t("group.rewards.guide.student")} avatar="alien-monster" />
              <UserCard.Content>
                <UserCard.Name>{t("group.rewards.guide.student")}</UserCard.Name>
                <span className={styles.strip} aria-hidden="true">
                  <span className={cn(styles.mark, recencyStyles.marker)} data-recency="recent">
                    <BookOpenBoldIcon />3
                  </span>
                  <span className={cn(styles.mark, recencyStyles.marker)} data-recency="older">
                    <WrenchBoldIcon />1
                  </span>
                  <span className={cn(styles.mark, recencyStyles.marker)} data-recency="earlier">
                    <LightningBoldIcon />1
                  </span>
                </span>
              </UserCard.Content>
              <UserCard.Meta>
                <UserCard.Balance value={21.4} />
              </UserCard.Meta>
            </UserCard.Root>
          </section>
          <section className={styles.section}>
            <h3 className={styles.heading}>{t("group.rewards.guide.breakdown")}</h3>
            <dl className={styles.list}>
              <div className={styles.entry}>
                <dt className={styles.term}>
                  <span
                    aria-hidden="true"
                    className={cn(styles.mark, recencyStyles.marker)}
                    data-recency="recent"
                  >
                    <BookOpenBoldIcon />3
                  </span>
                  {t("reason.theory")}
                </dt>
                <dd>{t("group.rewards.guide.theory-example")}</dd>
              </div>
              <div className={styles.entry}>
                <dt className={styles.term}>
                  <span
                    aria-hidden="true"
                    className={cn(styles.mark, recencyStyles.marker)}
                    data-recency="older"
                  >
                    <WrenchBoldIcon />1
                  </span>
                  {t("reason.practice_completed")}
                </dt>
                <dd>{t("group.rewards.guide.practice-example")}</dd>
              </div>
              <div className={styles.entry}>
                <dt className={styles.term}>
                  <span
                    aria-hidden="true"
                    className={cn(styles.mark, recencyStyles.marker)}
                    data-recency="earlier"
                  >
                    <LightningBoldIcon />1
                  </span>
                  {t("reason.additional_task_completed")}
                </dt>
                <dd>{t("group.rewards.guide.task-example")}</dd>
              </div>
            </dl>
          </section>
          <section className={styles.section}>
            <h3 className={styles.heading}>{t("group.rewards.guide.colors")}</h3>
            <dl className={styles.timeline}>
              <div>
                <dt className={recencyStyles.marker} data-recency="recent">
                  {t("group.rewards.guide.red")}
                </dt>
                <dd>{t("group.rewards.guide.red-time")}</dd>
              </div>
              <div>
                <dt className={recencyStyles.marker} data-recency="warm">
                  {t("group.rewards.guide.yellow")}
                </dt>
                <dd>{t("group.rewards.guide.yellow-time")}</dd>
              </div>
              <div>
                <dt className={recencyStyles.marker} data-recency="earlier">
                  {t("group.rewards.guide.green")}
                </dt>
                <dd>{t("group.rewards.guide.green-time")}</dd>
              </div>
              <div>
                <dt className={recencyStyles.marker} data-recency="older">
                  {t("group.rewards.guide.blue")}
                </dt>
                <dd>{t("group.rewards.guide.blue-time")}</dd>
              </div>
            </dl>
          </section>
          <p className={styles.note}>{t("group.rewards.guide.counts")}</p>
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.Close render={<Button />}>{t("group.rewards.guide.close")}</Drawer.Close>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  )
}
