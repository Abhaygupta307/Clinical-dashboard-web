'use client'

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '@/components/ui/toast'
import { useToast } from '@/components/ui/use-toast'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faCircleCheck, faCircleInfo } from '@fortawesome/pro-light-svg-icons'

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({
        id,
        title,
        description,
        action,
        toggleClose = true,
        ...props
      }) {
        return (
          <Toast key={id} {...props}>
            <FontAwesomeIcon
              icon={props.variant == 'success' ? faCircleCheck : faCircleInfo}
              className="text-dark-green w-4 h-4 mt-[2px]"
            />
            <div className="flex flex-col justify-start items-start gap-4">
              <div className="grid gap-1">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && (
                  <ToastDescription>{description}</ToastDescription>
                )}
              </div>
              {action}
              {toggleClose && <ToastClose />}
            </div>
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}

