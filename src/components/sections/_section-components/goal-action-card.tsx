import { helpTextSteps } from '@/statics/constants'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import { cn } from '@/libs/utils'
import { CareGoals } from '@/types/data'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { SkeletonCard } from './skeleton-card'
import WorkstepAction from './workplan-step-action'
import { usePageNavigation } from '@/hooks/usePageNavigation'

interface ChecklistItem {
  id: string
  name: string
  slug: string
  status: string
}

interface GoalActionCardProps {
  sfVisitId?: string
  careGoals: CareGoals[]
}

export const GoalActionCard = (props: GoalActionCardProps) => {
  const helpTexts = helpTextSteps()['prioritize-care-goals']
  const [showMore, setShowMore] = useState(false)

  const checklist = useQuery<{
    workPlanId: string
    isCompleted: boolean
    checklist: { id: string; name: string; slug: string; status: string }[]
    appointment: any
  }>({
    queryKey: ['visit-guide', props.sfVisitId],
    queryFn: async () => {
      const res = await fetch(
        `/api/workplan/checklist?visitId=${props.sfVisitId}`
      )
      if (!res.ok) {
        throw new Error('Failed to fetch visit guide data')
      }
      return res.json()
    },
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    enabled: false,
  })

  const { toast } = useToast()
  const [task, setTask] = useState<ChecklistItem | null>(null)
  const [redirecting, setRedirecting] = useState(false)
  const { page, navigateTo } = usePageNavigation()
  useEffect(() => {
    if (checklist.data && checklist.data.checklist) {
      const foundTask = checklist.data.checklist.find(
        (item) =>
          item.slug.includes('prioritize-care-goal') ||
          item.slug.includes('review-care-goal') ||
          item.slug.includes('complete-care-goal')
      )
      setTask(foundTask || null)
    }
  }, [checklist.data])

  useEffect(() => {
    if (props.sfVisitId) {
      checklist.refetch()
    }
  }, [props.sfVisitId])

  const hasTreeOrMoreActiveGoals = useMemo(() => {
    if (!props.careGoals || props.careGoals.length === 0) return false
    const activeItems = props.careGoals.filter(
      (item) => item.status === 'Active'
    )
    return activeItems.length >= 3
  }, [props.careGoals])

  const handleUpdateStatus = (status: string) => {
    setTask((prev) => {
      if (!prev) return null

      return {
        ...prev,
        status: status,
      }
    })
    if (page === 'care-goals') {
      setRedirecting(true)
      setTimeout(() => {
        navigateTo('/new/visit-guide')
        setRedirecting(false)
      }, 3000)
    }
  }

  if (checklist.isFetching) {
    return <SkeletonCard />
  }

  if (!task) {
    return null
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-white w-full border-0 shadow-none text-dark-green max-w-[350px] rounded-lg">
        <CardContent className="flex flex-col gap-1 p-0">
          <div className="p-6 w-full pb-0">
            <div className="flex justify-between items-center mb-4">
              <h3>{task.name}</h3>
              <Chip
                variant={
                  task.status != 'Completed'
                    ? task.status == 'Not Complete'
                      ? 'info'
                      : 'warning'
                    : 'success'
                }
              >
                {task.status != 'Completed'
                  ? task.status == 'Not Complete'
                    ? 'Skipped'
                    : 'Pending'
                  : 'Done'}
              </Chip>
            </div>

            {helpTexts && (
              <div className="text-neutral-secondary font-normal relative">
                <h4 className="mb-3 text-base">Tips to complete this step.</h4>
                <ul
                  className={cn([
                    'list-disc list-inside ml-2 text-base absolute w-full transition-opacity opacity-100 delay-75',
                    showMore && 'opacity-0',
                    helpTexts.length <= 1 && 'hidden',
                  ])}
                >
                  <li
                    className={cn([
                      'text-base leading-[22.5px] -indent-5 pl-5 truncate',
                    ])}
                  >
                    <span>{helpTexts[0]}...</span>
                  </li>
                </ul>
                <ul
                  className={cn([
                    'list-disc list-inside ml-2  grid grid-rows-[0fr] text-base transition-all opacity-0 duration-300',
                    showMore || helpTexts.length <= 1
                      ? 'grid-rows-[1fr] opacity-100'
                      : '',
                  ])}
                >
                  <div className="overflow-hidden flex flex-col gap-2">
                    {helpTexts.map((step, index) => (
                      <li
                        key={index}
                        className={cn([
                          'text-base text-neutral-secondary font-normal leading-[22.5px] -indent-5 pl-5',
                        ])}
                      >
                        <span>
                          {step}
                          {helpTexts.length > 1 && !showMore ? '...' : ''}
                        </span>
                      </li>
                    ))}
                  </div>
                </ul>
                {helpTexts.length > 1 && (
                  <Button
                    variant={'link'}
                    className={cn([
                      'mt-5 hover:!bg-transparent dark:hover:!bg-transparent',
                      showMore && 'mt-0',
                    ])}
                    onClick={() => setShowMore(!showMore)}
                  >
                    {showMore ? 'Show less' : 'Show more'}
                  </Button>
                )}
              </div>
            )}
          </div>
          <div className="flex gap-4 items-center px-6 py-4 border-t border-solid border-border-secondary">
            <WorkstepAction
              task={task}
              onUpdated={handleUpdateStatus}
              actionLabel="Proceed"
              isWorkplanCompleted={checklist.data?.isCompleted}
              completeActionComponent={(updateStatus, isLoading) => (
                <Button
                  variant="outline"
                  className="rounded-[8px] px-[12px] py-[6px]"
                  disabled={isLoading}
                  onClick={() => {
                    if (!hasTreeOrMoreActiveGoals) {
                      toast({
                        description: 'Please mark at least 3 goals as Active',
                        variant: 'destructive',
                        className:
                          'flex justify-start items-start p-4 space-x-2',
                        duration: 3000,
                      })
                      return
                    }

                    toast({
                      description: 'Submission Successful',
                      variant: 'success',
                      className: 'flex justify-start items-start p-4 space-x-2',
                      duration: 3000,
                    })

                    updateStatus('Completed')
                  }}
                >
                  {isLoading && <Spinner className="w-4 h-4" />}
                  Mark as Done
                </Button>
              )}
            />
          </div>
        </CardContent>
      </Card>
      {redirecting && (
        <span className="flex gap-2 text-neutral-dark items-center">
          <Spinner className="w-3 h-3 fill-neutral-dark" color="black" />
          Redirecting back to visit navigator
        </span>
      )}
    </div>
  )
}

