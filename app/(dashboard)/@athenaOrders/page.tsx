'use client'
import { GeneralDataTable, CardContainer } from '@monogram/ui'
import useFetch from '@/hooks/useFetch'
import { AthenaOrders } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
import { athenaOrdersColumn } from '@/components/athena-orders/column'
import { PatientContext } from '@/providers/patient-provider'
import { useContext, useEffect } from 'react'
import dynamic from 'next/dynamic'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
function AthenaOrdersPage() {
  const { sfPatientId } = useContext(PatientContext)
  const { data, error, isLoading, refresh } = useFetch<AthenaOrders[]>(
    `/api/athena-orders?patientId=${sfPatientId}`,
    'json',
    false
  )

  useEffect(() => {
    if (sfPatientId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfPatientId])

  if (isLoading) {
    return (
      <div className="min-h-[300px] animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
    )
  }

  if (error) throw new Error('error fetch athena orders')

  return (
    <CardContainer id="athenaOrders" title="Athena Orders">
      {data && data.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="w-full border text-card-foreground rounded-[4px] ">
            <GeneralDataTable
              columns={athenaOrdersColumn}
              isLoadingData={isLoading}
              loadingType="skeleton"
              data={data || []}
              defaultSort={[{ id: 'status', desc: false }]}
              stickyRightColumn={1}
              stickyRightSpaces={[1, 12]}
            />
          </div>
          <span className="text-neutral-secondary text-[11px]">
            Showing all {data.length} records.
          </span>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex flex-col gap-2 py-6 items-center">
            <FontAwesomeIcon
              icon={faFileCircleInfo}
              className="text-meduim-warm-grey w-8 h-8"
            />
            <span>No athena orders found.</span>
          </div>
        </div>
      )}
    </CardContainer>
  )
}

export default AthenaOrdersPage
