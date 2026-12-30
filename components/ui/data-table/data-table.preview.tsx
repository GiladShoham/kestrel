import '@kestrel/ui/theme';
import { useState } from 'react';
import { DataTable, type DataTableColumn } from './index';

interface City {
  name: string;
  country: string;
  people: number;
}

const cities: City[] = [
  { name: 'Herzliya', country: 'Israel', people: 106_000 },
  { name: 'Porto', country: 'Portugal', people: 232_000 },
  { name: 'Ghent', country: 'Belgium', people: 265_000 },
  { name: 'Aarhus', country: 'Denmark', people: 290_000 },
];

const columns: DataTableColumn<City>[] = [
  { id: 'name', header: 'City', cell: (city) => city.name, sortBy: (city) => city.name },
  { id: 'country', header: 'Country', cell: (city) => city.country, isOptional: true },
  {
    id: 'people',
    header: 'People',
    align: 'end',
    cell: (city) => city.people.toLocaleString('en-US'),
    sortBy: (city) => city.people,
  },
];

const shared = { label: 'Cities', columns, getRowKey: (city: City) => city.name, emptyText: 'No cities yet' };

export function Sortable() {
  return <DataTable {...shared} rows={cities} />;
}

export function SortedFromTheStart() {
  return <DataTable {...shared} rows={cities} defaultSort={{ columnId: 'name', direction: 'ascending' }} />;
}

export function Selectable() {
  const [selected, setSelected] = useState('Porto');
  return <DataTable {...shared} rows={cities} selectedKey={selected} onSelectRow={(city) => setSelected(city.name)} />;
}

export function Empty() {
  return <DataTable {...shared} rows={[]} />;
}
