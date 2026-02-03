'use client'
import useFetch from '@/hooks/useFetch'
import { PatientContext } from '@/providers/patient-provider'
import { IViewAllAssessments } from '@/types/data'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
// Spinner and useToast removed - using native implementations
import axios from 'axios'
import React, { useMemo, useState } from 'react'
import { GeneralDataTable } from '../table/general-data-table'
import { viewAllAssessmentsColumn } from '../viewAllAssessments/column'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
const VisitGuideTable = ({
  buttonText,
  onImportSuccess,
}: {
  buttonText: string
  onImportSuccess?: () => void
}) => {
  const { selectedData } = React.useContext(PatientContext)

  const athenaId = useSelector(
    (state: RootState) => state.patient.data?.athenaId
  )
  const encounterId = useSelector(
    (state: RootState) => state.patient.encounterId
  )
  const { toast } = useToast()
  const [open, setOpen] = useState<boolean>(false)
  const [assessmentsLoading, setAssessmentsLoading] = useState<boolean>(false)
  const { data, isLoading, refresh } = useFetch<IViewAllAssessments[]>(
    `/api/view-all-assessments`
  )
  const setImportAssessmentData = async (assessments: any[]) => {
    try {
      const response = await axios.post(
        '/api/import-assessments-data',
        assessments,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      )

      if (response.status === 200) {
        onImportSuccess?.()
        toast({
          description: 'Selected assessments imported successfully.',
          variant: 'success',
          className: 'flex justify-start items-center p-4 space-x-2',
          duration: 2000,
        })
      }
      return response.data
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Unknown Error'
      toast({
        description: 'Failed to import assessments',
        variant: 'destructive',
        className: 'flex justify-start items-center p-4 space-x-2',
        duration: 2000,
      })
      return Promise.reject(errorMessage)
    }
  }

  const handleImportClick = async () => {
    try {
      setAssessmentsLoading(true)
      if (!Array.isArray(selectedData) || selectedData.length === 0) {
        toast({
          description: 'Please select at least one assessment.',
          variant: 'destructive',
          className: 'flex justify-start items-center p-4 space-x-2',
          duration: 1500,
        })
        setAssessmentsLoading(false)
        return
      }
      const assessments = selectedData.map(
        (assessment: IViewAllAssessments) => ({
          athenaId,
          assessmentSfId: assessment.id,
          encounterId: encounterId,
          assessmentText: '',
        })
      )

      await setImportAssessmentData(assessments)
      setOpen(false)
    } catch (e: unknown) {
      console.error('Import failed:', e)
    } finally {
      setAssessmentsLoading(false)
    }
  }
  const renderView = useMemo(() => {
    return (
      <div className="flex items-center gap-4">
        <Drawer
          direction="right"
          modal
          open={open}
          onOpenChange={(isOpen: any) => {
            setOpen(isOpen)
            setAssessmentsLoading(false)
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
          <DrawerContent className="w-[700px]  h-full right-0 left-auto rounded-none ">
            <div className="overflow-auto h-full w-full">
              <DrawerHeader className="px-4 py-[14px] bg-surface-tertiary">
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
              <div className="w-full p-4 ">
                <div>
                  <div className="mb-4 text-[13px] font-normal text-black leading-5	">
                    Select the assessments you want to import
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="w-full text-card-foreground rounded-[4px] overflow-x-auto overflow-y-auto  scroll-area ">
                      <GeneralDataTable
                        columns={viewAllAssessmentsColumn}
                        className="max-h-[460px]"
                        isLoadingData={isLoading}
                        loadingType="skeleton"
                        data={isLoading ? [] : data || []}
                        defaultSort={[{ id: 'lastModifiedDate', desc: true }]}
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
                <div className="mt-4">
                  {' '}
                  <Button
                    variant={'secondary'}
                    size={'icon'}
                    className="leading-5 h-[32px] min-w-[64px] button button--secondary "
                    onClick={handleImportClick}
                    disabled={assessmentsLoading}
                  >
                    {assessmentsLoading && <Spinner className="w-4 h-4" />}
                    Import
                  </Button>
                </div>
              </div>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    )
  }, [open, assessmentsLoading, isLoading, selectedData, buttonText])
  return renderView
}

export default VisitGuideTable

