import { useTranslate } from '@kanjou/react'

import { Progress } from '#/components/ui'

import { TOTAL_REGISTER_STEPS } from '../../-constants/constants'
import { RegisterStep } from '../../-constants/enum'

import styles from './register-progress.module.css'

type ProgressStep = Exclude<RegisterStep, typeof RegisterStep.Success>

const STEP_NUMBERS: Record<ProgressStep, number> = {
  [RegisterStep.Name]: 1,
  [RegisterStep.Category]: 2,
  [RegisterStep.Course]: 3,
  [RegisterStep.Avatar]: 4,
  [RegisterStep.View]: 5,
}

interface RegisterProgressProps {
  step: ProgressStep
}

export const RegisterProgress = ({ step }: RegisterProgressProps) => {
  const t = useTranslate()

  const currentStep = STEP_NUMBERS[step]

  return (
    <Progress
      className={styles.root}
      max={TOTAL_REGISTER_STEPS}
      value={currentStep}
      aria-label={t('step.progress.label')}
      aria-valuetext={t('step.progress', { current: currentStep, total: TOTAL_REGISTER_STEPS })}
    />
  )
}
