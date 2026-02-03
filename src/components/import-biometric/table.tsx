'use client'
// @monogram/ui import removed
import { FC, useMemo } from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { BiometricFieldsInterface } from '@/types/biometric-results-fields'
import { createImportHPIColumns } from './table-columns'

interface ImportBiometricTableProps {
  isLoading?: boolean
  fields: BiometricFieldsInterface[]
  data?: any[]
  searchKeyword?: string
  type: 'labs' | 'vitals'
}

export const ImportBiometricTable: FC<ImportBiometricTableProps> = ({
  isLoading = false,
  data: _data = [],
  fields = [],
  searchKeyword = '',
  type,
}) => {
  const patientId = useSelector((state: RootState) => state.patient.id)

  const { columns, data } = useMemo(() => {
    if (!_data) return { columns: [], data: [] }

    const validatedData = _data
      .filter((data) => data.date !== '')
      .sort(
        (a: any, b: any) =>
          new Date(b.date).getTime() - new Date(a.date).getTime() ||
          new Date(b.values.CreatedDate).getTime() -
            new Date(a.values.CreatedDate).getTime()
      )
      .map((d) => ({ ...d, date: d.date.split(' ')[0] }))

    const { columns, transformData } = createImportHPIColumns({
      datas: validatedData,
      sfPatientId: patientId || '',
      fields,
      search: searchKeyword,
      type,
    })

    return { columns, data: transformData(validatedData) }
  }, [_data, searchKeyword])

  return (
    <GeneralDataTable
      columns={columns}
      loadingType="skeleton"
      className="max-h-full show-horizontal-scroll table-head table-head-main overflow-y-auto"
      data={data ? (isLoading ? [] : data) : []}
      isLoadingData={isLoading}
      manualSorting={false}
      stickyLeftColumn={1}
      stickyLeftSpaces={[0]}
    />
  )
}

