'use client'
import ScrollableNav from '@/components/scrollable-nav'
import Tags from '@/components/ui/tags'
import { useCareGoals } from '@/hooks/useCareGoals'
import { useContainer } from '@/hooks/useContainer'
import { cn, getDaysAgo } from '@/libs/utils'
import { RootState } from '@/redux/store'
import { CareGoals } from '@/types/data'
// import {
//   faEllipsis,
//   faFileCircleInfo,
//   faPlus,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   Button,
//   Card,
//   CardContent,
//   Chip,
//   DialogClose,
//   DialogFooter,
//   DialogTitle,
//   DialogTrigger,
// } from '@/components/ui/dialog'
// Spinner and useToast removed
import { format, parse } from 'date-fns'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import AddCareGoals from './_section-components/add-care-goals'
import GoalDetail from './_section-components/goal-steps'
import PageTitle from './_section-components/page-title'
import ReorderGoalPriorities from './_section-components/reorder-goal-priorities'
import { PageHeader } from '../page-header'
import { useSiteState } from '@/providers/site-provider'

const Drawer = dynamic(() => import('@/components/ui/drawer').then((mod) => mod.Drawer), {
  ssr: false,
})
const DrawerContent = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerContent),
  { ssr: false }
)
const DrawerHeader = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerHeader),
  { ssr: false }
)
const DrawerTitle = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerTitle),
  { ssr: false }
)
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
const EditCareGoals = dynamic(
  () => import('./_section-components/edit-care-goals'),
  { ssr: false }
)
// Dialog components removed - Dialog not available in RadixUI imports
// Using Drawer as alternative modal component
const DialogContent = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerContent),
  { ssr: false }
)
const DialogHeader = dynamic(
  () => import('@/components/ui/drawer').then((mod) => mod.DrawerHeader),
  { ssr: false }
)

const GoalActionCard = dynamic(
  () =>
    import('./_section-components/goal-action-card').then(
      (mod) => mod.GoalActionCard
    ),
  { ssr: false }
)

const ACTION_TITLE_MAP = {
  edit: 'Edit care goal',
  complete: 'Complete care goal',
}

