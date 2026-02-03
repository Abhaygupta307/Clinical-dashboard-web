import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { DataTable } from '.'

const columns = [
  { header: 'ID', cell: (row) => row.id },
  { header: 'Name', cell: (row) => row.name },
]
const data = [
  { id: 1, name: 'John Doe' },
  { id: 2, name: 'Jane Doe' },
]

describe('Header component', () => {
  it('render header component with table data', () => {
    render(<DataTable columns={columns} data={data} />)
  })

  it('render header component without  table data', () => {
    const testData = []
    render(<DataTable columns={columns} data={testData} />)

    expect(screen.getByText('No results.')).toBeInTheDocument()
  })

  it('does not render TableHead when header is a placeholder', () => {
    jest.mock('@tanstack/react-table', () => ({
      ...jest.requireActual('@tanstack/react-table'),
      useReactTable: jest.fn(() => ({
        getHeaderGroups: jest.fn(() => [
          {
            id: 'headerGroup',
            headers: [
              {
                id: 'header1',
                isPlaceholder: false,
                getContext: jest.fn(),
                column: {
                  getToggleSortingHandler: jest.fn(),
                  columnDef: {
                    header: 'header',
                  },
                },
              },
            ],
          },
        ]),
        getRowModel: jest.fn(() => ({
          rows: [
            {
              id: 'id',
              getIsSelected: jest.fn(),
              getVisibleCells: jest.fn(() => [
                {
                  id: 'id1',
                  getContext: jest.fn(),
                  column: { columnDef: { cell: 'celldata' } },
                },
              ]),
            },
          ],
        })),
      })),
    }))

    const { queryByText } = render(<DataTable columns={columns} data={data} />)
    expect(queryByText('Column 1')).toBeNull()
  })
})

