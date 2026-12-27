import { useTranslate } from "@kanjou/react"
import { Drawer, InputGroup, Loader } from "@robocoins/ui"
import { useState } from "react"

import XBoldIcon from "~icons/solar/close-bold"
import MagnifyingGlassBoldIcon from "~icons/solar/rounded-magnifer-bold"

import type { GroupCardData } from "#/routes/_authorized/-components/group-card"
import { InlineError } from "#/routes/-components/inline-error"
import { GroupCard } from "#/routes/_authorized/-components/group-card"

import type { GroupOptions, GroupSelection } from "../../lib/group-assignment"

import styles from "./group-picker.module.css"

export interface GroupPickerProps {
  isOpen: boolean
  mode: GroupSelection["kind"]
  options: GroupOptions
  onClose: () => void
  onRetry: () => void
  onSelect: (group: GroupCardData) => void
}

export const GroupPicker = (props: GroupPickerProps) => {
  const t = useTranslate()

  const [searchQuery, setSearchQuery] = useState("")

  const query = searchQuery.trim().toLowerCase()
  const filteredGroups = props.options.groups.filter(
    (group) =>
      !query ||
      group.name.toLowerCase().includes(query) ||
      group.courseName.toLowerCase().includes(query),
  )

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setSearchQuery("")
      props.onClose()
    }
  }

  return (
    <Drawer.Root open={props.isOpen} onOpenChange={handleOpenChange} showSwipeHandle>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title className={styles.sheetTitle}>
            {t(`student.edit.groups.${props.mode}-picker-title`)}
          </Drawer.Title>
        </Drawer.Header>
        <InputGroup.Root>
          <InputGroup.Addon align="inline-start">
            <MagnifyingGlassBoldIcon />
          </InputGroup.Addon>
          <InputGroup.Input
            value={searchQuery}
            placeholder={t("field.group-search.placeholder")}
            autoComplete="off"
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {!!searchQuery && (
            <InputGroup.Addon align="inline-end">
              <InputGroup.Button
                onClick={() => setSearchQuery("")}
                title={t("action.clear-search.title")}
                aria-label={t("action.clear-search.title")}
              >
                <XBoldIcon />
              </InputGroup.Button>
            </InputGroup.Addon>
          )}
        </InputGroup.Root>
        <Drawer.Body className={styles.options}>
          {props.options.isPending && <Loader className={styles.loader} />}
          {props.options.isError && (
            <InlineError onRetry={props.onRetry} isRetrying={props.options.isRetrying}>
              {t("group.error")}
            </InlineError>
          )}
          {!props.options.isPending && !props.options.isError && !props.options.groups.length && (
            <p className={styles.empty}>{t("student.edit.groups.target-empty")}</p>
          )}
          {!props.options.isPending &&
            !props.options.isError &&
            !!props.options.groups.length &&
            !filteredGroups.length && <p className={styles.empty}>{t("student.empty")}</p>}
          {filteredGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              render={<button type="button" onClick={() => props.onSelect(group)} />}
            />
          ))}
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  )
}
