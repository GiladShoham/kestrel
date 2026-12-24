import { expect, it } from 'vitest';
import { createTable } from './index';

interface Row {
  id: string;
  tags: string[];
}

const rows = () => createTable<Row>({ keyOf: (row) => row.id, seed: [{ id: 'a', tags: [] }] });

it('replaces a row with the same key and keeps the order', () => {
  const table = rows();
  table.put({ id: 'b', tags: [] });
  table.put({ id: 'a', tags: ['new'] });
  expect(table.all().map((row) => row.id)).toEqual(['a', 'b']);
  expect(table.get('a')?.tags).toEqual(['new']);
});

it('protects stored rows from outside changes', () => {
  const table = rows();
  table.get('a')?.tags.push('leak');
  expect(table.get('a')?.tags).toEqual([]);
});

it('returns undefined for an unknown key', () => {
  expect(rows().get('zzz')).toBeUndefined();
});
