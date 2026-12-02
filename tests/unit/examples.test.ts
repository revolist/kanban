import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_KANBAN_EXAMPLE_ID,
  KANBAN_EXAMPLES,
  KANBAN_EXAMPLE_IDS,
  resolveKanbanExample,
} from '../../src/examples';

const repoPath = (...parts: string[]) => resolve(process.cwd(), ...parts);

describe('Kanban example registry', () => {
  it('keeps the classic showcase as the default for missing and unknown example ids', () => {
    expect(resolveKanbanExample('').id).toBe(DEFAULT_KANBAN_EXAMPLE_ID);
    expect(resolveKanbanExample('?example=unknown').id).toBe(
      DEFAULT_KANBAN_EXAMPLE_ID,
    );
  });

  it('keeps every classic framework loader registered', () => {
    const example = resolveKanbanExample('?example=showcase');

    expect(example).toBe(KANBAN_EXAMPLES.showcase);
    expect(example.angularSelector).toBe('kanban-showcase-grid');
    expect(typeof example.loadTs).toBe('function');
    expect(typeof example.loadReact).toBe('function');
    expect(typeof example.loadVue).toBe('function');
    expect(typeof example.loadAngular).toBe('function');
  });

  it('registers every framework loader for the performance board', () => {
    const example = resolveKanbanExample('?example=performance');

    expect(example).toBe(KANBAN_EXAMPLES.performance);
    expect(example.angularSelector).toBe('kanban-board-grid');
    expect(KANBAN_EXAMPLE_IDS).toEqual([
      'showcase',
      'performance',
      'server-loading',
      'product-delivery',
      'support-operations',
      'sales-onboarding',
      'content-approvals',
      'quality-manufacturing',
      'internal-workflows',
    ]);
    expect(typeof example.loadTs).toBe('function');
    expect(typeof example.loadReact).toBe('function');
    expect(typeof example.loadVue).toBe('function');
    expect(typeof example.loadAngular).toBe('function');
  });

  it('registers every framework loader for server loading', () => {
    const example = resolveKanbanExample('?example=server-loading');

    expect(example).toBe(KANBAN_EXAMPLES['server-loading']);
    expect(example.angularSelector).toBe('kanban-server-loading-grid');
    expect(typeof example.loadTs).toBe('function');
    expect(typeof example.loadReact).toBe('function');
    expect(typeof example.loadVue).toBe('function');
    expect(typeof example.loadAngular).toBe('function');
  });

  it('registers all production-shaped use cases for every framework', () => {
    expect(KANBAN_EXAMPLE_IDS).toEqual([
      'showcase',
      'performance',
      'server-loading',
      'product-delivery',
      'support-operations',
      'sales-onboarding',
      'content-approvals',
      'quality-manufacturing',
      'internal-workflows',
    ]);

    for (const id of KANBAN_EXAMPLE_IDS.slice(3)) {
      const example = resolveKanbanExample(`?example=${id}`);
      expect(example).toBe(KANBAN_EXAMPLES[id]);
      expect(example.angularSelector).toBe(`kanban-${id}-use-case`);
      expect(typeof example.loadTs).toBe('function');
      expect(typeof example.loadReact).toBe('function');
      expect(typeof example.loadVue).toBe('function');
      expect(typeof example.loadAngular).toBe('function');
    }
  });

  it('keeps customer use cases separate from reusable examples', () => {
    const registry = readFileSync(repoPath('src', 'examples.ts'), 'utf8');

    for (const id of KANBAN_EXAMPLE_IDS.slice(3)) {
      expect(existsSync(repoPath('src', 'use-cases', id))).toBe(true);
      expect(existsSync(repoPath('src', 'examples', id))).toBe(false);
      expect(registry).toContain(`./use-cases/${id}/${id}`);
      expect(registry).not.toContain(`./examples/${id}/${id}`);
    }

    expect(
      existsSync(repoPath('src', 'use-cases', 'kanban-use-case-demo.ts')),
    ).toBe(true);
    expect(existsSync(repoPath('src', 'kanban-use-case-demo.ts'))).toBe(false);
  });
});
