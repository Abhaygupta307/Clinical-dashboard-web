import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { DataTable } from '.'

const testData = [
  { id: 1, urgency: 3, dueDate: '2022-01-10', name: 'Item 1' },
  { id: 2, urgency: 2, dueDate: '2022-01-15', name: 'Item 2' },
  // Add more sample data as needed
]

// Sample columns for testing
const testColumns = [
  { id: 'urgency', header: 'Urgency', cell: (row) => row?.original?.urgency },
  { id: 'dueDate', header: 'Due Date', cell: (row) => row?.original?.dueDate },
  // Add more columns as needed
]

describe('Header component', () => {
  it('render header component with table data', () => {
    render(<DataTable columns={testColumns} data={testData} />)
  })

  it('render header component without  table data', () => {
    jest.mock('@tanstack/react-table', () => ({
      ...jest.requireActual('@tanstack/react-table'),
      useReactTable: jest.fn(() => ({
        getRowModel: jest.fn(() => ({
          rows: [],
        })),
      })),
    }))
    const testData = []
    render(<DataTable columns={testColumns} data={testData} />)
    expect(screen.getByText('No results.')).toBeInTheDocument()
  })

  it('render header component when placeholder is false', () => {
    jest.mock('@tanstack/react-table', () => ({
      ...jest.requireActual('@tanstack/react-table'),
      useReactTable: jest.fn(() => ({
        getHeaderGroups: jest.fn(() => [
          {
            id: 'headerGroup',
            headers: [
              {
                id: 'header1',
                isPlaceholder: true,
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
      })),
    }))

    const { container } = render(
      <DataTable columns={testColumns} data={testData} />
    )
    console.log(container.innerHTML, 'innerHtml')
    // expect(screen.getByText('null')).toBeInTheDocument()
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

    const { queryByText } = render(
      <DataTable columns={testColumns} data={testData} />
    )
    expect(queryByText('Column 1')).toBeNull()
  })
})

