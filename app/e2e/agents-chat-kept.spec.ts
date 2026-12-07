import { BACKEND, expect, openFeature, test } from './fixtures';
import { installMockBackend } from './mock-backend';

// Your chat with an agent is kept on the computer: it is there when you open the agent again.
test.skip(({ mode }) => mode !== 'mock', 'checks what is saved');

test('the saved chat shows when you open the agent, and a new message is saved', async ({ page }) => {
  await installMockBackend(page);
  const base = { system_prompt: '', voice: '', language: 'en', tools: [], follow_languages: [], mood_match: false, photo: -1 };
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: [{ ...base, id: 'ag-1', name: 'Maya' }] }));
  await page.route(`${BACKEND}/api/agents/agents/ag-1/conversation`, (r) =>
    r.request().method() === 'GET'
      ? r.fulfill({ json: { messages: [{ role: 'user', content: 'What is 17 times 23?' }, { role: 'assistant', content: 'It is 391.' }] } })
      : r.fallback(),
  );
  await page.goto('/');
  await openFeature(page, 'Voice agents');
  const main = page.getByRole('main');
  await expect(main.getByText('What is 17 times 23?')).toBeVisible();
  await expect(main.getByText('It is 391.')).toBeVisible();
  await expect(main.getByText('No conversation yet')).toHaveCount(0);

  // Hold to talk and Live conversation are the same color.
  const color = (name: string) => main.getByRole('button', { name }).evaluate((el) => getComputedStyle(el).backgroundImage + getComputedStyle(el).backgroundColor);
  expect(await color('Hold to talk')).toBe(await color('Live conversation'));

  const saved = page.waitForRequest((r) => r.url().endsWith('/api/agents/agents/ag-1/conversation') && r.method() === 'PUT' && r.postDataJSON().messages.length === 4);
  await main.getByPlaceholder('Message Maya').fill('And 17 times 24?');
  await main.getByRole('button', { name: 'Send' }).click();
  const { messages } = (await saved).postDataJSON();
  expect(messages.map((m: { role: string }) => m.role)).toEqual(['user', 'assistant', 'user', 'assistant']);
  expect(messages[2].content).toBe('And 17 times 24?');
});
