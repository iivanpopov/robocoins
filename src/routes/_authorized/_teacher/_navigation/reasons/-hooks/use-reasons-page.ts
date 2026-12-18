import { useState } from 'react'

import type { ReasonItem } from '#/routes/_authorized/_teacher/-schemas'

import { useDisclosure } from '#/hooks/use-disclosure'
import { useReasons } from '#/routes/_authorized/_teacher/-hooks/use-reasons'
import { normalizeReasonTitle } from '#/routes/_authorized/_teacher/-lib/normalize-reason-title'
import {
  addGlobalReason,
  deleteGlobalReason,
  updateGlobalReason,
} from '#/routes/_authorized/_teacher/-lib/reasons-store'

export const useReasonsPage = () => {
  const store = useReasons()
  const formDrawer = useDisclosure()
  const deleteDialog = useDisclosure()

  const [editingReason, setEditingReason] = useState<ReasonItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ReasonItem | null>(null)

  const existingTitles = new Set(
    store.global
      .filter((reason) => reason.id !== editingReason?.id)
      .map((reason) => normalizeReasonTitle(reason.title)),
  )

  const handleOpenCreate = () => {
    setEditingReason(null)
    formDrawer.open()
  }

  const handleOpenEdit = (reason: ReasonItem) => {
    setEditingReason(reason)
    formDrawer.open()
  }

  const handleFormSubmit = (values: { title: string; amount: number }) => {
    if (editingReason) {
      updateGlobalReason(editingReason.id, values)
    } else {
      addGlobalReason(values)
    }
    formDrawer.close()
  }

  const handleOpenDelete = (reason: ReasonItem) => {
    setDeleteTarget(reason)
    deleteDialog.open()
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    deleteGlobalReason(deleteTarget.id)
    deleteDialog.close()
  }

  const handleFormOpenChange = (isOpen: boolean) => {
    formDrawer.toggle(isOpen)
  }

  const handleDeleteOpenChange = (isOpen: boolean) => {
    deleteDialog.toggle(isOpen)
  }

  return {
    state: {
      reasons: store.global,
      isFormOpen: formDrawer.isOpen,
      isEditing: !!editingReason,
      initialTitle: editingReason?.title ?? '',
      initialAmount: editingReason?.amount ?? null,
      existingTitles,
      isDeleteOpen: deleteDialog.isOpen,
      deleteTarget,
    },
    functions: {
      handleOpenCreate,
      handleOpenEdit,
      handleFormSubmit,
      handleOpenDelete,
      handleConfirmDelete,
      handleFormOpenChange,
      handleDeleteOpenChange,
    },
  }
}
