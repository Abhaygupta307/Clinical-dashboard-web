import { cn } from '@/libs/utils'
import { faCircleExclamation } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { cva } from 'class-variance-authority'
import { HTMLAttributes, forwardRef } from 'react'

interface ChipInterface extends HTMLAttributes<HTMLSpanElement> {
  variant: 'default' | 'warning' | 'danger' | 'success' | 'info' | 'normal'
}

const chipVariants = cva(
  'px-2 max-w-max py-1 rounded-sm text-[14px] max-h-[24px] inline-flex items-center',
  {
    variants: {
      variant: {
        default: 'bg-site-background',
        warning: 'bg-cornsilk',
        danger: 'bg-rose gap-1',
        success: 'bg-light-mint',
        info: 'bg-alice-blue text-info-text',
        normal: 'bg-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)
const Chip2 = forwardRef<HTMLSpanElement, ChipInterface>(
  ({ className, variant, ...props }, ref) => {
    return (
      <span
        className={cn(chipVariants({ variant, className }))}
        ref={ref}
        {...props}
      >
        {variant == 'danger' && (
          <FontAwesomeIcon icon={faCircleExclamation} className="text-coral" />
        )}
        {props.children}
      </span>
    )
  }
)

Chip2.displayName = 'Chip2'
export default Chip2

