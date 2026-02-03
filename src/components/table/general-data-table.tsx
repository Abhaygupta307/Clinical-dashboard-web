'use client'
import { cn } from '@/libs/utils'
import { library } from '@fortawesome/fontawesome-svg-core'
// import { faSortDown, faSortUp } from '@fortawesome/pro-duotone-svg-icons'
// import { faChevronRight } from '@fortawesome/pro-regular-svg-icons'
// import { faSort } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Pagination } from './pagination'
import { PatientContext } from '@/providers/patient-provider'
library.add(...([faSort, faSortUp, faSortDown] as any))

interface IGeneralDataTable<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  showColumns?: VisibilityState
  defaultSort?: SortingState
  isLoadingData?: boolean
  loadingType?: 'skeleton' | 'text'
  skeletonLength?: number
  selectedRows?: Record<string, boolean>
  onRowSelectionChange?: (_selectedRows: Record<string, boolean>) => void
  onRowClick?: (_row: TData) => void
  stickyLeftColumn?: number
  stickyRightColumn?: number
  stickyLeftSpaces?: number[]
  stickyRightSpaces?: number[]
  onSortingChange?: (_sorting: SortingState) => void
  manualSorting?: boolean
  enableActiveRow?: boolean
  usePagination?: boolean
  className?: string
}

