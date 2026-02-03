import { Accordion } from '@/components/ui/accordion'
import MedicationItem from './medication-item'
import { MedicationStatement } from '@/types/data'
import { FC, useState } from 'react'

interface MedicationListProps {
  medications: MedicationStatement[]
  onItemEdit: (_medication: MedicationStatement) => void
  onItemMove?: (_medication: MedicationStatement, status: string) => void
  isLoading?: boolean
}
const MedicationList: FC<MedicationListProps> = ({
  medications,
  onItemEdit,
  onItemMove,
  isLoading,
}) => {
  const [value, setValue] = useState<string | undefined>(undefined)
  return (
    <Accordion
      type="single"
      collapsible
      className="gap-3 flex flex-col border-none"
      onValueChange={setValue}
    >
      {medications.map((medication, idx) => (
        <MedicationItem
          onMove={(status) => {
            if (onItemMove) {
              onItemMove(medication, status)
            }
          }}
          isLoading={isLoading}
          index={idx}
          value={value}
          key={
            medication.id ||
            medication.entryId ||
            `newmed-${idx}` +
              (medication.medicationRequest?.customMedicationId || '')
          }
          medication={medication}
          onEdit={onItemEdit}
        />
      ))}
    </Accordion>
  )
}

export default MedicationList

