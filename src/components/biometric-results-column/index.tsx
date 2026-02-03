'use client'
import { useUrls } from '@/hooks/useUrls'
import {
  biometricResultsAnemiaFields,
  biometricResultsCardiacFields,
  biometricResultsCardiologyImagingFields,
  biometricResultsChemistryFields,
  biometricResultsCoagulationFields,
  biometricResultsCompactViewFields,
  biometricResultsCompleteBloodCountFields,
  biometricResultsDrugDosingFields,
  biometricResultsEndocrineFields,
  biometricResultsLipidsFields,
  biometricResultsMicroFields,
  biometricResultsPreventativeFields,
  biometricResultsPreventativeImagingFields,
  biometricResultsPulmonaryFunctionFields,
  biometricResultsPulmonarySpirometryFields,
  biometricResultsUrineFields,
} from '@/libs/biometric-fields'
import { toUSDateFormat } from '@/libs/utils'
import { BiometricFieldsInterface } from '@/types/biometric-results-fields'
import { BiometricData } from '@/types/data'
// import { faArrowUpRightFromSquare } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import Chip from '@/components/ui/chip'
import { ColumnDef } from '@tanstack/react-table'
// @monogram/ui import removed

const fieldsCategoryMapping: {
  [category: string]: {
    label: string
    key: keyof BiometricData['values']
    unit?: string
    decimal?: number
    type?: string
    options?: string[]
    validation?: any
    category?: string
    skipForm?: boolean
  }[]
} = {
  Chemistry: biometricResultsChemistryFields,
  'Compact View': biometricResultsCompactViewFields,
  'Complete Blood Count': biometricResultsCompleteBloodCountFields,
  Lipids: biometricResultsLipidsFields,
  Urine: biometricResultsUrineFields,
  Preventative: biometricResultsPreventativeFields,
  Micro: biometricResultsMicroFields,
  Endocrine: biometricResultsEndocrineFields,
  Anemia: biometricResultsAnemiaFields,
  Cardiac: biometricResultsCardiacFields,
  Coagulation: biometricResultsCoagulationFields,
  'Drug Dosing': biometricResultsDrugDosingFields,
  'Cardiology Imaging': biometricResultsCardiologyImagingFields,
  'Pulmonary Spirometry': biometricResultsPulmonarySpirometryFields,
  'Pulmonary Function': biometricResultsPulmonaryFunctionFields,
  'Preventative Imaging': biometricResultsPreventativeImagingFields,
}

export const biometricResultsColumns = (
  datas: BiometricData[],
  sfPatientId: string,
  fields: BiometricFieldsInterface[],
  search?: string
) => {
  const transformData = (data: BiometricData[]) => {
    return fields.map((field, i) => ({
      id: `${field.key}-${i}`,
      label: field.label,
      ...data.reduce(
        (acc, item) => ({
          ...acc,
          [item.id]: item.values[field.key]
            ? field.type != 'number'
              ? item.values[field.key]
              : Number(item.values[field.key]).toFixed(field.decimal) +
                (field.unit || '')
            : '-',
        }),
        {}
      ),
    }))
  }
  const columns: ColumnDef<any>[] = [
    {
      id: 'label',
      accessorKey: 'label',
      size: 250,
      header: () => <div></div>,
      cell: ({ getValue }) => (
        <div className="text-[14px] font-normal">{getValue() as string}</div>
      ),
      enableSorting: false,
    },
    ...datas.map((data, index) => ({
      id: data.id,
      accessorKey: data.id,
      size: 170,
      header: () => (
        <TableHeader index={index} data={data} patientId={sfPatientId} />
      ),
      cell: ({ getValue }: any) => (
        <div className="text-end">{getValue() as string}</div>
      ),
      enableSorting: false,
    })),
  ]

  return {
    columns,
    transformData,
  }
}

const TableHeader = ({
  index,
  data,
  patientId,
}: {
  index: number
  data: BiometricData
  patientId: string
}) => {
  const { sfUrl } = useUrls()
  return (
    <div className="text-end flex items-center gap-1">
      <Checkbox className="ml-2 mr-2" />
      {toUSDateFormat(data.date)}
      {index === 0 && (
        <Chip className="ml-1" variant="info">
          Latest
        </Chip>
      )}
      <Link
        href={sfUrl.biometricDetail(data.id, patientId)}
        target="_blank"
      >
        <Button
          variant="link"
          className="ml-2 h-auto"
        >
          <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="w-3 h-3" />
        </Button>
      </Link>
    </div>
  )
}

