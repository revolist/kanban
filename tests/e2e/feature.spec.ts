import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const feature = JSON.parse(
  readFileSync(new URL('../../feature.json', import.meta.url), 'utf8'),
) as { title: string };

test(`${feature.title} mounts without browser errors`, async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  const grid = page.locator('revo-grid').first();
  await expect(grid).toBeVisible({ timeout: 15_000 });
  await expect(grid.locator('.kanban-column-header__title').first()).toBeVisible();
  await expect(page.getByText('Customer interview synthesis').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('mounts the performance board from the multi-example host', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/?example=performance');
  const grid = page.locator('revo-grid');
  await expect(grid).toBeVisible({ timeout: 20_000 });
  const firstCard = grid.locator('[data-kanban-card-id]').first();
  await expect(firstCard).toBeVisible({ timeout: 20_000 });
  await expect(grid.locator('.kanban-column-header__count').first()).toHaveText('5000 cards');
  const renderedCardCount = await grid.locator('[data-kanban-card-id]').count();
  expect(renderedCardCount).toBeGreaterThan(0);
  expect(renderedCardCount).toBeLessThan(100);
  const firstCardBox = await firstCard.boundingBox();
  expect(firstCardBox?.height).toBeGreaterThan(90);
  expect(firstCardBox?.height).toBeLessThan(120);
  expect(errors).toEqual([]);
});

const useCaseIds = [
  'product-delivery',
  'support-operations',
  'sales-onboarding',
  'content-approvals',
  'quality-manufacturing',
  'internal-workflows',
] as const;

for (const useCaseId of useCaseIds) {
  test(`mounts the ${useCaseId} production-shaped board`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(`/?example=${useCaseId}`);
    await expect(page.locator('.kanban-use-case-shell')).toBeVisible({ timeout: 15_000 });

    const grid = page.locator('revo-grid').first();
    await expect(grid).toBeVisible({ timeout: 15_000 });
    await expect(grid.locator('[data-kanban-card-id]').first()).toBeVisible({ timeout: 15_000 });
    expect(await grid.locator('.kanban-column-header__title').count()).toBeGreaterThanOrEqual(5);
    const swimlaneCount = await grid.locator('[data-kanban-swimlane-id]').evaluateAll((elements) => (
      new Set(elements.map((element) => element.getAttribute('data-kanban-swimlane-id'))).size
    ));
    expect(swimlaneCount).toBeGreaterThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}


test('completes the visible showcase workflow and creates the first card on an empty board', async ({ page }) => {
  const { verifyShowcaseWorkflow } = await import('./showcase-workflow.mjs');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await verifyShowcaseWorkflow(page);
  expect(errors).toEqual([]);
});


test('keeps the server-loading board visible when the status is positioned by its host', async ({ page }) => {
  await page.goto('/?example=server-loading');
  const grid = page.locator('.kanban-server-loading__grid');
  await expect(page.locator('.kanban-server-loading__notice')).toContainText('Loaded from server:', { timeout: 20_000 });
  await page.addStyleTag({ content: '.kanban-server-loading__notice { position: absolute !important; }' });
  await expect(grid.locator('[data-kanban-card-id]').first()).toBeVisible();
  expect((await grid.boundingBox())?.height).toBeGreaterThan(300);
});
