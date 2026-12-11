import { BACKEND, expect, openFeature, test } from './fixtures';
import { installMockBackend } from './mock-backend';

// Discuss: threads where you and your agents talk; they answer in turn after your message.
test.skip(({ mode }) => mode !== 'mock', 'scripts the replies');

const base = { system_prompt: '', voice: '', language: 'en', tools: [], follow_languages: [], mood_match: false };
const AGENTS = [
  { ...base, id: 'ag-1', name: 'Maya' },
  { ...base, id: 'ag-2', name: 'Lucía' },
];
const at = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const THREAD = {
  id: 'th-1',
  title: 'Ordering dinner in Madrid',
  agents: ['ag-1', 'ag-2'],
  created_at: at(30),
  messages: [
    { id: 'm1', author: 'ag-1', text: 'How do I ask for the bill?', at: at(20) },
    { id: 'm2', author: 'ag-2', text: 'La cuenta, por favor.', at: at(19) },
  ],
};
const summary = (t: typeof THREAD) => ({ ...t, messages: undefined, last_at: t.messages.at(-1)!.at, last: t.messages.at(-1)! });

test('a thread shows each agent in its own color, and both answer your message in turn', async ({ page }) => {
  await installMockBackend(page);
  const thread = structuredClone(THREAD);
  const replied: string[] = [];
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
  await page.route(`${BACKEND}/api/agents/threads`, (r) => r.fulfill({ json: [summary(thread)] }));
  await page.route(`${BACKEND}/api/agents/threads/th-1`, (r) => r.fulfill({ json: thread }));
  await page.route(`${BACKEND}/api/agents/threads/th-1/messages`, (r) => {
    const m = { id: 'm3', author: 'you', text: r.request().postDataJSON().text, at: at(0) };
    thread.messages.push(m);
    return r.fulfill({ json: m });
  });
  await page.route(`${BACKEND}/api/agents/threads/th-1/reply`, (r) => {
    const { agent } = r.request().postDataJSON();
    replied.push(agent);
    const m = { id: `r${replied.length}`, author: agent, text: agent === 'ag-1' ? 'Maya here: say it slowly.' : 'Lucía: ¡Perfecto!', at: at(0) };
    thread.messages.push(m);
    return r.fulfill({ json: { message: m } });
  });
  await page.goto('/');
  await openFeature(page, 'Discuss');
  const main = page.getByRole('main');

  await expect(main.getByTestId('thread-row')).toContainText('Lucía: La cuenta, por favor.');
  await expect(main.getByTestId('thread-faces').locator('img')).toHaveCount(2);
  const view = main.getByTestId('thread-view');
  await expect(view.getByRole('heading', { name: 'Ordering dinner in Madrid' })).toBeVisible();
  await expect(view.getByTestId('thread-people')).toHaveText('You, Maya and Lucía');
  const messages = view.getByTestId('message');
  await expect(messages).toHaveCount(2);
  // Maya and Lucía each have their own bubble color.
  const color = (i: number) => messages.nth(i).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await color(0)).not.toBe(await color(1));

  await view.getByLabel('Message').fill('What should I order?');
  await view.getByRole('button', { name: 'Send' }).click();
  await expect(messages).toHaveCount(5);
  await expect(messages.nth(2)).toHaveText('What should I order?');
  await expect(messages.nth(3)).toHaveText('Maya here: say it slowly.');
  await expect(messages.nth(4)).toHaveText('Lucía: ¡Perfecto!');
  expect(replied).toEqual(['ag-1', 'ag-2']);

  // @Lucía asks only her; "Maya next" lets Maya speak without a message from you.
  await view.getByLabel('Message').fill('@Lucía and dessert?');
  await view.getByRole('button', { name: 'Send' }).click();
  await expect(messages).toHaveCount(7);
  expect(replied).toEqual(['ag-1', 'ag-2', 'ag-2']);
  await view.getByRole('button', { name: 'Maya next' }).click();
  await expect(messages).toHaveCount(8);
  expect(replied.at(-1)).toBe('ag-1');
});

