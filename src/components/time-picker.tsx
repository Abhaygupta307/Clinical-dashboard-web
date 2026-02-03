import { cn } from '@/libs/utils'
import { faClock } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, {
  FC,
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from 'react'

const hourOptions: string[] = Array.from({ length: 12 }, (_, i) =>
  i < 9 ? `0${i + 1}` : `${i + 1}`
)
const minuteOptions: string[] = Array.from({ length: 60 }, (_, i) =>
  i < 10 ? `0${i}` : `${i}`
)

interface TimePickerProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  onTimeChange: (v: string) => void
  defaultValue?: string
}

const TimePicker: FC<TimePickerProps> = forwardRef<
  HTMLInputElement,
  TimePickerProps
>(({ label, onTimeChange, defaultValue, disabled, ...props }, ref) => {
  const [openPicker, setOpenPicker] = React.useState(false)
  const hourRef = React.useRef<HTMLDivElement>(null)
  const minuteRef = React.useRef<HTMLDivElement>(null)
  const valueRef = React.useRef<HTMLSpanElement>(null)
  const [hour, setHour] = React.useState('12')
  const [minute, setMinute] = React.useState('00')
  const [amPm, setAmPm] = React.useState('AM')

  const isInitializingRef = useRef(false)
  const lastTimeValueRef = useRef<string>('')

  const memoizedOnTimeChange = useCallback(onTimeChange, [])

  const calculateTimeString = useCallback(
    (h: string, m: string, period: string): string => {
      const hour24format =
        period === 'AM' ? parseInt(h) % 12 : (parseInt(h) % 12) + 12
      const formattedHour = hour24format.toString().padStart(2, '0')
      return `${formattedHour}:${m}`
    },
    []
  )

  useEffect(() => {
    if (defaultValue && !isInitializingRef.current) {
      isInitializingRef.current = true

      const [h, m] = defaultValue.split(':')
      let hr = parseInt(h)
      let newAmPm = 'AM'

      if (hr >= 12) {
        newAmPm = 'PM'
        hr = hr === 12 ? 12 : hr - 12
      } else {
        newAmPm = 'AM'
        hr = hr === 0 ? 12 : hr
      }

      const newHour = hr.toString().padStart(2, '0')
      const newMinute = m

      setHour(newHour)
      setMinute(newMinute)
      setAmPm(newAmPm)

      const timeString = calculateTimeString(newHour, newMinute, newAmPm)
      lastTimeValueRef.current = timeString

      setTimeout(() => {
        isInitializingRef.current = false
      }, 0)
    }
  }, [defaultValue, calculateTimeString])

  useEffect(() => {
    if (!isInitializingRef.current) {
      const newTimeString = calculateTimeString(hour, minute, amPm)

      if (newTimeString !== lastTimeValueRef.current) {
        lastTimeValueRef.current = newTimeString
        memoizedOnTimeChange(newTimeString)
      }
    }
  }, [hour, minute, amPm, calculateTimeString, memoizedOnTimeChange])

  const scrollToRespectiveTime = useCallback(() => {
    if (hourRef.current) {
      const hourElement = hourRef.current.children[
        parseInt(hour) - 1
      ] as HTMLElement
      if (hourElement) {
        hourRef.current.scrollTo({
          top: hourElement.offsetTop - 7,
          behavior: 'smooth',
        })
      }
    }
    if (minuteRef.current) {
      const minuteElement = minuteRef.current.children[
        parseInt(minute)
      ] as HTMLElement
      if (minuteElement) {
        minuteRef.current.scrollTo({
          top: minuteElement.offsetTop - 7,
          behavior: 'smooth',
        })
      }
    }
  }, [hour, minute])

  useLayoutEffect(() => {
    if (openPicker) {
      scrollToRespectiveTime()
    }
  }, [openPicker, scrollToRespectiveTime])

  const handleHourChange = useCallback(
    (newHour: string) => {
      if (!disabled) {
        setHour(newHour)
      }
    },
    [disabled]
  )

  const handleMinuteChange = useCallback(
    (newMinute: string) => {
      if (!disabled) {
        setMinute(newMinute)
      }
    },
    [disabled]
  )

  const handleAmPmChange = useCallback(
    (newAmPm: string) => {
      if (!disabled) {
        setAmPm(newAmPm)
      }
    },
    [disabled]
  )

  const handleOpenPicker = useCallback(() => {
    if (!disabled) {
      setOpenPicker(true)
    }
  }, [disabled])

  const handleClosePicker = useCallback(() => {
    setOpenPicker(false)
  }, [])

  return (
    <div className="w-full">
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor="time" className="text-warm-grey text-md">
            {label}
          </label>
        )}
        <div className="relative">
          <div
            className={cn([
              'absolute bottom-1/2 translate-y-1/2 left-0 px-3 flex items-center gap-3',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            ])}
            id="time"
            onClick={handleOpenPicker}
          >
            <FontAwesomeIcon
              icon={faClock}
              className="text-warm-grey w-3 h-3"
            />

            <span ref={valueRef} className="tabular-nums">
              {hour} : {minute}
            </span>
          </div>
          <input
            onFocus={handleOpenPicker}
            className={cn([
              'text-input',
              '!pl-9 disabled:!cursor-default',
              disabled
                ? 'cursor-not-allowed disabled:cursor-not-allowed disabled:opacity-50 active:border-slate hover:border-slate disabled:bg-site-background disabled:border-none read-only:bg-black read-only:bg-opacity-[0.08] read-only:border-none'
                : '',
            ])}
            type="text"
            id="time"
            autoComplete="off"
            readOnly
            disabled={disabled}
            ref={ref}
            {...props}
          />

          <div
            id="time-ampm"
            className="absolute bottom-1/2 translate-y-1/2 right-2 flex"
          >
            <button
              onClick={() => handleAmPmChange('AM')}
              role="button"
              type="button"
              disabled={disabled}
              className={cn([
                'border border-r-0 h-[28px] w-[46px] leading-[16px] border-neutral-200 py-1 px-3 text-neutral-800 rounded-l-[4px] text-sm transition-colors',
                amPm === 'AM' && 'bg-light-mint hover:bg-light-mint',
                disabled ? 'cursor-not-allowed opacity-50' : '',
              ])}
            >
              AM
            </button>
            <button
              onClick={() => handleAmPmChange('PM')}
              role="button"
              type="button"
              disabled={disabled}
              className={cn([
                'border border-l-0 h-[28px] w-[46px] leading-[16px] border-neutral-200 py-1 px-3 text-neutral-800 rounded-r-[4px] text-sm transition-colors',
                amPm === 'PM' && 'bg-light-mint hover:bg-light-mint',
                disabled ? 'cursor-not-allowed opacity-50' : '',
              ])}
            >
              PM
            </button>
          </div>
          <div
            id="time-picker"
            className={cn([
              'absolute min-w-28 bg-white rounded-sm border border-gray-400 mt-1 min-h-20 flex flex-col gap-2 p-2 z-10',
              openPicker && !disabled ? 'block' : 'hidden',
            ])}
          >
            <div className="flex gap-2" id="time-picker">
              <div
                className="flex flex-col gap-1 max-h-44 overflow-auto scroll-hide"
                id="hour-options"
                ref={hourRef}
              >
                {hourOptions.map((i) => (
                  <button
                    key={i}
                    onClick={() => handleHourChange(i)}
                    role="button"
                    type="button"
                    disabled={disabled}
                    className={cn([
                      'w-max text-left py-1 px-3 text-neutral-900 tabular-nums transition-colors',
                      i === hour && 'bg-light-mint hover:bg-light-mint',
                      disabled ? 'cursor-not-allowed opacity-50' : '',
                    ])}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <div
                className="flex flex-col gap-1 max-h-44 overflow-auto scroll-hide"
                id="minute-options"
                ref={minuteRef}
              >
                {minuteOptions.map((i) => (
                  <button
                    key={i}
                    role="button"
                    type="button"
                    disabled={disabled}
                    className={cn([
                      'w-max text-left py-1 px-3 text-neutral-900 tabular-nums transition-colors',
                      i === minute && 'bg-light-mint hover:bg-light-mint',
                      disabled ? 'cursor-not-allowed opacity-50' : 'h',
                    ])}
                    onClick={() => handleMinuteChange(i)}
                  >
                    {i}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-1" id="ampm-options">
                <button
                  onClick={() => handleAmPmChange('AM')}
                  role="button"
                  type="button"
                  disabled={disabled}
                  className={cn([
                    'w-max text-left py-1 px-3 text-neutral-900 transition-colors',
                    amPm === 'AM' && 'bg-light-mint hover:bg-light-mint',
                    disabled ? 'cursor-not-allowed opacity-50' : '',
                  ])}
                >
                  AM
                </button>
                <button
                  onClick={() => handleAmPmChange('PM')}
                  role="button"
                  type="button"
                  disabled={disabled}
                  className={cn([
                    'w-max text-left py-1 px-3 text-neutral-900 transition-colors',
                    amPm === 'PM' && 'bg-light-mint hover:bg-light-mint',
                    disabled ? 'cursor-not-allowed opacity-50' : '',
                  ])}
                >
                  PM
                </button>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleClosePicker}
                role="button"
                type="button"
                disabled={disabled}
                className={cn([
                  'w-full max-w-max self-end text-left py-1 px-3 text-neutral-900 transition-colors',
                  disabled ? 'cursor-not-allowed opacity-50' : '',
                ])}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

TimePicker.displayName = 'TimePicker'

export default TimePicker

