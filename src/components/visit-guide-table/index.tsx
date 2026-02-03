'use client'
import useFetch from '@/hooks/useFetch'
import { IViewAllAssessments } from '@/types/data'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import React, { useState } from 'react'
import { GeneralDataTable } from '../table/general-data-table'
import { viewAllAssessmentsColumn } from '../viewAllAssessments/column'
import ImportBiometric from '../import-biometric'
import {
  Provider as ImportHPIProvider,
  useImportHPI,
  useImportHPIActions,
} from '../import-biometric/context'
import { ImportButton } from '../import-biometric/import-button'
const Component = ({
  buttonText,
  openDrawer,
  setOpenDrawer,
}: {
  buttonText: string
  openDrawer: boolean
  setOpenDrawer: (open: boolean) => void
}) => {
  const importHPI = useImportHPI()
  const importHPIActions = useImportHPIActions()

  const { data, isLoading, refresh } = useFetch<IViewAllAssessments[]>(
    `/api/view-all-assessments`
  )

  const [selectedImportOption, setSelectedImportOption] = useState('')

  return (
    <div className="flex items-center gap-4">
      <Drawer
        direction="right"
        modal
        open={openDrawer}
        onOpenChange={(isOpen: any) => {
          if (isOpen == false && importHPI.loading) {
            return
          }

          if (isOpen) {
            setSelectedImportOption('auto')
            importHPIActions.reset()
          }

          setOpenDrawer(isOpen)
        }}
      >
        <DrawerTrigger asChild>
          <Button
            variant={buttonText === 'Import data' ? 'secondary' : 'outline'}
            onClick={() => {
              refresh()
            }}
            size={'icon'}
            className="self-start rounded-[8px] max-w-[70px] min-w-max px-[12px] py-[6px] !max-h-max min-h-max gap-4"
          >
            {buttonText}
          </Button>
        </DrawerTrigger>
        <DrawerContent className="w-[800px] max-w-[800px]  h-full right-0 left-auto rounded-none ">
          <div className="overflow-auto h-full w-full">
            <DrawerHeader className="px-4 py-[14px] bg-surface-tertiary sticky top-0 z-20">
              <DrawerTitle className="pb-0">
                <div className="flex justify-between item-center">
                  <div className="text-[14px] font-semibold leading-5">
                    Import data to Athena
                  </div>
                  <span>
                    {' '}
                    {/* <FontAwesomeIcon
                        icon={faClose}
                        className="w-[14px] h-[14px] cursor-pointer "
                        onClick={() => {
                          setOpen(false)
                        }}
                      /> */}
                  </span>
                </div>
              </DrawerTitle>
            </DrawerHeader>
            <div className="p-4">
              <div className="mb-4 text-[13px] font-normal text-neutral-secondary leading-5">
                Select an assessment(s) or Labs you want to import
              </div>
              <Tabs
                defaultValue="Assessment"
                className="border border-border-secondary"
              >
                <TabsList>
                  {['Assessment', 'Labs and vitals'].map((tab) => (
                    <TabsTrigger
                      key={tab}
                      value={tab}
                      className="text-neutral-secondary"
                    >
                      {tab}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value="Assessment">
                  <div className="w-full px-2 py-4">
                    <div>
                      <div className="flex flex-col gap-2">
                        <div className="w-full text-card-foreground rounded-[4px] overflow-x-auto overflow-y-auto  scroll-area ">
                          <GeneralDataTable
                            columns={viewAllAssessmentsColumn}
                            selectedRows={importHPIActions.getSelectedAssessmentObject()}
                            onRowSelectionChange={(rows) => {
                              const filtered = data?.filter(
                                (item) => rows[item.id]
                              )
                              importHPIActions.setSelectedAssessment(
                                filtered || []
                              )
                            }}
                            className="max-h-[460px]"
                            isLoadingData={isLoading}
                            loadingType="skeleton"
                            data={isLoading ? [] : data || []}
                            defaultSort={[
                              { id: 'lastModifiedDate', desc: true },
                            ]}
                            manualSorting={false}
                          />
                        </div>

                        <div className="flex flex-col">
                          <span className="text-neutral-secondary text-[11px] font-normal leading-4">
                            Showing all assessments of last 6 months{' '}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 space-x-2">
                      <ImportButton onCancel={() => setOpenDrawer(false)} />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="Labs and vitals">
                  <ImportBiometric
                    onCancel={() => {
                      setOpenDrawer(false)
                    }}
                    selectImportOption={setSelectedImportOption}
                    selectedImportOption={selectedImportOption}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

export const VisitGuideTable = ({ buttonText }: { buttonText: string }) => {
  const [openDrawer, setOpenDrawer] = useState<boolean>(false)

  return (
    <ImportHPIProvider onImportSuccess={() => setOpenDrawer(false)}>
      <Component
        buttonText={buttonText}
        openDrawer={openDrawer}
        setOpenDrawer={setOpenDrawer}
      />
    </ImportHPIProvider>
  )
}

export default VisitGuideTable

