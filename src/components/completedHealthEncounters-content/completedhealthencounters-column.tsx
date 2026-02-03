'use client'
// @monogram/ui import removed
import { format } from 'date-fns'
type completedHealthEncountersType = {
  date: string
  professional: string
  modality: string
  reason: string
}
export const completedhealthencounterscolumn: ColumnDef<completedHealthEncountersType>[] =
  [
    {
      id: 'date',
      size: 130,
      accessorFn: (row) => new Date(row.date),
      cell: ({ row }) => {
        if (!row.original.date?.replaceAll(' ', '')) return 'N/A'
        return format(new Date(row.getValue('date')), 'MM/dd/yyyy')
      },
      header: 'Date',
      sortingFn: 'datetime',
      enableSorting: true,
    },

    {
      accessorKey: 'professional',
      header: 'Professional',
      size: 213,
      cell: ({ row }: any) => {
        const professional = row.getValue('professional')
        return professional ? (
          professional
        ) : (
          <span className="text-meduim-warm-grey">No Data</span>
        )
      },
      enableSorting: false,
    },
    {
      header: 'Modality',
      accessorKey: 'modality',
      size: 160,
      cell: ({ row }: any) => {
        const modality = row.getValue('modality')
        return modality ? (
          modality
        ) : (
          <span className="text-meduim-warm-grey">No Data</span>
        )
      },
      enableSorting: false,
    },
    {
      header: 'Reason',
      accessorKey: 'reason',
      size: 223,
      cell: ({ row }: any) => {
        const reason = row.getValue('reason')
        return reason ? (
          reason
        ) : (
          <span className="text-meduim-warm-grey">No Data</span>
        )
      },
      enableSorting: false,
    },
  ]

