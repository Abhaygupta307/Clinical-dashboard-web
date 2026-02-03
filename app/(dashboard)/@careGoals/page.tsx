'use client'
import ScrollableNav from '@/components/scrollable-nav'
import Tags from '@/components/ui/tags'
import { useCareGoals } from '@/hooks/useCareGoals'
import { toUSDateFormat } from '@/libs/utils'
import { RootState } from '@/redux/store'
import { CareGoals } from '@/types/data'
import {
  faEllipsis,
  faFileCircleInfo,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  DialogClose,
  DialogFooter,
  DialogTrigger,
  DropdownMenuSeparator,
  Spinner,
  useToast,
} from '@monogram/ui'
import { format } from 'date-fns'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import GoalDetail from './_section-component/goal-steps'
import { useSearchParams } from 'next/navigation'

import ReorderGoalPriorities from './_section-component/reorder-goal-priorities'
const Drawer = dynamic(() => import('@monogram/ui').then((mod) => mod.Drawer), {
  ssr: false,
})
const DrawerTrigger = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerTrigger),
  { ssr: false }
)
const DrawerContent = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerContent),
  { ssr: false }
)
const DrawerHeader = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerHeader),
  { ssr: false }
)
const DrawerTitle = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DrawerTitle),
  { ssr: false }
)
const DropdownMenu = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DropdownMenu),
  { ssr: false }
)
const DropdownMenuTrigger = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DropdownMenuTrigger),
  { ssr: false }
)
const DropdownMenuContent = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DropdownMenuContent),
  { ssr: false }
)
const DropdownMenuItem = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DropdownMenuItem),
  { ssr: false }
)
const EditCareGoals = dynamic(
  () => import('./_section-component/edit-care-goals'),
  { ssr: false }
)
const Dialog = dynamic(() => import('@monogram/ui').then((mod) => mod.Dialog), {
  ssr: false,
})
const DialogContent = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DialogContent),
  { ssr: false }
)
const DialogHeader = dynamic(
  () => import('@monogram/ui').then((mod) => mod.DialogHeader),
  { ssr: false }
)

const GoalActionCard = dynamic(
  () =>
    import('./_section-component/goal-action-card').then(
      (mod) => mod.GoalActionCard
    ),
  { ssr: false }
)

const ACTION_TITLE_MAP = {
  edit: 'Edit care goal',
  activate: 'Care goal activation',
  complete: 'Complete care goal',
  delay: 'Delay care goal',
}

