'use client'
import { admissionHistorycolumns } from '@/components/admissionHistory/column'
import useFetch from '@/hooks/useFetch'
import { useUrls } from '@/hooks/useUrls'
import { PatientContext } from '@/providers/patient-provider'
import { RootState } from '@/redux/store'
import { AdmissionHistoryItems } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { ColumnDef } from '@tanstack/react-table'
import dynamic from 'next/dynamic'
import { useContext } from 'react'
import { useSelector } from 'react-redux'
import { Card , CardContent } from '@/components/ui/card'
// GeneralDataTable, HintComponent, CardContainer removed - using custom implementation
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
function AdmissionHistoryPage() {
  const { sfUrl } = useUrls()
  const { currentView } = useContext(PatientContext)
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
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
    <CardContent title="Admission History" className="relative">
      <div className="absolute -top-10" id="admission-history"></div>
      {data && data.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="w-full border text-card-foreground rounded-[4px] overflow-auto ">
            {/* <GeneralDataTable
              columns={
                admissionHistorycolumns(sfPatientId!) as ColumnDef<
                  unknown,
                  unknown
                >[]
              }
              isLoadingData={isLoading}
              loadingType="skeleton"
              data={data || []}
              defaultSort={[{ id: 'admissionDate', desc: true }]}
              manualSorting={false}
              stickyRightColumn={1}
              stickyRightSpaces={[1, 12]}
            /> */}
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
            {/* <FontAwesomeIcon
              icon={faFileCircleInfo}
              className="text-meduim-warm-grey w-8 h-8"
            /> */}
            <span>No admission history found.</span>
          </div>
        </div>
      )}

      {/* <HintComponent
        title="Only considering inpatient and Emergency room."
        className="gap-1"
      /> */}

      {currentView == 'dashboard' ? (
        <>
          {data && data.length > 0 && (
            <div className="w-full mt-4 ">
              <a
                target="_blank"
                href={sfUrl.admission(sfPatientId!)}
                className="button button--secondary button--button"
              >
                Show more
              </a>
            </div>
          )}
        </>
      ) : null}
    </CardContent>
  )
}

export default AdmissionHistoryPage

