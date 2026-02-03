import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import BiometricGraph from '.'

describe('Biometric graph', () => {
  beforeAll(() => {
    render(
      <BiometricGraph
        title={'test'}
        value={'100'}
        state={'same'}
        lastUpdate={'2020-02-20'}
        condition={'good'}
      />
    )
  })
  it('renders a heading', () => {
    const biometricTitle = screen.getByTestId('biometric-title')

    expect(biometricTitle).toBeInTheDocument()
  })

  it('renders when no data is present', () => {
    render(
      <BiometricGraph
        title={'test'}
        value={''}
        state={'same'}
        lastUpdate={'2020-02-20'}
        condition={'good'}
      />
    )

    expect(screen.getByText('No reading present')).toBeInTheDocument()
  })

  it('renders card color when condition is good', () => {
    render(
      <BiometricGraph
        title={'test'}
        value={'100'}
        state={'same'}
        lastUpdate={'2020-02-20'}
        condition={'good'}
      />
    )
    const cardElement = screen.getByTestId('biometric-card')
    expect(cardElement).toHaveClass('bg-light-mint')
  })

  it('renders card color when condition is warning', () => {
    render(
      <BiometricGraph
        title={'test'}
        value={'100'}
        state={'same'}
        lastUpdate={'2020-02-20'}
        condition={'warning'}
      />
    )

    const cardElement = screen.getByTestId('biometric-card')
    expect(cardElement).toHaveClass('bg-cornsilk')
  })

  it('renders card color when condition is need action', () => {
    render(
      <BiometricGraph
        title={'test'}
        value={'100'}
        state={'same'}
        lastUpdate={'2020-02-20'}
        condition={'need-action'}
      />
    )
    const cardElement = screen.getByTestId('biometric-card')
    expect(cardElement).toHaveClass('bg-rose')
  })
})