export function GeneralDataTable<TData, TValue>({
  columns,
  data,
  showColumns,
  defaultSort,
  isLoadingData,
  selectedRows: _selectedRows,
  onRowSelectionChange,
  stickyLeftSpaces,
  onSortingChange,
  manualSorting,
  onRowClick,
  loadingType = 'text',
  skeletonLength = 10,
  stickyLeftColumn = 0,
  stickyRightColumn = 0,
  stickyRightSpaces = [],
  enableActiveRow = true,
  usePagination = false,
  className,
}: IGeneralDataTable<TData, TValue>) {
  const tableRef = useRef<HTMLTableElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [sorting, setSorting] = useState<SortingState>(defaultSort || [])
  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>(_selectedRows || {})
  const [activeRow, setActiveRow] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    pageIndex: 0, //initial page index
    pageSize: 20000, //default page size
  })
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [scrollPos, setScrollPos] = useState(0)
  const [maxScroll, setMaxScroll] = useState(150)
  const { setSelectedData } = useContext(PatientContext)
  useEffect(() => {
    const filteredData: any = data.filter((item: any) => selectedRows[item.id])
    setSelectedData(filteredData)
    onRowSelectionChange && onRowSelectionChange(selectedRows)
  }, [selectedRows])
  const scrollLeft = () => {
    if (containerRef.current && scrollPos > 0) {
      setScrollPos((old) => Math.max(0, old - 150))
      containerRef.current.scrollBy({
        left: -150,
        behavior: 'smooth',
      })
    }
  }
  const scrollRight = () => {
    if (containerRef.current && scrollPos < maxScroll) {
      containerRef.current.scrollBy({
        left: 150,
        behavior: 'smooth',
      })
      setScrollPos((old) => Math.min(maxScroll + 1, old + 150))
    }
  }

  const onResize = (e: any) => {
    const max =
      (tableRef?.current?.scrollWidth || 0) -
      (containerRef?.current?.clientWidth || 0)
    setMaxScroll((old) => max)

    setScrollPos(containerRef.current?.scrollLeft!)
  }

  useLayoutEffect(() => {
    window.addEventListener('resize', onResize)
    onResize(null)
    return () => {
      window.removeEventListener('resize', onResize)
    }
  }, [])

  useLayoutEffect(() => {
    if (containerRef.current && tableRef.current) {
      containerRef.current.addEventListener('scroll', onResize)
    }
    return () => {
      if (containerRef.current) {
        containerRef.current.removeEventListener('scroll', onResize)
      }
    }
  }, [containerRef.current])

  const table = useReactTable({
    data,
    columns,
    defaultColumn: {
      minSize: 0,
    },
    getRowId: (row: any) => row.id,
    getCoreRowModel: getCoreRowModel(),
    enableSorting: true,
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableRowSelection: true,
    enableMultiRowSelection: true,
    manualSorting,
    // enableMultiSort: true,
    // isMultiSortEvent: (e: any) => true,
    // maxMultiSortColCount: 3,
    onPaginationChange: setPagination,
    onColumnFiltersChange: setColumnFilters,
    state: {
      columnFilters,
      rowSelection: selectedRows,
      sorting,
      pagination,
      columnVisibility: {
        program: false,
        customer: false,
        enrollmentStatus: false,
      },
    },
    onRowSelectionChange: setSelectedRows,
    onSortingChange: setSorting,
  })

  const renderSkeletonLoading = () => {
    return [...Array(skeletonLength)].map((_, i) => (
      <TableRow key={i}>
        {columns.map((c, i) => (
          <TableCell
            key={i}
            className="text-transparent"
            style={{ minWidth: (c.size || 0) + 1 + 'px' }}
          >
            <div className="animate-pulse bg-light-warm-grey w-full h-full"></div>
          </TableCell>
        ))}
      </TableRow>
    ))
  }

  return (
    <>
      <div className="rounded-[4px] rounded-b-none border w-full relative border-solid">
        <button
          className={cn([
            'absolute right-0 opacity-100 transition-opacity top-0 h-[47px] items-center z-[99] p-2 bg-gradient-to-r from-0% to-30% from-site-neutral/50 to-site-neutral shadow-left-sm',
            scrollPos >= maxScroll && 'opacity-0 z-0',
          ])}
          disabled={scrollPos >= maxScroll}
          onClick={scrollRight}
        >
          <FontAwesomeIcon
            icon={faChevronRight}
            className="w-[12px] h-[12px]"
          />
        </button>
        <button
          className={cn([
            'absolute rotate-180 opacity-100 transition-opacity top-0 h-[47px] items-center z-[99] p-2 bg-gradient-to-r from-0% to-30% from-site-neutral/50 to-site-neutral shadow-left-sm',
            scrollPos <= 0 && 'opacity-0 z-0',
          ])}
          style={{
            left:
              (stickyLeftSpaces?.[stickyLeftSpaces?.length - 1] || 0) +
                table.getAllColumns()[stickyLeftColumn - 1]?.getSize() || 0,
          }}
          disabled={scrollPos <= 0}
          onClick={scrollLeft}
        >
          <FontAwesomeIcon
            icon={faChevronRight}
            className="w-[12px] h-[12px]"
          />
        </button>
        <Table
          ref={tableRef}
          containerRef={containerRef}
          containerClassName={cn(['max-h-[270px] container-scroll', className])}
        >
          <TableHeader className="bg-site-background sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, i) => {
                  return (
                    <TableHead
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      style={{
                        minWidth: header.getSize() + 'px',
                        left: stickyLeftSpaces?.[i] + 'px',
                      }}
                      className={cn([
                        'table__head py-[8px]',
                        i < stickyLeftColumn ? 'sticky left-0' : '',
                        header.getContext().column.getCanSort()
                          ? 'cursor-pointer'
                          : '',
                        i == 0 ? 'pr-0' : '',
                      ])}
                    >
                      <div
                        className={cn([
                          'flex gap-2 items-center w-full justify-end',
                        ])}
                        style={{
                          justifyContent: (header.column.columnDef.meta as any)
                            ?.align,
                        }}
                      >
                        {header.getContext().column.getCanSort() && (
                          <FontAwesomeIcon
                            icon={
                              !header.getContext().column.getIsSorted()
                                ? ['fas', 'sort']
                                : header.getContext().column.getIsSorted() ==
                                  'asc'
                                ? ['fad', 'sort-up']
                                : ['fad', 'sort-down']
                            }
                            className={cn([
                              'w-4 h-4 table__head--sort-available transition-opacity duration-300',
                              header.getContext().column.getIsSorted() &&
                                '!opacity-100',
                            ])}
                          />
                        )}
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </div>
                      {i == stickyLeftColumn - 1 ? (
                        <div className="absolute right-0 top-0 w-[4px] shadow-right-sm h-full"></div>
                      ) : null}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoadingData && loadingType == 'text' && (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Loading...
                </TableCell>
              </TableRow>
            )}

            {isLoadingData &&
              loadingType == 'skeleton' &&
              renderSkeletonLoading()}

            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, index) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  onClick={() => {
                    if (onRowClick) {
                      onRowClick(row.original)
                    }
                  }}
                  className={cn([
                    'row-body',
                    activeRow === row.id
                      ? 'bg-site-neutral highlighted'
                      : 'hover:bg-site-neutral',
                  ])}
                >
                  {row.getVisibleCells().map((cell, i) => (
                    <TableCell
                      key={cell.id}
                      className={cn([
                        i < stickyLeftColumn ? 'sticky left-0  py-2' : '',
                        i >= table.getAllColumns().length - stickyRightColumn
                          ? 'sticky right-0 '
                          : '',
                        activeRow === row.id ? 'bg-site-neutral' : '',
                      ])}
                      align={(cell.column.columnDef.meta as any)?.align}
                      style={{
                        left:
                          i < stickyLeftColumn
                            ? stickyLeftSpaces?.[i] + 'px'
                            : undefined,
                        right:
                          i >= table.getAllColumns().length - stickyRightColumn
                            ? stickyRightSpaces?.[
                                stickyRightSpaces.length -
                                  (table.getAllColumns().length - i)
                              ] + 'px'
                            : undefined,
                      }}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                      {i == stickyLeftColumn - 1 ? (
                        <div className="absolute right-0 top-0 w-[4px] shadow-right-sm h-full z-50"></div>
                      ) : null}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : isLoadingData ? null : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {usePagination && (
        <div className="self-end px-[16px] pt-[16px]">
          <Pagination
            page={pagination.pageIndex + 1}
            pageSize={pagination.pageSize!}
            total={table.getFilteredRowModel().rows.length}
            onNext={() => table.nextPage()}
            onPrev={() => table.previousPage()}
          />
        </div>
      )}
    </>
  )
}

