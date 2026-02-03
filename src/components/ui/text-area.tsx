import * as React from 'react'
import { cva } from 'class-variance-authority'
// import {
//   IconDefinition,
//   faExclamationCircle,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { cn } from '@/libs/utils'

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'default' | 'error' | 'borderless'
  label?: string
  icon?: IconDefinition
  iconPosition?: 'left' | 'right'
  errorMessage?: string
  textPrefix?: string
  textSuffix?: string
  appendErrorDom?: boolean
}

const inputVariants = cva(
  'flex text-md text-dark-green py-[6px] px-3 w-full rounded-[8px] border border-input bg-form-input ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-light-warm-grey focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-blue-700 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 focus:border-slate',
  {
    variants: {
      icon: {
        left: 'pl-9',
        right: 'pr-9',
      },
      variant: {
        default:
          'active:border-slate hover:border-slate disabled:bg-site-background disabled:border-none read-only:bg-black read-only:bg-opacity-[0.08] read-only:border-none disabled:text-warm-grey read-only:text-warm-grey',
        error: 'border-critical-text bg-form-input-error',
        borderless:
          'border-none hover:border-none focus-visible:border-none hover:bg-surface-hover focus-visible:bg-surface-hover disabled:bg-site-background disabled:border-none read-only:bg-black read-only:bg-opacity-[0.08] read-only:border-none hover:read-only:bg-black hover:read-only:bg-opacity-[0.08] focus-visible:read-only:bg-black focus-visible:read-only:bg-opacity-[0.08] disabled:text-warm-grey read-only:text-warm-grey',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label: formLabel,
      variant,
      className,
      iconPosition,
      icon,
      errorMessage,
      textPrefix,
      textSuffix,
      appendErrorDom = true,
      required,
      ...props
    },
    ref
  ) => {
    const [additionalPaddingLeft, setAdditionalPaddingLeft] = React.useState(0)
    const [additionalPaddingRight, setAdditionalPaddingRight] =
      React.useState(0)
    const suffixRef = React.useRef<HTMLDivElement>(null)
    const prefixRef = React.useRef<HTMLDivElement>(null)

    React.useLayoutEffect(() => {
      if (suffixRef.current) {
        setAdditionalPaddingRight(suffixRef.current.offsetWidth)
      }
      if (prefixRef.current) {
        setAdditionalPaddingLeft(prefixRef.current.offsetWidth)
      }
    }, [textPrefix, textSuffix])
    return (
      <div className="flex flex-col gap-1 w-full">
        {formLabel && (
          <label htmlFor={formLabel} className="text-warm-grey">
            {formLabel}{' '}
            {required && <span className="text-critical-text">*</span>}
          </label>
        )}
        <div className="relative">
          <textarea
            id={formLabel}
            className={cn([
              inputVariants({ variant, icon: iconPosition, className }),
            ])}
            style={{
              paddingLeft: `calc(1.25rem + ${additionalPaddingLeft}px + ${
                iconPosition === 'left' ? '2.25rem' : '0px'
              })`,
              paddingRight: `calc(1.25rem + ${additionalPaddingRight}px + ${
                iconPosition === 'left' ? '2.25rem' : '0px'
              })`,
            }}
            ref={ref}
            {...props}
          />
          {icon && (
            <FontAwesomeIcon
              icon={icon}
              className={cn([
                'w-3 h-3 text-meduim-warm-grey absolute top-[50%] transform translate-y-[-50%]',
                iconPosition === 'left' ? 'left-[15px]' : 'right-[15px]',
              ])}
            />
          )}
          {textSuffix && (
            <span
              ref={suffixRef}
              className={cn([
                'text-meduim-warm-grey absolute top-[50%] transform translate-y-[-50%] right-[15px]',
              ])}
            >
              {textSuffix}
            </span>
          )}
          {textPrefix && (
            <span
              ref={prefixRef}
              className={cn([
                'text-meduim-warm-grey absolute top-[50%] transform translate-y-[-50%] left-[15px]',
              ])}
            >
              {textPrefix}
            </span>
          )}
        </div>
        {appendErrorDom && (
          <div
            className={cn([
              'text-md text-critical-text flex gap-2 items-center invisible h-5 mb-2',
              errorMessage && 'visible',
            ])}
          >
            <FontAwesomeIcon
              icon={faExclamationCircle}
              className="w-[14px] h-[14px]"
            />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'

