'use client'
import React from 'react'
import { pathwaygaolscolumn } from '@/components/pathwaygoals-content/pathwaygoals-column'
import useFetch from '@/hooks/useFetch'
import { PathwayGoals } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
// import { faArrowsRotate } from '@fortawesome/pro-regular-svg-icons'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { cn } from '@/libs/utils'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'

const tabs = ['Open', 'Completed', 'Delayed']

interface PathWayGoalsPageProps {
  showTitle?: boolean
  showTablist?: boolean
  onMarkAsDone?: (fn: () => void) => void
  onUpdate?: (status: string) => void
  setOpen?: (open: boolean) => void
}

function PathWayGoalsPage({
  showTitle = true,
  showTablist,
  onMarkAsDone,
  onUpdate,
  setOpen,
}: PathWayGoalsPageProps) {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const [selectedTab, setSelectedTab] = useState(tabs[0])
  const { data, error, isLoading, refresh } = useFetch<PathwayGoals[]>(
    '/api/pathway-goals?patientId=' + sfPatientId,
    'json',
    false
  )
  const pathwayGaolsData: PathwayGoals[] = data ? data : []
  const filteredData = pathwayGaolsData.filter((goal) =>
    selectedTab === 'Open'
      ? goal.status === 'Active'
      : selectedTab === 'Completed'
      ? goal.status === 'Closed'
      : goal.status === 'Delayed'
  )

  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  const handleMarkAsDone = () => {
    if (!data) return
    const activeItems = data.filter((item) => item.status === 'Active')
    const isThreeOrMore = activeItems.length >= 3
    if (onUpdate) {
      setTimeout(() => {
        onUpdate('Completed')
      }, 1500)
      setOpen?.(false)
    }
    return isThreeOrMore
  }
  useEffect(() => {
    if (onMarkAsDone) {
      onMarkAsDone(handleMarkAsDone)
    }
  }, [onMarkAsDone, data])

  const SyncCareGoalsData = () => {
    if (sfPatientId) {
      refresh()
    }
  }

  if (isLoading || !data) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  return (
    <div
      className={cn(['hovering-scroll relative border rounded-[4px]', !showTitle && 'p-0'])}
    >
      <div className="absolute -top-10" id="pathway-goals"></div>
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
            </TabsList>
          )}

          <TabsContent
            value={selectedTab}
            className="flex flex-col m-0 p-0 gap-[8px]"
          >
            <div className="p-4">
              {filteredData.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="w-full border text-card-foreground rounded-[4px] overflow-auto">
                    {/* GeneralDataTable replaced with simple table display */}
                    <div className="max-h-[370px] overflow-auto">
                      {filteredData.map((item, idx) => (
                        <div key={idx} className="p-2 border-b">
                          {item.description}
                        </div>
                      ))}
                    </div>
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
    </div>
  )
}

export default PathWayGoalsPage

