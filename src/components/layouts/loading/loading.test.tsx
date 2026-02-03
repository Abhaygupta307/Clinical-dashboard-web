import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import LoadingBar from '.'

describe('render Loading', () => {
  it('renders loading bar when show is on', () => {
    render(<LoadingBar show={true} />)

    expect(screen.getByTestId('loading')).toBeInTheDocument()
  })

  it('does not render loading bar when show is false', () => {
    render(<LoadingBar show={false} />)

    const loadingBar = screen.queryByTestId('loading')
    expect(loadingBar).toBeNull()
  })
})

