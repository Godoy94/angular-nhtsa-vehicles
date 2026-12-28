import { TestBed } from '@angular/core/testing';
import { GARAGE_MAKES_KEY, GARAGE_MODELS_KEY, GarageService } from './garage.service';

describe('GarageService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('começa vazia', () => {
    expect(TestBed.inject(GarageService).total()).toBe(0);
  });

  it('guarda e remove marcas', () => {
    const g = TestBed.inject(GarageService);
    expect(g.toggleMake({ id: 448, name: 'TOYOTA' })).toBe(true);
    expect(g.isMakeSaved(448)).toBe(true);
    expect(JSON.parse(localStorage.getItem(GARAGE_MAKES_KEY) ?? '[]')).toEqual([{ id: 448, name: 'TOYOTA' }]);
    expect(g.toggleMake({ id: 448, name: 'TOYOTA' })).toBe(false);
  });

  it('guarda e remove modelos', () => {
    const g = TestBed.inject(GarageService);
    g.toggleModel({ id: 1, name: 'Corolla', makeName: 'Toyota' });
    expect(g.isModelSaved(1)).toBe(true);
    expect(g.total()).toBe(1);
    g.toggleModel({ id: 1, name: 'Corolla', makeName: 'Toyota' });
    expect(g.total()).toBe(0);
  });

  it('esvazia a garagem', () => {
    const g = TestBed.inject(GarageService);
    g.toggleMake({ id: 1, name: 'A' });
    g.toggleModel({ id: 2, name: 'B', makeName: 'A' });
    g.clear();
    expect(g.total()).toBe(0);
    expect(localStorage.getItem(GARAGE_MODELS_KEY)).toBe('[]');
  });

  it('carrega dados salvos e ignora conteúdo inválido', () => {
    localStorage.setItem(GARAGE_MAKES_KEY, JSON.stringify([{ id: 5, name: 'FORD' }]));
    localStorage.setItem(GARAGE_MODELS_KEY, '{quebrado');
    const g = TestBed.inject(GarageService);
    expect(g.makes()).toEqual([{ id: 5, name: 'FORD' }]);
    expect(g.models()).toEqual([]);
  });
});
