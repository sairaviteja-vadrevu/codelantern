import { expect, test } from '@playwright/test'

test('a visitor can buy a cloak', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Blue cloak' }).click()
  await page.getByRole('button', { name: 'Put it in my basket' }).click()
  await page.getByRole('button', { name: 'Buy' }).click()

  await expect(page.getByText('Thank you!')).toBeVisible()
})
