import { faSearch, faXmarkCircle } from '@fortawesome/pro-regular-svg-icons'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { cn, debounce } from '@/libs/utils'
import { Input } from '@/components/ui/input'
export interface SearchProps {
  search: (_s: string) => void
  placeholder?: string
  className?: string
  onFocus?: () => void
  onBlur?: () => void
}

/**
 * @deprecated This component will be moved to `@monogram/ui` in a future release.
 */
export const SearchBar = forwardRef(
  ({ search, placeholder, className, onFocus, onBlur }: SearchProps, ref) => {
    const searchRef = useRef(null)
    const [localValue, setLocalValue] = useState('')

    const handleSearch = () => {
      // update filter state redux
      const value =
        (searchRef.current as unknown as HTMLInputElement).value || ''

      setLocalValue(value)
      search(value)
      // ;(searchRef.current as HTMLInputElement).value = ''
    }

    const reset = () => {
      setLocalValue('')
      ;(searchRef.current as unknown as HTMLInputElement).value = ''
    }

    useImperativeHandle(ref, () => ({
      ...(searchRef.current as unknown as HTMLInputElement),
      reset,
      setValue(value: string) {
        setLocalValue(value)
        ;(searchRef.current as unknown as HTMLInputElement).value = value
      },
    }))

    return (
      <div className="flex w-full relative">
        <Input
          ref={searchRef}
          placeholder={placeholder || 'Search'}
          skipValidation
          onFocus={onFocus}
          onBlur={onBlur}
          // defaultValue={router.query.search}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch()
            }
          }}
          onChange={debounce(handleSearch, 500)}
          className={cn(['w-[200px] !pl-4 !pr-12', className])}
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {localValue.trim().length === 0 ? (
            <FontAwesomeIcon
              icon={faSearch}
              className="w-3 h-3 text-icon-secondary"
            />
          ) : (
            <button
              onClick={() => {
                reset()
                handleSearch()
              }}
            >
              <FontAwesomeIcon
                icon={faXmarkCircle}
                className="w-3 h-3 text-icon-secondary"
              />
            </button>
          )}
        </div>
      </div>
    )
  }
)

SearchBar.displayName = 'SearchBar'

