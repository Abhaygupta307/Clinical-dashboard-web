import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import { Footer } from '.'

describe('Footer', () => {
  it('renders logo and footer content', () => {
    render(<Footer />)

    expect(screen.getByAltText('logo')).toBeInTheDocument()

    expect(screen.getByTestId('footer-comp')).toBeInTheDocument()
  })
})

