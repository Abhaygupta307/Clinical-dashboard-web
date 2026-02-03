import { BiometricFieldsInterface } from '@/types/biometric-results-fields'
// @monogram/ui import removed
import { useMemo } from 'react'
import { useImportHPIDraft } from './draft-context'

export const SelectedVitalBadge = () => {
  const importHPI = useImportHPIDraft()

  return (
    <Chip variant="info">
      {importHPI.selectedVitalRecords.length} records selected
    </Chip>
  )
}

interface Props {
  fields: BiometricFieldsInterface[]
}
export const SelectedLabBadge = ({ fields }: Props) => {
  const importHPI = useImportHPIDraft()

  const selected = useMemo(() => {
    const s = importHPI.selectedLabRecords.filter((i) => {
      return fields.some((f) => f.key in i.values && f.key !== 'CreatedDate')
    })
    return s.length
  }, [importHPI.selectedLabRecords, importHPI.selectedVitalRecords])

  return <Chip variant="info">{selected} records selected</Chip>
}

