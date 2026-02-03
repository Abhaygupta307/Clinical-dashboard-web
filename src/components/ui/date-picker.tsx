'use client'

import { format } from 'date-fns'
import * as React from 'react'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/libs/utils'
// import {
//   faCalendar,
//   faExclamationCircle,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

interface DatePickerProps extends React.HTMLAttributes<HTMLInputElement> {
  selected?: Date
  defaultSelected?: Date
  onDateSelected: (date?: Date) => void
  displayFormat?: (date: Date) => string
  label?: string
  errorMessage?: string
  maxDate?: Date
  minDate?: Date
  required?: boolean
  disabled?: boolean
}
export const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      selected,
      defaultSelected,
      onDateSelected,
      label,
      errorMessage,
      maxDate,
      minDate,
      required,
      disabled = false,
      displayFormat,
      ...props
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false)
    const [date, setDate] = React.useState<Date | undefined>(defaultSelected)

    React.useEffect(() => {
      setDate(selected)
    }, [selected])

    const handleDateChange = (date?: Date) => {
      if (disabled) return
      setDate(date)
      onDateSelected(date)
    }

    const handleOpenChange = (newOpen: boolean) => {
      if (disabled) return
      setOpen(newOpen)
    }

    return (
      <div className="w-full flex flex-col gap-1 relative">
        {label && (
          <label className="text-warm-grey text-md">
            {label} {required && <span className="text-critical-text">*</span>}
          </label>
        )}
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <Button
              variant={'outline'}
              disabled={disabled}
              className={cn(
                'rounded-[8px] py-[6px] px-3 h-[32.8px] border-input hover:border-slate hover:bg-form-input',
                'w-full justify-start text-left font-normal flex items-center',
                !date && 'text-meduim-warm-grey hover:text-meduim-warm-grey',
                errorMessage && 'border-critical-text bg-rose',
                disabled &&
                  'opacity-50 cursor-not-allowed bg-gray-50 hover:bg-gray-50 hover:border-input'
              )}
            >
              <FontAwesomeIcon
                icon={faCalendar}
                className={cn(
                  'w-3 h-3 text-warm-grey',
                  disabled && 'text-gray-300'
                )}
              />
              {selected ? (
                <span className="text-md">
                  {displayFormat
                    ? displayFormat(selected)
                    : format(selected, 'MM/dd/yyyy')}
                </span>
              ) : date ? (
                <span className="text-md">
                  {displayFormat
                    ? displayFormat(date)
                    : format(date, 'MM/dd/yyyy')}
                </span>
              ) : (
                <span className="text-md">Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          {!disabled && (
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                className="z-[100]"
                mode="single"
                selected={date}
                onSelect={(date) => {
                  if (date) handleDateChange(date)
                  setOpen(false)
                }}
                initialFocus
                toDate={maxDate}
                fromDate={minDate}
              />
            </PopoverContent>
          )}
        </Popover>
        <input
          className="absolute -z-40 opacity-0 top-0"
          {...props}
          ref={ref}
          disabled={disabled}
        />
        {errorMessage && (
          <div
            className={cn([
              'text-sm text-critical-text flex gap-2 p-1 items-center invisible',
              errorMessage && 'visible',
            ])}
          >
            <FontAwesomeIcon
              icon={faExclamationCircle}
              className="text-critical-text text-base w-[14px] h-[14px]"
            />
            <span className="text-critical-text text-md">{errorMessage}</span>
          </div>
        )}
      </div>
    )
  }
)

DatePicker.displayName = 'DatePicker'

