import { useTranslate } from "@kanjou/react"
import { Button, Field, Input, Popover } from "@robocoins/ui"
import { useId } from "react"

import ImageBrokenBoldIcon from "~icons/solar/gallery-x-bold"
import LinkBoldIcon from "~icons/solar/link-bold"
import UploadSimpleBoldIcon from "~icons/solar/upload-bold"

import type { RewardImagePickerModel } from "../../-hooks/use-reward-image-picker"

import styles from "./reward-image-picker.module.css"

export interface RewardImagePickerProps {
  picker: RewardImagePickerModel
  isDisabled?: boolean
}

export const RewardImagePicker = ({ picker, isDisabled }: RewardImagePickerProps) => {
  const t = useTranslate()
  const id = useId()

  const disabled = isDisabled
  const fileActionLabel =
    picker.state.selection?.kind === "file"
      ? t("admin.catalog.image.file.replace")
      : t("admin.catalog.image.file.choose")
  const linkErrorId = picker.state.linkError ? `${id}-error` : undefined

  const handleLinkMode = () => picker.functions.handleModeChange("link")
  const handleFileMode = () => picker.functions.handleModeChange("file")

  return (
    <section className={styles.root}>
      <div className={styles.header}>
        <h2 id={`${id}-title`} className={styles.title}>
          {t("admin.catalog.image.title")}
        </h2>
        {!!picker.state.selection && (
          <span className={styles.badge}>{t("admin.catalog.image.unsaved")}</span>
        )}
      </div>
      <div className={styles.modes} role="group" aria-labelledby={`${id}-title`}>
        <Button
          type="button"
          aria-pressed={picker.state.mode === "link"}
          className={styles.mode}
          disabled={disabled}
          onClick={handleLinkMode}
        >
          <LinkBoldIcon />
          {t("admin.catalog.image.mode.link")}
        </Button>
        <Button
          type="button"
          aria-pressed={picker.state.mode === "file"}
          className={styles.mode}
          disabled={disabled}
          onClick={handleFileMode}
        >
          <UploadSimpleBoldIcon />
          {t("admin.catalog.image.mode.file")}
        </Button>
      </div>

      {picker.state.mode === "link" && (
        <div className={styles.panel}>
          <Field.Label htmlFor={`${id}-url`}>{t("admin.catalog.image.link.label")}</Field.Label>
          <div className={styles.linkRow}>
            <Input
              id={`${id}-url`}
              enterKeyHint="go"
              ref={(node) => {
                picker.refs.linkInput(node)
              }}
              value={picker.state.linkValue}
              disabled={disabled}
              inputMode="url"
              autoComplete="off"
              placeholder={t("admin.catalog.image.link.placeholder")}
              aria-invalid={!!picker.state.linkError}
              aria-describedby={linkErrorId}
              onKeyDown={picker.functions.handleLinkKeyDown}
              onChange={(event) => picker.functions.handleLinkValueChange(event.target.value)}
            />
            {!disabled && !picker.state.canApplyLink && (
              <Popover.Root>
                <Popover.Trigger
                  openOnHover
                  delay={150}
                  closeDelay={100}
                  render={<Button type="button" data-disabled="" aria-disabled="true" />}
                >
                  {t("action.show")}
                </Popover.Trigger>
                <Popover.Content variant="hint" side="top">
                  <Popover.Description>{t("admin.catalog.image.link.empty")}</Popover.Description>
                </Popover.Content>
              </Popover.Root>
            )}
            {(disabled || picker.state.canApplyLink) && (
              <Button type="button" disabled={disabled} onClick={picker.functions.handleApplyLink}>
                {t("action.show")}
              </Button>
            )}
          </div>
          <div role="alert" className={styles.notice}>
            {!!picker.state.linkError && (
              <p id={`${id}-error`} className={styles.error}>
                {t(picker.state.linkError)}
              </p>
            )}
          </div>
        </div>
      )}

      <input
        ref={(node) => {
          picker.refs.fileInput(node)
        }}
        type="file"
        accept="image/*"
        className={styles.fileInput}
        disabled={disabled}
        onChange={picker.functions.handleFileChange}
      />

      {picker.state.mode === "file" && (
        <div className={styles.panel}>
          <Button
            type="button"
            disabled={disabled}
            onClick={picker.functions.handleChooseFile}
            aria-describedby={`${id}-file-hint`}
          >
            {fileActionLabel}
          </Button>
          <p id={`${id}-file-hint`} className={styles.hint}>
            {t("admin.catalog.image.file.hint")}
          </p>
          <div role="alert" className={styles.notice}>
            {!!picker.state.fileError && (
              <p className={styles.error}>{t(picker.state.fileError)}</p>
            )}
          </div>
        </div>
      )}

      {!!picker.state.selection && (
        <div className={styles.preview}>
          <div className={styles.previewMedia}>
            {!picker.state.isPreviewBroken && (
              <img
                src={picker.state.selection.url}
                alt=""
                onError={picker.functions.handlePreviewError}
              />
            )}
            {picker.state.isPreviewBroken && <ImageBrokenBoldIcon />}
          </div>
          <div className={styles.previewDetails}>
            <span className={styles.previewLabel}>{t("admin.catalog.image.selected")}</span>
            {!!picker.state.selection.fileName && (
              <span className={styles.fileName}>{picker.state.selection.fileName}</span>
            )}
            {!picker.state.selection.fileName && (
              <span className={styles.fileName}>{picker.state.selection.url}</span>
            )}
            <div className={styles.actions}>
              {picker.state.selection.kind === "link" && (
                <Button
                  type="button"
                  variant="link"
                  disabled={disabled}
                  onClick={picker.functions.handleReplaceLink}
                >
                  {t("admin.catalog.image.link.replace")}
                </Button>
              )}
              <Button
                type="button"
                data-variant="danger"
                disabled={disabled}
                onClick={picker.functions.handleRemove}
              >
                {t("action.delete")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {picker.state.isPreviewBroken && (
        <p className={styles.error} role="alert">
          {t("admin.catalog.image.error.preview")}
        </p>
      )}
    </section>
  )
}
