import { ButtonHTMLAttributes, forwardRef } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/libs/utils'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { IconDefinition } from '@fortawesome/pro-regular-svg-icons'

const buttonVariants = cva(
  'inline-flex gap-2 border px-[12px] justify-center py-[8px] items-center rounded-[8px] ring-offset-background transition-all duration-300 ease-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-blue-700 max-w-max',
  {
    variants: {
      size: {
        icon: 'p-[8px]',
      },
      variant: {
        secondary: '',
        tertiary:
          'border-light-slate bg-white hover:bg-light-mint hover:border-mint text-neutral-secondary',
          default: 'bg-light-green text-white hover:opacity-80',
        destructive: 'bg-red-500 text-white hover:opacity-80',
        pagination:
          'bg-tertiary text-dark-grey border-none hover:bg-dark-tertiary active:shadow-inner disabled:opacity-1 disabled:bg-black disabled:text-[#CCC] disabled:border-black disabled:border-opacity-[0.05] disabled:bg-opacity-[0.04]',
        outline:
          'border border-light-green rounded-[8px] dark:border-dark-green bg-none hover:bg-button-hover-green hover:border-button-hover-green hover:text-white hover:border-button-hover-green active:text-white active:border-button-hover-green active:bg-button-hover-green focus-visible:border-transparent disabled:opacity-1 disabled:bg-black disabled:text-white disabled:border-black disabled:border-opacity-[0.17] disabled:bg-opacity-[0.17]',
        primary:
          'border border-dark-green rounded-[8px] bg-dark-green text-white hover:bg-button-hover-green hover:border-button-hover-green active:opacity-90 disabled:opacity-1 disabled:bg-black disabled:text-warm-grey disabled:border-black disabled:border-opacity-[0.05] disabled:bg-opacity-[0.05]',
        ghost: 'bg-white text-warm-grey hover:shadow-md border-transparent',
        link: 'text-dark-green underline-offset-4 hover:underline border-transparent hover:text-button-hover-green dark:hover:bg-green px-0 py-0 focus:underline focus:text-link-focus active:text-link-active disabled:text-disabled disabled:opacity-1',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  leftIcon?: IconDefinition
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, leftIcon, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        {leftIcon && (
          <FontAwesomeIcon
            icon={leftIcon}
            className={cn([
              'inline w-[16px] h-[16px] big:w-6 big:h-6',
              variant == 'link' ? `dark:!text-mint dark:!fill-light-mint` : '',
              variant == 'ghost' ? 'text-warm-grey' : '',
            ])}
          />
        )}
        {props.children}
      </Comp>
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }

