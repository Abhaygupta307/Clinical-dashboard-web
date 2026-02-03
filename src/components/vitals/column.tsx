'use client'
import { useUrls } from '@/hooks/useUrls'
import { cn, toUSDateFormat, VitalsBIOMETRIC_FIELDS } from '@/libs/utils'
import { VitalsBiometricData } from '@/types/data'
// import { faPen } from '@fortawesome/pro-light-svg-icons'
// import {
//   faArrowUpRightFromSquare,
//   faCheck,
//   faEllipsisVertical,
//   faXmark,
// } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
// ColumnDef removed - use native TypeScript types instead
export const vitalsColumns = (
  datas: VitalsBiometricData[],
  sfPatientId: string,
  handleEditClick?: (data: VitalsBiometricData) => void
) => {
  const transformData = (data: VitalsBiometricData[]) => {
    return VitalsBIOMETRIC_FIELDS.map((field, i) => ({
      id: `${field.key}-${i}`,
      label: field.label,
      ...data.reduce((acc, item) => {
        const value = item.values[field.key]
        return {
          ...acc,
          [item.id]:
            field.key === 'Height_Feet_Inches__c'
              ? value === `0'0"`
                ? '-'
                : value
              : field.key === 'BMI__c'
              ? value === '0' || value === ''
                ? '-'
                : value
              : field.key === 'Weight__c'
              ? (() => {
                  if (!value) return '-'
                  const num = parseFloat(value)
                  if (isNaN(num)) return '-'
                  return Math.round(num).toString()
                })()
              : value || '-',
        }
      }, {}),
    }))
  }

  const columns: ColumnDef<any>[] = [
    {
      id: 'label',
      accessorKey: 'label',
      size: 250,
      header: () => <div></div>,
      cell: ({ getValue }) => (
        <div className="text-[14px] font-normal ">{getValue() as string}</div>
      ),
      enableSorting: false,
    },
    ...datas.map((data, index) => ({
      id: data.id,
      accessorKey: data.id,
      size: 170,
      header: () => (
        <TableHeader
          data={data}
          patientId={sfPatientId}
          index={index}
          handleEditClick={handleEditClick}
        />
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

const TableHeader = ({
  handleEditClick,
  data,
  index,
  patientId,
}: {
  handleEditClick?: (data: VitalsBiometricData) => void
  data: VitalsBiometricData
  index: number
  patientId: string
}) => {
  const { sfUrl } = useUrls()
  return (
    <div className="text-end flex items-center px-[6px]">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            leftIcon={faEllipsisVertical}
            className={cn(
              'self-center !max-w-max min-w-max rounded-[8px] p-[7px] py-0 min-h-max outline-none text-neutral-secondary hover:bg-light-mint ',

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

          <DropdownMenuItem className="h-[32px] py-2 px-4 my-[2px]">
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

      {toUSDateFormat(data.date)}

      {index === 0 && (
        <Chip className="ml-1" variant="info">
          Latest
        </Chip>
      )}
    </div>
  )
}

