import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import PatientDataContent from './patient-data'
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

    render(<PatientDataContent />)
    expect(screen.getByTestId('patient-data-loading')).toBeInTheDocument()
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

    render(<PatientDataContent />)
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
      data: {
        ckdStage: 'CKD Stage 3b',
        isInterpreterNeeded: false,
        hasAllergies: true,
      },
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)
    render(<PatientDataContent />)
    expect(screen.getByTestId('patient-info-summary')).toBeInTheDocument()
    expect(screen.getByText('CKD Stage 3b')).toBeInTheDocument()
    expect(screen.getByText('No')).toBeInTheDocument()
  })

  test('renders when the data is loaded and patient has allergies', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: {
        ckdStage: 'CKD Stage 3b',
        isInterpreterNeeded: true,
        hasAllergies: true,
      },
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)
    render(<PatientDataContent />)
    expect(screen.getByTestId('patient-info-summary')).toBeInTheDocument()
    expect(screen.getByText('CKD Stage 3b')).toBeInTheDocument()
  })
})

