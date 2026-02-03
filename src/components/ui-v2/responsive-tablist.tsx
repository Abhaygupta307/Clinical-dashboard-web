import { cn, capitalize } from '@/libs/utils'
// import { faChevronDown } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { TabsList, TabsTrigger } from './tabs'

interface TablistProps {
  tabs: string[]
  onSelectedTab: (_tab: string) => void
  className?: string
  children?: (tab: string) => React.ReactNode
  layoutMarginLeft?: number
  variant?: 'primary' | 'secondary'
  id?: string
}

export const ResponsiveTablist: React.FC<TablistProps> = ({
  tabs,
  onSelectedTab,
  children,
  className,
  layoutMarginLeft = 0,
  variant = 'primary',
  id,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [overflownTabs, setOverflownTabs] = useState<string[]>([])
  const [containerWidth, setContainerWidth] = useState<number>(0)
  const tablistRef = useRef<HTMLDivElement>(null)
  const [selectedTab, setSelectedTab] = useState<string>(tabs[0])
  const [isMoreActive, setIsMoreActive] = useState<boolean>(false)
  const checkOverflownTabs = useCallback(() => {
    let overflownTabs: string[] = []
    tabs.forEach((tab) => {
      const tabElement = document.getElementById(`tabs-${id}-${tab}`)

      if (tabElement && tablistRef.current) {
        const { right } = tabElement.getBoundingClientRect()
        const moreButtonWidth = variant === 'secondary' ? 32 : 56

        if (
          right + moreButtonWidth >
          tablistRef.current.offsetLeft + containerWidth + layoutMarginLeft
        ) {
          overflownTabs.push(tab)
        }
      }
    })
    setOverflownTabs(overflownTabs)
  }, [containerWidth, tabs, layoutMarginLeft])

  const onResize = () => {
    if (tablistRef.current) {
      const cs = getComputedStyle(tablistRef.current.parentElement!)
      var paddingX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
      setContainerWidth(Number(cs.width.replace('px', '')) - paddingX)
    }
  }

  useEffect(() => {
    window.addEventListener('resize', onResize)
    onResize()
    return () => {
      window.removeEventListener('resize', onResize)
    }
  }, [onResize])

  useEffect(() => {
    if (selectedTab) setIsMoreActive(overflownTabs.includes(selectedTab))
  }, [selectedTab, overflownTabs])

  useEffect(() => {
    setTimeout(() => {
      checkOverflownTabs()
    }, 300)
  }, [containerWidth, layoutMarginLeft])

  return (
    <TabsList
      ref={tablistRef}
      onLoad={() => {
        onResize()
      }}
      className={cn([
        'overflow-hidden h-max relative px-2 flex w-full border-b border-light-slate border-solid bg-white shadow-none justify-start m-0 p-0 rounded-[0px]',
        variant === 'secondary' && 'border-none gap-2 active:border-none',
        className,
      ])}
    >
      {tabs.map((tab, index) => (
        <TabsTrigger
          id={`tabs-${id}-${tab}`}
          key={index}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault()
              return false
            }
          }}
          className={cn([
            'border-b-2 border-solid h-full shadow-none rounded-[0px] px-5 py-[14px]',
            variant === 'secondary' &&
              'h-7 font-medium text-sm text-neutral-dark border-none active:border-none hover:border-none rounded-lg hover:bg-surface-hover active:bg-surface-hover',
            variant === 'secondary' &&
              'data-[state=active]:border-none data-[state=active]:bg-surface-hover data-[state=active]:text-neutral-dark data-[state=active]:font-medium',
            ,
          ])}
          onClick={() => {
            setSelectedTab(tab)

            onSelectedTab(tab)
          }}
          value={tab}
        >
          {children ? children(tab) : capitalize(tab.replaceAll('-', ' '))}
        </TabsTrigger>
      ))}
      {overflownTabs.length > 0 && (
        <div
          className={cn([
            'bg-white w-full absolute h-max top-0 left-0 flex items-center pr-3',
            variant === 'secondary' && 'border-none active:border-none gap-2',
            className,
          ])}
        >
          {tabs
            .filter((tab) => !overflownTabs.includes(tab))
            .map((tab, index) => (
              <TabsTrigger
                key={index}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault()
                    return false
                  }
                }}
                className={cn([
                  'border-b-2 border-solid h-full shadow-none rounded-[0px]  px-5 py-[14px]',
                  variant === 'secondary' &&
                    'h-7 font-medium text-sm text-neutral-dark border-none active:border-none hover:border-none rounded-lg hover:bg-surface-hover active:bg-surface-hover',
                  variant === 'secondary' &&
                    'data-[state=active]:border-none data-[state=active]:bg-surface-hover data-[state=active]:text-neutral-dark data-[state=active]:font-medium',
                ])}
                onClick={() => {
                  setSelectedTab(tab)
                  onSelectedTab(tab)
                }}
                value={tab}
              >
                {children
                  ? children(tab)
                  : capitalize(tab.replaceAll('-', ' '))}
              </TabsTrigger>
            ))}
          <DropdownMenu modal={false} open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
              <TabsTrigger
                className={cn([
                  'border-b-2 border-solid h-full shadow-none rounded-[0px]  px-5 py-[14px]',
                  isMoreActive &&
                    'border-b-dark-green text-dark-green border-active',
                  variant === 'secondary' &&
                    'h-7 w-7 font-medium py-[13px] text-neutral-dark border hover:shadow-none hover:border-b-1 px-2 min-w-7 border-light-slate hover:border-light-slate rounded-sm hover:bg-surface-hover active:bg-surface-hover',
                  variant === 'secondary' &&
                    'data-[state=active]:border-none rounded-lg data-[state=active]:bg-surface-hover data-[state=active]:text-neutral-dark data-[state=active]:font-medium',
                ])}
                onClick={(e) => e.preventDefault()}
                value={selectedTab as string}
              >
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={cn([
                    'w-4 h-4',
                    variant === 'secondary' && 'w-3 h-3',
                  ])}
                />
              </TabsTrigger>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="z-[100] flex flex-col gap-1"
              align="end"
            >
              {overflownTabs.map((tab) => (
                <DropdownMenuItem
                  key={tab}
                  onSelect={(_) => {
                    setSelectedTab(tab)
                    onSelectedTab(tab)
                  }}
                  className={cn([
                    'leading-none cursor-pointer',
                    selectedTab == tab && 'bg-surface-hover',
                    'focus:bg-surface-hover',
                  ])}
                >
                  {children
                    ? children(tab)
                    : capitalize(tab.replaceAll('-', ' '))}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </TabsList>
  )
}