const CompleteCareGoals = ({
  data,
  onUpdated,
}: {
  data: CareGoals
  onUpdated: () => void
}) => {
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
          Mark Goal Complete
        </Button>
      </DialogTrigger>
      <DialogContent
        onInteractOutside={(e) => {
          e.preventDefault()
        }}
        className="p-0 overflow-hidden gap-0 w-[620px] max-w-[620px]"
      >
        <DialogTitle className="sr-only">Complete care goal</DialogTitle>
        <DialogHeader
          title="Approve care plan"
          className="py-3 px-4 m-0 bg-surface-tertiary border-b border-surface-border"
        >
          <span className="text-dark-green font-semibold">
            Complete care goal
          </span>
        </DialogHeader>
        <div className="p-4 flex flex-col gap-4">
          <span className="text-neutral-dark">
            You are about to complete the care goal. Do you want to proceed to
            complete?
          </span>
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
            disabled={isLoading}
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
  const containerRef = useRef<HTMLDivElement | null>(null)

  const searchParams = useSearchParams()
  const sfVisitId = searchParams.get('sfvisit')

  const { featureFlags } = useSiteState()

  const [selectedData, setSelectedData] = useState<CareGoals>()
  const [toggleMoreButton, setToggleMoreButton] = useState(false)
  const [editCareGoalOpen, setEditCareGoalOpen] = useState(false)
  const [addCareGoalOpen, setAddCareGoalOpen] = useState(false)
  const [goalPrioritiesOpen, setGoalPrioritiesOpen] = useState(false)
  const [createdGoalId, setCreatedGoalId] = useState<string | null>(null)
  const [activeGoals, setActiveGoals] = useState<
    Array<{ id: string; description: string; clinicalPriority: string }>
  >([])
  const [action, setAction] = useState<'edit' | 'complete'>()
  const { getCareGoals } = useCareGoals()
  const { handleScroll, isScrolled } = useContainer()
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
      setAction(act as 'edit' | 'complete')
    }
  }

  useEffect(() => {
    if (!!createdGoalId && !isLoading) {
      setTimeout(() => {
        const goal = careGoals?.find((item) => item.id === createdGoalId)
        if (goal) {
          setSelectedData(goal)
          setCreatedGoalId(null)
          setAction('edit')
          setEditCareGoalOpen(true)
        }
      }, 500)
    }
  }, [createdGoalId, isLoading])

  const handleGoalsPriorities = () => {
    setGoalPrioritiesOpen(true)
  }
  if ((!careGoals || careGoals?.length === 0) && !isLoading) {
    return (
      <div className="px-6 w-full">
        <Drawer
          direction="right"
          open={addCareGoalOpen}
          onOpenChange={setAddCareGoalOpen}
        >
          <AddCareGoals
            key={`add-care-goal-2`}
            open={addCareGoalOpen}
            careGoals={careGoals}
            onAdded={(id) => {
              window.location.hash = `#care-goal-${id}`
              setCreatedGoalId(id)
              setAddCareGoalOpen(false)
              getCareGoals()
            }}
            onCancel={() => setAddCareGoalOpen(false)}
            asChild
            title="Add goal"
          />
        </Drawer>
        <PageTitle
          title="Care Goals"
          actionComponent={
            <Button
              variant="outline"
              className="bg-white"
              onClick={() => setAddCareGoalOpen(true)}
            >
              Add goal
            </Button>
          }
        />
        <div className="max-w-[1440px] flex-1 flex gap-4 mx-auto w-full items-start">
          <Card className="shadow-none border-none px-6 py-4 w-full">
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

  const resetScroll = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  }

  return (
    <>
      <div
        className="max-w-[1440px] overflow-y-auto flex-1 flex-row-reverse flex gap-4 mx-auto w-full items-start"
        style={{
          height: 'calc(100vh - var(--patient-banner-height))',
        }}
      >
        {/* left side content */}

        <div className={cn(sfVisitId && 'h-full overflow-y-auto')}>
          <ScrollableNav
            isLoading={!careGoals || isLoading}
            data={careGoals}
            error={null}
            valueKey="id"
            title="Care Goals"
            onSelected={(item) => {
              setSelectedData(item)
              resetScroll()
            }}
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
            )}
            navKey="care-goal"
            isSticky={!sfVisitId}
          />
          {sfVisitId && (
            <GoalActionCard sfVisitId={sfVisitId} careGoals={careGoals} />
          )}
        </div>
        <Drawer
          direction="right"
          open={goalPrioritiesOpen}
          onOpenChange={setGoalPrioritiesOpen}
          dismissible={true}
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
                onUpdated={() => {
                  setGoalPrioritiesOpen(false)
                  getCareGoals()
                }}
              />
            </div>
          </DrawerContent>
        </Drawer>
        <Drawer
          direction="right"
          open={editCareGoalOpen}
          onOpenChange={setEditCareGoalOpen}
          dismissible={true}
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
        <Drawer
          direction="right"
          open={addCareGoalOpen}
          onOpenChange={setAddCareGoalOpen}
        >
          <AddCareGoals
            key={`add-care-goal-2`}
            careGoals={careGoals}
            open={addCareGoalOpen}
            onAdded={(id) => {
              window.location.hash = `#care-goal-${id}`
              setCreatedGoalId(id)
              setAddCareGoalOpen(false)
              getCareGoals()
            }}
            onCancel={() => setAddCareGoalOpen(false)}
            asChild
            title="Add goal"
          />
        </Drawer>
        <div
          className="flex-1 overflow-y-auto scroll-hide flex flex-col max-h-full"
          style={{
            height: 'calc(100vh - var(--patient-banner-height))',
          }}
        >
          <div
            ref={containerRef}
            onScroll={handleScroll}
            className="relative group flex flex-col overflow-y-scroll scroll-hide scroll-smooth"
            data-parent-scroll={isScrolled}
            style={{
              maxHeight: 'calc(100vh - var(--patient-banner-height))',
            }}
          >
            {featureFlags?.ENABLE_NEW_PAGE_HEADER ? (
              <PageHeader
                title="Care Goals"
                leftComponent={
                  <Button
                    variant="tertiary"
                    className="w-[32px]"
                    onClick={() => setAddCareGoalOpen(true)}
                  >
                    <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                  </Button>
                }
              />
            ) : (
              <PageTitle
                title="Care Goals"
                actionComponent={
                  <Button
                    variant="outline"
                    className="bg-white"
                    onClick={() => setAddCareGoalOpen(true)}
                  >
                    Add goal
                  </Button>
                }
              />
            )}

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
                      {(!selectedData?.status ||
                        selectedData?.status === 'Delayed') && (
                        <Button
                          variant="primary"
                          onClick={() => handleSelectAction('edit')}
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
                      ) : selectedData?.status === 'Active' ? (
                        <DropdownMenu
                          modal={false}
                          open={toggleMoreButton}
                          onOpenChange={setToggleMoreButton}
                        >
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-8 h-8">
                              <FontAwesomeIcon
                                icon={faEllipsis}
                                className={'w-4 h-4'}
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
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : null}
                    </div>
                  </div>
                  <hr />
                  <div className="flex flex-col py-3 gap-6">
                    <div className="flex flex-col gap-2 mb-2">
                      <h3 className="text-heading-md text-neutral-dark font-semibold">
                        Expected Outcome
                      </h3>
                      <span className="text-neutral-secondary text-base">
                        {selectedData?.expectedOutcome || '-'}
                      </span>
                    </div>
                    <div className="flex items-start justify-start">
                      <div className="flex-1 flex flex-col gap-2 pr-3">
                        <h3 className="text-heading-md font-semibold text-neutral-dark">
                          Target Completion Date
                        </h3>
                        <span className="text-neutral-secondary text-base">
                          {selectedData?.targetCompletionDate ? (
                            <>
                              {format(
                                parse(
                                  selectedData.targetCompletionDate,
                                  'yyyy-MM-dd',
                                  new Date()
                                ),
                                'MM/dd/yyyy'
                              )}
                              {selectedData.status === 'Active' &&
                                getDaysAgo(
                                  selectedData.targetCompletionDate
                                ) && (
                                  <span className="text-neutral-secondary">
                                    {' '}
                                    (
                                    {getDaysAgo(
                                      selectedData.targetCompletionDate
                                    )}
                                    )
                                  </span>
                                )}
                            </>
                          ) : (
                            'Not set'
                          )}
                        </span>
                      </div>

                      <div className="flex-1 flex flex-col gap-2 px-3">
                        <h3 className="text-heading-md font-semibold text-neutral-dark">
                          Clinical Priority
                        </h3>
                        <span className="text-neutral-secondary text-base">
                          {selectedData && selectedData.clinicalPriority
                            ? selectedData.clinicalPriority?.toFixed(0)
                            : 'Not set'}
                        </span>
                      </div>
                      <div className="flex-1 flex flex-col gap-2 pl-3">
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

