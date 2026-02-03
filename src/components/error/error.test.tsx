import '@testing-library/jest-dom'
import { render, screen, fireEvent } from '@testing-library/react'
import Error from '.'

describe('Biometric graph', () => {
  it('renders a heading', () => {
    render(<Error error={null} />)
    expect(screen.getByTestId('error-comp')).toBeInTheDocument()
  })

  it('renders contact support button', () => {
    const error = {}

    render(<Error error={error} />)

    const contactSupportButton = screen.getByRole('button', {
      name: /contact support/i,
    })
    expect(contactSupportButton).toBeInTheDocument()
  })

  it('triggers reload on reload button click', () => {
    const error = {}

    render(<Error error={error} />)

    const reloadButton = screen.getByRole('button', { name: /reload/i })

    // Mock the window.location.reload() method
    const originalLocation = window.location
    delete window.location
    window.location = {
      ...originalLocation,
      reload: jest.fn(),
    }

    fireEvent.click(reloadButton)
    window.location = originalLocation
  })

  it('triggers reload on contact support button click', () => {
    const error = {}

    render(<Error error={error} />)

    const contactSupportButton = screen.getByRole('button', {
      name: /contact support/i,
    })
    fireEvent.click(contactSupportButton)
  })
})

