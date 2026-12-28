import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VPIC_API } from '../../services/vehicles.service';
import { GARAGE_MAKES_KEY } from '../../services/garage.service';
import {
  carMakesFixture,
  emptyModelsFixture,
  hondaModelsFixture,
  motoMakesFixture,
  toyotaModelsFixture,
  toyotaTypesFixture,
} from '../../testing/vehicles-fixtures';
import { VehiclesPageComponent } from './vehicles-page';

describe('VehiclesPageComponent', () => {
  let fixture: ComponentFixture<VehiclesPageComponent>;
  let component: VehiclesPageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  const flushToyota = () => {
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/TOYOTA`).flush(toyotaModelsFixture);
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetVehicleTypesForMake/TOYOTA`).flush(toyotaTypesFixture);
    fixture.detectChanges();
  };

  const loaded = () => {
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetMakesForVehicleType/car`).flush(carMakesFixture);
    fixture.detectChanges();
    flushToyota();
  };

  const makeButton = (name: string) =>
    Array.from(el().querySelectorAll<HTMLButtonElement>('.make__main')).find((b) => b.textContent?.includes(name))!;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [VehiclesPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(VehiclesPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('carrega marcas de carros e abre a Toyota', () => {
    expect(el().textContent).toContain('Carregando marcas de carros');
    loaded();
    expect(el().querySelectorAll('.make').length).toBe(4);
    expect(el().querySelector('#detail-title')?.textContent).toBe('TOYOTA');
    expect(component.models().map((m) => m.name)).toEqual(['Camry', 'Corolla', 'Prius', 'RAV4']);
  });

  it('mostra os tipos de veículo do fabricante', () => {
    loaded();
    const badges = Array.from(el().querySelectorAll('.detail .badge')).map((b) => b.textContent?.trim());
    expect(badges).toEqual(['Passenger Car', 'Truck']);
  });

  it('troca o tipo de veículo', () => {
    loaded();
    component.selectType('motorcycle');
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetMakesForVehicleType/motorcycle`).flush(motoMakesFixture);
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/HARLEY-DAVIDSON`).flush(emptyModelsFixture);
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetVehicleTypesForMake/HARLEY-DAVIDSON`).flush({ Count: 0, Results: [] });
    fixture.detectChanges();
    expect(component.makes().length).toBe(2);
    expect(el().textContent).toContain('Nenhum modelo registrado para HARLEY-DAVIDSON');
  });

  it('mostra erro ao carregar marcas e permite tentar novamente', () => {
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetMakesForVehicleType/car`).flush('erro', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(el().querySelector('.state--error')?.textContent).toContain('Não foi possível carregar as marcas');
    Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.includes('Tentar novamente'))!.click();
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === VPIC_API + '/GetMakesForVehicleType/car').flush(carMakesFixture);
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === VPIC_API + '/GetModelsForMake/FORD').flush(emptyModelsFixture);
    httpMock.expectOne((r) => r.url === VPIC_API + '/GetVehicleTypesForMake/FORD').flush({ Count: 0, Results: [] });
    fixture.detectChanges();
    expect(el().querySelectorAll('.make').length).toBe(4);
  });

  it('filtra marcas pela busca', () => {
    loaded();
    component.makeSearch.setValue('hon');
    fixture.detectChanges();
    expect(el().querySelectorAll('.make').length).toBe(1);
    component.makeSearch.setValue('zzzz');
    fixture.detectChanges();
    expect(el().textContent).toContain('Nenhuma marca corresponde aos filtros');
  });

  it('filtra marcas por letra', () => {
    loaded();
    const letter = Array.from(el().querySelectorAll<HTMLButtonElement>('.letter')).find((b) => b.textContent?.trim() === 'F')!;
    letter.click();
    fixture.detectChanges();
    expect(component.letter()).toBe('F');
    expect(el().querySelectorAll('.make').length).toBe(1);
    letter.click();
    fixture.detectChanges();
    expect(component.letter()).toBeNull();
  });

  it('seleciona uma marca popular', () => {
    loaded();
    const chip = Array.from(el().querySelectorAll<HTMLButtonElement>('.suggestions .chip')).find((b) => b.textContent?.trim() === 'HONDA')!;
    chip.click();
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/HONDA`).flush(hondaModelsFixture);
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetVehicleTypesForMake/HONDA`).flush({ Count: 0, Results: [] });
    fixture.detectChanges();
    expect(component.selectedMake()?.name).toBe('HONDA');
    expect(el().querySelectorAll('.model').length).toBe(3);
  });

  it('abre outra marca ao clicar nela', () => {
    loaded();
    makeButton('FORD').click();
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/FORD`).flush(emptyModelsFixture);
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetVehicleTypesForMake/FORD`).flush('x', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(component.selectedMake()?.name).toBe('FORD');
    expect(component.makeTypes()).toEqual([]);
  });

  it('mostra erro nos modelos e permite tentar novamente', () => {
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetMakesForVehicleType/car`).flush(carMakesFixture);
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/TOYOTA`).flush('x', { status: 503, statusText: 'Erro' });
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetVehicleTypesForMake/TOYOTA`).flush(toyotaTypesFixture);
    fixture.detectChanges();
    expect(el().textContent).toContain('Não foi possível carregar os modelos de TOYOTA');
    component.retryModels();
    fixture.detectChanges();
    flushToyota();
    expect(el().querySelectorAll('.model').length).toBe(4);
  });

  it('filtra modelos da marca', () => {
    loaded();
    component.modelSearch.setValue('cor');
    fixture.detectChanges();
    expect(el().querySelectorAll('.model').length).toBe(1);
    component.modelSearch.setValue('xyz');
    fixture.detectChanges();
    expect(el().textContent).toContain('Nenhum modelo corresponde a “xyz”');
  });

  it('guarda marcas e modelos na garagem', () => {
    loaded();
    Array.from(el().querySelectorAll<HTMLButtonElement>('.detail__actions button'))[0].click();
    fixture.detectChanges();
    el().querySelector<HTMLButtonElement>('.model__star')!.click();
    fixture.detectChanges();
    expect(component.garage.total()).toBe(2);
    expect(JSON.parse(localStorage.getItem(GARAGE_MAKES_KEY) ?? '[]')).toEqual([{ id: 448, name: 'TOYOTA' }]);
    expect(el().querySelector('#garage-title')).not.toBeNull();
    expect(el().textContent).toContain('Toyota Camry');
    component.garage.clear();
    fixture.detectChanges();
    expect(el().textContent).toContain('Sua garagem está vazia');
  });

  it('abre uma marca a partir da garagem', () => {
    loaded();
    component.garage.toggleMake({ id: 474, name: 'HONDA' });
    fixture.detectChanges();
    el().querySelector<HTMLButtonElement>('.garage .chip--fav')!.click();
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/HONDA`).flush(hondaModelsFixture);
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetVehicleTypesForMake/HONDA`).flush({ Count: 0, Results: [] });
    fixture.detectChanges();
    expect(component.selectedMake()?.name).toBe('HONDA');
  });

  it('compara marcas e resume a comparação', () => {
    loaded();
    const compareButtons = () => Array.from(el().querySelectorAll<HTMLButtonElement>('.make__compare'));
    compareButtons()[3].click(); // TOYOTA (ordem alfabética: FORD, HONDA, TESLA, TOYOTA)
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/TOYOTA`).flush(toyotaModelsFixture);
    fixture.detectChanges();
    expect(el().querySelector('.compare')).not.toBeNull();
    expect(el().textContent).toContain('Adicione outra marca');
    compareButtons()[1].click(); // HONDA
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/HONDA`).flush(hondaModelsFixture);
    fixture.detectChanges();
    expect(component.compare().length).toBe(2);
    expect(el().querySelectorAll('.compare__col').length).toBe(2);
    expect(component.compareSummary().largest).toBe('TOYOTA');
    expect(el().textContent).toContain('Nenhum nome de modelo em comum');
  });

  it('limita o comparador a três marcas e permite remover', () => {
    loaded();
    const makes = component.makes();
    for (const m of makes) {
      component.toggleCompare(m);
      if (component.inCompare(m)) {
        httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/${m.name}`).flush(emptyModelsFixture);
      }
    }
    fixture.detectChanges();
    expect(component.compare().length).toBe(3);
    expect(component.compareDisabled(makes[3])).toBe(true);
    component.removeCompare(component.compare()[0].make);
    expect(component.compare().length).toBe(2);
    component.clearCompare();
    fixture.detectChanges();
    expect(el().querySelector('.compare')).toBeNull();
  });

  it('mostra erro em uma coluna do comparador e permite tentar novamente', () => {
    loaded();
    const honda = component.makes().find((m) => m.name === 'HONDA')!;
    component.toggleCompare(honda);
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/HONDA`).flush('x', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(el().textContent).toContain('Falha ao carregar modelos.');
    component.loadCompare(honda);
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/HONDA`).flush(hondaModelsFixture);
    fixture.detectChanges();
    expect(component.compare()[0].models.length).toBe(3);
    component.toggleCompare(honda);
    expect(component.compare().length).toBe(0);
  });
});
