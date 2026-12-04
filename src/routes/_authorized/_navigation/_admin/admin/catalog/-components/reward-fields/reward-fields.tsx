import { useTranslate } from '@kanjou/react'
import type { ChangeEvent } from 'react'

import { Field, Input, InputGroup } from '#/components/ui'
import { ThemedChip } from '#/routes/-components'

import { REWARD_FORM_CATEGORY_OPTIONS, REWARD_TYPE_OPTIONS } from '../../-constants'
import type { RewardDraft, RewardDraftErrors } from '../../-lib'

import styles from './reward-fields.module.css'

export interface RewardFieldsProps {
  draft: RewardDraft
  errors: RewardDraftErrors
  isDisabled?: boolean
  onChange: (draft: RewardDraft) => void
}

export const RewardFields = ({
  draft,
  errors,
  isDisabled = false,
  onChange,
}: RewardFieldsProps) => {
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
    <Field.Group className={styles.fields}>
      <Field>
        <Field.Label htmlFor="reward-name">
          {t('admin.catalog.form.name')} <span aria-hidden="true">*</span>
        </Field.Label>
        <Input
          id="reward-name"
          name="reward-name"
          required
          autoComplete="off"
          value={draft.name}
          disabled={isDisabled}
          aria-invalid={!!errors.name}
          aria-describedby={(!!errors.name && 'reward-name-error') || undefined}
          placeholder={t('admin.catalog.form.name.placeholder')}
          onChange={handleNameChange}
        />
        {!!errors.name && <Field.Error id="reward-name-error">{t(errors.name)}</Field.Error>}
      </Field>

      <Field>
        <Field.Label htmlFor="reward-price">
          {t('admin.catalog.form.price')} <span aria-hidden="true">*</span>
        </Field.Label>
        <Input
          id="reward-price"
          name="reward-price"
          required
          inputMode="numeric"
          autoComplete="off"
          value={draft.price}
          disabled={isDisabled}
          aria-invalid={!!errors.price}
          aria-describedby={(!!errors.price && 'reward-price-error') || undefined}
          placeholder={t('admin.catalog.form.price.placeholder')}
          onChange={handlePriceChange}
        />
        {!!errors.price && <Field.Error id="reward-price-error">{t(errors.price)}</Field.Error>}
      </Field>

      <Field>
        <Field.Label htmlFor="reward-description">{t('field.description.label')}</Field.Label>
        <InputGroup.Textarea
          id="reward-description"
          name="reward-description"
          className={styles.textarea}
          rows={4}
          value={draft.description}
          disabled={isDisabled}
          placeholder={t('admin.catalog.form.description.placeholder')}
          onChange={handleDescriptionChange}
        />
      </Field>

      <Field>
        <Field.Label>{t('admin.catalog.type.label')}</Field.Label>
        <div className={styles.choices} role="group" aria-label={t('admin.catalog.type.label')}>
          {REWARD_TYPE_OPTIONS.map((type) => (
            <ThemedChip
              key={type}
              type={type}
              selected={draft.type === type}
              disabled={isDisabled}
              onClick={() => onChange({ ...draft, type })}
            >
              {t(`admin.catalog.type.${type}`)}
            </ThemedChip>
          ))}
        </div>
        {!!errors.type && <Field.Error>{t(errors.type)}</Field.Error>}
      </Field>

      <Field>
        <Field.Label>{t('categories.label')}</Field.Label>
        <div className={styles.choices} role="group" aria-label={t('categories.label')}>
          <ThemedChip
            hasIcon={false}
            selected={!draft.courseCategory}
            disabled={isDisabled}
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
              disabled={isDisabled}
              onClick={() => onChange({ ...draft, courseCategory: category })}
            >
              {t('course.category', { category })}
            </ThemedChip>
          ))}
        </div>
        {!!errors.courseCategory && <Field.Error>{t(errors.courseCategory)}</Field.Error>}
      </Field>
    </Field.Group>
  )
}
