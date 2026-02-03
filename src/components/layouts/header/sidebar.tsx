'use client'
import { cn } from '@/libs/utils'
import Image from 'next/image'
import { HeaderContent } from './headerContent'
import { PreHeader } from './preHeader'

export interface ISidebar {
  sidebarOpen: boolean
  toggleSidebar(): void
}

function Sidebar({ sidebarOpen, toggleSidebar }: ISidebar) {
  return (
    <div
      className={cn([
        'fixed z-20 h-full max-h-screen w-full left-0 top-0 bg-white dark:bg-dark-base transition duration-300',
        sidebarOpen ? 'translate-x-0' : ' translate-x-full',
      ])}
    >
      <div className="flex justify-between items-center dark:bg-green py-4 px-4 shadow-sm lg:bg-transparent bg-light-mint mb-6 lg:mb-2">
        <div className="flex gap-2 items-end">
          <PreHeader />
        </div>

        <button onClick={() => toggleSidebar()}>
          <Image
            className={'dark:filter dark:brightness-0 dark:invert'}
            src={'/cross.svg'}
            width={20}
            height={20}
            alt="Close sidebar"
          />
        </button>
      </div>
      <HeaderContent toggleSidebar={toggleSidebar} />
    </div>
  )
}

export default Sidebar

