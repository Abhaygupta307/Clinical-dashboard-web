'use client'
import { clinicalInterventionColumn } from '@/components/clinical-intervention/column'
import { GeneralDataTable } from '@monogram/ui'
import useFetch from '@/hooks/useFetch'
import { PatientContext } from '@/providers/patient-provider'
import { ClinicalIntervention } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useContext, useEffect } from 'react'
import { CardContainer } from '@monogram/ui'

function ClinicalInterventionPage() {
  const { sfPatientId } = useContext(PatientContext)
  const { data, error, isLoading, refresh } = useFetch<ClinicalIntervention[]>(
    '/api/clinical-intervention?patientId=' + sfPatientId,
    'json',
    false
  )
  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  if (error) throw new Error('error fetch admission')

  if (isLoading || !data) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  return (
    <CardContainer id="clinical-intervention" title="Clinical Intervention">
      {data && data.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="w-full border text-card-foreground rounded-[4px] overflow-auto">
            <GeneralDataTable
              columns={clinicalInterventionColumn(sfPatientId)}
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

      {/* {data && data.length > 0 && (
        <div className="w-full mt-6 mb-4">
          <a
            target="_blank"
            href={sfUrl.clinicalIntervention(sfPatientId)}
            className="button button--secondary button--button"
          >
            Show more
          </a>
        </div>
      )} */}
    </CardContainer>
  )
}

export default ClinicalInterventionPage
