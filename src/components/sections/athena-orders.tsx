'use client'
import { athenaOrdersColumn } from '@/components/athena-orders/column'
import useFetch from '@/hooks/useFetch'
import { RootState } from '@/redux/store'
import { AthenaOrders } from '@/types/data'
// import { faFileCircleInfo } from '@fortawesome/pro-light-svg-icons'
// @monogram/ui import removed
import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)
function AthenaOrdersPage() {
  const sfPatientId = useSelector((state: RootState) => state.patient.id)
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

  return (
    <CardContainer title="Athena Orders" className="relative">
      <div className="absolute -top-10" id="athenaOrders"></div>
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

