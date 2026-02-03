'use client'
import { cn } from '@/libs/utils'
import { Medication } from '@/types/data'

// @monogram/ui import removed
import dynamic from 'next/dynamic'
const FontAwesomeIcon = dynamic(
  () =>
    import('@fortawesome/react-fontawesome').then((mod) => mod.FontAwesomeIcon),
  { ssr: false }
)

export const medicationTableColumns = (
  type: 'SCD' | 'SBD',
  existActiveMedId: Set<string> | null,
  existGpi14Id: Set<string> | null,
  enableMultipleCustomMed = false
) => {
  const columns: ColumnDef<Medication>[] = []
  if (type === 'SCD') {
    columns.push({
      id: 'brand',
      size: 150,
      accessorKey: 'brand',
      header: () => <span>Brand</span>,
      cell: ({ row }) => {
        const brand = row.original.brand
        const isExistActiveMedId =
          existActiveMedId?.has(row.original.rxNormCode) ||
          existGpi14Id?.has(row.original.gpi14Code)

        return brand ? (
          <span
            className={cn([
              'text-neutral-dark',
              isExistActiveMedId &&
                (enableMultipleCustomMed
                  ? !row.original.customMedication
                  : true) &&
                'text-meduim-warm-grey',
            ])}
          >
            {brand}{' '}
            {isExistActiveMedId &&
              (enableMultipleCustomMed
                ? !row.original.customMedication
                : true) && <Chip variant="info">Active</Chip>}
          </span>
        ) : (
          <span className="text-meduim-warm-grey">No Data</span>
        )
      },
      enableSorting: false,
    })
  }

  if (type === 'SBD') {
    columns.push({
      id: 'ingredient',
      size: 150,
      accessorKey: 'ingredient',
      header: () => <span>Ingredient</span>,
      cell: ({ row }) => {
        const ingredient = row.original.ingredient
        const isExistActiveMedId =
          existActiveMedId?.has(row.original.rxNormCode) ||
          existGpi14Id?.has(row.original.gpi14Code)

        return ingredient ? (
          <span
            className={cn([
              'text-neutral-dark',
              isExistActiveMedId &&
                (enableMultipleCustomMed
                  ? !row.original.customMedication
                  : true) &&
                'text-meduim-warm-grey',
            ])}
          >
            {ingredient}{' '}
            {isExistActiveMedId &&
              (enableMultipleCustomMed
                ? !row.original.customMedication
                : true) && <Chip variant="info">Active</Chip>}
          </span>
        ) : (
          <span className="text-meduim-warm-grey">No Data</span>
        )
      },
      enableSorting: false,
    })
  }

  columns.push(
    {
      id: 'strength',
      size: 80,
      accessorKey: 'strength',
      header: () => <span>Strength</span>,
      cell: ({ row }) => {
        const strength = row.original.strength
        return strength ? (
          <span className="capitalize">{strength}</span>
        ) : (
          <span className="text-meduim-warm-grey">No Data</span>
        )
      },
      enableSorting: false,
      sortingFn: 'datetime',
    },
    {
      id: 'route',
      size: 100,
      header: () => <span>Route</span>,
      cell: ({ row }) => {
        const route = row.original.route
        return route ? (
          <span className="capitalize">{route}</span>
        ) : (
          <span className="text-meduim-warm-grey">-</span>
        )
      },
      enableSorting: false,
    },
    {
      id: 'doseForm',
      size: 130,
      accessorKey: 'doseForm',
      header: () => <span>Dose Form</span>,
      cell: ({ row }) => {
        const dose = row.original.doseForm
        return dose ? (
          <span className="capitalize">{dose}</span>
        ) : (
          <span className="text-meduim-warm-grey">No Data</span>
        )
      },
      enableSorting: false,
    }
  )

  return columns
}

