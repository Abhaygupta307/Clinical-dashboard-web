'use client'
import {
  allLabsAndVitals,
  VARIAN_CLASSIFICATION,
  bpLabelMapping,
  egfrColorCoding,
  egfrLabelMapping,
  getGfrCondition,
  getNewBpCondition,
  getWeightCondition,
  weightLabelMapping,
  toUSDateFormat,
} from '@/libs/utils'
// import {
//   faArrowDownShortWide,
//   faArrowUpArrowDown,
//   faArrowUpShortWide,
//   faCircleExclamation,
// } from '@fortawesome/pro-light-svg-icons'
// @monogram/ui import removed
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.
export type TrendColumn = {
  weightDifference?: number | null | undefined
  date: string
  value: string
  modifiedBy?: string
}

const getSortIcon = (sortDir: any) => {
  if (!sortDir) return faArrowUpArrowDown
  return sortDir === 'asc' ? faArrowUpShortWide : faArrowDownShortWide
}

export const bpColumns: ColumnDef<TrendColumn>[] = [
  {
    accessorKey: 'date',
    size: 150,
    cell: ({ row }) => {
      return format(new Date(row.getValue('date')), 'MM/dd/yy')
    },
    header: ({ column }) => {
      const sortDirection = column.getIsSorted()
      const icon = getSortIcon(sortDirection)

      return (
        <Button
          variant="ghost"
          className="hover:shadow-none bg-transparent !h-0 rounded-none p-0 justify-start w-full text-dark-green"
          onClick={() => column.toggleSorting(sortDirection === 'asc', true)}
        >
          Date
          {/* <FontAwesomeIcon icon={icon} className="ml-2" /> */}
        </Button>
      )
    },
    sortingFn: 'datetime',
  },
  {
    accessorKey: 'value',
    size: 150,
    header: 'Blood Pressure',
    enableSorting: false,
  },
  {
    header: 'Status',
    size: 200,
    cell: ({ row }) => {
      const category = getNewBpCondition(row.getValue('value'))
      const isHighUrgency = category === 'need-action'
      return (
        <Chip
          variant={VARIAN_CLASSIFICATION[category] || 'warning'}
          icon={isHighUrgency ? faCircleExclamation : undefined}
        >
          <span>{bpLabelMapping[category]}</span>
        </Chip>
      )
    },
  },
]

export const egfrColumns: ColumnDef<TrendColumn>[] = [
  {
    accessorKey: 'date',
    size: 150,
    cell: ({ row }) => {
      return toUSDateFormat(row.original.date.split('T')[0])
    },
    header: ({ column }) => {
      const sortDirection = column.getIsSorted()
      const icon = getSortIcon(sortDirection)

      return (
        <Button
          variant="ghost"
          className="hover:shadow-none bg-transparent !h-0 rounded-none p-0 justify-start w-full text-dark-green"
          onClick={() => column.toggleSorting(sortDirection === 'asc', true)}
        >
          Date
          {/* <FontAwesomeIcon icon={icon} className="ml-2" /> */}
        </Button>
      )
    },
    sortingFn: 'datetime',
  },
  {
    accessorKey: 'value',
    size: 150,
    header: 'eGFR',
    enableSorting: false,
  },
  {
    header: 'Status',
    size: 200,
    cell: ({ row }) => {
      const category = getGfrCondition(row.getValue('value'))
      const isHigh = category === 'need-action' || category === 'warning2'
      const chipBgClass = isHigh
        ? 'bg-critical-secondary'
        : egfrColorCoding[category]
      return (
        <Chip
          className={chipBgClass}
          variant={chipBgClass === 'bg-rose' ? 'danger' : 'default'}
          icon={isHigh ? faCircleExclamation : undefined}
          iconVariant={isHigh ? 'danger' : 'default'}
        >
          <span className="mt-[1px]">{egfrLabelMapping[category]}</span>
        </Chip>
      )
    },
  },
]