const CompleteCareGoals = ({
  data,
  onUpdated,
}: {
  data: CareGoals
  onUpdated: () => void
}) => {
  const [isAcceptTerms, setIsAcceptTerms] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const submitCompletion = async () => {
    setIsLoading(true)

    const payload: { [name: string]: any } = {
      Status: 'Closed',
      CompletionDate: format(new Date(), 'yyyy-MM-dd'),
    }

    try {
      const res = await fetch(`/api/edit-care-goal/${data.id}`, {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!res.ok) {
        throw new Error('Failed to update care goal')
      }

      const json = await res.json()

      if (json.success) {
        toast({
          description: 'Care goal updated successfully',
          variant: 'success',
          className: 'flex justify-start items-start p-4 space-x-2',
          duration: 3000,
        })
        setTimeout(() => {
          onUpdated()
        }, 1500)
      } else {
        const message = json[0]?.message || 'Failed to update care goal'
        throw new Error(message)
      }
    } catch (error) {
      toast({
        description: 'Failed to update care goal',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    } finally {
      setTimeout(() => {
        setIsLoading(false)
      }, 1000)
    }
  }
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={'primary'} disabled={isLoading}>
          Mark as complete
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
          <span className="text-dark-green font-semibold">Complete care goal</span>
        </DialogHeader>
        <div className="p-4 flex flex-col gap-4">
          <span className="text-neutral-dark">
            You are about to complete the care goal. Do you want to proceed to
            complete?
          </span>
          <div className="flex flex-col gap-1">
            <Checkbox
              label="I hereby confirm the completion of this care goal."
              onCheckedChange={(checked) => {
                setIsAcceptTerms(!!checked)
              }}
            />
          </div>
        </div>
        <DialogFooter className="flex justify-end items-center gap-4 p-4 border-t border-surface-border sm:space-x-0">
          <DialogClose asChild>
            <Button
              variant={'outline'}
              className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max"
              disabled={isLoading}
            >
              Discard
            </Button>
          </DialogClose>
          <Button
            variant={'primary'}
            className="rounded-[8px] px-[12px] py-[6px] !max-h-max min-h-max relative"
            disabled={isLoading || !isAcceptTerms}
            onClick={() => submitCompletion()}
          >
            {isLoading && <Spinner className="w-4 h-4 absolute fill-white" />}
            <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
              Complete
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const CareGoalsPage = () => {
  const { data: careGoals, isLoading } = useSelector(
    (state: RootState) => state.careGoals
  )

  const searchParams = useSearchParams()
  const sfVisitId = searchParams.get('sfvisit')

  const [selectedData, setSelectedData] = useState<CareGoals>()
  const [toggleMoreButton, setToggleMoreButton] = useState(false)
  const [editCareGoalOpen, setEditCareGoalOpen] = useState(false)
  const [goalPrioritiesOpen, setGoalPrioritiesOpen] = useState(false)
  const [activeGoals, setActiveGoals] = useState<
    Array<{ id: string; description: string; clinicalPriority: string }>
  >([])
  const [action, setAction] = useState<
    'edit' | 'activate' | 'complete' | 'delay'
  >()
  const { getCareGoals } = useCareGoals()

  useEffect(() => {
    if (careGoals && careGoals.length > 0) {
      setSelectedData(careGoals[0])
      const activeGoalsList = careGoals
        .filter((item: any) => item.status === 'Active')
        .map((item: any) => ({
          id: item.id,
          description: item.description,
          clinicalPriority: item.clinicalPriority,
        }))
      setActiveGoals(activeGoalsList)
    }
  }, [careGoals])

  useEffect(() => {
    if (action) {
      setEditCareGoalOpen(true)
    }
  }, [action])

  const handleSelectAction = (act: string) => {
    if (action == act) {
      setEditCareGoalOpen(true)
    } else {
      setAction(act as 'edit' | 'activate' | 'complete' | 'delay')
    }
  }

  const handleGoalsPriorities = () => {
    setGoalPrioritiesOpen(true)
  }
  if (careGoals?.length === 0 && !isLoading) {
    return (
      <div className="px-6 w-full">
        <div className="max-w-[1440px] flex-1 flex gap-4 mx-auto w-full items-start">
          <Card className="shadow-none border-none px-6 py-4 w-full mt-6">
            <CardContent
              title=""
              className="h-full shadow-none flex flex-col gap-4 p-0"
            >
              <div className="flex flex-col gap-2 py-6 items-center">
                <FontAwesomeIcon
                  icon={faFileCircleInfo}
                  className="text-meduim-warm-grey w-8 h-8"
                />
                <span>No care goals found for this patient.</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="w-full">
        <div className="max-w-[1440px] h-[calc(100vh-150px)] overflow-scroll flex-1 flex-row-reverse flex gap-4 mx-auto w-full items-start">
          {/* left side content */}
          <div>
            <ScrollableNav
              isLoading={!careGoals || isLoading}
              data={careGoals}
              error={null}
              valueKey="id"
              title="Care Goals"
              onSelected={setSelectedData}
              valueLabel="description"
              showEditPriority={true}
              onEditPriority={handleGoalsPriorities}
              rightNavComponent={(item) => (
                <>
                  <Chip
                    variant={
                      item.status == 'Active'
                        ? 'success'
                        : item.status == 'Closed'
                          ? 'info'
                          : item.status == 'Delayed'
                            ? 'surfaceWarning'
                            : 'default'
                    }
                  >
                    {item.status == 'Closed'
                      ? 'Completed'
                      : item.status || 'None'}
                  </Chip>
                  <Tags
                    variant="default"
                    className="tabular-nums w-8 min-w-[32px] items-center justify-center"
                  >
                    {item.clinicalPriority || 'N/A'}
                  </Tags>
                </>
              )} navKey="care-goal"
            />

            {sfVisitId && (
              <div className="sticky top-0">
                <GoalActionCard sfVisitId={sfVisitId} careGoals={careGoals} />
              </div>
            )}
          </div>

          <Drawer
            direction="right"
            open={goalPrioritiesOpen}
            onOpenChange={setGoalPrioritiesOpen}
            dismissible={false}
          >
            <DrawerContent className="w-[700px] h-full rounded-none">
              <div className="overflow-auto h-full w-full">
                <DrawerHeader className="px-4 py-[14px] bg-surface-tertiary">
                  <DrawerTitle>
                    <div className="flex justify-between items-center">
                      <div className="text-[14px] font-semibold leading-5">
                        Edit priority
                      </div>
                    </div>
                  </DrawerTitle>
                </DrawerHeader>
                <ReorderGoalPriorities
                  goals={activeGoals}
                  onCancel={() => setGoalPrioritiesOpen(false)}
                />
              </div>
            </DrawerContent>
          </Drawer>
          <Drawer
            direction="right"
            open={editCareGoalOpen}
            onOpenChange={setEditCareGoalOpen}
            dismissible={false}
          >
            <EditCareGoals
              key={`edit-care-goal-2`}
              data={selectedData}
              careGoals={careGoals}
              action={action}
              onUpdated={() => {
                setEditCareGoalOpen(false)
                getCareGoals()
              }}
              onCancel={() => setEditCareGoalOpen(false)}
              asChild
              title={ACTION_TITLE_MAP[action as keyof typeof ACTION_TITLE_MAP]}
            />
          </Drawer>
          <div className="flex-1 h-[calc(100vh-150px)]  overflow-y-auto scroll-hide flex flex-col max-h-full">
            {!selectedData || isLoading ? (
              <Card className="shadow-none border-none px-6 py-4">
                <CardContent
                  title=""
                  className="h-full shadow-none flex flex-col gap-4 p-0"
                >
                  <div className="h-[300px] w-full flex items-center justify-center">
                    <Spinner className="w-10 h-10 fill-neutral-dark" />
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="shadow-none border-none px-6 py-4">
                <CardContent className="h-full shadow-none flex flex-col gap-4 p-0">
                  <div className="flex justify-between items-center min-h-[32px]">
                    <h2 className="text-heading-md font-semibold text-neutral-dark">
                      {selectedData?.description}
                    </h2>
                    <div className="flex gap-3">
                      {selectedData?.status == 'Delayed' && (
                        <Button
                          variant="primary"
                          onClick={() => handleSelectAction('activate')}
                        >
                          Edit
                        </Button>
                      )}
                      {selectedData?.status == 'Active' && (
                        <CompleteCareGoals
                          data={selectedData}
                          onUpdated={() => getCareGoals()}
                        />
                      )}
                      {selectedData?.status == 'Closed' ? (
                        <span>
                          Goal completed on{' '}
                          {selectedData?.completionDate
                            ? format(selectedData?.completionDate, 'MM/dd/yyyy')
                            : 'N/A'}
                        </span>
                      ) : (
                        <DropdownMenu
                          modal={false}
                          open={toggleMoreButton}
                          onOpenChange={setToggleMoreButton}
                        >
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-8 h-8 ">
                              <FontAwesomeIcon
                                icon={faEllipsis}
                                className={'w-3 h-3'}
                              />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onSelect={(e) => handleSelectAction('edit')}
                              className="text-neutral-dark cursor-pointer h-8"
                            >
                              Edit goal
                            </DropdownMenuItem>
                            {selectedData?.status == 'Active' && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-neutral-dark cursor-pointer h-8"
                                  onSelect={(e) => handleSelectAction('delay')}
                                >
                                  Move to delay
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                  <hr />
                  <div className="flex flex-col py-3 gap-6">
                    <div className="flex items-start justify-start">
                      <div className="flex-1 flex flex-col gap-2">
                        <h3 className="text-heading-md font-semibold text-neutral-dark">
                          Target completion date
                        </h3>
                        <span className="text-neutral-secondary text-base">
                          {selectedData && selectedData.targetCompletionDate
                            ? toUSDateFormat(selectedData?.targetCompletionDate)
                            : 'Not set'}
                        </span>
                      </div>
                      <div className="flex-1 flex flex-col gap-2">
                        <h3 className="text-heading-md font-semibold text-neutral-dark">
                          Clinical priority
                        </h3>
                        <span className="text-neutral-secondary text-base">
                          {selectedData && selectedData.clinicalPriority
                            ? selectedData.clinicalPriority?.toFixed(0)
                            : 'Not set'}
                        </span>
                      </div>
                      <div className="flex-1 flex flex-col gap-2">
                        <h3 className="text-heading-md font-semibold text-neutral-dark">
                          Status
                        </h3>
                        <span className="text-neutral-secondary text-base">
                          {selectedData && selectedData.status ? (
                            <Chip
                              variant={
                                selectedData.status == 'Active'
                                  ? 'success'
                                  : selectedData.status == 'Closed'
                                    ? 'success'
                                    : 'surfaceWarning'
                              }
                            >
                              {selectedData.status == 'Closed'
                                ? 'Completed'
                                : selectedData.status}
                            </Chip>
                          ) : (
                            'Not set'
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 mb-2">
                      <h3 className="text-heading-md text-neutral-dark font-semibold">
                        Expected outcome
                      </h3>
                      <span className="text-neutral-secondary text-base">
                        {selectedData?.expectedOutcome}
                      </span>
                    </div>
                    <GoalDetail
                      data={selectedData}
                      refresh={getCareGoals}
                      onUpdated={() => {
                        setEditCareGoalOpen(false)
                        getCareGoals()
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default CareGoalsPage
