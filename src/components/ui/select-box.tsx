'use client'

import { cn } from '@/libs/utils'
// import {
//   faChevronDown,
//   faExclamationCircle,
//   faInfoCircle,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from '@headlessui/react'
import {
  forwardRef,
  Fragment,
  MouseEvent as ME,
  useCallback,
  useEffect,
  useState,
} from 'react'
import CommonModal from '../common-modal'
import { Checkbox } from './checkbox'
import Tags from './tags'
import {
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip'
import { Badge } from '@/components/ui/badge'

export interface SelectProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  multiple?: boolean
  placeholder?: string
  onChange?: (_item: any) => void
  options: { id: string; name: string }[]
  label?: string
  defaultSelected?: any
  children?: React.ReactNode
  isLoading?: boolean
  selectAllEnabled?: boolean
  useAllAsPlaceholder?: boolean
  tooltipInfo?: string
  tooltip?: React.ReactNode
  name?: string
  errorMessage?: string
  appendErrorDom?: boolean
  ref?: React.Ref<any>
  selected?: any
  disabled?: boolean
  optionWrapperStyle?: {}
}

const SelectBox = forwardRef<HTMLInputElement, SelectProps>(
  (
    {
      multiple = false,
      placeholder,
      label,
      onChange,
      useAllAsPlaceholder,
      options: opts,
      defaultSelected,
      children,
      isLoading = false,
      selectAllEnabled = false,
      tooltipInfo,
      tooltip,
      name,
      errorMessage,
      selected,
      appendErrorDom = false,
      required,
      disabled = false,
      optionWrapperStyle,
      ...props
    }: SelectProps,
    ref
  ) => {
    const [selectedItems, setSelectedItems] = useState<any>(
      defaultSelected
        ?.filter((d: any) => d.id != 'all')
        ?.map((d: any) => d.id) || []
    )
    const [isAllSelected, setIsAllSelected] = useState(false)
    const [options, setOptions] = useState<
      { id: string; name: string; disabled?: boolean }[]
    >([])

    useEffect(() => {
      setSelectedItems(
        selected?.filter((d: any) => d.id != 'all')?.map((d: any) => d.id) || []
      )
    }, [selected])

    useEffect(() => {
      setOptions(() => {
        if (selectAllEnabled) {
          return opts.find((o) => o.id == 'all')
            ? opts
            : [{ id: 'all', name: 'All' }, ...opts]
        } else {
          return opts
        }
      })
    }, [opts, selectAllEnabled])

    const onItemSelected = (item: any) => {
      if (disabled) return

      let temp: any[]
      if (multiple) {
        if (selectAllEnabled) {
          if (item[item.length - 1] == 'all') {
            temp = ['all']
            setIsAllSelected(true)
          } else {
            if (isAllSelected && item.includes('all')) {
              temp =
                options
                  ?.filter(
                    (i: any) => i.id != 'all' && i.id != item[item.length - 1]
                  )
                  .map((o) => o.id) || item
            } else {
              temp = item?.filter((i: any) => i != 'all') || item
            }
            setIsAllSelected(false)
          }
        } else {
          if (item[item.length - 1] == 'all') {
            temp = [item[item.length - 1]]
          } else {
            temp = item?.filter((i: any) => i != 'all') || item
          }
        }
      } else {
        temp = [item]
      }
      setSelectedItems(temp)
      onChange && onChange(options.filter((o) => temp.includes(o.id)))
    }

    const onRemoveItem = (e: ME<HTMLButtonElement, MouseEvent>, item: any) => {
      e.preventDefault()
      if (disabled) return

      const temp = selectedItems.filter((i: any) => i.id != item.id)
      setSelectedItems(temp)
      onChange && onChange(temp)
    }

    const toggleSelectAll = useCallback(() => {
      if (disabled) return

      if (
        selectedItems.length == options.filter((i: any) => i.id != 'all').length
      ) {
        onItemSelected(['all'])
      } else {
        onItemSelected(options.map((o) => o.id))
      }
    }, [selectedItems, options, disabled])

    return (
      <div className="w-full flex flex-col gap-1 cursor-pointer relative">
        {label && (
          <label className="text-md text-neutral-primary">
            {label}{' '}
            {tooltip ? (
              <CommonModal
                trigger={
                  <FontAwesomeIcon
                    icon={faInfoCircle}
                    className="w-[12px] h-[12px] text-warm-grey cursor-pointer hover:text-dark-green"
                  />
                }
                title={label + ' help'}
                content={tooltip}
              />
            ) : tooltipInfo ? (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <FontAwesomeIcon
                      icon={faInfoCircle}
                      className="w-[12px] h-[12px] text-warm-grey cursor-default hover:text-dark-green"
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{tooltipInfo}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : null}
            {required && <span className="text-critical-text text-md">*</span>}
          </label>
        )}
        <Listbox
          value={selectedItems}
          onChange={(item) => onItemSelected(item)}
          name={name}
          multiple={multiple}
          disabled={disabled}
        >
          <div
            className={cn([
              'relative border border-input rounded-[8px] outline-offset-4 outline-blue-700',
              disabled
                ? 'opacity-50 cursor-not-allowed bg-gray-50'
                : 'hover:border-slate aria-expanded:border-slate cursor-pointer',
              errorMessage ? 'border-critical-text bg-rose' : 'border-input',
            ])}
          >
            <input
              type="text"
              className="absolute opacity-0 -z-10"
              name={name}
              ref={ref}
              disabled={disabled}
            />
            <ListboxButton
              role="select"
              disabled={disabled}
              className={cn([
                'flex overflow-x-hidden h-8 w-full items-center justify-between px-3 pr-8 py-[5px] ring-offset-background placeholder:text-muted-foreground',
                multiple && 'py-[4px]',
                disabled && 'cursor-not-allowed',
              ])}
            >
              {selectedItems.length === 0 ||
              options.length == 0 ||
              options.filter((o) => selectedItems.includes(o.id)).length ==
                0 ? (
                <>
                  {useAllAsPlaceholder ? (
                    <span className="text-dark-active text-md">
                      <Tags variant="default" key={'all'}>
                        All
                      </Tags>
                    </span>
                  ) : (
                    <span className="text-meduim-warm-grey text-md">
                      {placeholder || 'Select Option'}
                    </span>
                  )}
                </>
              ) : (
                <div className="block truncate space-x-1 text-md">
                  {multiple
                    ? options
                        .filter((o) => selectedItems.includes(o.id))
                        ?.map((item: any, i: any) => (
                          <Tags
                            variant="default"
                            // removable
                            key={i}
                            // onRemove={(e) => onRemoveItem(e, item)}
                          >
                            {item.name}
                          </Tags>
                        ))
                    : options.find((o) => o.id == selectedItems[0])?.name}
                </div>
              )}
              <span className="pointer-events-none absolute right-0 flex items-center pr-2">
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className="h-4 w-4 text-gray-400 self-center"
                  aria-hidden="true"
                />
              </span>
            </ListboxButton>
            {!disabled && (
              <Transition
                as={Fragment}
                leave="transition ease-in duration-200"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
                enterFrom="opacity-0"
                enter="transition ease-out duration-200"
                enterTo="opacity-100"
              >
                {isLoading ? (
                  <div
                    role="status"
                    className="absolute flex justify-center z-30 max-h-[200px] w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm"
                  >
                    <svg
                      aria-hidden="true"
                      className="inline w-6 h-6 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
                      viewBox="0 0 100 101"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                        fill="currentColor"
                      />
                      <path
                        d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                        fill="currentFill"
                      />
                    </svg>
                    <span className="sr-only">Loading...</span>
                  </div>
                ) : (
                  <ListboxOptions
                    className={cn([
                      'peer absolute z-10 max-h-[200px] w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm',
                    ])}
                    style={optionWrapperStyle}
                  >
                    {/* {selectAllEnabled && (
                    <div className="flex justify-end p-[8px]">
                      <button
                        className="text-slate text-sm font-normal hover:text-dark-green"
                        onClick={() => toggleSelectAll()}
                      >
                        Select All
                      </button>
                    </div>
                  )} */}
                    {options.map((option, idx) => {
                      return (
                        <ListboxOption
                          key={idx}
                          value={option.id}
                          disabled={option.disabled}
                          className={({ focus }) =>
                            cn(
                              'relative cursor-pointer select-none py-2 pr-4 mx-1 rounded-sm select__option',
                              focus
                                ? 'bg-black bg-opacity-[0.06]'
                                : 'text-gray-900',
                              option.disabled && ' cursor-default'
                            )
                          }
                        >
                          {({ selected }) => (
                            <div className="flex items-center">
                              {multiple && (
                                <span className="inset-y-0 left-0 flex items-center pl-3">
                                  <Checkbox
                                    id={`checkbox-${option.id}-${idx}`}
                                    className="select__checkbox"
                                    aria-hidden="true"
                                    defaultChecked={selected}
                                  />
                                </span>
                              )}
                              <span
                                className={cn(
                                  'block truncate text-md ml-3 text-dark-green',
                                  selected ? 'font-medium' : 'font-normal',
                                  option.disabled && 'text-meduim-warm-grey'
                                )}
                              >
                                {multiple && (
                                  <label
                                    onClick={(e) => {
                                      e.preventDefault()
                                      const checkbox = document.getElementById(
                                        `checkbox-${option.id}-${idx}`
                                      ) as HTMLInputElement
                                      checkbox.click()
                                    }}
                                    htmlFor={`checkbox-${option.id}-${idx}`}
                                    className="w-full absolute h-full cursor-pointer top-0"
                                  ></label>
                                )}
                                {option.name}
                              </span>
                              {option.disabled && (
                                <Chip variant="info" className="ml-auto">
                                  Selected
                                </Chip>
                              )}
                            </div>
                          )}
                        </ListboxOption>
                      )
                    })}
                  </ListboxOptions>
                )}
              </Transition>
            )}
            {children || null}
          </div>
        </Listbox>
        {(errorMessage || appendErrorDom) && (
          <div
            className={cn([
              'text-md text-critical-text flex gap-2 p-1 items-center invisible',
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

SelectBox.displayName = 'SelectBox'
export default SelectBox

