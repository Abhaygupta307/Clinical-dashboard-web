import React from 'react'
import { render, screen } from '@testing-library/react'
import MedicationDataContent from './medication-data'
import useFetch from '@/hooks/useFetch'

jest.mock('@/hooks/useFetch') // Mocking the useFetch hook

describe('MedicationDataContent component', () => {
  beforeEach(() => {})

  test('renders  null when data returned is null', async () => {
    const mockData = {
      data: null,
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)
    render(<MedicationDataContent />)
  })

  test('renders loading state', async () => {
    const mockData = {
      data: null,
      isLoading: true,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)

    render(<MedicationDataContent />)
    expect(screen.getByTestId('patient-data-loading')).toBeInTheDocument()
  })

  test('renders error state', async () => {
    const mockData = {
      data: null,
      isLoading: false,
      error: 'error',
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)

    render(<MedicationDataContent />)
    expect(screen.getByTestId('error-component')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Something went wrong while syncing data. Try reloading.'
      )
    ).toBeInTheDocument()
  })

  test('renders when the data is loaded', async () => {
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
    render(<MedicationDataContent />)
    expect(screen.getByTestId('medication-link')).toBeInTheDocument()
  })
})

