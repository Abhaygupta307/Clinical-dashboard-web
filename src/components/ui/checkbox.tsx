'use client'

import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import * as React from 'react'

import { cn } from '@/libs/utils'
// import { faCheck, faMinus } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { cva } from 'class-variance-authority'
// import { faExclamationCircle } from '@fortawesome/pro-regular-svg-icons'

export interface CheckboxProps {
  variant?: 'default' | 'error'
  label?: string
  errorMessage?: string
  color?: 'default' | 'green' | 'blue' | 'yellow' | 'red'
}

const checkboxVariants = cva(
  'peer h-4 w-4 shrink-0 rounded-sm border border-light-slate ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-blue-700 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-dark-green data-[state=checked]:border-none data-[state=checked]:text-white',
  {
    variants: {
      variant: {
        default:
          'hover:border-slate focus-visible:border-light-slate disabled:hover:border-slate data-[state=indeterminate]:bg-dark-green data-[state=indeterminate]:border-none data-[state=indeterminate]:text-white',
        error:
          'border-coral bg-form-input-error data-[state=indeterminate]:bg-coral data-[state=indeterminate]:border-none data-[state=indeterminate]:text-white data-[state=checked]:bg-coral data-[state=checked]:border-none data-[state=checked]:text-white',
      },
      color: {
        default: '',
        green: `border-lime-500 data-[state=indeterminate]:bg-lime-500 data-[state=checked]:bg-lime-500`,
        blue: `border-blue-500 data-[state=indeterminate]:bg-blue-500 data-[state=checked]:bg-blue-500`,
        yellow: `border-yellow-500 data-[state=indeterminate]:bg-yellow-500 data-[state=checked]:bg-yellow-500`,
        red: `border-critical-text data-[state=indeterminate]:bg-coral data-[state=checked]:bg-coral`,
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & CheckboxProps
>(
  (
    { className, variant, color, label: formLabel, errorMessage, ...props },
    ref
  ) => (
    <div className="flex gap-2 flex-col">
      <div className="flex gap-2 items-center">
        <CheckboxPrimitive.Root
          id={formLabel}
          ref={ref}
          className={cn(checkboxVariants({ variant, color, className }))}
          {...props}
        >
          <CheckboxPrimitive.Indicator
            className={cn('flex items-center justify-center text-current')}
          >
            {props.checked == 'indeterminate' ? (
              // <FontAwesomeIcon icon={faMinus} className="h-2 w-2 text-white" />
              "True"
            ) : (
              // <FontAwesomeIcon icon={faCheck} className="h-2 w-2 text-white" />
              "False"
            )}
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
        {formLabel && (
          <label
            htmlFor={formLabel}
            className="text-md text-warm-grey self-center peer-disabled:cursor-not-allowed peer-disabled:text-light-warm-grey"
          >
            {formLabel}
          </label>
        )}
      </div>
      {errorMessage && (
        <div className="flex gap-1 pl-5 items-center">
          {/* <FontAwesomeIcon
            icon={faExclamationCircle}
            className="text-coral w-[14px] h-[14px]"
          /> */}
          <span className="text-md text-coral">{errorMessage}</span>
        </div>
      )}
    </div>
  )
)
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }

