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
import { cn, toUSDateFormat } from '@/libs/utils'
import { BiometricData } from '@/types/data'
// import { faPen } from '@fortawesome/pro-light-svg-icons'
// import {
//   faArrowUpRightFromSquare,
//   faEllipsisVertical,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  Badge,
  Button,
  ButtonLink,
  Chip,
  ColumnDef,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/badge'

export const fieldsCategoryMapping: {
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

export const labColumns = (
  datas: BiometricData[],
  sfPatientId: string,
  columnCategory: string = 'Compact View',
  search?: string,
  handleEditClick?: (data: BiometricData) => void
) => {
  const transformData = (data: BiometricData[]) => {
    return fieldsCategoryMapping[columnCategory]
      ?.filter((field) => {
        // skip if Compact View
        if (columnCategory === 'Compact View') {
          return true
        }

        return field.label.toLowerCase().includes(search?.toLowerCase() || '')
      })
      .map((field, i) => ({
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
        <TableHeader
          index={index}
          columnCategory={columnCategory}
          data={data}
          handleEditClick={handleEditClick}
          patientId={sfPatientId}
        />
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
  columnCategory,
  data,
  index,
  patientId,
  handleEditClick,
}: {
  columnCategory: string
  data: BiometricData
  index: number
  patientId: string
  handleEditClick?: (d: BiometricData) => void
}) => {
  const { sfUrl } = useUrls()
  return (
    <div className="text-end flex items-center  px-[6px]">
      {columnCategory === 'Compact View' && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              leftIcon={faEllipsisVertical}
              className={cn(
                'self-center !max-w-max min-w-max rounded-[8px] p-[7px] py-0 min-h-max text-neutral-secondary outline-none hover:bg-light-mint ',

                'data-[state=open]:bg-light-mint'
              )}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={0} alignOffset={1}>
            <DropdownMenuItem
              onSelect={() => handleEditClick?.(data)}
              className={cn([
                'text-dark-green cursor-pointer h-[32px] my-[2px] py-2 px-4 text-[13px]',
              ])}
            >
              <FontAwesomeIcon
                icon={faPen}
                className="w-[12px] h-[12px] text-neutral-secondary font-bold"
              />
              Edit record
            </DropdownMenuItem>

            <DropdownMenuItem className="h-[32px] py-2 px-4  my-[2px]">
              <a
                href={sfUrl.biometricDetail(data.id, patientId)}
                target="_blank"
                className="self-center text-dark-green flex gap-[6px] items-center text-[13px] font-normal"
              >
                <FontAwesomeIcon
                  icon={faArrowUpRightFromSquare}
                  className="w-[10px] h-[10px] text-warm-grey"
                />
                Open in Salesforce
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {toUSDateFormat(data.date)}
      {index === 0 && (
        <Chip className="ml-1" variant="info">
          Latest
        </Chip>
      )}
      {columnCategory != 'Compact View' && (
        <ButtonLink
          href={sfUrl.biometricDetail(data.id, patientId)}
          target="_blank"
          variant="link"
          className="ml-2"
        >
          <FontAwesomeIcon
            icon={faArrowUpRightFromSquare}
            className="w-[10px] h-[10px]"
          />
        </ButtonLink>
      )}
    </div>
  )
}

