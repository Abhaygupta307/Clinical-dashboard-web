import React from 'react'
import { InputProps, Input } from '../ui/input'
import { cn } from '@/libs/utils'

interface BiometricFormControlProps extends InputProps {
  containerClassName?: string
  customInputField?: React.ReactNode
  placeholder?: string
}
const BiometricFormControl = React.forwardRef<
  HTMLInputElement,
  BiometricFormControlProps
>(
  (
    {
      containerClassName,
      label,
      type,
      customInputField,
      placeholder = 'Type here',
      ...props
    },
    ref
  ) => {
    return (
      <div
        className={cn(
          'flex flex-col gap-1 px-4',
          type == 'hidden' ? 'h-0 overflow-hidden' : 'h-auto',
          containerClassName
        )}
      >
        {customInputField ? (
          customInputField
        ) : (
          <Input
            {...props}
            label={label}
            type={type}
            placeholder={placeholder}
            className="py-[5px]"
            ref={ref}
          />
        )}
      </div>
    )
  }
)

BiometricFormControl.displayName = 'BiometricFormControl'
export default BiometricFormControl

