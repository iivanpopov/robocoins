import { useTranslate } from '@kanjou/react'

import { Button, Carousel, useCarousel } from '#/components/ui'
import { AVATARS } from '#/routes/-constants/constants'
import { getAvatarUrl } from '#/routes/-lib/get-image-url'
import { AuthLayout } from '#/routes/_auth/-components/auth-layout'

import { RegisterStepHeader } from '../../register-step-header'
import { useStepAvatar } from './hooks/use-step-avatar'

import styles from './step-avatar.module.css'

interface AvatarOptionsProps {
  label: string
}

const AvatarOptions = ({ label }: AvatarOptionsProps) => {
  const carousel = useCarousel()

  return (
    <Carousel.Content className={styles.options} role="radiogroup" aria-label={label}>
      {AVATARS.map((avatar, index) => (
        <Carousel.Item className={styles.item} key={avatar}>
          <label
            className={styles.card}
            data-active={index === carousel.selectedIndex || undefined}
          >
            <input
              className={styles.radio}
              type="radio"
              name="avatar"
              value={avatar}
              aria-label={avatar}
              checked={index === carousel.selectedIndex}
              onChange={() => carousel.scrollTo(index)}
            />
            <img src={getAvatarUrl(avatar)} alt="" draggable={false} className={styles.avatar} />
          </label>
        </Carousel.Item>
      ))}
    </Carousel.Content>
  )
}

export const StepAvatar = () => {
  const stepAvatar = useStepAvatar()

  const t = useTranslate()

  return (
    <AuthLayout.Form onSubmit={stepAvatar.functions.handleSubmit}>
      <AuthLayout.Root>
        <AuthLayout.Top>
          <RegisterStepHeader
            step={4}
            title={t('step.avatar.title')}
            description={t('step.avatar.description')}
            backSearch={stepAvatar.state.previousSearch}
          />
          <Carousel.Root
            className={styles.carousel}
            aria-label={t('step.avatar.title')}
            opts={{
              align: 'center',
              containScroll: false,
              startIndex: stepAvatar.state.initialIndex,
            }}
            onApiChange={stepAvatar.functions.setApi}
          >
            <AvatarOptions label={t('step.avatar.title')} />
          </Carousel.Root>
        </AuthLayout.Top>

        <AuthLayout.Bottom>
          <Button size="lg" type="submit">
            {t('action.next.title')}
          </Button>
        </AuthLayout.Bottom>
      </AuthLayout.Root>
    </AuthLayout.Form>
  )
}
