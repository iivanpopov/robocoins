import { useParams } from "@tanstack/react-router"
import { useState } from "react"

import type { GroupReasonViewItem } from "#/routes/_authorized/_teacher/-lib/reasons-store"
import type { ReasonItem } from "#/routes/_authorized/_teacher/-schemas"
import { useDisclosure } from "#/hooks/use-disclosure"
import { useGroupReasons } from "#/routes/_authorized/_teacher/-hooks/use-group-reasons"
import { useReasons } from "#/routes/_authorized/_teacher/-hooks/use-reasons"
import { normalizeReasonTitle } from "#/routes/_authorized/_teacher/-lib/normalize-reason-title"
import {
  addGroupReason,
  deleteGroupReason,
  hideGlobalReasonInGroup,
  resetGroupGlobalOverride,
  setGroupGlobalOverride,
  unhideGlobalReasonInGroup,
  updateGroupReason,
} from "#/routes/_authorized/_teacher/-lib/reasons-store"

interface OverrideTarget {
  id: string
  title: string
  baseAmount: number
  initialAmount: number
}

export const useGroupReasonsPage = () => {
  const params = useParams({ from: "/_authorized/_teacher/group/$groupId/reasons/" })
  const groupId = params.groupId

  const store = useReasons()
  const view = useGroupReasons(groupId)
  const reasonDrawer = useDisclosure()
  const overrideDrawer = useDisclosure()
  const deleteDialog = useDisclosure()

  const [editingReason, setEditingReason] = useState<GroupReasonViewItem | null>(null)
  const [overrideTarget, setOverrideTarget] = useState<OverrideTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<GroupReasonViewItem | null>(null)

  const groupLocalReasons = store.groups[groupId]?.reasons ?? []
  const existingTitles = new Set([
    ...store.global.map((reason) => normalizeReasonTitle(reason.title)),
    ...groupLocalReasons
      .filter((reason) => reason.id !== editingReason?.id)
      .map((reason) => normalizeReasonTitle(reason.title)),
  ])

  const handleOpenCreate = () => {
    setEditingReason(null)
    reasonDrawer.open()
  }

  const handleOpenEditLocal = (reason: GroupReasonViewItem) => {
    setEditingReason(reason)
    reasonDrawer.open()
  }

  const handleReasonSubmit = (values: { title: string; amount: number }) => {
    if (editingReason) {
      updateGroupReason(groupId, editingReason.id, values)
    } else {
      addGroupReason(groupId, values)
    }
    reasonDrawer.close()
  }

  const handleOpenOverride = (reason: {
    id: string
    title: string
    amount: number
    baseAmount?: number
  }) => {
    setOverrideTarget({
      id: reason.id,
      title: reason.title,
      baseAmount: reason.baseAmount ?? reason.amount,
      initialAmount: reason.amount,
    })
    overrideDrawer.open()
  }

  const handleOverrideSubmit = (amount: number) => {
    if (!overrideTarget) return
    setGroupGlobalOverride(groupId, overrideTarget.id, amount)
    overrideDrawer.close()
  }

  const handleResetOverride = (globalId: string) => {
    resetGroupGlobalOverride(groupId, globalId)
  }

  const handleHideGlobal = (globalId: string) => {
    hideGlobalReasonInGroup(groupId, globalId)
  }

  const handleUnhideGlobal = (reason: ReasonItem) => {
    unhideGlobalReasonInGroup(groupId, reason.id)
  }

  const handleOpenDelete = (reason: GroupReasonViewItem) => {
    setDeleteTarget(reason)
    deleteDialog.open()
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    deleteGroupReason(groupId, deleteTarget.id)
    deleteDialog.close()
  }

  const handleReasonDrawerOpenChange = (isOpen: boolean) => {
    reasonDrawer.toggle(isOpen)
  }

  const handleOverrideDrawerOpenChange = (isOpen: boolean) => {
    overrideDrawer.toggle(isOpen)
  }

  const handleDeleteOpenChange = (isOpen: boolean) => {
    deleteDialog.toggle(isOpen)
  }

  return {
    state: {
      groupId,
      groupReasons: view.groupReasons,
      globalReasons: view.globalReasons,
      hiddenGlobalReasons: view.hiddenGlobalReasons,
      isReasonDrawerOpen: reasonDrawer.isOpen,
      isEditingReason: !!editingReason,
      initialReasonTitle: editingReason?.title ?? "",
      initialReasonAmount: editingReason?.amount ?? null,
      existingTitles,
      isOverrideDrawerOpen: overrideDrawer.isOpen,
      overrideTarget,
      isDeleteOpen: deleteDialog.isOpen,
      deleteTarget,
    },
    functions: {
      handleOpenCreate,
      handleOpenEditLocal,
      handleReasonSubmit,
      handleOpenOverride,
      handleOverrideSubmit,
      handleResetOverride,
      handleHideGlobal,
      handleUnhideGlobal,
      handleOpenDelete,
      handleConfirmDelete,
      handleReasonDrawerOpenChange,
      handleOverrideDrawerOpenChange,
      handleDeleteOpenChange,
    },
  }
}
