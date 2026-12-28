import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { VPIC_API, VehiclesService } from './vehicles.service';
import { carMakesFixture, toyotaModelsFixture, toyotaTypesFixture } from '../testing/vehicles-fixtures';

describe('VehiclesService', () => {
  let service: VehiclesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(VehiclesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('busca marcas por tipo, remove duplicadas e ordena', () => {
    service.getMakes('car').subscribe((makes) => {
      expect(makes.map((m) => m.name)).toEqual(['FORD', 'HONDA', 'TESLA', 'TOYOTA']);
    });
    const req = httpMock.expectOne((r) => r.url === `${VPIC_API}/GetMakesForVehicleType/car`);
    expect(req.request.params.get('format')).toBe('json');
    req.flush(carMakesFixture);
  });

  it('codifica tipos com espaços', () => {
    service.getMakes('multipurpose passenger vehicle (mpv)').subscribe();
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetMakesForVehicleType/multipurpose%20passenger%20vehicle%20(mpv)`).flush({ Count: 0, Results: [] });
  });

  it('busca modelos da marca em ordem alfabética', () => {
    service.getModels('TOYOTA').subscribe((models) => {
      expect(models.map((m) => m.name)).toEqual(['Camry', 'Corolla', 'Prius', 'RAV4']);
      expect(models[0].makeName).toBe('Toyota');
    });
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetModelsForMake/TOYOTA`).flush(toyotaModelsFixture);
  });

  it('busca os tipos de veículo da marca', () => {
    service.getVehicleTypes('TOYOTA').subscribe((types) => expect(types.map((t) => t.name)).toEqual(['Passenger Car', 'Truck']));
    httpMock.expectOne((r) => r.url === `${VPIC_API}/GetVehicleTypesForMake/TOYOTA`).flush(toyotaTypesFixture);
  });
});
