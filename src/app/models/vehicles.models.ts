export type VehicleType = 'car' | 'truck' | 'multipurpose passenger vehicle (mpv)' | 'motorcycle';

export interface Make {
  id: number;
  name: string;
  vehicleType: string;
}

export interface Model {
  id: number;
  name: string;
  makeId: number;
  makeName: string;
}

export interface VehicleTypeInfo {
  id: number;
  name: string;
}

export interface MakesResponse {
  Count: number;
  Results: { MakeId: number; MakeName: string; VehicleTypeId: number; VehicleTypeName: string }[];
}

export interface ModelsResponse {
  Count: number;
  Results: { Make_ID: number; Make_Name: string; Model_ID: number; Model_Name: string }[];
}

export interface VehicleTypesResponse {
  Count: number;
  Results: { MakeId: number; MakeName: string; VehicleTypeId: number; VehicleTypeName: string }[];
}

export interface GarageMake {
  id: number;
  name: string;
}

export interface GarageModel {
  id: number;
  name: string;
  makeName: string;
}
