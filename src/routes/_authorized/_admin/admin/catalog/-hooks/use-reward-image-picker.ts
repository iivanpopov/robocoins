import type { ChangeEvent, KeyboardEvent } from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import * as v from "valibot"

import type { RewardImageError, RewardImageMode, RewardImageSelection } from "../-lib/reward-draft"
import { RewardImageLinkSchema } from "../-schemas"

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const IMAGE_TYPE_PREFIX = "image/"

export const useRewardImagePicker = () => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const linkInputRef = useRef<HTMLInputElement>(null)
  const objectUrlRef = useRef<string | null>(null)

  const [mode, setMode] = useState<RewardImageMode>("link")
  const [linkValue, setLinkValue] = useState("")
  const [selection, setSelection] = useState<RewardImageSelection | null>(null)
  const [linkError, setLinkError] = useState<RewardImageError | null>(null)
  const [fileError, setFileError] = useState<RewardImageError | null>(null)
  const [isPreviewBroken, setIsPreviewBroken] = useState(false)

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    },
    [],
  )

  const revokeObjectUrl = () => {
    if (!objectUrlRef.current) return
    URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = null
  }

  const clearSelection = () => {
    revokeObjectUrl()
    setSelection(null)
    setIsPreviewBroken(false)
  }

  const handleModeChange = (nextMode: RewardImageMode) => {
    if (nextMode === mode) return
    clearSelection()
    setMode(nextMode)
    setLinkError(null)
    setFileError(null)
  }

  const handleLinkValueChange = (value: string) => {
    setLinkValue(value)
    setLinkError(null)
    if (selection?.kind !== "link") return

    setSelection(null)
    setIsPreviewBroken(false)
  }

  const handleApplyLink = () => {
    const result = v.safeParse(RewardImageLinkSchema, linkValue)
    if (!result.success) {
      setLinkError("admin.catalog.image.error.link")
      return
    }

    revokeObjectUrl()
    setSelection({ kind: "link", url: result.output })
    setLinkError(null)
    setIsPreviewBroken(false)
  }

  const handleLinkKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return

    event.preventDefault()
    if (linkValue.trim()) handleApplyLink()
  }

  const handleChooseFile = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    if (!file.type.startsWith(IMAGE_TYPE_PREFIX)) {
      setFileError("admin.catalog.image.error.file-type")
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setFileError("admin.catalog.image.error.file-size")
      return
    }

    revokeObjectUrl()
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url
    setSelection({ kind: "file", url, fileName: file.name })
    setFileError(null)
    setIsPreviewBroken(false)
  }

  const handleReplaceLink = () => {
    clearSelection()
    setLinkError(null)
    linkInputRef.current?.focus()
  }

  const handleRemove = () => {
    clearSelection()
    setLinkValue("")
    setLinkError(null)
    setFileError(null)
  }

  const handlePreviewError = () => {
    setIsPreviewBroken(true)
  }

  const setFileInput = useCallback((node: HTMLInputElement | null) => {
    fileInputRef.current = node
  }, [])

  const setLinkInput = useCallback((node: HTMLInputElement | null) => {
    linkInputRef.current = node
  }, [])

  return {
    refs: {
      fileInput: setFileInput,
      linkInput: setLinkInput,
    },
    state: {
      mode,
      linkValue,
      selection,
      linkError,
      fileError,
      isPreviewBroken,
      canApplyLink: !!linkValue.trim(),
    },
    functions: {
      handleModeChange,
      handleLinkValueChange,
      handleApplyLink,
      handleLinkKeyDown,
      handleChooseFile,
      handleFileChange,
      handleReplaceLink,
      handleRemove,
      handlePreviewError,
    },
  }
}

export type RewardImagePickerModel = ReturnType<typeof useRewardImagePicker>
