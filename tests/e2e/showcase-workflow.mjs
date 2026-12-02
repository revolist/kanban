import { expect } from '@playwright/test';

/** Same user workflow in the development host and all four production builds. */
export async function verifyShowcaseWorkflow(page) {
  const toolbar = page.getByRole('region', { name: 'Kanban toolbar' });
  const action = (name) => toolbar.locator(`[data-kanban-action="${name}"]`);
  const dialog = page.locator('[data-kanban-card-editor]');
  const title = dialog.locator('[data-kanban-card-editor-field="title"]');
  const save = () =>
    dialog.locator('[data-kanban-card-editor-action="save"]').click();
  const cards = page.locator('[data-kanban-card-id]');
  await expect(action('add')).toBeEnabled({ timeout: 15_000 });
  await expect(action('edit')).toHaveCount(0);
  await expect(action('delete')).toHaveCount(0);
  await expect(action('undo')).toBeDisabled();
  await expect(action('redo')).toBeDisabled();
  await expect(page.locator('[data-kanban-card-id="KAN-101"]')).toBeVisible();
  const initial = await cards.count();
  const search = toolbar.getByRole('searchbox', { name: 'Search cards' });
  await search.fill('Customer interview synthesis');
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('Customer interview synthesis');
  await search.fill('');
  await expect(cards).toHaveCount(initial);
  await toolbar.getByRole('button', { name: 'Table', exact: true }).click();
  await expect(cards).toHaveCount(0);
  await expect(search).toBeDisabled();
  await toolbar.getByRole('button', { name: 'Board', exact: true }).click();
  await expect(cards).toHaveCount(initial);
  await expect(search).toBeEnabled();
  await action('add').focus();
  await action('add').press('Enter');
  await expect(dialog).toBeVisible();
  await title.fill('M2 workflow card');
  await save();
  await expect(dialog).toHaveCount(0);
  const created = cards.filter({ hasText: 'M2 workflow card' });
  await expect(created).toHaveCount(1);
  const id = await created.getAttribute('data-kanban-card-id');
  const card = page.locator(`[data-kanban-card-id="${id}"]`);
  await card.click();
  await expect(action('edit')).toBeEnabled();
  await action('edit').click();
  await title.fill('M2 edited card');
  await save();
  await expect(card).toContainText('M2 edited card');
  const progress = page.locator(
    '[data-kanban-stack][data-kanban-column-prop="progress"][data-kanban-swimlane-id="Product"]',
  );
  const backlog = page.locator(
    '[data-kanban-stack][data-kanban-column-prop="backlog"][data-kanban-swimlane-id="Product"]',
  );
  await card.dragTo(progress.first(), { targetPosition: { x: 30, y: 30 } });
  await expect(progress.locator(`[data-kanban-card-id="${id}"]`)).toHaveCount(
    1,
  );
  await action('undo').click();
  await expect(backlog.locator(`[data-kanban-card-id="${id}"]`)).toHaveCount(1);
  await action('redo').click();
  await expect(progress.locator(`[data-kanban-card-id="${id}"]`)).toHaveCount(
    1,
  );
  await card.click();
  page.once('dialog', (prompt) => prompt.dismiss());
  await action('delete').click();
  await expect(card).toHaveCount(1);
  page.once('dialog', (prompt) => prompt.accept());
  await action('delete').click();
  await expect(card).toHaveCount(0);
  await action('undo').click();
  await expect(card).toContainText('M2 edited card');
  await action('redo').click();
  await expect(card).toHaveCount(0);
  await expect(cards).toHaveCount(initial);

  // Simulate host source replacement; all user mutations still go through visible controls.
  await page.locator('revo-grid').evaluate((grid) => {
    grid.source = [];
  });
  const first = page.getByRole('button', {
    name: 'Create first card',
    exact: true,
  });
  await expect(first).toBeVisible();
  await expect(action('edit')).toHaveCount(0);
  await expect(action('delete')).toHaveCount(0);
  await first.click();
  await title.fill('First card on empty board');
  await save();
  await expect(dialog).toHaveCount(0);
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('First card on empty board');
  await expect(first).toBeHidden();
  await action('undo').click();
  await expect(cards).toHaveCount(0);
  await expect(first).toBeVisible();
  await action('redo').click();
  await expect(cards).toHaveCount(1);
  await expect(first).toBeHidden();
}
