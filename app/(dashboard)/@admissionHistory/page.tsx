'use client'
import { admissionHistorycolumns } from '@/components/admissionHistory/column'
// import { GeneralDataTable } from '@monogram/ui'
// import { HintComponent, CardContainer } from '@monogram/ui'
import useFetch from '@/hooks/useFetch'
import { sfUrl } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
import { AdmissionHistoryItems } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { useContext } from 'react'
import dynamic from 'next/dynamic'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
function AdmissionHistoryPage() {
  const { sfPatientId, currentView } = useContext(PatientContext)
  const { data, isLoading } = useFetch<AdmissionHistoryItems[]>(
    '/api/admission-history'
  )
  if (isLoading) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  // if (error) throw new Error('error fetch admission')

  return (
    <CardContainer id="admission-history" title="Admission History">
      {data && data.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="w-full border text-card-foreground rounded-[4px] overflow-auto ">
            <GeneralDataTable
              columns={admissionHistorycolumns(sfPatientId)}
              isLoadingData={isLoading}
              loadingType="skeleton"
              data={data || []}
              defaultSort={[{ id: 'admissionDate', desc: true }]}
              manualSorting={false}
              stickyRightColumn={1}
              stickyRightSpaces={[1, 12]}
            />
          </div>
          {currentView == 'dashboard' ? (
            <span className="text-neutral-secondary  text-[11px]">
              Showing results of last 12 months.
            </span>
          ) : (
            <span className="text-neutral-secondary  text-[11px]">
              Showing all records for last 12 months.
            </span>
          )}
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex flex-col gap-2 py-6 items-center">
            <FontAwesomeIcon
              icon={faFileCircleInfo}
              className="text-meduim-warm-grey w-8 h-8"
            />
            <span>No admission history found.</span>
          </div>
        </div>
      )}

      <HintComponent
        title="Only considering inpatient and Emergency room."
        className="gap-1"
      />

      {currentView == 'dashboard' ? (
        <>
          {data && data.length > 0 && (
            <div className="w-full mt-4 ">
              <a
                target="_blank"
                href={sfUrl.admission(sfPatientId)}
                className="button button--secondary button--button"
              >
                Show more
              </a>
            </div>
          )}
        </>
      ) : null}
    </CardContainer>
  )
}

export default AdmissionHistoryPage
