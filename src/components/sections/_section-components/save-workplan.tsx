import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  Spinner,
  useToast,
} from '@monogram/ui'
import { useEffect, useState } from 'react'

interface SaveWorkplanProps {
  tasks: {
    id: string
    name: string
    slug: string
    status: string
    statusOrigin: string
  }[]
  isCompleted: boolean
  onWorkplanSaved: () => void
  onDiscard: () => void
}
export const SaveWorkplan = ({
  isCompleted,
  tasks,
  onWorkplanSaved,
  onDiscard,
}: SaveWorkplanProps) => {
  const [data, setData] = useState<any>(null)
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [openSaveDialog, setOpenSaveDialog] = useState(false)
  useEffect(() => {
    const handleBeforeUnload = (e: any) => {
      if (!data || !data?.save) {
        e.preventDefault()
      }
      e.returnValue = ''
      return ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [data])

  const submitCompletion = async () => {
    setIsLoading(true)
    const res = await fetch(`/api/workplan/checklist`, {
      method: 'POST',
      body: JSON.stringify({
        stepIds: tasks
          .filter(
            (t) => t.status == 'Completed' && t.statusOrigin != 'Completed'
          )
          .map((t) => t.id),
      }),
    })

    if (!res.ok) {
      setIsLoading(false)

      toast({
        description: 'Saving work plan failed',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
      return
    }

    const json = await res.json()
    setData(json)
    setIsLoading(false)

    if (json.save) {
      onWorkplanSaved()
      setOpenSaveDialog(false)
      toast({
        description: 'Work plan saved successfully',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } else {
      toast({
        description: 'Saving work plan failed',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
  }

  return (
    <>
      {!isCompleted && (
        <div className="fixed bottom-0 right-0 py-6 w-full bg-white shadow-sm">
          <div className="w-[980px] mx-auto flex justify-end items-center gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant={'tertiary'} disabled={isLoading}>
                  Discard
                </Button>
              </DialogTrigger>
              <DialogContent
                onInteractOutside={(e) => {
                  e.preventDefault()
                }}
                className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
              >
                <DialogHeader
                  title="Approve care plan"
                  className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border"
                >
                  <span className="text-dark-green font-semibold">
                    Discard changes
                  </span>
                </DialogHeader>
                <div className="p-4 flex flex-col gap-6">
                  <span className="text-neutral-dark">
                    Discard all changes and go back to the previous state.
                  </span>
                </div>
                <DialogFooter className="flex justify-end items-center p-4 border-t border-surface-border">
                  <DialogClose asChild>
                    <Button
                      variant={'outline'}
                      className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      variant={'primary'}
                      className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                      disabled={isLoading}
                      onClick={() => {
                        onDiscard()
                      }}
                    >
                      {isLoading && <Spinner className="w-4 h-4" />}
                      Discard
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={openSaveDialog} onOpenChange={setOpenSaveDialog}>
              <DialogTrigger asChild>
                <Button variant={'primary'} disabled={isLoading}>
                  Save
                </Button>
              </DialogTrigger>
              <DialogContent
                onInteractOutside={(e) => {
                  e.preventDefault()
                }}
                className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
              >
                <DialogHeader
                  title="Approve care plan"
                  className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border"
                >
                  <span className="text-dark-green font-semibold">
                    Save changes
                  </span>
                </DialogHeader>
                <div className="p-4 flex flex-col gap-6">
                  <span className="text-neutral-dark">
                    You will not be able to uncheck the checked items after
                    saving.
                  </span>
                </div>
                <DialogFooter className="flex justify-end items-center p-4 border-t border-surface-border">
                  <DialogClose asChild>
                    <Button
                      variant={'outline'}
                      className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    variant={'primary'}
                    className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
                    disabled={isLoading}
                    onClick={() => submitCompletion()}
                  >
                    {isLoading && <Spinner className="w-4 h-4" />}
                    Save
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      )}
    </>
  )
}

