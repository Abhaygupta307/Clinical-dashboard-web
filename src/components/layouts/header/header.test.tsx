import '@testing-library/jest-dom'
import { render } from '@testing-library/react'
import Header from './index'
describe('Header component', () => {
  it('render header component', () => {
    render(<Header />)
  })
})

