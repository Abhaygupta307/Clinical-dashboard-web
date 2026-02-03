'use client'
import { clinicalInterventionColumn } from '@/components/clinical-intervention/column'
import useFetch from '@/hooks/useFetch'
import { RootState } from '@/redux/store'
import { ClinicalIntervention } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { useEffect } from 'react'
import { useSelector } from 'react-redux'

function ClinicalInterventionPage() {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
  const { data, error, isLoading, refresh } = useFetch<ClinicalIntervention[]>(
    '/api/clinical-intervention?patientId=' + sfPatientId,
    'json',
    false
  )
  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  useEffect(() => {
    if (!isLoading && data !== undefined) {
      const shouldScroll = window.location.hash === '#clinical-intervention'
      if (shouldScroll) {
        setTimeout(() => {
          const element = document.getElementById('clinical-intervention')
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }, 100)
      }
    }
  }, [isLoading, data])
  if (isLoading || !data) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  return (
    <CardContainer
      title="Clinical Intervention"
      className="relative"
      id="clinical-intervention"
    >
      {data && data.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="w-full border text-card-foreground rounded-[4px] overflow-auto">
            <GeneralDataTable
              columns={clinicalInterventionColumn(sfPatientId!)}
              className="max-h-[300px]"
              isLoadingData={isLoading}
              loadingType="skeleton"
              data={data || []}
              defaultSort={[{ id: 'dueDate', desc: true }]}
              manualSorting={false}
              stickyRightColumn={1}
              stickyRightSpaces={[1, 12]}
            />
          </div>
          <div className="flex flex-col">
            <span className="text-neutral-secondary  text-[11px]">
              Showing all records for last 12 months.
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex flex-col gap-2 py-6 items-center">
            <FontAwesomeIcon
              icon={faFileCircleInfo}
              className="text-meduim-warm-grey w-8 h-8"
            />
            <span>No clinical intervention found.</span>
          </div>
        </div>
      )}
    </CardContainer>
  )
}

export default ClinicalInterventionPage

