import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LowerCasePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subscription, catchError, of } from 'rxjs';
import { Make, Model, VehicleType, VehicleTypeInfo } from '../../models/vehicles.models';
import { GarageService } from '../../services/garage.service';
import { VehiclesService } from '../../services/vehicles.service';
import {
  CompareColumn,
  MAX_COMPARE,
  POPULAR_MAKES,
  VEHICLE_TYPES,
  availableLetters,
  filterMakes,
  filterModels,
  formatNumber,
  summarizeComparison,
  toggleCompare,
  typeLabel,
} from '../../utils/vehicles-utils';

@Component({
  selector: 'app-vehicles-page',
  imports: [ReactiveFormsModule, LowerCasePipe],
  templateUrl: './vehicles-page.html',
  styleUrl: './vehicles-page.scss',
})
export class VehiclesPageComponent implements OnInit {
  private readonly api = inject(VehiclesService);
  private readonly destroyRef = inject(DestroyRef);
  readonly garage = inject(GarageService);

  readonly vehicleTypes = VEHICLE_TYPES;
  readonly popularMakes = POPULAR_MAKES;
  readonly maxCompare = MAX_COMPARE;
  readonly typeLabel = typeLabel;
  readonly formatNumber = formatNumber;

  readonly makeSearch = new FormControl('', { nonNullable: true });
  readonly modelSearch = new FormControl('', { nonNullable: true });

  readonly vehicleType = signal<VehicleType>('car');
  readonly makes = signal<Make[]>([]);
  readonly makesLoading = signal(false);
  readonly makesError = signal<string | null>(null);
  readonly makeTerm = signal('');
  readonly letter = signal<string | null>(null);

  readonly selectedMake = signal<Make | null>(null);
  readonly models = signal<Model[]>([]);
  readonly modelsLoading = signal(false);
  readonly modelsError = signal<string | null>(null);
  readonly modelTerm = signal('');
  readonly makeTypes = signal<VehicleTypeInfo[]>([]);

  readonly compare = signal<CompareColumn[]>([]);

  private makesSub: Subscription | null = null;
  private modelsSub: Subscription | null = null;

  readonly letters = computed(() => availableLetters(this.makes()));
  readonly visibleMakes = computed(() => filterMakes(this.makes(), this.makeTerm(), this.letter()));
  readonly visibleModels = computed(() => filterModels(this.models(), this.modelTerm()));
  readonly compareSummary = computed(() => summarizeComparison(this.compare()));
  readonly compareMax = computed(() => Math.max(1, ...this.compare().map((c) => c.models.length)));

  ngOnInit(): void {
    this.makeSearch.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.makeTerm.set(v));
    this.modelSearch.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.modelTerm.set(v));
    this.loadMakes('car', 'TOYOTA');
  }

  selectType(type: VehicleType): void {
    if (type === this.vehicleType() && this.makes().length > 0) return;
    this.letter.set(null);
    this.loadMakes(type);
  }

  loadMakes(type: VehicleType, preferredMake?: string): void {
    this.makesSub?.unsubscribe();
    this.vehicleType.set(type);
    this.makesLoading.set(true);
    this.makesError.set(null);
    this.makesSub = this.api
      .getMakes(type)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (makes) => {
          this.makes.set(makes);
          this.makesLoading.set(false);
          const preferred = preferredMake ? makes.find((m) => m.name === preferredMake) : undefined;
          const next = preferred ?? makes[0];
          if (next) this.selectMake(next);
          else this.clearMake();
        },
        error: () => {
          this.makesLoading.set(false);
          this.makes.set([]);
          this.makesError.set('Não foi possível carregar as marcas da NHTSA. Tente novamente.');
          this.clearMake();
        },
      });
  }

  retryMakes(): void {
    this.loadMakes(this.vehicleType());
  }

  selectLetter(letter: string): void {
    this.letter.set(this.letter() === letter ? null : letter);
  }

  clearMakeFilters(): void {
    this.makeSearch.setValue('');
    this.letter.set(null);
  }

  selectPopular(name: string): void {
    const make = this.makes().find((m) => m.name === name);
    if (make) {
      this.selectMake(make);
      return;
    }
    this.makeSearch.setValue(name);
  }

  selectMake(make: Make): void {
    this.modelsSub?.unsubscribe();
    this.selectedMake.set(make);
    this.modelsLoading.set(true);
    this.modelsError.set(null);
    this.modelSearch.setValue('');
    this.makeTypes.set([]);
    this.modelsSub = this.api
      .getModels(make.name)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (models) => {
          this.models.set(models);
          this.modelsLoading.set(false);
        },
        error: () => {
          this.models.set([]);
          this.modelsLoading.set(false);
          this.modelsError.set(`Não foi possível carregar os modelos de ${make.name}.`);
        },
      });
    this.api
      .getVehicleTypes(make.name)
      .pipe(
        catchError(() => of([] as VehicleTypeInfo[])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((types) => {
        if (this.selectedMake()?.id === make.id) this.makeTypes.set(types);
      });
  }

  selectGarageMake(saved: { id: number; name: string }): void {
    const known = this.makes().find((m) => m.id === saved.id);
    this.selectMake(known ?? { id: saved.id, name: saved.name, vehicleType: '' });
  }

  retryModels(): void {
    const make = this.selectedMake();
    if (make) this.selectMake(make);
  }

  clearMake(): void {
    this.modelsSub?.unsubscribe();
    this.selectedMake.set(null);
    this.models.set([]);
    this.makeTypes.set([]);
    this.modelsLoading.set(false);
    this.modelsError.set(null);
  }

  toggleMakeGarage(make: Make): void {
    this.garage.toggleMake({ id: make.id, name: make.name });
  }

  toggleModelGarage(model: Model): void {
    this.garage.toggleModel({ id: model.id, name: model.name, makeName: model.makeName });
  }

  inCompare(make: Make): boolean {
    return this.compare().some((c) => c.make.id === make.id);
  }

  toggleCompare(make: Make): void {
    const current = this.compare();
    if (this.inCompare(make)) {
      this.compare.set(current.filter((c) => c.make.id !== make.id));
      return;
    }
    if (current.length >= MAX_COMPARE) return;
    this.compare.set([...current, { make, models: [], loading: true, error: null }]);
    this.loadCompare(make);
  }

  loadCompare(make: Make): void {
    this.updateColumn(make.id, { loading: true, error: null });
    this.api
      .getModels(make.name)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (models) => this.updateColumn(make.id, { models, loading: false, error: null }),
        error: () => this.updateColumn(make.id, { loading: false, error: 'Falha ao carregar modelos.' }),
      });
  }

  removeCompare(make: Make): void {
    this.compare.set(this.compare().filter((c) => c.make.id !== make.id));
  }

  clearCompare(): void {
    this.compare.set([]);
  }

  compareDisabled(make: Make): boolean {
    return !this.inCompare(make) && this.compare().length >= MAX_COMPARE;
  }

  // Mantém a função utilitária disponível para testes e reuso.
  readonly toggleCompareList = toggleCompare;

  private updateColumn(id: number, patch: Partial<CompareColumn>): void {
    this.compare.update((cols) => cols.map((c) => (c.make.id === id ? { ...c, ...patch } : c)));
  }
}
