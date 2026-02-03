import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import PatientDataSummary from './patient-summary'
import useFetch from '@/hooks/useFetch'

jest.mock('@/hooks/useFetch') // Mocking the useFetch hook
describe('PatientDataSummary', () => {
  beforeEach(() => {})

  test('renders loading state', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: null,
      isLoading: true,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)

    render(<PatientDataSummary />)
    expect(screen.getByTestId('patient-data-loading')).toBeInTheDocument()
  })

  test('renders data state', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: 'Some test data',
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)

    render(<PatientDataSummary />)
    expect(screen.getByTestId('patient-data-summary')).toBeInTheDocument()
    expect(
      screen.getByText(mockData.data.substring(1, mockData.data.length - 1))
    ).toBeInTheDocument()
  })

  test('renders error state', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: null,
      isLoading: false,
      error: 'error',
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)

    render(<PatientDataSummary />)

    expect(screen.getByTestId('error-component')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Something went wrong while syncing data. Try reloading.'
      )
    ).toBeInTheDocument()
  })

  // test('renders no data  state', async () => {
  //   // Mock the useFetch response for data state
  //   const mockData = {
  //     data: null,
  //     isLoading: false,
  //     error: null,
  //     refresh: jest.fn(),
  //   }
  //   useFetch.mockReturnValue(mockData)

  //   const { container } = render(<PatientDataSummary />)
  //   console.log(container.innerHTML)
  //   expect(screen.getByTestId('patient-no-data')).toBeInTheDocument()
  //   expect(screen.getByText('No data')).toBeInTheDocument()
  // })
})

