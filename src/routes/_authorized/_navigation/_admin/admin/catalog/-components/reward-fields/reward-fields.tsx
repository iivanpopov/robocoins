import { useTranslate } from '@kanjou/react'
import type { ChangeEvent } from 'react'

import { Field, FieldError, FieldGroup, FieldLabel, Input, InputGroup } from '#/components/ui'
import { ThemedChip } from '#/routes/-components'

import { REWARD_FORM_CATEGORY_OPTIONS, REWARD_TYPE_OPTIONS } from '../../-constants'
import type { RewardDraft, RewardDraftErrors } from '../../-types'

import styles from './reward-fields.module.css'

export interface RewardFieldsProps {
  draft: RewardDraft
  errors: RewardDraftErrors
  disabled?: boolean
  onChange: (draft: RewardDraft) => void
}

export const RewardFields = ({ draft, errors, disabled = false, onChange }: RewardFieldsProps) => {
  const t = useTranslate()

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...draft, name: event.target.value })
  }

  const handlePriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...draft, price: event.target.value })
  }

  const handleDescriptionChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...draft, description: event.target.value })
  }

  return (
    <FieldGroup className={styles.fields}>
      <Field>
        <FieldLabel htmlFor="reward-name">
          {t('admin.catalog.form.name')} <span aria-hidden="true">*</span>
        </FieldLabel>
        <Input
          id="reward-name"
          name="reward-name"
          required
          autoComplete="off"
          value={draft.name}
          disabled={disabled}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'reward-name-error' : undefined}
          placeholder={t('admin.catalog.form.name.placeholder')}
          onChange={handleNameChange}
        />
        {errors.name && <FieldError id="reward-name-error">{t(errors.name)}</FieldError>}
      </Field>

      <Field>
        <FieldLabel htmlFor="reward-price">
          {t('admin.catalog.form.price')} <span aria-hidden="true">*</span>
        </FieldLabel>
        <Input
          id="reward-price"
          name="reward-price"
          required
          inputMode="numeric"
          autoComplete="off"
          value={draft.price}
          disabled={disabled}
          aria-invalid={!!errors.price}
          aria-describedby={errors.price ? 'reward-price-error' : undefined}
          placeholder={t('admin.catalog.form.price.placeholder')}
          onChange={handlePriceChange}
        />
        {errors.price && <FieldError id="reward-price-error">{t(errors.price)}</FieldError>}
      </Field>

      <Field>
        <FieldLabel htmlFor="reward-description">{t('field.description.label')}</FieldLabel>
        <InputGroup.Textarea
          id="reward-description"
          name="reward-description"
          className={styles.textarea}
          rows={4}
          value={draft.description}
          disabled={disabled}
          placeholder={t('admin.catalog.form.description.placeholder')}
          onChange={handleDescriptionChange}
        />
      </Field>

      <Field>
        <FieldLabel>{t('admin.catalog.type.label')}</FieldLabel>
        <div className={styles.choices} role="group" aria-label={t('admin.catalog.type.label')}>
          {REWARD_TYPE_OPTIONS.map((type) => (
            <ThemedChip
              key={type}
              type={type}
              selected={draft.type === type}
              disabled={disabled}
              onClick={() => onChange({ ...draft, type })}
            >
              {t(`admin.catalog.type.${type}`)}
            </ThemedChip>
          ))}
        </div>
        {errors.type && <FieldError>{t(errors.type)}</FieldError>}
      </Field>

      <Field>
        <FieldLabel>{t('categories.label')}</FieldLabel>
        <div className={styles.choices} role="group" aria-label={t('categories.label')}>
          <ThemedChip
            icon={false}
            selected={!draft.courseCategory}
            disabled={disabled}
            onClick={() => onChange({ ...draft, courseCategory: null })}
          >
            {t('admin.catalog.category.none')}
          </ThemedChip>
          {REWARD_FORM_CATEGORY_OPTIONS.map((category) => (
            <ThemedChip
              key={category}
              type="category"
              value={category}
              selected={draft.courseCategory === category}
              disabled={disabled}
              onClick={() => onChange({ ...draft, courseCategory: category })}
            >
              {t('course.category', { category })}
            </ThemedChip>
          ))}
        </div>
        {errors.courseCategory && <FieldError>{t(errors.courseCategory)}</FieldError>}
      </Field>
    </FieldGroup>
  )
}
