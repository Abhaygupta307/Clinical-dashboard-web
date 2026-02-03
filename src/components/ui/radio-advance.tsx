import * as React from 'react'
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'
import { Circle } from 'lucide-react'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faExclamationCircle } from '@fortawesome/pro-regular-svg-icons'
import { cva } from 'class-variance-authority'
import { cn } from '@/libs/utils'

export interface RadioAdvanceProps {
  variant?: 'default' | 'error'
  label?: string
  errorMessage?: string
}

const radioVariants = cva(
  'peer mt-1 h-4 w-4 shrink-0 rounded-full border border-slate ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-blue-700 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-dark-green data-[state=checked]:border-none data-[state=checked]:text-white',
  {
    variants: {
      variant: {
        default:
          'hover:border-light-green focus-visible:border-light-slate disabled:hover:border-slate disabled:bg-light-slate disabled:border-none',
        error: 'border-coral bg-form-input-error',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)
const RadioAdvance = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root> &
    RadioAdvanceProps
>(({ className, errorMessage, ...props }, ref) => {
  return (
    <div className="flex gap-2 flex-col">
      <RadioGroupPrimitive.Root
        className={cn('grid gap-2', className)}
        {...props}
        ref={ref}
      />
      {errorMessage && (
        <div className="flex gap-1 items-center">
          <FontAwesomeIcon
            icon={faExclamationCircle}
            className="text-coral w-[14px] h-[14px]"
          />
          <span className="text-md text-coral">{errorMessage}</span>
        </div>
      )}
    </div>
  )
})
RadioAdvance.displayName = RadioGroupPrimitive.Root.displayName

const RadioAdvanceItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> &
    RadioAdvanceProps & {
      description?: string
      children?: React.ReactNode
      showChildren?: boolean
    }
>(
  (
    {
      className,
      label: formLabel,
      description,
      variant,
      showChildren = true,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div className="border border-border-secondary bg-site-neutral rounded-[4px] relative">
        <label
          className="absolute w-full h-full top-0 left-0 cursor-pointer z-10 opacity-0 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
          htmlFor={formLabel}
        >
          {formLabel}
        </label>
        <div className="flex gap-2 items-start px-4 py-3">
          <RadioGroupPrimitive.Item
            ref={ref}
            id={formLabel}
            className={cn(radioVariants({ variant, className }))}
            {...props}
          >
            <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
              <Circle className="h-2 w-2 fill-current text-current" />
            </RadioGroupPrimitive.Indicator>
          </RadioGroupPrimitive.Item>

          <div className="flex flex-col gap-1">
            <p className="text-md text-dark-green">{formLabel}</p>
            <p className="text-neutral-secondary">{description}</p>
          </div>
        </div>
        <div
          className={cn(
            'px-4 border-border-secondary peer-data-[state=checked]:hidden transition-all duration-200 ease-in-out overflow-hidden',
            showChildren
              ? 'border-t'
              : 'border-0 h-0 pointer-events-none'
          )}
        >
          {children}
        </div>
      </div>
    )
  }
)
RadioAdvanceItem.displayName = RadioGroupPrimitive.Item.displayName

export { RadioAdvance, RadioAdvanceItem }

