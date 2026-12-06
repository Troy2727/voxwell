import { expect, openFeature, test } from './fixtures';
import { installMockBackend } from './mock-backend';

// The photo picker: a new agent starts on the photo it would get anyway; the one you pick is saved and shown.
test.skip(({ mode }) => mode !== 'mock', 'checks the saved settings');

test('a picked photo is saved and shown in the list', async ({ page }) => {
  await installMockBackend(page);
  await page.goto('/');
  await openFeature(page, 'Voice agents');
  const main = page.getByRole('main');

  await main.getByRole('button', { name: 'New agent' }).click();
  await main.getByLabel('Name').fill('Picky');
  await expect(main.getByRole('radio', { name: 'Photo 1' })).toBeChecked(); // the first agent's photo
  await main.locator('label').filter({ has: page.getByRole('radio', { name: 'Photo 3' }) }).click(); // click the photo itself
  await expect(main.getByRole('radio', { name: 'Photo 3' })).toBeChecked();
  const saved = page.waitForRequest((r) => r.url().endsWith('/api/agents/agents') && r.method() === 'POST');
  await main.getByRole('button', { name: 'Save' }).click();
  expect((await saved).postDataJSON().photo).toBe(2);

  const face = main.getByRole('button', { name: 'Picky', exact: true }).locator('img');
  await expect(face).toHaveAttribute('src', /photo-1580489944761/); // the third photo
  await main.getByRole('button', { name: 'Edit Picky' }).click();
  await expect(main.getByRole('radio', { name: 'Photo 3' })).toBeChecked();
});
