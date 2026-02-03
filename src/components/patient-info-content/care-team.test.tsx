import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import useFetch from '@/hooks/useFetch'
import PatientCareTeam from './care-team'

jest.mock('@/hooks/useFetch') // Mocking the useFetch hook
describe('PatientDataSummary', () => {
  const mockData = {
    data: null,
    isLoading: true,
    error: null,
    refresh: jest.fn(),
  }

  beforeEach(() => {})

  test('renders loading state', async () => {
    // Mock the useFetch response for data state
    useFetch.mockReturnValue(mockData)

    render(<PatientCareTeam />)
    expect(screen.getByTestId('care-team-loading')).toBeInTheDocument()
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

    render(<PatientCareTeam />)
    expect(screen.getByTestId('error-component')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Something went wrong while syncing data. Try reloading.'
      )
    ).toBeInTheDocument()
  })

  test('renders when the data is loaded', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: [
        {
          name: 'Mc. Tyson',
          designation: 'Current Primary Care Physician',
          teamType: 'external', //optional
          phone: '(809)9897790',
        },
        {
          name: 'John Cena',
          designation: 'Clinical Performance Nurse',
          teamType: 'internal', //optional
          phone: '(809)9897790',
        },
      ],
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)
    render(<PatientCareTeam />)
    expect(screen.getByTestId('internal-team-table-data')).toBeInTheDocument()
    expect(screen.getByTestId('external-team-table-data')).toBeInTheDocument()
  })

  test('has a call functionalities when phone not null', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: [
        {
          name: 'Mc. Tyson',
          designation: 'Current Primary Care Physician',
          teamType: 'external', //optional
          phone: '(809)9897790',
        },
        {
          name: 'John Cena',
          designation: 'Clinical Performance Nurse',
          teamType: 'internal', //optional
          phone: '(809)9897790',
        },
      ],
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)
    render(<PatientCareTeam />)
    expect(screen.getByTestId('care-team-call')).toBeInTheDocument()
  })
})

