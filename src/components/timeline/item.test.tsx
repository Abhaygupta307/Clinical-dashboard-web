import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import TimelineItem from './item'

describe('TimelineItem component', () => {
  beforeEach(() => {})

  test('it should renders initial component successfully', async () => {
    const { container } = render(
      <TimelineItem
        data={{ appointmentDate: '2022-01-15' }}
        isHighlight={true}
        isNotScheduled={true}
        category={'Care Manager'}
      />
    )
    expect(container.textContent).toBeTruthy()
  })

  test('it should renders when no appointment is scheduled', async () => {
    let text
    render(
      <TimelineItem
        data={{
          appointmentDate: '2022-01-15',
          clinicianName: 'clinicianName',
          category: 'category',
        }}
        isHighlight={true}
        isNotScheduled={true}
        category={'Care Manager'}
      />
    )
    text = screen.getByTestId('appointment-not-scheduled')
    expect(text.textContent).toBe('Care Manager ')
    expect(
      screen.getByText('appointment is not yet scheduled.')
    ).toBeInTheDocument()
  })

  test('it should renders when highlight is false', async () => {
    render(
      <TimelineItem
        data={{
          clinicianName: 'clinicianName',
          category: 'category',
        }}
        isHighlight={false}
        isNotScheduled={false}
        category={'Care Manager'}
      />
    )

    expect(screen.getByTestId('clinician-name').textContent).toBe(
      'clinicianName - category'
    )
  })

  test('it should render when  highlight is false  and no appointment  is scheduled', async () => {
    render(
      <TimelineItem
        data={{
          appointmentTime: '10:30 AM - 02:45 PM',
          clinicianName: 'clinicianName',
          category: 'category',
        }}
        isHighlight={true}
        isNotScheduled={false}
        category={'Care Manager'}
      />
    )
    expect(screen.getByTestId('clinician-data').textContent).toBe(
      'clinicianName - category'
    )
  })
})

