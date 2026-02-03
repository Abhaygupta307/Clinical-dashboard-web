// @monogram/ui import removed
import { BiometricData } from '@/types/data'
import { useMemo } from 'react'
import { BiometricFieldsInterface } from '@/types/biometric-results-fields'
import { useImportHPIDraft, useImportHPIDraftActions } from './draft-context'

type Props = {
  data: BiometricData
  type: 'labs' | 'vitals'
  fields: BiometricFieldsInterface[]
}

export const TableColumnCheckbox = ({ data, type, fields }: Props) => {
  const importHPI = useImportHPIDraft()
  const importHPIActions = useImportHPIDraftActions()

  const isChecked = useMemo(() => {
    const source =
      type === 'labs'
        ? importHPI.selectedLabRecords.filter(
            (s) =>
              fields.some(
                (f) => f.key in s.values && f.key !== 'CreatedDate'
              ) && s.id === data.id
          )
        : importHPI.selectedVitalRecords
    return source.some((d) => d.id === data.id)
  }, [
    importHPIActions,
    data,
    type,
    importHPI.selectedLabRecords,
    importHPI.selectedVitalRecords,
  ])

  return (
    <Checkbox
      className="ml-2 mr-2"
      defaultChecked={isChecked}
      onCheckedChange={(checked) => {
        if (type === 'labs') {
          importHPIActions.setSelectedLabRecords((prev) => {
            const existingIndex = prev.findIndex((d) => d.id === data.id)

            // Build new values from selected fields
            const values: Record<string, any> = {}
            fields.forEach((f) => {
              values[f.key] = data.values[f.key]
            })

            const newData: BiometricData = {
              id: data.id,
              date: data.date,
              values: {
                ...prev[existingIndex]?.values,
                ...values,
              },
            }

            // If unchecked, remove those fields from values
            if (!checked && existingIndex > -1) {
              fields.forEach((f) => {
                delete newData.values[f.key]
              })
            }

            // Count remaining keys (ignoring CreatedDate)
            const hasKeys = Object.keys(newData.values).filter(
              (key) => key !== 'CreatedDate'
            ).length

            // If checked, add or update
            if (checked) {
              if (existingIndex > -1) {
                // Update existing without mutating prev
                return prev.map((d, idx) =>
                  idx === existingIndex ? newData : d
                )
              }
              return [...prev, newData]
            }

            // If unchecked and no remaining keys, remove the record
            if (hasKeys === 0) {
              return prev.filter((d) => d.id !== data.id)
            }

            // Otherwise, update existing record (with fewer fields)
            return prev.map((d, idx) => (idx === existingIndex ? newData : d))
          })
        }

        if (type === 'vitals') {
          if (checked) {
            importHPIActions.setSelectedVitalRecords((prev) => [...prev, data])
          } else {
            importHPIActions.setSelectedVitalRecords((prev) =>
              prev.filter((d) => d.id !== data.id)
            )
          }
        }
      }}
    />
  )
}

