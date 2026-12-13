import { test, expect } from '@playwright/test';

// One kitchen day: set up the owner, add salmon, count it, take a delivery,
// throw some away, and check the home screen shows the right stock.
test('count, delivery and waste add up on the home screen', async ({ page }) => {
  await page.goto('/');

  // First run: create the owner account.
  await page.getByLabel('Your name').fill('Aiko');
  for (const digit of '2468') {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Create owner account' }).click();

  // Add an ingredient.
  await page.getByRole('button', { name: '+ Add' }).click();
  await page.getByLabel('Name').fill('Salmon');
  await page.getByLabel('Category').selectOption({ label: 'Fish and seafood' });
  await page.getByLabel('Unit').selectOption({ label: 'kg' });
  await page.getByLabel('Minimum level (kg)').fill('3');
  await page.getByRole('button', { name: 'Add ingredient' }).click();
  await expect(page.locator('.ingredient-stock', { hasText: 'kg' })).toBeVisible();

  // Count 5 kg.
  await page.goto('/#/count');
  await page.getByRole('textbox', { name: 'Salmon', exact: true }).fill('5');
  await page.getByRole('button', { name: /Review count/ }).click();
  await page.getByRole('button', { name: 'Save count' }).click();
  await expect(page.getByRole('button', { name: 'Save count' })).toBeHidden();

  // A 2 kg delivery arrives.
  await page.goto('/#/deliveries/new');
  await page.getByLabel('What arrived?').fill('salm');
  await page
    .getByRole('list', { name: 'Matching ingredients' })
    .getByRole('button', { name: /Salmon/ })
    .click();
  await page.getByRole('textbox', { name: 'Salmon delivered' }).fill('2');
  await page.getByRole('button', { name: /Save delivery/ }).click();
  await expect(page).not.toHaveURL(/deliveries\/new/);

  // Half a kilo goes in the bin.
  await page.goto('/#/waste');
  await page.getByLabel('What was thrown away?').fill('salm');
  await page
    .getByRole('list', { name: 'Matching ingredients' })
    .getByRole('button', { name: /Salmon/ })
    .click();
  await page.getByRole('textbox', { name: 'Salmon thrown away' }).fill('0.5');
  const saved = page.waitForResponse((res) => res.url().includes('/api/waste') && res.request().method() === 'POST');
  await page.getByRole('button', { name: 'Log waste' }).click();
  expect((await saved).ok()).toBe(true);

  // 5 + 2 - 0.5 = 6.5 kg on hand.
  await page.goto('/#/');
  await expect(page.locator('.ingredient-stock').first()).toHaveText(/6\.5 kg/);
});
