'use client'
import { MedicationItem } from '@/types/data'
// @monogram/ui import removed

// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.

export const medicationColumn: ColumnDef<MedicationItem>[] = [
  {
    id: 'medication',
    size: 450,
    // accessorKey: 'admissionDate',
    header: () => {
      return <span>Medication Name</span>
    },
    accessorFn: (row) => `${row.medication} ${row.medicationDescription || ''}`,
    enableSorting: false,
  },
  {
    id: 'dose',
    size: 250,
    // accessorKey: 'dischargeDate',
    header: () => {
      return <span>Dose</span>
    },
    accessorFn: (row) => row.dose,
    enableSorting: false,
    sortingFn: 'datetime',
  },
  {
    id: 'howOften',
    size: 300,
    // accessorKey: 'admissionType',
    header: () => {
      return <span>Frequency</span>
    },
    cell: ({ row }) =>
      (
        <span className="capitalize">
          {row.original.howOften} {row.original.useInstructions || ''}{' '}
          {row.original.timesofDay || ''}
        </span>
      ) || <span className="text-meduim-warm-grey">No Data</span>,
    enableSorting: false,
  },
]

