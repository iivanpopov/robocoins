import * as v from 'valibot'

import {
  REASON_MAX_AMOUNT,
  REASON_MIN_AMOUNT,
  REASON_TITLE_MAX_LENGTH,
  REASONS_STORAGE_VERSION,
} from '../-constants'

export const ReasonTitleSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, 'reasons.form.title.required'),
  v.maxLength(REASON_TITLE_MAX_LENGTH, 'reasons.form.title.max-length'),
)

export const ReasonAmountSchema = v.pipe(
  v.number(),
  v.minValue(REASON_MIN_AMOUNT, 'reasons.form.amount.range'),
  v.maxValue(REASON_MAX_AMOUNT, 'reasons.form.amount.range'),
  v.check(
    (value) => Math.abs(value * 10 - Math.round(value * 10)) < 1e-9,
    'reasons.form.amount.format',
  ),
)

export const ReasonAmountFieldSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, 'reasons.form.amount.required'),
  v.transform((value) => value.replace(',', '.')),
  v.regex(/^\d+(?:\.\d)?$/, 'reasons.form.amount.format'),
  v.transform(Number),
  v.minValue(REASON_MIN_AMOUNT, 'reasons.form.amount.range'),
  v.maxValue(REASON_MAX_AMOUNT, 'reasons.form.amount.range'),
)

export const ReasonFormSchema = v.object({
  title: ReasonTitleSchema,
  amount: ReasonAmountFieldSchema,
})
export type ReasonForm = v.InferOutput<typeof ReasonFormSchema>
export type ReasonFormInput = v.InferInput<typeof ReasonFormSchema>

export const OverrideAmountFormSchema = v.object({
  amount: ReasonAmountFieldSchema,
})
export type OverrideAmountForm = v.InferOutput<typeof OverrideAmountFormSchema>
export type OverrideAmountFormInput = v.InferInput<typeof OverrideAmountFormSchema>

export const ReasonItemSchema = v.object({
  id: v.pipe(v.string(), v.nonEmpty()),
  title: ReasonTitleSchema,
  amount: ReasonAmountSchema,
})
export type ReasonItem = v.InferOutput<typeof ReasonItemSchema>

export const GroupReasonsSchema = v.object({
  overrides: v.record(v.string(), ReasonAmountSchema),
  hiddenIds: v.array(v.string()),
  reasons: v.array(ReasonItemSchema),
})
export type GroupReasons = v.InferOutput<typeof GroupReasonsSchema>

export const ReasonsStoreSchema = v.object({
  version: v.literal(REASONS_STORAGE_VERSION),
  global: v.array(ReasonItemSchema),
  groups: v.record(v.string(), GroupReasonsSchema),
})
export type ReasonsStore = v.InferOutput<typeof ReasonsStoreSchema>
