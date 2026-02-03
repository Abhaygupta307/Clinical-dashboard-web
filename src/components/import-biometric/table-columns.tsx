'use client'
import { toUSDateFormat } from '@/libs/utils'
import { BiometricFieldsInterface } from '@/types/biometric-results-fields'
import { BiometricData } from '@/types/data'
import {
  faArrowUpRightFromSquare,
  faCheck,
  faXmark,
} from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed
import { TableColumnCheckbox } from './table-column-checkbox'

export const createImportHPIColumns = ({
  datas,
  sfPatientId,
  fields,
  search = '',
  type,
}: {
  datas: BiometricData[]
  sfPatientId: string
  fields: BiometricFieldsInterface[]
  search?: string
  type: 'labs' | 'vitals'
}) => {
  const transformData = (data: BiometricData[]) => {
    return fields
      ?.filter((field) => {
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
        <div className="text-end flex items-center gap-1">
          <TableColumnCheckbox data={data} type={type} fields={fields} />
          {toUSDateFormat(data.date)}
          {index === 0 && (
            <Chip className="ml-1" variant="info">
              Latest
            </Chip>
          )}
          {/* <ButtonLink
            href={sfUrl.biometricDetail(data.id, sfPatientId)}
            target="_blank"
            variant="link"
            className="ml-2 h-auto"
          >
            <FontAwesomeIcon
              icon={faArrowUpRightFromSquare}
              className="w-3 h-3"
            />
          </ButtonLink> */}
        </div>
      ),
      cell: ({ getValue, ...p }: any) => {
        if (
          p.row.id.includes('Unable_to_Obtain_Blood_Pressure__c-') &&
          !p.row.id.includes('Reason')
        ) {
          return (
            <div className="text-end">
              <FontAwesomeIcon
                icon={getValue() === 'True' ? faCheck : faXmark}
                className="text-green-500"
              />
            </div>
          )
        }
        return <div className="text-end">{getValue() as string}</div>
      },
      enableSorting: false,
    })),
  ]

  return {
    columns,
    transformData,
  }
}

