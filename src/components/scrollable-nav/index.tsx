import { cn } from '@/libs/utils'
import {
  faChevronDown,
  faChevronUp,
  faEllipsis,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import dynamic from 'next/dynamic'
import { FC, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TextHint } from '../text-hint'

const DropdownMenu = dynamic(
  () => import('@/components/ui/dropdown-menu').then((mod) => mod.DropdownMenu),
  { ssr: false }
)
const DropdownMenuTrigger = dynamic(
  () => import('@/components/ui/dropdown-menu').then((mod) => mod.DropdownMenuTrigger),
  { ssr: false }
)
const DropdownMenuContent = dynamic(
  () => import('@/components/ui/dropdown-menu').then((mod) => mod.DropdownMenuContent),
  { ssr: false }
)
const DropdownMenuItem = dynamic(
  () => import('@/components/ui/dropdown-menu').then((mod) => mod.DropdownMenuItem),
  { ssr: false }
)
interface ScrollableNav {
  isLoading: boolean
  data: any
  error: any
  navKey: string
  valueKey: string
  valueLabel: string
  title?: string
  headerComponent?: () => React.ReactNode
  onSelected: (item: any) => void
  rightNavComponent?: (_item: any) => React.ReactNode
  leftNavComponent?: (_item: any) => React.ReactNode
  onEditPriority?: () => void
  showEditPriority?: boolean
  isSticky?: boolean
}

const ScrollableNav: FC<ScrollableNav> = ({
  isLoading,
  data,
  error,
  navKey,
  valueKey,
  valueLabel,
  onSelected,
  title,
  headerComponent,
  rightNavComponent,
  leftNavComponent,
  onEditPriority,
  showEditPriority = false,
  isSticky = true,
}) => {
  const hash = window.location.hash
  const [currentSection, setCurrentSection] = useState(hash)
  const [scrollPos, setScrollPos] = useState(0)
  const [maxScroll, setMaxScroll] = useState(150)
  const containerRef = useRef<HTMLDivElement>(null)
  const outerRef = useRef<HTMLDivElement>(null)
  const [toggleDropdown, setToggleDropdown] = useState(false)

  const scrollTop = () => {
    if (containerRef.current && scrollPos > 0) {
      setScrollPos((old) => Math.max(0, old - 150))
      containerRef.current.scrollBy({
        top: -150,
        behavior: 'smooth',
      })
    }
  }

  const scrollBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({
        top: 150,
        behavior: 'smooth',
      })
    }
  }

  const onScroll = () => {
    if (containerRef.current) {
      const current = containerRef.current
      const newScrollPos = current.scrollTop
      const newMaxScroll = current.scrollHeight - current.clientHeight
      setScrollPos(newScrollPos)
      setMaxScroll(newMaxScroll)
    }
  }

  useLayoutEffect(() => {
    containerRef.current?.addEventListener('scroll', onScroll)
    return () => {
      containerRef.current?.removeEventListener('scroll', onScroll)
    }
  }, [])

  const onResize = () => {
    const max =
      (containerRef?.current?.scrollHeight || 0) -
      (containerRef?.current?.clientHeight || 0)

    setMaxScroll(() => max)

    setScrollPos(containerRef.current?.scrollTop!)
  }

  useEffect(() => {
    if (!isLoading && containerRef.current) {
      onResize()
    }
  }, [isLoading])

  useEffect(() => {
    if (currentSection) onSelected(currentSection)
  }, [currentSection])

  useEffect(() => {
    const hash = window.location.hash
    if (data) {
      if (hash) {
        const id = hash.split('-')?.[navKey.split('-').length]
        const item = data.find((item: any) => item[valueKey] == id)
        setCurrentSection(item)
      } else {
        setCurrentSection(data[0])
      }
    }
  }, [data])
  const handleEditPriority = () => {
    if (onEditPriority) {
      onEditPriority()
    }
    setToggleDropdown(false)
  }
  const renderSkeletonNavigation = () => {
    return (
      <>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
        <div className="h-[32px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full rounded-sm"></div>
      </>
    )
  }

  return (
    <div
      ref={outerRef}
      className={cn(
        isSticky && 'sticky top-0',
        'flex-col w-[350px] h-max mb-4 bg-white rounded-[8px]'
      )}
    >
      {headerComponent && headerComponent()}
      {title && (
        <div className="flex items-center gap-2 px-4 pt-6">
          <div className="flex items-center w-full ">
            <div className="flex justify-between items-center w-full">
              <h2 className="text-heading-md text-dark-green font-semibold">
                {title}
              </h2>
            </div>
            {showEditPriority && (
              <DropdownMenu
                modal={false}
                open={toggleDropdown}
                onOpenChange={setToggleDropdown}
              >
                <DropdownMenuTrigger asChild>
                  <Button variant="tertiary" className="w-8 h-8">
                    <FontAwesomeIcon icon={faEllipsis} className={'w-4 h-4'} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={handleEditPriority}
                    className="text-neutral-dark cursor-pointer h-8"
                  >
                    Edit priority
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      )}
      <div className="relative hovering-scroll">
        <Button
          onClick={scrollTop}
          variant="tertiary"
          className={cn([
            'bg-transparent max-w-full left-0 w-full top-0 absolute border-none rounded-b-none',
            'bg-gradient-to-t from-0% to-30% from-white/50 to-white/80',
            'hover:bg-white py-4 backdrop-blur-[2px] h-10',
            scrollPos <= 0 && 'hidden',
          ])}
        >
          <FontAwesomeIcon
            icon={faChevronUp}
            className="text-neutral-dark w-4 h-4 animate-pulse"
          />
        </Button>
        <Button
          onClick={scrollBottom}
          variant="tertiary"
          className={cn([
            'bg-transparent max-w-full left-0 w-full bottom-0 absolute border-none rounded-t-none',
            'bg-gradient-to-b from-0% to-30% from-white/50 to-white/80',
            'hover:bg-white py-4 backdrop-blur-[2px] h-10',
            scrollPos + 2 >= maxScroll && 'hidden',
          ])}
        >
          <FontAwesomeIcon
            icon={faChevronDown}
            className="text-neutral-dark w-4 h-4 animate-pulse"
          />
        </Button>
        <div
          ref={containerRef}
          className="flex gap-2 flex-col bg-white rounded-[8px] py-3 pl-[10px] pr-[3px] overflow-y-scroll max-h-[300px] scroll-area"
        >
          {isLoading
            ? renderSkeletonNavigation()
            : data && !error
            ? data.length > 0
              ? data.map((item: any, index: number) => (
                  <span
                    key={`${navKey}-${item[valueKey]}`}
                    className="flex gap-2 items-center"
                  >
                    {leftNavComponent && leftNavComponent(item)}
                    <a
                      href={`#${navKey}-${item[valueKey]}`}
                      className={cn([
                        'flex flex-1 justify-between items-center gap-4 truncate',
                        'left-nav',
                        currentSection == item && 'bg-surface-hover',
                      ])}
                      onClick={() => setCurrentSection(item)}
                    >
                      <span className="flex-1 whitespace-nowrap truncate font-normal">
                        {item[valueLabel]}
                      </span>
                    </a>
                    {rightNavComponent && rightNavComponent(item)}
                  </span>
                ))
              : <TextHint text="No records/items in the page yet." className='mx-2'></TextHint>
            : null}
        </div>
      </div>
    </div>
  )
}

export default ScrollableNav

