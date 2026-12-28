import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  Make,
  MakesResponse,
  Model,
  ModelsResponse,
  VehicleType,
  VehicleTypeInfo,
  VehicleTypesResponse,
} from '../models/vehicles.models';
import { dedupeMakes, sortModels } from '../utils/vehicles-utils';

export const VPIC_API = 'https://vpic.nhtsa.dot.gov/api/vehicles';

@Injectable({ providedIn: 'root' })
export class VehiclesService {
  private readonly http = inject(HttpClient);

  getMakes(type: VehicleType): Observable<Make[]> {
    const url = `${VPIC_API}/GetMakesForVehicleType/${encodeURIComponent(type)}`;
    return this.http.get<MakesResponse>(url, { params: { format: 'json' } }).pipe(
      map((res) =>
        dedupeMakes(
          (res.Results ?? []).map((r) => ({ id: r.MakeId, name: r.MakeName, vehicleType: r.VehicleTypeName })),
        ).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      ),
    );
  }

  getModels(make: string): Observable<Model[]> {
    const url = `${VPIC_API}/GetModelsForMake/${encodeURIComponent(make)}`;
    return this.http.get<ModelsResponse>(url, { params: { format: 'json' } }).pipe(
      map((res) =>
        sortModels(
          (res.Results ?? []).map((r) => ({ id: r.Model_ID, name: r.Model_Name, makeId: r.Make_ID, makeName: r.Make_Name })),
        ),
      ),
    );
  }

  getVehicleTypes(make: string): Observable<VehicleTypeInfo[]> {
    const url = `${VPIC_API}/GetVehicleTypesForMake/${encodeURIComponent(make)}`;
    return this.http.get<VehicleTypesResponse>(url, { params: { format: 'json' } }).pipe(
      map((res) => (res.Results ?? []).map((r) => ({ id: r.VehicleTypeId, name: r.VehicleTypeName }))),
    );
  }
}
