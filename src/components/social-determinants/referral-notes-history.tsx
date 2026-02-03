import { Button } from '@/components/ui/button'
import React, { FC } from 'react'
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from '@/components/ui/drawer'
import { cn } from '@/libs/utils'

interface ReferralNotesHistoryProps {
  notes: { note: string; date: string | undefined }[]
}

const ReferralNotesHistory: FC<ReferralNotesHistoryProps> = ({ notes }) => {
  return (
    <Drawer direction="right">
      <DrawerTrigger asChild>
        <Button variant="link" className="h-auto">
          See more
        </Button>
      </DrawerTrigger>
      <DrawerContent className="max-h-full overflow-hidden">
        <DrawerHeader>
          <DrawerTitle>Referral Note</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col overflow-y-auto p-4 h-full pb-24">
          <div className="space-y-6 divide-y">
            {notes.length > 0 &&
              notes.map((item, index) => {
                return (
                  <div
                    key={`${item.date}-${item.note}-${index}`}
                    className={cn('space-y-2', index > 0 && 'pt-6')}
                    style={{
                      overflowWrap: 'break-word',
                      wordBreak: 'break-all',
                    }}
                  >
                    <p className="text-heading-md font-semibold">
                      Referral Note: {item.date || '-'}
                    </p>
                    <p className="text-lg text-neutral-secondary">
                      {item.note.split('\n').map((line, idx) => (
                        <React.Fragment key={idx}>
                          {line}
                          <br />
                        </React.Fragment>
                      ))}
                    </p>
                  </div>
                )
              })}
          </div>
          <div className="flex gap-2 items-center fixed bottom-0 left-0 w-full p-4 bg-white border-t border-border-secondary shadow-md">
            <DrawerClose asChild>
              <Button variant="outline" className="relative">
                Close
              </Button>
            </DrawerClose>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export default ReferralNotesHistory

