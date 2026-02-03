import { cn } from '@/libs/utils'
import { faCircleExclamation } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import React from 'react'
import ImportMedication from './import-medication'
import ImportMedicationRestrictionDialog from '@/components/medication-management/import-medication-restriction-dialog'

export const rightNav = [
  { id: 'active-medications', name: 'Active medications' },
  { id: 'pharmacy-claim-medications', name: 'Pharmacy claim medications' },
  { id: 'athena-medications', name: 'Athena medications' },
]
interface RightSectionProps {
  countToImport: number
  countToReconcile: number
  isLoading: boolean
  onImport: () => void
  lastUpdated?: string
  lastUpdatedBy?: string
  incompatibleMedCount?: number
  missingRequiredFieldsCount?: number
}
const RightSection = ({
  incompatibleMedCount = 0,
  missingRequiredFieldsCount = 0,
  countToImport,
  countToReconcile,
  isLoading,
  onImport,
  lastUpdated,
  lastUpdatedBy,
}: RightSectionProps) => {
  const [currentSection, setCurrentSection] = React.useState('')
  return (
    <>
      <div className="h-max bg-white rounded-[8px] max-h-[calc(100vh-194px)] overflow-y-hidden">
        <h3 className="text-heading-sm text-neutral-secondary px-3 pt-3">
          On this page
        </h3>
        <div className="flex gap-2 flex-col py-3 px-[10px] h-max max-h-[calc(100vh-226px)] overflow-y-auto">
          {rightNav.map((item, idx) => (
            <a
              key={item.id + idx}
              href={`#${item.id}`}
              className={cn([
                'left-nav',
                currentSection == item.id && 'bg-surface-hover',
              ])}
              onClick={() => setCurrentSection(item.id)}
            >
              {item.name}
            </a>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-[8px]">
        <div className="p-4 flex flex-col gap-2 h-max bg-white rounded-[8px] max-h-[calc(100vh-194px)] overflow-y-hidden">
          <div className="flex gap-2 items-center">
            <h3 className="text-neutral-dark font-normal">
              Complete Medication Reconciliation
            </h3>
            <Chip variant="default">{countToImport || '-'}</Chip>
          </div>
          <ImportMedication
            isLoading={isLoading}
            onSubmit={onImport}
            triggerDisabled={
              countToReconcile > 0 ||
              incompatibleMedCount > 0 ||
              missingRequiredFieldsCount > 0
            }
          />
          {countToReconcile == 0 && countToImport == 0 && (
            <span className="flex gap-2 mt-2 items-center text-neutral-secondary text-xs">
              <FontAwesomeIcon icon={faCircleExclamation} className="w-3 h-3" />
              No pending import
            </span>
          )}
          {countToImport > 0 &&
            countToReconcile == 0 &&
            incompatibleMedCount == 0 &&
            missingRequiredFieldsCount == 0 && (
              <CardBanner
                containerClassName="mt-2"
                variant="info"
                style="simple"
                description="Reconciliation is complete. Please save and import data to prevent data loss."
              />
            )}

          {countToReconcile > 0 && (
            <CardBanner
              containerClassName="mt-2"
              variant="warning"
              style="simple"
              description={`${countToReconcile} more records pending to update. Records will not be saved in Salesforce until everything is reconciled.`}
            />
          )}
          <div className="flex flex-col gap-2">
            <span className="flex gap-2 mt-2 items-center text-neutral-secondary text-xs">
              <FontAwesomeIcon icon={faCircleExclamation} className="w-3 h-3" />
              Last import done on {lastUpdated} by {lastUpdatedBy}
            </span>
            {/* {(!!incompatibleMedCount ||
              !!countToReconcile ||
              !!missingRequiredFieldsCount) && ( */}
            <ImportMedicationRestrictionDialog
              isIncompatibleMedPresent={incompatibleMedCount > 0}
              isMissingRequiredFieldsPresent={
                missingRequiredFieldsCount > 0 || countToReconcile > 0
              }
            />
            {/* )} */}
          </div>
        </div>
      </div>
    </>
  )
}

export default RightSection

