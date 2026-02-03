'use client'
// @monogram/ui import removed
import { CompletedHealthEncounters } from '@/types/data'
import { useEffect } from 'react'
import ComponentError from '../error/component-error'
import { completedhealthencounterscolumn } from './completedhealthencounters-column'
function CompletedHealthEncountersContent({
  data,
  isLoading,
  error,
  refresh,
}: {
  data: CompletedHealthEncounters[] | null
  isLoading: boolean
  error: any
  refresh: () => void
}) {
  const CompletedHealthEncountersData: CompletedHealthEncounters[] = data
    ? data
    : []

  useEffect(() => {
    refresh()
  }, [])

  const getColumn = () => {
    return completedhealthencounterscolumn
  }
  if (isLoading)
    return (
      <div className="flex flex-col gap-4 text-dark-green">
        <div className="min-h-[300px] rounded-sm animate-pulse bg-light-warm-grey dark:bg-gray-700 w-full"></div>
      </div>
    )
  if (error) return <ComponentError onRefresh={refresh} />
  return (
    <div className="flex flex-col gap-2">
      <div className="w-full border text-card-foreground rounded-[4px] overflow-auto">
        <GeneralDataTable
          columns={getColumn()}
          data={CompletedHealthEncountersData || []}
          defaultSort={[{ id: 'date', desc: true }]}
          className="max-h-[300px]"
          isLoadingData={isLoading}
          loadingType="skeleton"
        />
      </div>
      <div>
        <div className="w-full">
          <span className="text-neutral-secondary  text-[11px]">
            Showing all records for last 12 months.
          </span>
        </div>
      </div>
    </div>
  )
}
export default CompletedHealthEncountersContent

