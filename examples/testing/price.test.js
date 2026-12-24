import { expect, test } from 'vitest'
import { total } from './price.js'

const cloak = { price: 3000, count: 1 }
const cake = { price: 250, count: 2 }

test('adds up everything in the basket', () => {
  expect(total([cloak, cake])).toBe(3500)
})

test('an empty basket costs nothing', () => {
  expect(total([])).toBe(0)
})

// This was a real bug once. The test makes sure it stays away.
test('a big voucher never makes the price negative', () => {
  expect(total([cake], 9000)).toBe(0)
})
