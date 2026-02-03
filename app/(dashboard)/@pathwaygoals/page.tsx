'use client'
import React from 'react'
// HintComponent and useToast removed - not in RadixUI
import { pathwaygaolscolumn } from '@/components/pathwaygoals-content/pathwaygoals-column'
// GeneralDataTable and CardContainer removed - custom components needed
import useFetch from '@/hooks/useFetch'
import { PatientContext } from '@/providers/patient-provider'
import { PathwayGoals } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
// import { faArrowsRotate } from '@fortawesome/pro-regular-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useContext, useEffect, useState } from 'react'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { cn } from '@/libs/utils'

const tabs = ['Open', 'Completed', 'Delayed', 'Undefined']

interface PathWayGoalsPageProps {
  showTitle?: boolean
  showTablist?: boolean
  onMarkAsDone: (fn: () => void) => void
  onUpdate?: (status: string) => void
  setOpen: (open: boolean) => void
}

function PathWayGoalsPage({
  showTitle = true,
  showTablist,
  onMarkAsDone,
  onUpdate,
  setOpen,
}: PathWayGoalsPageProps) {
  const { sfPatientId } = useContext(PatientContext)
  const [selectedTab, setSelectedTab] = useState(tabs[0])
  const { data, error, isLoading, refresh } = useFetch<PathwayGoals[]>(
    '/api/pathway-goals?patientId=' + sfPatientId,
    'json',
    false
  )
  const { toast } = useToast()
  const pathwayGaolsData: PathwayGoals[] = data ? data : []

  const filteredData = pathwayGaolsData.filter((goal) =>
    selectedTab === 'Open'
      ? goal.status === 'Active'
      : selectedTab === 'Completed'
      ? goal.status === 'Closed'
      : selectedTab === 'Delayed'
      ? goal.status === 'Delayed'
      : goal.status == null || goal.status === ''
  )
  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  const handleMarkAsDone = () => {
    if (!data) return
    const activeItems = data.filter((item) => item.status === 'Active')
    const isThreeOrMore = activeItems.length >= 3
    if (isThreeOrMore) {
      toast({
        description: 'Submission Successful',
        variant: 'success',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
      if (onUpdate) {
        setTimeout(() => {
          onUpdate('Completed')
        }, 1500)
        setOpen(false)
      }
    } else {
      toast({
        description: 'Please mark at least 3 goals as Active',
        variant: 'destructive',
        className: 'flex justify-start items-start p-4 space-x-2',
        duration: 3000,
      })
    }
    return isThreeOrMore
  }
  useEffect(() => {
    if (onMarkAsDone) {
      onMarkAsDone(handleMarkAsDone)
    }
  }, [onMarkAsDone, data, toast])

  const SyncCareGoalsData = () => {
    if (sfPatientId) {
      refresh()
    }
  }

  if (error) throw new Error('error fetch path way goals')

  if (isLoading || !data) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  return (
    <CardContainer
      id="pathway-goals"
      title={showTitle ? 'Goals' : ''}
      className={cn(['hovering-scroll', !showTitle && 'p-0'])}
    >
      <div className="w-full border text-card-foreground shadow-sm rounded-[4px] overflow-hidden">
        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="rounded-none overflow-hidden"
        >
          {showTablist ? (
            <TabsList className="flex w-full bg-white shadow-none border-b border-light-slate border-solid justify px-0-start m-0 p-0">
              {tabs.map((tab, index) => (
                <TabsTrigger
                  key={index}
                  className={cn([
                    'border-b-2 border-solid h-full shadow-none rounded-[0px] text-base text-neutral-secondary active:text-dark-green py-3',
                  ])}
                  value={tab}
                >
                  {tab}
                </TabsTrigger>
              ))}
              <Button
                variant="tertiary"
                className="max-w-max ml-auto mr-4 text-neutral-secondary p-[6px] min-w-[32px] border-light-slate hover:bg-light-mint hover:border-mint"
                onClick={SyncCareGoalsData}
              >
                <FontAwesomeIcon
                  icon={faArrowsRotate}
                  className="w-3 h-3 text-neutral-secondary"
                />
              </Button>
            </TabsList>
          ) : (
            <ResponsiveTablist tabs={tabs} onSelectedTab={setSelectedTab} />
          )}

          <TabsContent
            value={selectedTab}
            className="flex flex-col m-0 p-0 gap-[8px]"
          >
            <div className="p-4">
              {filteredData.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="w-full border text-card-foreground rounded-[4px] overflow-auto">
                    <GeneralDataTable
                      columns={pathwaygaolscolumn(sfPatientId)}
                      className="max-h-[370px]"
                      isLoadingData={isLoading}
                      loadingType="skeleton"
                      data={filteredData || []}
                      defaultSort={[{ id: 'clinicalPriority', desc: false }]}
                      manualSorting={false}
                      stickyRightColumn={1}
                      stickyRightSpaces={[1, 12]}
                    />
                  </div>

                  <div className="pt-2">
                    {filteredData.length > 0 && (
                      <span className="text-neutral-secondary text-[11px]">
                        Showing all {filteredData.length} records.
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-8">
                  <div className="flex flex-col gap-2 py-6 items-center">
                    <FontAwesomeIcon
                      icon={faFileCircleInfo}
                      className="text-meduim-warm-grey w-8 h-8"
                    />

                    <span>{`No ${selectedTab} Goals Found.`}</span>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      {selectedTab === 'Undefined' && (
        <HintComponent
          title="Items with statuses other than Open, Complete, or Delayed"
          className="pt-2"
        />
      )}
    </CardContainer>
  )
}

export default PathWayGoalsPage
