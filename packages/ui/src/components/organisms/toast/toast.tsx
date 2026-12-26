import type { ReactNode } from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"

import { Button } from "../../atoms/button"
import { toast } from "./lib/toast-manager"

import styles from "./toast.module.css"

const Toast = ({ ...props }: ToastPrimitive.Root.Props) => (
  <ToastPrimitive.Root className={styles.toast} {...props} />
)

const ToastContent = ({ ...props }: ToastPrimitive.Content.Props) => (
  <ToastPrimitive.Content className={styles.content} {...props} />
)

const ToastTitle = ({ ...props }: ToastPrimitive.Title.Props) => (
  <ToastPrimitive.Title className={styles.title} {...props} />
)

const ToastDescription = ({ ...props }: ToastPrimitive.Description.Props) => (
  <ToastPrimitive.Description className={styles.description} {...props} />
)

const ToastClose = ({ children, ...props }: ToastPrimitive.Close.Props) => (
  <ToastPrimitive.Close className={styles.close} render={<Button variant="ghost" />} {...props}>
    {children ?? "×"}
  </ToastPrimitive.Close>
)

const ToastList = ({ closeLabel }: Pick<ToasterProps, "closeLabel">) => {
  const manager = ToastPrimitive.useToastManager()

  return manager.toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastContent>
        <div className={styles.message}>
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastClose aria-label={closeLabel} />
      </ToastContent>
    </Toast>
  ))
}

interface ToasterProps {
  closeLabel: string
  children: ReactNode
}

export const Toaster = ({ children, closeLabel }: ToasterProps) => (
  <ToastPrimitive.Provider toastManager={toast}>
    {children}
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport className={styles.viewport}>
        <ToastList closeLabel={closeLabel} />
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  </ToastPrimitive.Provider>
)
