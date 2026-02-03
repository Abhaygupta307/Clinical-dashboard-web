import { biometricResultsColumns } from '@/components/biometric-results-column'
import { RootState } from '@/redux/store'
import { useBiometricResultsQuery } from '@/services/biometric-results-query'
import { BiometricFieldsInterface } from '@/types/biometric-results-fields'
import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { fieldsCategoryMapping } from '@/statics/biometric-results'
interface BiometricTableProps {
  fields: BiometricFieldsInterface[]
  withFields: string[]
  type: 'labs' | 'vitals'
}

export const useBiometricTable = ({
  fields,
  withFields,
  type,
}: BiometricTableProps) => {
  const [category, setCategory] = useState<string>()
  const [search, setSearch] = useState<string | undefined>()
  const patientId = useSelector((state: RootState) => state.patient.id)

  const biometricFields = useMemo(
    () => Array.from(new Set([...fields.map((e) => e.key), ...withFields])),
    [fields, withFields]
  )

  const list = useBiometricResultsQuery({
    patientId: patientId!,
    fields: biometricFields,
    type,
  })

  const { columns, data } = useMemo(() => {
    if (!list.data) return { columns: [], data: [] }

    const validatedData = list.data
      .filter((data) => data.date !== '')
      .sort(
        (a: any, b: any) =>
          new Date(b.date).getTime() - new Date(a.date).getTime() ||
          new Date(b.values.CreatedDate).getTime() -
            new Date(a.values.CreatedDate).getTime()
      )
      .map((d) => ({ ...d, date: d.date.split(' ')[0] }))

    const { columns, transformData } = biometricResultsColumns(
      validatedData,
      patientId || '',
      fieldsCategoryMapping[category || 'Compact View'],
      search
    )

    return { columns, data: transformData(validatedData) }
  }, [list.data, category, fieldsCategoryMapping])

  return {
    data,
    columns,
    onSearch: setSearch,
    isLoading: list.isFetching,
    category,
    onCategoryChange: setCategory,
  }
}
