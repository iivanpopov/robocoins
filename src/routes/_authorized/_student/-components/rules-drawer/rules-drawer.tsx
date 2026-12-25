import { useTranslate } from "@kanjou/react"

import CaretRightBoldIcon from "~icons/ph/caret-right-bold"
import GavelBoldIcon from "~icons/ph/gavel-bold"
import StarBoldIcon from "~icons/ph/star-bold"

import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from "#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet"
import { Button, Drawer, Loader, Typography } from "#/components/ui"
import { useDisclosure } from "#/hooks/use-disclosure"
import { InlineError } from "#/routes/-components/inline-error"

import styles from "./rules-drawer.module.css"

const RULE_SECTIONS = [
  { type: "reward", title: "profile.rules.reward", Icon: StarBoldIcon },
  { type: "punish", title: "profile.rules.punish", Icon: GavelBoldIcon },
] as const

interface RulesDrawerProps {
  className?: string
}

export const RulesDrawer = ({ className }: RulesDrawerProps) => {
  const drawer = useDisclosure()
  const t = useTranslate()
  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet({
    query: { enabled: drawer.isOpen },
  })

  const handleRetry = () => {
    void reasonsQuery.refetch()
  }

  const handleOpenChange = (isOpen: boolean) => {
    drawer.toggle(isOpen)
  }

  return (
    <Drawer.Root open={drawer.isOpen} onOpenChange={handleOpenChange} showSwipeHandle>
      <Drawer.Trigger render={<Button className={className} variant="link" />}>
        {t("profile.rules")}
        <CaretRightBoldIcon />
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Header className={styles.header}>
          <Drawer.Title render={<Typography variant="subtitle" />}>
            {t("profile.rules.title")}
          </Drawer.Title>
          <Drawer.Description render={<Typography variant="caption" />}>
            {t("profile.rules.description")}
          </Drawer.Description>
        </Drawer.Header>
        <Drawer.Body className={styles.body}>
          {reasonsQuery.isPending && (
            <div className={styles.loading} role="status" aria-label={t("profile.rules.loading")}>
              <Loader />
            </div>
          )}
          {reasonsQuery.isError && (
            <InlineError onRetry={handleRetry} isRetrying={reasonsQuery.isFetching}>
              {t("profile.rules.error")}
            </InlineError>
          )}
          {reasonsQuery.isSuccess &&
            RULE_SECTIONS.map((section) => (
              <section className={styles[section.type]} key={section.type}>
                <h2 className={styles.heading}>
                  <section.Icon className={styles.icon} />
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
            {t("profile.rules.close")}
          </Drawer.Close>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  )
}