export const weightColumns: ColumnDef<TrendColumn>[] = [
  {
    accessorKey: 'date',
    size: 150,
    cell: ({ row }) => {
      return format(new Date(row.getValue('date')), 'MM/dd/yy')
    },
    header: ({ column }) => {
      const sortDirection = column.getIsSorted()
      const icon = getSortIcon(sortDirection)

      return (
        <Button
          variant="ghost"
          className="hover:shadow-none bg-transparent !h-0 rounded-none p-0 justify-start w-full text-dark-green"
          onClick={() => column.toggleSorting(sortDirection === 'asc', true)}
        >
          Date
          {/* <FontAwesomeIcon icon={icon} className="ml-2" /> */}
        </Button>
      )
    },
    sortingFn: 'datetime',
  },
  {
    accessorKey: 'value',
    size: 150,
    header: 'Weight',
    enableSorting: false,
    cell: ({ row }) => {
      const categoryRaw = row.getValue('value') as string
      let category = categoryRaw
      if (categoryRaw) {
        const num = parseFloat(categoryRaw)
        if (!isNaN(num)) {
          const firstDecimal = Math.floor((num % 1) * 10)
          const roundedValue = Math.round(num)
          category = roundedValue.toString()
        }
      }
      return <span className="mt-[1px]">{category}</span>
    },
  },
  {
    header: 'Status',
    size: 200,
    cell: ({ row }) => {
      const category = getWeightCondition(row.original.weightDifference)
      const isHigh = category === 'warning2'
      const chipBgClass = isHigh
        ? 'bg-critical-secondary'
        : egfrColorCoding[category]
      return (
        <Chip
          variant={chipBgClass == 'bg-rose' ? 'danger' : 'default'}
          icon={isHigh ? faCircleExclamation : undefined}
          iconVariant={isHigh ? 'danger' : 'default'}
          className={chipBgClass}
        >
          <span className="mt-[1px]">{weightLabelMapping[category]}</span>
        </Chip>
      )
    },
  },
]

export const BmiColumns: ColumnDef<TrendColumn>[] = [
  {
    accessorKey: 'date',
    cell: ({ row }) => {
      return format(new Date(row.getValue('date')), 'MM/dd/yy')
    },
    header: ({ column }) => {
      const sortDirection = column.getIsSorted()
      const icon = getSortIcon(sortDirection)

      return (
        <Button
          variant="ghost"
          className="hover:shadow-none bg-transparent !h-0 rounded-none p-0 justify-start w-full text-dark-green"
          onClick={() => column.toggleSorting(sortDirection === 'asc', true)}
        >
          Date
          {/* <FontAwesomeIcon icon={icon} className="ml-2" /> */}
        </Button>
      )
    },
    sortingFn: 'datetime',
  },
  {
    accessorKey: 'value',
    cell: ({ row }) => {
      const category = row.getValue('value') as string
      const value = category === '0' ? 'N/A' : category
      return <span className="mt-[1px]">{value}</span>
    },
    header: 'BMI',
    enableSorting: false,
  },
]

export const generalColumn = (
  clinicalSelection: string
): ColumnDef<TrendColumn>[] => [
  {
    accessorKey: 'date',
    cell: ({ row }) => {
      return format(new Date(row.getValue('date')), 'MM/dd/yy')
    },

    header: ({ column }) => {
      const sortDirection = column.getIsSorted()
      const icon = getSortIcon(sortDirection)

      return (
        <Button
          variant="ghost"
          className="hover:shadow-none bg-transparent !h-0 rounded-none p-0 justify-start w-full text-dark-green"
          onClick={() => column.toggleSorting(sortDirection === 'asc', true)}
        >
          Date
          {/* <FontAwesomeIcon icon={icon} className="ml-2" /> */}
        </Button>
      )
    },
    sortingFn: 'datetime',
  },
  {
    accessorKey: 'value',
    header: allLabsAndVitals.find((option) => option.id === clinicalSelection)
      ?.name,
    enableSorting: false,
  },
  // {
  //   header: 'Status',
  //   cell: ({ row }) => {
  //     const category = getNewBpCondition(row.getValue('value'))
  //     const isHighUrgency = category === 'need-action'
  //     return (
  //       <Chip
  //         variant={VARIAN_CLASSIFICATION[category] || 'warning'}
  //         icon={isHighUrgency ? faCircleExclamation : undefined}
  //       >
  //         <span>{bpLabelMapping[category]}</span>
  //       </Chip>
  //     )
  //   },
  // },
]

