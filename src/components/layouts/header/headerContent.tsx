'use client'
import { cn } from '@/libs/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMemo } from 'react'

export interface IHeaderContent {
  toggleSidebar?: () => void
}

export const HeaderContent = ({ toggleSidebar }: IHeaderContent) => {
  const searchParams = usePathname()
  const paramData = searchParams.split('/')

  const linkData = useMemo<{ href: string[]; text: string; show?: boolean }[]>(
    () => [
      {
        href: ['/'],
        text: 'Dashboard',
      },
    ],
    []
  )

  return (
    <nav>
      <ul className="w-auto gap-0 lg:gap-3 justify-end flex flex-col lg:flex-row lg:items-center">
        {linkData.map(
          (link, index) =>
            link.show && (
              <li key={index}>
                <Link
                  onClick={toggleSidebar}
                  href={link.href[0]}
                  className={cn([
                    'button button--nav',
                    // `block px-4 lg:py-2 py-3 transition-colors ease-in duration-300 hover:bg-light-mint lg:rounded-[30px] text-left lg:border-0 border-b-2 border-t-0 border-x-0 lg:text-center`,
                    link.href.includes(`/${paramData[1]}`) &&
                      'lg:bg-light-mint',
                  ])}
                >
                  {link.text}
                </Link>
              </li>
            )
        )}
      </ul>
    </nav>
  )
}

