import { cn } from '@/libs/utils'
// import { IconDefinition } from '@fortawesome/pro-regular-svg-icons'
// import { faCircle } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { cva } from 'class-variance-authority'
import { HTMLAttributes, forwardRef } from 'react'

interface ChipInterface extends HTMLAttributes<HTMLSpanElement> {
  variant:
    | 'default'
    | 'warning'
    | 'danger'
    | 'success'
    | 'info'
    | 'critical'
    | 'normal'
  indicator?: boolean
  icon?: IconDefinition
  indicatorVariant?:
    | 'default'
    | 'warning'
    | 'danger'
    | 'success'
    | 'info'
    | 'critical'
  iconVariant?:
    | 'default'
    | 'warning'
    | 'danger'
    | 'success'
    | 'info'
    | 'critical'
  size?: 'md' | 'lg'
}

const chipVariants = cva(
  'px-2 max-w-max py-[2px] font-medium rounded-[8px] text-sm text-dark-green inline-flex items-center gap-[3px]',
  {
    variants: {
      size: {
        md: '',
        lg: 'py-2 px-3 gap-2',
      },
      variant: {
        default: 'bg-site-background',
        warning: 'bg-cornsilk',
        danger: 'bg-rose gap-1',
        success: 'bg-light-mint',
        info: 'bg-light-blue-grey',
        critical: 'bg-[your-critical-color]',
        normal: 'bg-white',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

const chipIconVariants = cva('', {
  variants: {
    iconVariant: {
      default: 'text-warm-grey',
      warning: 'text-dark-green',
      danger: 'text-coral',
      critical: 'text-white',
      success: 'text-dark-green',
      info: 'text-info',
      normal: 'bg-white',
    },
  },
})

const chipIndicatorVariants = cva('', {
  variants: {
    indicatorVariant: {
      default: 'text-warm-grey w-2 h-2',
      warning: 'text-dark-green w-2 h-2',
      danger: 'text-dark-green w-2 h-2',
      critical: 'text-white w-2 h-2',
      success: 'text-dark-green w-2 h-2',
      info: 'text-info w-2 h-2',
      normal: 'bg-white',
    },
  },
})
const Chip = forwardRef<HTMLSpanElement, ChipInterface>(
  (
    {
      className,
      variant,
      icon,
      indicator,
      indicatorVariant,
      iconVariant,
      size,
      ...props
    },
    ref
  ) => {
    return (
      <span
        className={cn(chipVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        {indicator && (
          <FontAwesomeIcon
            icon={faCircle}
            className={cn(
              chipIndicatorVariants({
                indicatorVariant: indicatorVariant || variant,
              })
            )}
          />
        )}
        {icon && (
          <FontAwesomeIcon
            icon={icon}
            className={cn(
              chipIconVariants({ iconVariant: iconVariant || variant })
            )}
          />
        )}

        {props.children}
      </span>
    )
  }
)

Chip.displayName = 'Chip'
export default Chip

