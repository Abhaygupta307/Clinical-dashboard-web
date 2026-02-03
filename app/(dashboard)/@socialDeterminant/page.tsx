'use client'
import { socialDeterminantColumn } from '@/components/social-determinants/column'
// GeneralDataTable and CardContainer removed - custom components needed
import useFetch from '@/hooks/useFetch'
import { PatientContext } from '@/providers/patient-provider'
import { SocialDeterminant } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useContext, useEffect } from 'react'

function ClinicalInterventionPage() {
  const { sfPatientId } = useContext(PatientContext)
  const { data, error, isLoading, refresh } = useFetch<SocialDeterminant[]>(
    '/api/social-determinant?patientId=' + sfPatientId,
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
    <CardContainer
      id="social-determinant"
      title="Social Determinants of Health"
    >
      <div className="flex flex-col gap-2">
        {data && data.length > 0 ? (
          <div className="flex flex-col gap-2">
            <div className="w-full border text-card-foreground rounded-[4px] overflow-auto">
              <GeneralDataTable
                columns={socialDeterminantColumn(sfPatientId)}
                isLoadingData={isLoading}
                loadingType="skeleton"
                data={data || []}
                stickyRightColumn={1}
                stickyRightSpaces={[1, 12]}
              />
            </div>
            <span className="text-neutral-secondary  font-normal text-[12px]">
              Showing all {data?.length} records.
            </span>
          </div>
        ) : (
          <div className="mt-8">
            <div className="flex flex-col gap-2 py-6 items-center">
              <FontAwesomeIcon
                icon={faFileCircleInfo}
                className="text-meduim-warm-grey w-8 h-8"
              />
              <span>No social determinant found.</span>
            </div>
          </div>
        )}
      </div>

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
