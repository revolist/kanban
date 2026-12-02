import { expect, test } from '@playwright/test';

test('keeps the server-loading board visible when the status is positioned by its host', async ({
  page,
}) => {
  await page.goto('/?example=server-loading');
  const grid = page.locator('.kanban-server-loading__grid');
  await expect(page.locator('.kanban-server-loading__notice')).toContainText(
    'Loaded from server:',
    { timeout: 20_000 },
  );
  await page.addStyleTag({
    content:
      '.kanban-server-loading__notice { position: absolute !important; }',
  });
  await expect(grid.locator('[data-kanban-card-id]').first()).toBeVisible();
  expect((await grid.boundingBox())?.height).toBeGreaterThan(300);
});
