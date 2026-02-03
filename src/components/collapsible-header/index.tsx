'use client'
import { cn } from '@/libs/utils'
import { faChevronUp, faChevronDown } from '@fortawesome/free-solid-svg-icons'
// import { faChevronDown, faChevronUp } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { createContext, useContext, useEffect, useState } from 'react'
import { Button } from '@/components/ui-v2/button'

const Context = createContext<{
  expanded: boolean
  setExpanded: (expanded: boolean) => void
}>({
  expanded: false,
  setExpanded: () => {},
})

function Banner({ children, id }: { children: React.ReactNode; id?: string }) {
  const { expanded } = useContext(Context)
  return (
    <div
      id={id || 'collapsible-header-banner'}
      className={cn(
        'h-screen max-h-[77px] transition duration-700 overflow-hidden opacity-100 items-center',
        !expanded && 'max-h-[0px] opacity-0'
      )}
      style={{
        transitionProperty: 'max-height, opacity',
      }}
    >
      {children}
    </div>
  )
}

function BannerContent({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('px-4 py-[8.5px] h-full', className)}>{children}</div>
  )
}

function Bar({ children, id }: { children?: React.ReactNode; id?: string }) {
  const { expanded } = useContext(Context)
  return (
    <div
      id={id || 'collapsible-header-bar'}
      className={cn(
        'h-[50px] border-t grid grid-cols-1 overflow-hidden',
        !expanded && 'border-transparent'
      )}
    >
      {children}
    </div>
  )
}

function BarContent({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  const { expanded } = useContext(Context)
  return (
    <div
      className={cn(
        'px-4 py-[7px] h-full flex items-center gap-4 opacity-0 transition duration-700',
        expanded && 'opacity-100 expanded',
        className
      )}
      style={{
        gridArea: '1 / 1',
      }}
    >
      {children}
    </div>
  )
}

function BarContentAlt({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  const { expanded } = useContext(Context)
  return (
    <div
      className={cn(
        'px-4 py-[7px] h-full flex items-center gap-4 opacity-0 transition duration-700 transform translate-y-full',
        !expanded && 'opacity-100 translate-y-0',
        className
      )}
      style={{
        gridArea: '1 / 1',
        transitionProperty: !expanded ? 'opacity, transform' : 'opacity',
        transitionDelay: !expanded ? '700ms' : '0ms',
      }}
    >
      {children}
    </div>
  )
}

function Toggle() {
  const { expanded, setExpanded } = useContext(Context)
  return (
    <Button
      variant="tertiary"
      size="icon"
      className={cn(
        'absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-6 h-6'
      )}
      onClick={() => setExpanded(!expanded)}
    >
      <FontAwesomeIcon
        icon={expanded ? faChevronUp : faChevronDown}
        className="w-3 h-3"
      />
    </Button>
  )
}

function CollapsibleHeader({
  children,
  id,
}: {
  children: React.ReactNode
  id?: string
}) {
  const [expanded, setExpanded] = useState(true)

  useEffect(() => {
    // add --patient-header-height CSS variable to document root
    const root = document.documentElement
    const updateHeaderHeight = () => {
      if (!expanded) {
        const bar = document.getElementById('collapsible-header-bar')
        const barHeight = bar ? bar.offsetHeight : 0
        const height = barHeight
        root.style.setProperty('--patient-banner-height', `${height}px`)
      } else {
        setTimeout(() => {
          const header = document.getElementById('collapsible-header')
          const height = header ? header.offsetHeight : 0
          root.style.setProperty('--patient-banner-height', `${height}px`)
        }, 700)
      }
    }

    updateHeaderHeight()
    window.addEventListener('resize', updateHeaderHeight)

    return () => {
      window.removeEventListener('resize', updateHeaderHeight)
    }
  }, [expanded])

  return (
    <Context.Provider value={{ expanded, setExpanded }}>
      <div
        className="shadow-md bg-white z-[var(--zi-collapsible-header)] relative"
        id={id || 'collapsible-header'}
      >
        {children}
        <Toggle />
      </div>
    </Context.Provider>
  )
}

CollapsibleHeader.Banner = Banner
CollapsibleHeader.BannerContent = BannerContent
CollapsibleHeader.Bar = Bar
CollapsibleHeader.BarContent = BarContent
CollapsibleHeader.BarContentAlt = BarContentAlt

export default CollapsibleHeader

