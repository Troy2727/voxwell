import { BACKEND, expect, openFeature, test } from './fixtures';
import { installMockBackend } from './mock-backend';

// Two agents talk: the first opens on the topic, then each reply is the other's next message.
test.skip(({ mode }) => mode !== 'mock', 'scripts the replies');

const base = { system_prompt: '', voice: '', language: 'en', tools: [], follow_languages: [], mood_match: false };
const AGENTS = [
  { ...base, id: 'ag-1', name: 'Maya' },
  { ...base, id: 'ag-2', name: 'Lucía' },
];

test('two agents take turns, each hearing the other', async ({ page }) => {
  await installMockBackend(page);
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
  const asked: { agent: string; message: string; history: { role: string; content: string }[] }[] = [];
  await page.route(/\/api\/agents\/agents\/ag-\d\/chat$/, (r) => {
    const agent = r.request().url().split('/').at(-2)!;
    asked.push({ agent, ...r.request().postDataJSON() });
    return r.fulfill({ json: { reply: `${agent === 'ag-1' ? 'Maya' : 'Lucía'} line ${asked.length}`, tool_calls: [], language: 'en' } });
  });
  await page.goto('/');
  await openFeature(page, 'Voice agents');
  const main = page.getByRole('main');

  await main.getByRole('button', { name: 'Talk with another agent' }).click();
  await expect(main.getByRole('heading', { name: 'Maya and Lucía' })).toBeVisible();
  await main.getByLabel('Topic').fill('ordering dinner in Madrid');
  await main.getByRole('button', { name: 'Start' }).click();

  const lines = main.getByTestId('talk-line');
  await expect(lines).toHaveCount(6);
  await expect(lines.first()).toContainText('Maya line 1');
  await expect(lines.nth(1)).toContainText('Lucía line 2');
  await expect(main.getByRole('button', { name: 'Start' })).toBeVisible(); // done: it can start again

  expect(asked.map((a) => a.agent)).toEqual(['ag-1', 'ag-2', 'ag-1', 'ag-2', 'ag-1', 'ag-2']);
  expect(asked[0].message).toContain('ordering dinner in Madrid');
  expect(asked[1]).toMatchObject({ message: 'Maya line 1', history: [] });
  // Maya's next turn: her own first line is hers, and Lucía's reply is the message.
  expect(asked[2]).toMatchObject({ message: 'Lucía line 2', history: [{ role: 'assistant', content: 'Maya line 1' }] });
  expect(asked[3].history).toEqual([
    { role: 'user', content: 'Maya line 1' },
    { role: 'assistant', content: 'Lucía line 2' },
  ]);

  await main.getByRole('button', { name: 'Close' }).click();
  await expect(main.getByRole('heading', { name: 'Talk to Maya' })).toBeVisible();
});

test('their last talk is there when you open it, and a new one is saved', async ({ page }) => {
  await installMockBackend(page);
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
  const saves: unknown[] = [];
  await page.route(`${BACKEND}/api/agents/talks/ag-1/ag-2`, (r) => {
    if (r.request().method() === 'PUT') {
      saves.push(r.request().postDataJSON());
      return r.fulfill({ json: r.request().postDataJSON() });
    }
    return r.fulfill({
      json: { topic: 'ordering dinner in Madrid', lines: [{ agent: 'ag-1', text: 'How do I ask for the bill?' }, { agent: 'ag-2', text: 'La cuenta, por favor.' }] },
    });
  });
  await page.route(/\/api\/agents\/agents\/ag-\d\/chat$/, (r) => r.fulfill({ json: { reply: 'Hola', tool_calls: [], language: 'en' } }));
  await page.goto('/');
  await openFeature(page, 'Voice agents');
  const main = page.getByRole('main');

  await main.getByRole('button', { name: 'Talk with another agent' }).click();
  const lines = main.getByTestId('talk-line');
  await expect(lines).toHaveCount(2);
  await expect(lines.first()).toContainText('Maya');
  await expect(lines.first()).toContainText('How do I ask for the bill?');
  await expect(lines.nth(1)).toContainText('Lucía');
  await expect(main.getByLabel('Topic')).toHaveValue('ordering dinner in Madrid');

  await main.getByRole('button', { name: 'Start' }).click();
  await expect(lines).toHaveCount(6);
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0]).toEqual({
    topic: 'ordering dinner in Madrid',
    lines: ['ag-1', 'ag-2', 'ag-1', 'ag-2', 'ag-1', 'ag-2'].map((agent) => ({ agent, text: 'Hola' })),
  });
});

test('one agent alone has no talk button', async ({ page }) => {
  await installMockBackend(page);
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS.slice(0, 1) }));
  await page.goto('/');
  await openFeature(page, 'Voice agents');
  await expect(page.getByRole('heading', { name: 'Talk to Maya' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Talk with another agent' })).toHaveCount(0);
});
