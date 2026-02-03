'use client'
import ComponentError from '@/components/error/component-error'
import { columns } from '@/components/gaps-data-table/column'
import useFetch from '@/hooks/useFetch'
import { toPascalCase } from '@/libs/utils'
import { RootState } from '@/redux/store'
import { Gaps } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { CardContent } from '../ui/card'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Tabs,
  TabsContent,
} from '@/components/ui/tabs'
// CardContainer, GeneralDataTable, ResponsiveTablist removed - not in RadixUI
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'

const tabs = ['Open', 'In-progress', 'Completed']
export default function GapsToClose() {
  // const data = await getData()
  const [selectedTab, setSelectedTab] = useState(tabs[0])
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { data, isLoading, error, refresh } = useFetch<Gaps[]>(
    '/api/care-gaps',
    'json',
    false
  )

  useEffect(() => {
    if (sfPatientId) {
      refresh({
        patientId: sfPatientId,
        status: toPascalCase(selectedTab.replace('-', ' ')),
      })
    }
  }, [selectedTab, sfPatientId])

  if (!sfPatientId) {
    return (
      <div className="min-h-[300px] rounded-none animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  return (
    <CardContent title="Care Gaps" className="pt-[20px] pb-4 relative">
      <div className="absolute -top-10" id="gaps"></div>
      <div className="w-full border text-card-foreground shadow-sm rounded-[4px] overflow-hidden">
        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="rounded-none overflow-hidden"
        >
          {/* <ResponsiveTablist
            tabs={tabs}
            onSelectedTab={setSelectedTab}
            className="!h-[53px] !border-b-2 !border-solid"
          /> */}
          <TabsContent
            value={selectedTab}
            className="flex flex-col m-0 p-0 gap-[8px]"
          >
            {data && data.length > 0 ? (
              <>
                <div className="p-4">
                  <div className="border rounded-[4px]">
                    <GeneralDataTable
                      columns={columns(sfPatientId, selectedTab)}
                      data={data}
                    />
                  </div>
                  <span className="text-neutral-secondary text-[11px] font-normal mt-2 w-full inline-block">
                    Showing results {data.length} of {data.length}
                  </span>
                </div>
              </>
            ) : isLoading ? (
              <div className="h-[200px] rounded-none animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
            ) : error && error.error.code == 500 ? (
              <ComponentError
                onRefresh={() =>
                  refresh({
                    patientId: sfPatientId,
                    status: toPascalCase(selectedTab.replace('-', ' ')),
                  })
                }
              />
            ) : (
              <div className="mt-8">
                <div className="flex flex-col gap-2 py-6 items-center">
                  {/* <FontAwesomeIcon
                    icon={faFileCircleInfo}
                    className="text-meduim-warm-grey w-8 h-8"
                  /> */}
                  <span>
                    No {selectedTab.toLowerCase()} care gaps data found.
                  </span>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </CardContent>
  )
}

