import { GarageMake, GarageModel, Make, Model, VehicleType } from '../models/vehicles.models';

export interface TypeOption {
  value: VehicleType;
  label: string;
  icon: string;
}

export const VEHICLE_TYPES: TypeOption[] = [
  { value: 'car', label: 'Carros', icon: '🚗' },
  { value: 'truck', label: 'Caminhões e picapes', icon: '🛻' },
  { value: 'multipurpose passenger vehicle (mpv)', label: 'SUVs e vans (MPV)', icon: '🚙' },
  { value: 'motorcycle', label: 'Motos', icon: '🏍️' },
];

export const POPULAR_MAKES = ['TOYOTA', 'HONDA', 'FORD', 'CHEVROLET', 'VOLKSWAGEN', 'BMW', 'FIAT', 'HYUNDAI'];

export const MAX_COMPARE = 3;

export function typeLabel(type: VehicleType): string {
  return VEHICLE_TYPES.find((t) => t.value === type)?.label ?? type;
}

/** Remove acentos e deixa em minúsculas para busca tolerante. */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function titleCase(value: string): string {
  return value
    .toLocaleLowerCase('pt-BR')
    .replace(/(^|[\s\-/(.])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase('pt-BR'));
}

export function filterMakes(makes: Make[], term: string, letter: string | null): Make[] {
  const t = normalize(term);
  return makes.filter((m) => {
    if (t && !normalize(m.name).includes(t)) return false;
    if (letter && !normalize(m.name).startsWith(normalize(letter))) return false;
    return true;
  });
}

export function filterModels(models: Model[], term: string): Model[] {
  const t = normalize(term);
  return t ? models.filter((m) => normalize(m.name).includes(t)) : models;
}

export function availableLetters(makes: Make[]): string[] {
  const letters = new Set<string>();
  for (const m of makes) {
    const first = normalize(m.name).charAt(0).toUpperCase();
    if (first) letters.add(/[A-Z]/.test(first) ? first : '#');
  }
  return [...letters].sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)));
}

export function sortModels(models: Model[]): Model[] {
  return [...models].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

export function dedupeMakes(makes: Make[]): Make[] {
  const seen = new Set<number>();
  return makes.filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

export interface CompareColumn {
  make: Make;
  models: Model[];
  loading: boolean;
  error: string | null;
}

export interface CompareSummary {
  columns: { name: string; count: number }[];
  sharedNames: string[];
  largest: string | null;
}

/** Resume a comparação: contagem por marca, nomes de modelos em comum e marca com mais modelos. */
export function summarizeComparison(columns: CompareColumn[]): CompareSummary {
  const ready = columns.filter((c) => !c.loading && !c.error);
  const counts = new Map<string, number>();
  for (const col of ready) {
    const names = new Set(col.models.map((m) => normalize(m.name)));
    for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  }
  const sharedNames =
    ready.length >= 2
      ? [...counts.entries()]
          .filter(([, c]) => c === ready.length)
          .map(([n]) => titleCase(n))
          .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      : [];
  const largest = ready.length ? [...ready].sort((a, b) => b.models.length - a.models.length)[0].make.name : null;
  return {
    columns: columns.map((c) => ({ name: c.make.name, count: c.models.length })),
    sharedNames,
    largest,
  };
}

export function toggleCompare(list: Make[], make: Make, max = MAX_COMPARE): Make[] {
  if (list.some((m) => m.id === make.id)) return list.filter((m) => m.id !== make.id);
  if (list.length >= max) return list;
  return [...list, make];
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(value);
}

export function isGarageMakes(value: unknown): value is GarageMake[] {
  return (
    Array.isArray(value) &&
    value.every((v) => typeof v === 'object' && v !== null && typeof (v as GarageMake).id === 'number' && typeof (v as GarageMake).name === 'string')
  );
}

export function isGarageModels(value: unknown): value is GarageModel[] {
  return (
    Array.isArray(value) &&
    value.every((v) => typeof v === 'object' && v !== null && typeof (v as GarageModel).id === 'number' && typeof (v as GarageModel).name === 'string')
  );
}
