// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { Basket } from './Basket.jsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('says thank you after buying', async () => {
  vi.stubGlobal('fetch', async () => ({ ok: true }))
  render(<Basket />)

  await userEvent.click(screen.getByRole('button', { name: 'Buy' }))

  expect(await screen.findByText('Thank you!')).toBeTruthy()
})

test('tells people when it did not work', async () => {
  vi.stubGlobal('fetch', async () => ({ ok: false }))
  render(<Basket />)

  await userEvent.click(screen.getByRole('button', { name: 'Buy' }))

  expect(await screen.findByText(/did not work/)).toBeTruthy()
})
