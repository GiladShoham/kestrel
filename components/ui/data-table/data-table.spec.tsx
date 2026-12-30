// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn, type DataTableProps } from './index';

type Row = { name: string; size: number };
const rows: Row[] = [
  { name: 'b', size: 2 },
  { name: 'c', size: 3 },
  { name: 'a', size: 1 },
];
const columns: DataTableColumn<Row>[] = [
  { id: 'name', header: 'Name', cell: (row) => row.name },
  { id: 'size', header: 'Size', cell: (row) => row.size, sortBy: (row) => row.size },
];
const show = (props: Partial<DataTableProps<Row>> = {}) =>
  render(
    <DataTable label="Rows" columns={columns} rows={rows} getRowKey={(row) => row.name} emptyText="Nothing" {...props} />,
  );
const names = () => screen.getAllByRole('row').slice(1).map((row) => row.textContent?.[0]);

it('cycles through descending, ascending and original order', async () => {
  show();
  const sort = () => userEvent.click(screen.getByRole('button', { name: 'Size' }));
  await sort();
  expect(names()).toEqual(['c', 'b', 'a']);
  expect(screen.getByRole('columnheader', { name: 'Size' }).getAttribute('aria-sort')).toBe('descending');
  await sort();
  expect(names()).toEqual(['a', 'b', 'c']);
  await sort();
  expect(names()).toEqual(['b', 'c', 'a']);
});

it('opens with the default sort and lets people change it', async () => {
  show({ defaultSort: { columnId: 'size', direction: 'ascending' } });
  expect(names()).toEqual(['a', 'b', 'c']);
  expect(screen.getByRole('columnheader', { name: 'Size' }).getAttribute('aria-sort')).toBe('ascending');
  await userEvent.click(screen.getByRole('button', { name: 'Size' }));
  expect(names()).toEqual(['c', 'b', 'a']);
});

it('goes back to the default sort after another column', async () => {
  show({
    columns: columns.map((column) => ({ ...column, sortBy: column.sortBy ?? ((row) => row.name) })),
    defaultSort: { columnId: 'size', direction: 'ascending' },
  });
  const sortByName = () => userEvent.click(screen.getByRole('button', { name: 'Name' }));
  await sortByName();
  expect(names()).toEqual(['c', 'b', 'a']);
  await sortByName();
  await sortByName();
  expect(screen.getByRole('columnheader', { name: 'Size' }).getAttribute('aria-sort')).toBe('ascending');
  expect(names()).toEqual(['a', 'b', 'c']);
});

it('selects rows with the mouse and the keyboard', async () => {
  const onSelectRow = vi.fn();
  show({ onSelectRow });
  await userEvent.click(screen.getByText('c'));
  screen.getAllByRole('row')[1]?.focus();
  await userEvent.keyboard('{Enter}');
  expect(onSelectRow.mock.calls.map(([row]) => row.name)).toEqual(['c', 'b']);
});

it('explains an empty table', () => {
  show({ rows: [] });
  expect(screen.getByText('Nothing')).toBeDefined();
});
