import { Injectable, computed, signal } from '@angular/core';
import { GarageMake, GarageModel } from '../models/vehicles.models';
import { isGarageMakes, isGarageModels } from '../utils/vehicles-utils';

export const GARAGE_MAKES_KEY = 'nhtsa-vehicles:marcas';
export const GARAGE_MODELS_KEY = 'nhtsa-vehicles:modelos';

function read<T>(key: string, guard: (v: unknown) => v is T[]): T[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return guard(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Armazenamento indisponível: mantém apenas em memória.
  }
}

@Injectable({ providedIn: 'root' })
export class GarageService {
  private readonly makesState = signal<GarageMake[]>(read(GARAGE_MAKES_KEY, isGarageMakes));
  private readonly modelsState = signal<GarageModel[]>(read(GARAGE_MODELS_KEY, isGarageModels));

  readonly makes = this.makesState.asReadonly();
  readonly models = this.modelsState.asReadonly();
  readonly total = computed(() => this.makesState().length + this.modelsState().length);

  isMakeSaved(id: number): boolean {
    return this.makesState().some((m) => m.id === id);
  }

  toggleMake(make: GarageMake): boolean {
    const exists = this.isMakeSaved(make.id);
    const next = exists ? this.makesState().filter((m) => m.id !== make.id) : [...this.makesState(), make];
    this.makesState.set(next);
    write(GARAGE_MAKES_KEY, next);
    return !exists;
  }

  isModelSaved(id: number): boolean {
    return this.modelsState().some((m) => m.id === id);
  }

  toggleModel(model: GarageModel): boolean {
    const exists = this.isModelSaved(model.id);
    const next = exists ? this.modelsState().filter((m) => m.id !== model.id) : [...this.modelsState(), model];
    this.modelsState.set(next);
    write(GARAGE_MODELS_KEY, next);
    return !exists;
  }

  clear(): void {
    this.makesState.set([]);
    this.modelsState.set([]);
    write(GARAGE_MAKES_KEY, []);
    write(GARAGE_MODELS_KEY, []);
  }
}
