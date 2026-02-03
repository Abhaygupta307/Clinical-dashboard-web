import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import Timeline from './'
import useFetch from '@/hooks/useFetch'
import { NextScheduleVisitItems } from '@/types/data'

jest.mock('@/hooks/useFetch') // Mocking the useFetch hook
describe('Timeline Wrapper', () => {
  beforeEach(() => {})

  test('renders empty state', async () => {
    // Mock the useFetch response for data state
    const mockData: NextScheduleVisitItems[] = []

    render(<Timeline direction="horizontal" visits={mockData} />)
    expect(screen.getByTestId('timeline-wrapper')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-wrapper').children.length).toBe(3) // render all 3 types visit not yet scheduled
  })

  test('skip rendering first item data', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: [
        {
          id: 'a7IPe0000021ClzMAE',
          appointmentDate: '2024-01-18T00:00:00',
          appointmentTime: '13:00 - 14:00',
          appointmentType: 'In Person',
          type: 'Follow-Up Visit- RN',
          clinicianName: 'Daisy Benoit',
          status: 'Confirmed',
          category: 'Care Manager - RN',
        },
        {
          id: 'a7IPe0000023nSsMAI',
          appointmentDate: '2024-02-15T00:00:00',
          appointmentTime: '13:30 - 15:00',
          appointmentType: 'In Person',
          type: 'CIA',
          clinicianName: 'Kimberly May',
          status: 'Confirmed',
          category: 'Nephrologist',
        },
      ],
      isLoading: false,
      error: 'error',
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)

    render(<Timeline direction="horizontal" visits={mockData.data} />)
    expect(screen.getByTestId('timeline-wrapper').children.length).toBe(3)
    expect(
      screen.getByTestId('timeline-wrapper').firstChild?.textContent
    ).toContain('Nephrologist')
  })

  test('renders 2 additional timeline not scheduled yet in sequence', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: [
        {
          id: 'a7IPe0000021ClzMAE',
          appointmentDate: '2024-01-18T00:00:00',
          appointmentTime: '13:00 - 14:00',
          appointmentType: 'In Person',
          type: 'Follow-Up Visit- RN',
          clinicianName: 'Daisy Benoit',
          status: 'Confirmed',
          category: 'Nurse Practitioner',
        },
      ],
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)
    render(<Timeline direction="horizontal" visits={mockData.data} />)
    expect(screen.getByTestId('timeline-wrapper').children.length).toBe(2)
  })

  test('renders 2 repeat data if care manager is the latest visit', async () => {
    // Mock the useFetch response for data state
    const mockData = {
      data: [
        {
          id: 'a7IPe0000021ClzMAE',
          appointmentDate: '2024-01-18T00:00:00',
          appointmentTime: '13:00 - 14:00',
          appointmentType: 'In Person',
          type: 'Follow-Up Visit- RN',
          clinicianName: 'Daisy Benoit',
          status: 'Confirmed',
          category: 'Care Manager - RN',
        },
      ],
      isLoading: false,
      error: null,
      refresh: jest.fn(),
    }
    useFetch.mockReturnValue(mockData)
    render(<Timeline direction="horizontal" visits={mockData.data} />)
    expect(screen.getByTestId('timeline-wrapper').children.length).toBe(2)
  })
})

