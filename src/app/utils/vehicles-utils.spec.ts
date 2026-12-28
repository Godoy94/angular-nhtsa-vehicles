import {
  availableLetters,
  dedupeMakes,
  filterMakes,
  filterModels,
  formatNumber,
  isGarageMakes,
  isGarageModels,
  normalize,
  sortModels,
  summarizeComparison,
  titleCase,
  toggleCompare,
  typeLabel,
} from './vehicles-utils';
import { Make, Model } from '../models/vehicles.models';

const makes: Make[] = [
  { id: 1, name: 'TOYOTA', vehicleType: 'Passenger Car' },
  { id: 2, name: 'HONDA', vehicleType: 'Passenger Car' },
  { id: 3, name: 'CITROËN', vehicleType: 'Passenger Car' },
  { id: 4, name: '3 WHEELERS', vehicleType: 'Passenger Car' },
];

const model = (id: number, name: string): Model => ({ id, name, makeId: 1, makeName: 'Toyota' });

describe('vehicles-utils', () => {
  it('traduz tipos de veículo', () => {
    expect(typeLabel('car')).toBe('Carros');
    expect(typeLabel('motorcycle')).toBe('Motos');
  });

  it('normaliza texto ignorando acentos e caixa', () => {
    expect(normalize('  Citroën ')).toBe('citroen');
  });

  it('converte para capitalização de título', () => {
    expect(titleCase('corolla cross')).toBe('Corolla Cross');
    expect(titleCase('cr-v')).toBe('Cr-V');
  });

  it('filtra marcas por termo e letra', () => {
    expect(filterMakes(makes, 'citroen', null).map((m) => m.id)).toEqual([3]);
    expect(filterMakes(makes, '', 'T').map((m) => m.name)).toEqual(['TOYOTA']);
    expect(filterMakes(makes, 'zzz', null)).toEqual([]);
  });

  it('filtra modelos por termo', () => {
    const models = [model(1, 'Corolla'), model(2, 'Camry')];
    expect(filterModels(models, 'cam').map((m) => m.name)).toEqual(['Camry']);
    expect(filterModels(models, '')).toHaveLength(2);
  });

  it('lista letras disponíveis com # para não alfabéticas', () => {
    expect(availableLetters(makes)).toEqual(['C', 'H', 'T', '#']);
  });

  it('ordena modelos e remove marcas duplicadas', () => {
    expect(sortModels([model(1, 'Corolla'), model(2, 'Camry')]).map((m) => m.name)).toEqual(['Camry', 'Corolla']);
    expect(dedupeMakes([makes[0], makes[0], makes[1]])).toHaveLength(2);
  });

  it('alterna marcas no comparador respeitando o limite', () => {
    let list = toggleCompare([], makes[0]);
    list = toggleCompare(list, makes[1]);
    list = toggleCompare(list, makes[2]);
    expect(toggleCompare(list, makes[3])).toHaveLength(3);
    expect(toggleCompare(list, makes[1]).map((m) => m.id)).toEqual([1, 3]);
  });

  it('resume a comparação com nomes em comum e maior catálogo', () => {
    const summary = summarizeComparison([
      { make: makes[0], models: [model(1, 'Corolla'), model(2, 'Camry'), model(3, 'Van')], loading: false, error: null },
      { make: makes[1], models: [model(4, 'VAN'), model(5, 'Civic')], loading: false, error: null },
    ]);
    expect(summary.sharedNames).toEqual(['Van']);
    expect(summary.largest).toBe('TOYOTA');
    expect(summary.columns).toEqual([
      { name: 'TOYOTA', count: 3 },
      { name: 'HONDA', count: 2 },
    ]);
  });

  it('não calcula nomes em comum com menos de duas marcas prontas', () => {
    const summary = summarizeComparison([{ make: makes[0], models: [model(1, 'Van')], loading: true, error: null }]);
    expect(summary.sharedNames).toEqual([]);
    expect(summary.largest).toBeNull();
  });

  it('formata números e valida a garagem salva', () => {
    expect(formatNumber(1722)).toBe('1.722');
    expect(isGarageMakes([{ id: 1, name: 'A' }])).toBe(true);
    expect(isGarageMakes([{ id: 'x' }])).toBe(false);
    expect(isGarageModels([{ id: 1, name: 'A', makeName: 'B' }])).toBe(true);
    expect(isGarageModels('x')).toBe(false);
  });
});
