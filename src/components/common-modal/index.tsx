import React from 'react'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faInfoCircle } from '@fortawesome/pro-regular-svg-icons'

interface CommonModalProps {
  title: string
  trigger: React.ReactNode
  content: React.ReactNode
  action?: React.ReactNode
  closeLabel?: string
}

const CommonModal: React.FC<CommonModalProps> = ({
  title,
  trigger,
  content,
  closeLabel,
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md min-w-[640px] p-0 m-0 overflow-hidden gap-0">
        <DialogHeader className="bg-surface-tertiary border-b border-tertiary px-[16px] py-[12px]">
          <DialogTitle className="gap-[4px] flex flex-row items-center text-dark-green">
            <FontAwesomeIcon
              icon={faInfoCircle}
              className="h-[12px] w-[12px] text-neutral-secondary"
            />
            <h3>{title}</h3>
          </DialogTitle>
        </DialogHeader>
        <div className="p-[16px] text-dark-green">{content}</div>
        <DialogFooter className="sm:justify-end px-[16px] py-[14px] border-tertiary border-t">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {closeLabel || 'Close'}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CommonModal

