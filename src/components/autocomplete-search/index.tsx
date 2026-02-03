'use client'
import { cn, debounce } from '@/libs/utils'
import { Button } from '@/components/ui/button'
import { useQuery } from '@tanstack/react-query'
import { FC, useCallback, useEffect, useRef, useState } from 'react'
import { SearchBar } from '../searchbar'

export interface AutocompleteSearchProps {
  apiUrl?: string
  isAsync?: boolean
  className?: string
  options?: string[]
  onSelect: (item: string) => void
  placeholder?: string
  onOpen?: () => void
  localSearch?: boolean
  defaultSearch?: string
}

const AutocompleteSearch: FC<AutocompleteSearchProps> = ({
  apiUrl,
  onSelect,
  onOpen,
  placeholder,
  className,
  options: defaultOptions = [],
  isAsync = true,
  localSearch = false,
  defaultSearch = '',
}) => {
  const [options, setOptions] = useState<string[]>(defaultOptions)
  const [filteredOptions, setFilteredOptions] =
    useState<string[]>(defaultOptions)
  const searchRef = useRef<any>(null)
  const wrapperRef = useRef<any>(null)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const { data, error, isLoading, refetch } = useQuery<string[]>({
    queryKey: ['auto-complete-fetch', apiUrl, search],
    queryFn: () =>
      fetch(`${apiUrl}?search=${search}`).then((res) => res.json()),
    staleTime: 1000 * 60 * 60, // 1 hour
    enabled: isAsync && !!apiUrl,
  })

  const handleOutsideClick = (e: MouseEvent) => {
    if (!wrapperRef.current?.contains(e.target)) {
      setOpen(false)
    }
  }

  useEffect(() => {
    document.addEventListener('click', handleOutsideClick)

    return () => {
      document.removeEventListener('click', handleOutsideClick)
    }
  }, [open])

  const handleSearch = (query: string) => {
    if (query.length < 3) return
    setSearch(query)
    if (isAsync && apiUrl) {
      refetch()
    }

    if (localSearch) {
      const filteredOptions = defaultOptions
        .filter((option) => option.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 10)
      setFilteredOptions(filteredOptions)
    }

    setOpen(true)
    onOpen?.()
  }

  const handleSelect = (item: string) => {
    onSelect(item)
    setOpen(false)
    if (searchRef.current) {
      searchRef.current?.setValue(item)
    }
  }

  useEffect(() => {
    if (isAsync && data) {
      setFilteredOptions(data)
    }
  }, [isAsync, data])

  useEffect(() => {
    setOptions(defaultOptions)
    searchRef.current?.setValue(defaultSearch)
  }, [defaultOptions])

  const renderOptions = useCallback(() => {
    return (
      <div className="flex flex-col gap-1">
        {isLoading && (
          <div className="border p-4 justify-center items-center border-border-secondary flex flex-col gap-2 rounded-md overflow-y-auto">
            <Spinner className="w-5 h-5 fill-neutral-dark" />
          </div>
        )}

        {filteredOptions && search.length > 2 && (
          <div className="flex flex-col gap-4">
            <div className="border p-1 border-border-secondary flex flex-col gap-2 rounded-md overflow-y-auto">
              {filteredOptions.map((medication: string, idx) => (
                <Button
                  key={idx}
                  variant="default"
                  className={cn([
                    'h-8 max-w-full items-center disabled:opacity-100 hover:opacity-100 justify-between flex gap-2 w-full rounded-md p-2',
                  ])}
                  onClick={() => handleSelect(medication)}
                >
                  <span
                    className={cn([
                      'text-sm text-neutral-dark font-normal truncate',
                    ])}
                    dangerouslySetInnerHTML={getHighlightedText(
                      medication,
                      search
                    )}
                  />
                </Button>
              )) || null}

              {filteredOptions?.length === 0 && search.length > 2 && (
                <div className="flex text-gray-500 py-2 justify-center items-center">
                  No medications found
                </div>
              )}
              {search.length < 2 && (
                <div className="flex text-gray-500 py-2 justify-center items-center">
                  Please enter at least 3 characters
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }, [filteredOptions, isLoading, search])

  const getHighlightedText = (text: string, search: string) => {
    const parts = text.split(new RegExp(`(${search})`, 'gi'))
    return {
      __html: parts
        .map((part, index) =>
          part.toLowerCase() === search.toLowerCase()
            ? `<strong>${part}</strong>`
            : part
        )
        .join(''),
    }
  }

  return (
    <div
      ref={wrapperRef}
      id="autocomplete-wrapper"
      className="relative w-full z-50"
    >
      <SearchBar
        onFocus={() => {
          handleSearch(searchRef.current?.value || '')
        }}
        ref={searchRef}
        search={debounce(handleSearch, 500)}
        className={className}
        placeholder={placeholder}
      />
      <div
        className={cn([
          'absolute transition-all duration-200 z-60 top-8 w-full left-0 bg-white shadow-sm mt-2 rounded-md',
          open && (!!filteredOptions || isLoading)
            ? 'opacity-100 overflow-y-auto max-h-[300px]'
            : 'opacity-0 pointer-events-none h-0',
        ])}
      >
        {renderOptions()}
      </div>
      {/* <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger>
          <SearchBar search={() => {}} className={className} />
        </PopoverTrigger>
        <PopoverContent className="w-full z-[98]" align="start">
          {isLoading ? (
            <div>Loading...</div>
          ) : error ? (
            <div>Error loading data</div>
          ) : data?.length === 0 ? null : (
            <Command>
              <CommandList>
                {data?.map((item, idx) => (
                  <CommandItem key={idx} onSelect={onSelect} value={item}>
                    {item}
                  </CommandItem>
                ))}
              </CommandList>
            </Command>
          )}
        </PopoverContent>
      </Popover> */}
    </div>
  )
}

export default AutocompleteSearch

