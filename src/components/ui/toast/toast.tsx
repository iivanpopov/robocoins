import type { ReactNode } from 'react'

import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { useTranslate } from '@kanjou/react'

import { Button } from '#/components/ui/button'

import { toast } from './lib/toast-manager'

import styles from './toast.module.css'

const Toast = ({ ...props }: ToastPrimitive.Root.Props) => {
  return <ToastPrimitive.Root className={styles.toast} {...props} />
}

const ToastContent = ({ ...props }: ToastPrimitive.Content.Props) => {
  return <ToastPrimitive.Content className={styles.content} {...props} />
}

const ToastTitle = ({ ...props }: ToastPrimitive.Title.Props) => {
  return <ToastPrimitive.Title className={styles.title} {...props} />
}

const ToastDescription = ({ ...props }: ToastPrimitive.Description.Props) => {
  return <ToastPrimitive.Description className={styles.description} {...props} />
}

const ToastClose = ({ children, ...props }: ToastPrimitive.Close.Props) => {
  const t = useTranslate()

  return (
    <ToastPrimitive.Close
      aria-label={t('action.close')}
      className={styles.close}
      render={<Button variant="ghost" />}
      {...props}
    >
      {children ?? '×'}
    </ToastPrimitive.Close>
  )
}

const ToastList = () => {
  const manager = ToastPrimitive.useToastManager()

  return manager.toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastContent>
        <div className={styles.message}>
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

interface ToasterProps {
  children: ReactNode
}

export const Toaster = ({ children }: ToasterProps) => {
  return (
    <ToastPrimitive.Provider toastManager={toast}>
      {children}
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport className={styles.viewport}>
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}