test("suggested replies under the agent's newest message send in one tap; @Name asks only that agent", async ({ page }) => {
  await installMockBackend(page);
  const thread = structuredClone(THREAD);
  const replied: string[] = [];
  const asked: (string | undefined)[] = [];
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
  await page.route(`${BACKEND}/api/agents/threads`, (r) => r.fulfill({ json: [summary(thread)] }));
  await page.route(`${BACKEND}/api/agents/threads/th-1`, (r) => r.fulfill({ json: thread }));
  await page.route(`${BACKEND}/api/agents/threads/th-1/suggestions`, (r) => {
    const after = thread.messages.at(-1)!;
    asked.push(after.id);
    const lines = after.id === 'm2' ? ['How do I say thanks?', 'Tell me more', '@Maya, what do you think?'] : ['And the tip?'];
    return r.fulfill({ json: { after: after.id, suggestions: after.author === 'you' ? [] : lines } });
  });
  await page.route(`${BACKEND}/api/agents/threads/th-1/messages`, (r) => {
    const m = { id: 'm3', author: 'you', text: r.request().postDataJSON().text, at: at(0) };
    thread.messages.push(m);
    return r.fulfill({ json: m });
  });
  await page.route(`${BACKEND}/api/agents/threads/th-1/reply`, (r) => {
    const { agent } = r.request().postDataJSON();
    replied.push(agent);
    const m = { id: `r${replied.length}`, author: agent, text: 'Ask the waiter what is good today.', at: at(0) };
    thread.messages.push(m);
    return r.fulfill({ json: { message: m } });
  });
  await page.goto('/');
  await openFeature(page, 'Discuss');
  const view = page.getByRole('main').getByTestId('thread-view');
  const chips = view.getByRole('group', { name: 'Suggested replies' });
  await expect(chips.getByRole('button')).toHaveText(['How do I say thanks?', 'Tell me more', '@Maya, what do you think?']);

  // What you were typing stays in the box; the chip's line is sent and only Maya answers.
  await view.getByLabel('Message').fill('half a thought');
  await chips.getByRole('button', { name: '@Maya, what do you think?' }).click();
  const messages = view.getByTestId('message');
  await expect(messages).toHaveCount(4);
  await expect(messages.nth(2)).toHaveText('@Maya, what do you think?');
  await expect(messages.nth(3)).toHaveText('Ask the waiter what is good today.');
  expect(replied).toEqual(['ag-1']);
  await expect(view.getByLabel('Message')).toHaveValue('half a thought');
  // New suggestions for Maya's reply replace the old ones.
  await expect(chips.getByRole('button')).toHaveText(['And the tip?']);
  expect(asked).toEqual(['m2', 'r1']);
});

test("hovering an agent's face in the thread header says who it is and how to ask only them", async ({ page }) => {
  await installMockBackend(page);
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
  await page.route(`${BACKEND}/api/agents/threads`, (r) => r.fulfill({ json: [summary(THREAD)] }));
  await page.route(`${BACKEND}/api/agents/threads/th-1`, (r) => r.fulfill({ json: THREAD }));
  await page.goto('/');
  await openFeature(page, 'Discuss');
  const view = page.getByRole('main').getByTestId('thread-view');

  await view.locator('header').getByRole('button', { name: 'Lucía' }).hover();
  await expect(view.getByRole('tooltip')).toContainText('Write @Lucía to ask only them');
  await view.locator('header').getByRole('button', { name: 'Maya' }).focus();
  await expect(view.getByRole('tooltip')).toContainText('Maya');
});

