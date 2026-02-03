import { cn } from '@/libs/utils'
import { HTMLAttributes, MouseEventHandler } from 'react'
// @monogram/ui import removed
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faCircleExclamation } from '@fortawesome/pro-solid-svg-icons'

export interface BiometricGraph extends HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number | React.ReactNode
  unit?: string
  state: 'increase' | 'decrease' | 'same'
  lastUpdate: string | number
  condition?:
    | 'good'
    | 'warning'
    | 'warning1'
    | 'warning2'
    | 'need-action'
    | 'skip'
  onClick?: MouseEventHandler<HTMLDivElement>
}

function BiometricGraph(props: BiometricGraph) {
  return (
    <Card
      onClick={props.title === 'Height' ? undefined : props.onClick}
      className={cn([
        'px-4 py-3 border-transparent grid shadow-sm shadow-light-slate text-slate items-center hover:border-mint hover:border hover:shadow-none',
        !props.value || props.condition == 'skip'
          ? 'bg-white'
          : props.condition == 'good'
          ? 'bg-light-mint'
          : props.condition?.includes('warning')
          ? 'bg-surface-warning'
          : 'bg-formInputError',
        !props.onClick || props.title === 'Height'
          ? 'cursor-default hover:shadow-light-slate hover:shadow-sm'
          : 'cursor-pointer',
        props.className,
      ])}
      data-testid={'biometric-card'}
    >
      <CardContent
        className={cn(
          'p-0 m-0 flex flex-col gap-1 xl:flex-row flex-wrap items-start xl:items-center justify-between lg:gap-4 min-h-[32px]',
          props.title === 'Height' && 'cursor-default'
        )}
      >
        <div className="hidden md:flex lg:hidden justify-between items-center w-full">
          <h3
            className="text-dark-green flex flex-1 gap-2 items-center"
            data-testid={'biometric-title'}
          >
            {props.title}
            {props.condition == 'need-action' && (
              <FontAwesomeIcon
                icon={faCircleExclamation}
                className="text-coral"
              />
            )}
          </h3>
        </div>

        <h3
          className="text-dark-green text-[13px] leading-[16px] font-semibold min-w-[121px] flex flex-1 gap-2 items-center md:hidden lg:flex"
          data-testid={'biometric-title'}
        >
          {props.title}
          {props.condition == 'need-action' && (
            <FontAwesomeIcon
              icon={faCircleExclamation}
              className="text-coral"
            />
          )}
        </h3>

        <div className="flex gap-2 flex-1 items-center lg:flex min-w-[149px]">
          <h1 className="text-dark-green  whitespace-nowrap font-semibold text-[20px] leading-[24px]">
            {props.value || 'N/A'}{' '}
            {isNaN(Number(props.value)) ? '' : props.unit}
          </h1>
        </div>

        <div className="flex flex-col flex-1 self-start">
          {!props.value || props.value === 'N/A' ? (
            <label className="text-[12px]">No Reading Present</label>
          ) : (
            <label className="text-[12px] text-slate leading-[16px]">
              Last resulted on:
            </label>
          )}{' '}
          {props.value && (
            <label className="text-[12px]  text-slate leading-[16px]">
              {props.lastUpdate}
            </label>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default BiometricGraph

