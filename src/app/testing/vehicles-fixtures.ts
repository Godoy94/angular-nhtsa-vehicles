import { MakesResponse, ModelsResponse, VehicleTypesResponse } from '../models/vehicles.models';

export const carMakesFixture: MakesResponse = {
  Count: 5,
  Results: [
    { MakeId: 448, MakeName: 'TOYOTA', VehicleTypeId: 2, VehicleTypeName: 'Passenger Car' },
    { MakeId: 474, MakeName: 'HONDA', VehicleTypeId: 2, VehicleTypeName: 'Passenger Car' },
    { MakeId: 460, MakeName: 'FORD', VehicleTypeId: 2, VehicleTypeName: 'Passenger Car' },
    { MakeId: 441, MakeName: 'TESLA', VehicleTypeId: 2, VehicleTypeName: 'Passenger Car' },
    { MakeId: 448, MakeName: 'TOYOTA', VehicleTypeId: 2, VehicleTypeName: 'Passenger Car' },
  ],
};

export const motoMakesFixture: MakesResponse = {
  Count: 2,
  Results: [
    { MakeId: 500, MakeName: 'HARLEY-DAVIDSON', VehicleTypeId: 1, VehicleTypeName: 'Motorcycle' },
    { MakeId: 501, MakeName: 'YAMAHA', VehicleTypeId: 1, VehicleTypeName: 'Motorcycle' },
  ],
};

export const toyotaModelsFixture: ModelsResponse = {
  Count: 4,
  Results: [
    { Make_ID: 448, Make_Name: 'Toyota', Model_ID: 2208, Model_Name: 'Corolla' },
    { Make_ID: 448, Make_Name: 'Toyota', Model_ID: 2218, Model_Name: 'Camry' },
    { Make_ID: 448, Make_Name: 'Toyota', Model_ID: 2216, Model_Name: 'RAV4' },
    { Make_ID: 448, Make_Name: 'Toyota', Model_ID: 2209, Model_Name: 'Prius' },
  ],
};

export const hondaModelsFixture: ModelsResponse = {
  Count: 3,
  Results: [
    { Make_ID: 474, Make_Name: 'Honda', Model_ID: 1861, Model_Name: 'Accord' },
    { Make_ID: 474, Make_Name: 'Honda', Model_ID: 1863, Model_Name: 'Civic' },
    { Make_ID: 474, Make_Name: 'Honda', Model_ID: 1864, Model_Name: 'CR-V' },
  ],
};

export const emptyModelsFixture: ModelsResponse = { Count: 0, Results: [] };

export const toyotaTypesFixture: VehicleTypesResponse = {
  Count: 2,
  Results: [
    { MakeId: 448, MakeName: 'TOYOTA', VehicleTypeId: 2, VehicleTypeName: 'Passenger Car' },
    { MakeId: 448, MakeName: 'TOYOTA', VehicleTypeId: 3, VehicleTypeName: 'Truck' },
  ],
};
