import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Catálogo Automotivo — Marcas e modelos de veículos',
    loadComponent: () => import('./pages/vehicles-page/vehicles-page').then((m) => m.VehiclesPageComponent),
  },
  { path: '**', redirectTo: '' },
];
