import type { ChangeEvent } from "react"
import { useTranslate } from "@kanjou/react"

import { Field, Input, InputGroup } from "#/components/ui"
import {
  AchievementArtwork,
  getAchievementArtworkTier,
} from "#/routes/_authorized/-components/achievements"

import type { AchievementDraft, AchievementDraftErrors } from "../../-lib/achievement-draft"

import styles from "./achievement-fields.module.css"

export interface AchievementFieldsProps {
  draft: AchievementDraft
  errors: AchievementDraftErrors
  previewCoins: number | null
  isDisabled?: boolean
  onChange: (draft: AchievementDraft) => void
}

export const AchievementFields = ({
  previewCoins,
  onChange,
  draft,
  errors,
  isDisabled,
}: AchievementFieldsProps) => {
  const t = useTranslate()
  const tier = getAchievementArtworkTier(previewCoins)

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...draft, name: event.target.value })
  }

  const handleDescriptionChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...draft, description: event.target.value })
  }

  const handleRequiredCoinsChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...draft, requiredCoins: event.target.value })
  }

  const nameErrorId = errors.name ? "achievement-name-error" : undefined
  const descriptionErrorId = errors.description ? "achievement-description-error" : undefined
  const requiredCoinsErrorId = errors.requiredCoins ? "achievement-required-coins-error" : undefined

  return (
    <Field.Group>
      <Field.Root>
        <Field.Label htmlFor="achievement-name">
          {t("admin.achievements.form.name")} <span aria-hidden="true">*</span>
        </Field.Label>
        <Input
          id="achievement-name"
          name="achievement-name"
          required
          autoComplete="off"
          maxLength={200}
          value={draft.name}
          disabled={isDisabled}
          aria-invalid={!!errors.name}
          aria-describedby={nameErrorId}
          placeholder={t("admin.achievements.form.name.placeholder")}
          onChange={handleNameChange}
        />
        {!!errors.name && <Field.Error id="achievement-name-error">{t(errors.name)}</Field.Error>}
      </Field.Root>

      <Field.Root>
        <Field.Label htmlFor="achievement-description">
          {t("admin.achievements.form.description")} <span aria-hidden="true">*</span>
        </Field.Label>
        <InputGroup.Textarea
          id="achievement-description"
          name="achievement-description"
          required
          className={styles.textarea}
          rows={4}
          maxLength={1000}
          value={draft.description}
          disabled={isDisabled}
          aria-invalid={!!errors.description}
          aria-describedby={descriptionErrorId}
          placeholder={t("admin.achievements.form.description.placeholder")}
          onChange={handleDescriptionChange}
        />
        {!!errors.description && (
          <Field.Error id="achievement-description-error">{t(errors.description)}</Field.Error>
        )}
      </Field.Root>

      <Field.Root>
        <Field.Label htmlFor="achievement-required-coins">
          {t("admin.achievements.form.required")}
        </Field.Label>
        <Input
          id="achievement-required-coins"
          name="achievement-required-coins"
          inputMode="numeric"
          autoComplete="off"
          value={draft.requiredCoins}
          disabled={isDisabled}
          aria-invalid={!!errors.requiredCoins}
          aria-describedby={requiredCoinsErrorId}
          placeholder={t("admin.achievements.form.required.placeholder")}
          onChange={handleRequiredCoinsChange}
        />
        {!!errors.requiredCoins && (
          <Field.Error id="achievement-required-coins-error">{t(errors.requiredCoins)}</Field.Error>
        )}
      </Field.Root>

      <Field.Root>
        <Field.Label>{t("admin.achievements.form.preview")}</Field.Label>
        <div className={styles.preview}>
          <AchievementArtwork requiredCoins={previewCoins} size="lg" />
          <div className={styles.previewBody}>
            {previewCoins !== null && <span className={styles.previewTier}>{t(tier.label)}</span>}
            {previewCoins !== null && (
              <span>{t("achievements.required", { count: previewCoins })}</span>
            )}
            {previewCoins === null && <span>{t("admin.achievements.form.preview.null")}</span>}
            <span className={styles.note}>{t("admin.achievements.form.preview.note")}</span>
          </div>
        </div>
      </Field.Root>

      <Field.Root>
        <Field.Label>{t("admin.achievements.form.type")}</Field.Label>
        <p className={styles.static}>{t("admin.achievements.form.type.badge")}</p>
      </Field.Root>
    </Field.Group>
  )
}
