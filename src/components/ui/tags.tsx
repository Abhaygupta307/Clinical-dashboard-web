'use client'

import { cn } from '@/libs/utils'
// import { faX } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { cva } from 'class-variance-authority'
import { HTMLAttributes, MouseEventHandler, forwardRef } from 'react'
import { Button } from './button'

interface ChipInterface extends HTMLAttributes<HTMLSpanElement> {
  variant: 'default' | 'nofill' | 'disabled'
  removable?: boolean
  onRemove?: MouseEventHandler<HTMLButtonElement>
}

const chipVariants = cva(
  'max-w-max py-[2px] min-w-[24px] justify-center rounded-[8px] font-medium text-sm text-neutral-secondary inline-flex items-center gap-1',
  {
    variants: {
      size: {
        md: '',
        lg: 'py-2 px-3 gap-2',
      },
      variant: {
        default: 'bg-site-neutral px-[6px]',
        nofill: 'bg-transparent',
        disabled: 'bg-transparent text-disabled cursor-not-allowed',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)
const Tags = forwardRef<HTMLSpanElement, ChipInterface>(
  ({ className, variant, removable, ...props }, ref) => {
    return (
      <span
        className={cn(
          chipVariants({ variant, className }),
          removable &&
            'pr-[1px] py-[1px] cursor-pointer [&>button]:hover:text-warm-grey [&>button]:hover:bg-light-slate disabled:[&>button]:hover:bg-transparent'
        )}
        onClick={() => {
          removable && variant != 'disabled'
            ? props.onRemove?.({} as any)
            : undefined
        }}
        ref={ref}
        {...props}
      >
        {props.children}
        {removable && (
          <Button
            variant="default"
            size="icon"
            disabled={variant == 'disabled'}
            className={cn([
              'text-medium-warm-grey w-[18px] h-[18px] hover:text-warm-grey hover:bg-light-slate p-2 disabled:bg-transparent focus-visible:bg-light-slate focus-visible:ring-offset-0',
              variant == 'nofill' && 'bg-transparent',
            ])}
            onClick={props.onRemove}
          >
            <FontAwesomeIcon
              icon={faX}
              className={'w-2 h-2 text-meduim-warm-grey'}
            />
          </Button>
        )}
      </span>
    )
  }
)

Tags.displayName = 'Tags'
export default Tags