test('every agent is in the left panel; tapping one with no thread starts one with it', async ({ page }) => {
  await installMockBackend(page);
  let created: unknown = null;
  await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
  await page.route(`${BACKEND}/api/agents/threads`, (r) => {
    if (r.request().method() === 'POST') {
      created = r.request().postDataJSON();
      return r.fulfill({ json: { id: 'th-9', title: 'Weekend plans', agents: ['ag-2'], created_at: at(0), messages: [] } });
    }
    return r.fulfill({ json: created ? [{ id: 'th-9', title: 'Weekend plans', agents: ['ag-2'], created_at: at(0), last_at: at(0), last: null }] : [] });
  });
  await page.route(`${BACKEND}/api/agents/threads/th-9`, (r) => r.fulfill({ json: { id: 'th-9', title: 'Weekend plans', agents: ['ag-2'], created_at: at(0), messages: [] } }));
  await page.goto('/');
  await openFeature(page, 'Discuss');
  const main = page.getByRole('main');
  await expect(main.getByText('No threads yet.')).toBeVisible();

  await expect(main.getByTestId('agent-face')).toHaveText(['Maya', 'Lucía']);

  await main.getByTestId('agent-face').filter({ hasText: 'Lucía' }).click();
  const form = main.getByRole('form', { name: 'New thread' });
  await expect(form.getByRole('checkbox', { name: 'Lucía' })).toBeChecked();
  await expect(form.getByRole('checkbox', { name: 'Maya' })).not.toBeChecked();
  await form.getByLabel('What is it about?').fill('Weekend plans');
  await form.getByRole('button', { name: 'Start thread' }).click();

  expect(created).toEqual({ title: 'Weekend plans', agents: ['ag-2'] });
  await expect(main.getByTestId('thread-view').getByRole('heading', { name: 'Weekend plans' })).toBeVisible();
  await expect(main.getByText('No messages yet')).toBeVisible();
  await expect(main.getByTestId('thread-row')).toHaveCount(1);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('Discuss opens on the latest thread, with its messages and message box, and Back shows the list', async ({ page }) => {
    await installMockBackend(page);
    await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
    await page.route(`${BACKEND}/api/agents/threads`, (r) => r.fulfill({ json: [summary(THREAD)] }));
    await page.route(`${BACKEND}/api/agents/threads/th-1`, (r) => r.fulfill({ json: THREAD }));
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle Sidebar' }).first().click();
    await openFeature(page, 'Discuss');
    const main = page.getByRole('main');

    const view = main.getByTestId('thread-view');
    await expect(view.getByRole('heading', { name: 'Ordering dinner in Madrid' })).toBeVisible();
    await expect(view.getByTestId('message')).toHaveCount(2);
    await expect(view.getByLabel('Message')).toBeVisible();
    await expect(view.getByRole('button', { name: 'Maya next' })).toBeVisible();

    await view.getByRole('button', { name: 'Back to threads' }).click();
    await expect(main.getByTestId('thread-row')).toBeVisible();
    await expect(main.getByTestId('agent-face')).toHaveText(['Maya', 'Lucía']);
  });
});

test.describe('on a touch-screen phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("the thread header shows the agents' faces, and tapping one says who it is until you tap again or elsewhere", async ({ page }) => {
    await installMockBackend(page);
    await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
    await page.route(`${BACKEND}/api/agents/threads`, (r) => r.fulfill({ json: [summary(THREAD)] }));
    await page.route(`${BACKEND}/api/agents/threads/th-1`, (r) => r.fulfill({ json: THREAD }));
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle Sidebar' }).first().click();
    await openFeature(page, 'Discuss');
    const view = page.getByRole('main').getByTestId('thread-view');
    const header = view.locator('header');
    const label = view.getByRole('tooltip');

    await expect(header.getByRole('button', { name: 'Maya' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Lucía' })).toBeVisible();
    await expect(label).toBeHidden();

    await header.getByRole('button', { name: 'Lucía' }).tap();
    await expect(label).toBeVisible();
    await expect(label).toContainText('Write @Lucía to ask only them');

    await header.getByRole('button', { name: 'Maya' }).tap();
    await expect(label).toContainText('Write @Maya to ask only them');

    await header.getByRole('button', { name: 'Maya' }).tap();
    await expect(label).toBeHidden();

    await header.getByRole('button', { name: 'Lucía' }).tap();
    await expect(label).toBeVisible();
    await view.getByTestId('message').first().tap();
    await expect(label).toBeHidden();
  });
});

test.describe('on a tablet with the menu open', () => {
  test.use({ viewport: { width: 768, height: 860 } });

  test('the card is too narrow for two columns, so the thread gets all of it and Back shows the list', async ({ page }) => {
    await installMockBackend(page);
    await page.route(`${BACKEND}/api/agents/agents`, (r) => r.fulfill({ json: AGENTS }));
    await page.route(`${BACKEND}/api/agents/threads`, (r) => r.fulfill({ json: [summary(THREAD)] }));
    await page.route(`${BACKEND}/api/agents/threads/th-1`, (r) => r.fulfill({ json: THREAD }));
    await page.goto('/');
    await openFeature(page, 'Discuss');
    const view = page.getByRole('main').getByTestId('thread-view');
    await expect(view.getByTestId('message')).toHaveCount(2);
    expect(await view.evaluate((el) => el.clientWidth)).toBeGreaterThan(400);
    await view.getByRole('button', { name: 'Back to threads' }).click();
    await expect(page.getByRole('main').getByTestId('thread-row')).toBeVisible();
  });
});
